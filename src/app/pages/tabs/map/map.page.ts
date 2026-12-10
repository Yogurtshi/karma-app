import type { ElementRef } from '@angular/core';
import { computed, inject, signal, Component, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Geolocation, type Position } from '@capacitor/geolocation';
import { Network } from '@capacitor/network';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline, locate, peopleOutline, refresh } from 'ionicons/icons';
import * as L from 'leaflet';

import { BotAvatarComponent } from '../../../components/bot-avatar/bot-avatar.component';
import { type NearbyPerson } from '../../../models/location.model';
import { LocationService, RATING_RADIUS_M } from '../../../services/location.service';
import { NotificationService, warningText } from '../../../services/notification.service';
import { ProfileService } from '../../../services/profile.service';
import { SensorService, unwrapAngle } from '../../../services/sensor.service';
import { SettingsService } from '../../../services/settings.service';
import { botSvg } from '../../../shared/bot-face';

@Component({
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  imports: [
    BotAvatarComponent,
    IonButton,
    IonButtons,
    IonCard,
    IonChip,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonLabel,
    IonSpinner,
    IonTitle,
    IonToolbar,
    RouterLink,
  ],
})
export class MapPage {
  private readonly locationService = inject(LocationService);
  private readonly notificationService = inject(NotificationService);
  private readonly profileService = inject(ProfileService);
  private readonly sensorService = inject(SensorService);
  private readonly settingsService = inject(SettingsService);
  private readonly router = inject(Router);

  private readonly mapElement = viewChild.required<ElementRef<HTMLElement>>('map');
  private map?: L.Map;
  private readonly layers = L.layerGroup();
  private stopShake?: () => Promise<void>;
  private stopHeading?: () => Promise<void>;
  private stopNetwork?: () => Promise<void>;
  // view cone on «You»: a soft beam, rotated around its bottom tip (= own position), styled in theme/map.scss
  private readonly cone = L.marker([0, 0], {
    interactive: false,
    icon: L.divIcon({ className: 'view-cone', html: '<span></span>', iconSize: [96, 96], iconAnchor: [48, 96] }),
  });

  radius = signal(250);
  alertsOn = signal(true);
  nearby = signal<NearbyPerson[]>([]);
  own = signal<L.LatLngTuple | null>(null);
  status = signal<'loading' | 'ok' | 'unavailable'>('loading');
  heading = signal(0);
  /** e.g. "north-east", for screen readers */
  facing = computed(() => {
    const names = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
    return names[Math.round((((this.heading() % 360) + 360) % 360) / 45) % 8];
  });
  offline = signal(false);

  /** The closest bad-karma person inside the warning radius, if alerts are on. */
  readonly warning = computed(() =>
    this.alertsOn() ? this.notificationService.dangers(this.nearby(), this.radius())[0] : undefined,
  );
  readonly warningText = warningText;

  constructor() {
    addIcons({ refresh, locate, peopleOutline, cloudOfflineOutline });
  }

  async ionViewDidEnter(): Promise<void> {
    // create once and reuse; Ionic caches the page, so this runs on every visit
    if (!this.map) {
      this.map = L.map(this.mapElement().nativeElement, { zoomControl: false });
      // tile.openstreetmap.org blocks requests from the Android WebView, the German OSM server does not
      L.tileLayer('https://tile.openstreetmap.de/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap',
      }).addTo(this.map);
      this.layers.addTo(this.map);
    }
    // the page has its real size only now, otherwise tiles stay grey
    this.map.invalidateSize();
    this.stopShake = await this.sensorService.watchShake(() => this.load());
    this.stopHeading = await this.sensorService.watchHeading((heading) => {
      // continuous angle, so the CSS transition always turns the short way
      this.heading.update((previous) => unwrapAngle(previous, heading));
      this.rotateCone();
    });
    const network = await Network.addListener('networkStatusChange', ({ connected }) => {
      this.offline.set(!connected);
      if (connected) this.load(); // back online: replace the cached data
    });
    this.stopNetwork = () => network.remove();
    await this.load();
  }

  async ionViewWillLeave(): Promise<void> {
    // only use the sensors while the Map is visible
    await this.stopShake?.();
    await this.stopHeading?.();
    await this.stopNetwork?.();
  }

  /** Look again: same as shaking the phone. */
  async load(): Promise<void> {
    const me = await this.settingsService.getProfileId();
    if (!me) return;

    this.status.set('loading');
    let position: Position;
    try {
      position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
    } catch {
      // denied, no GPS or timeout
      this.status.set('unavailable');
      return;
    }
    this.status.set('ok');
    const { latitude, longitude } = position.coords;

    const { connected } = await Network.getStatus();
    this.offline.set(!connected);
    let nearby: NearbyPerson[];
    if (connected) {
      await this.locationService.upsertOwn(me, latitude, longitude);
      const [profile, people] = await Promise.all([
        this.profileService.getById(me),
        this.locationService.getNearby(me),
      ]);
      nearby = people;
      await this.settingsService.setCachedNearby(nearby);
      this.radius.set(profile?.warn_radius_m ?? 250);
    } else {
      nearby = await this.settingsService.getCachedNearby();
    }
    this.nearby.set(nearby);
    this.alertsOn.set(await this.settingsService.getAlertsOn());
    if (this.alertsOn()) await this.notificationService.warnIfNeeded(nearby, this.radius());

    const own: L.LatLngTuple = [latitude, longitude];
    this.own.set(own);
    this.map?.setView(own, 16);
    this.draw(own, nearby);
  }

  recenter(): void {
    const own = this.own();
    if (own) this.map?.setView(own, 16);
  }

  private draw(own: L.LatLngTuple, nearby: NearbyPerson[]): void {
    this.layers.clearLayers();
    // circles are styled in theme/map.scss (Leaflet's SVG can't read CSS variables from options)
    L.circle(own, { radius: this.radius(), className: 'warning-radius', interactive: false }).addTo(this.layers);
    L.circle(own, { radius: RATING_RADIUS_M, className: 'rating-radius', interactive: false }).addTo(this.layers);
    this.cone.setLatLng(own).addTo(this.layers);
    this.rotateCone();
    L.marker(own, {
      icon: L.divIcon({ className: 'me-marker', html: '<span></span>', iconSize: [24, 24] }),
      keyboard: false,
      title: 'You',
    }).addTo(this.layers);

    for (const p of nearby) {
      L.marker([p.latitude, p.longitude], {
        icon: L.divIcon({
          className: 'bot-marker',
          // only the id and the karma number go into the HTML, never the name (user input)
          html: botSvg(p.profile_id, p.karma, 44),
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        }),
        title: `${p.name}, karma ${p.karma}`,
        alt: p.name,
      })
        .on('click', () => this.router.navigate(['/person', p.profile_id]))
        .addTo(this.layers);
    }
  }

  private rotateCone(): void {
    const wedge = this.cone.getElement()?.firstElementChild as HTMLElement | null | undefined;
    if (wedge) wedge.style.transform = `rotate(${this.heading()}deg)`;
  }
}
