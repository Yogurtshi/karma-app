import type { ElementRef } from '@angular/core';
import { inject, signal, Component, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Geolocation, type Position } from '@capacitor/geolocation';
import { Network } from '@capacitor/network';
import { IonButton, IonContent, IonHeader, IonNote, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import * as L from 'leaflet';

import { type NearbyPerson } from '../../../models/location.model';
import { LocationService, RATING_RADIUS_M } from '../../../services/location.service';
import { NotificationService } from '../../../services/notification.service';
import { ProfileService } from '../../../services/profile.service';
import { SensorService } from '../../../services/sensor.service';
import { SettingsService } from '../../../services/settings.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  imports: [IonButton, IonContent, IonHeader, IonNote, IonSpinner, IonTitle, IonToolbar],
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
  // view cone on «You»: a 60° wedge, rotated around its bottom tip (= own position)
  private readonly cone = L.marker([0, 0], {
    interactive: false,
    icon: L.divIcon({
      className: '',
      iconSize: [60, 60],
      iconAnchor: [30, 60],
      html: '<div style="width:60px;height:60px;transform-origin:50% 100%;background:conic-gradient(from -30deg at 50% 100%, rgba(var(--ion-color-primary-rgb),.4) 0 60deg, transparent 0)"></div>',
    }),
  });

  radius = signal(250);
  readonly ratingRadius = RATING_RADIUS_M;
  status = signal<'loading' | 'ok' | 'unavailable'>('loading');
  heading = signal(0);
  offline = signal(false);

  async ionViewDidEnter(): Promise<void> {
    // create once and reuse; Ionic caches the page, so this runs on every visit
    if (!this.map) {
      this.map = L.map(this.mapElement().nativeElement);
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
      this.heading.set(heading);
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
    await this.notificationService.warnIfNeeded(nearby, this.radius());

    const own: L.LatLngTuple = [latitude, longitude];
    this.map?.setView(own, 15);
    this.layers.clearLayers();
    L.circle(own, { radius: this.radius(), color: 'gray', weight: 1, fill: false }).addTo(this.layers);
    this.cone.setLatLng(own).addTo(this.layers);
    this.rotateCone();
    // Leaflet draws SVG attributes, which can't use CSS variables, so read the theme colours here
    const css = getComputedStyle(document.documentElement);
    const theme = (name: string) => css.getPropertyValue(`--ion-color-${name}`).trim();
    // second, smaller circle: who you can rate
    L.circle(own, { radius: RATING_RADIUS_M, color: theme('success'), weight: 1, dashArray: '4 4', fill: false }).addTo(
      this.layers,
    );
    L.circleMarker(own, { radius: 8, color: theme('primary'), fillOpacity: 1 })
      .bindTooltip('You', { permanent: true, direction: 'bottom' })
      .addTo(this.layers);

    for (const p of nearby) {
      const color = theme(p.karma < 0 ? 'danger' : 'success');
      // textContent, not HTML: names are user input
      const label = document.createElement('span');
      const karma = document.createElement('b');
      label.textContent = `${p.name} `;
      karma.textContent = `${p.karma > 0 ? '+' : ''}${p.karma}`;
      karma.style.color = color;
      label.append(karma);
      L.circleMarker([p.latitude, p.longitude], { radius: 7, color, fillOpacity: 0.8 })
        .bindTooltip(label, { permanent: true, direction: 'top', interactive: true }) // tapping the name opens the person too
        .on('click', () => this.router.navigateByUrl(`/person/${p.profile_id}`))
        .addTo(this.layers);
    }
  }

  private rotateCone(): void {
    const wedge = this.cone.getElement()?.firstElementChild as HTMLElement | null;
    if (wedge) wedge.style.transform = `rotate(${this.heading()}deg)`;
  }
}
