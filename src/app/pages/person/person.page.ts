import { DecimalPipe } from '@angular/common';
import { computed, input, inject, signal, Component } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, navigateOutline, remove, timeOutline } from 'ionicons/icons';

import { BotAvatarComponent } from '../../components/bot-avatar/bot-avatar.component';
import { type ProfileKarma } from '../../models/profile.model';
import { type Rating } from '../../models/rating.model';
import { RATING_RADIUS_M } from '../../services/location.service';
import { ProfileService } from '../../services/profile.service';
import { RatingService } from '../../services/rating.service';
import { SettingsService } from '../../services/settings.service';

/** "just now", "3 min ago", "2 h ago", "4 days ago" */
export function timeAgo(iso: string, now = Date.now()): string {
  const minutes = Math.round((now - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 60 / 24)} days ago`;
}

@Component({
  selector: 'app-person',
  templateUrl: './person.page.html',
  styleUrls: ['./person.page.scss'],
  imports: [
    BotAvatarComponent,
    DecimalPipe,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonToolbar,
  ],
})
export class PersonPage {
  private readonly profileService = inject(ProfileService);
  private readonly ratingService = inject(RatingService);
  private readonly settingsService = inject(SettingsService);
  private readonly toastController = inject(ToastController);

  // filled from the route /person/:id (withComponentInputBinding in main.ts)
  readonly id = input.required<string>();

  constructor() {
    addIcons({ add, remove, navigateOutline, timeOutline });
  }

  myId = signal<string | null>(null);
  person = signal<ProfileKarma | null>(null);
  distance = signal<number | null>(null);
  lastSeen = signal<string | null>(null);
  myVote = signal<Rating['value'] | null>(null);

  readonly ratingRadius = RATING_RADIUS_M;
  // only people close to you, never yourself; unknown distance (not on the map yet) = no rating
  canRate = computed(() => {
    const distance = this.distance();
    return distance !== null && distance <= RATING_RADIUS_M && this.person()?.profile_id !== this.myId();
  });

  async ionViewWillEnter(): Promise<void> {
    const me = await this.settingsService.getProfileId();
    if (!me) return;
    this.myId.set(me);

    const [rating, nearby] = await Promise.all([
      this.ratingService.getMyRating(me, this.id()),
      this.settingsService.getCachedNearby(),
      this.loadKarma(),
    ]);
    this.myVote.set(rating?.value ?? null);
    // distance only known once the Map has cached the nearby list
    const near = nearby.find((p) => p.profile_id === this.id());
    this.distance.set(near?.distance_m ?? null);
    this.lastSeen.set(near?.updated_at ? timeAgo(near.updated_at) : null);
  }

  async vote(value: Rating['value']): Promise<void> {
    const me = this.myId();
    if (!me || !this.canRate()) return;
    const rating = await this.ratingService.vote(me, this.id(), value);
    this.myVote.set(rating?.value ?? null);
    // a new person object -> new karma input -> the avatar bounces
    await this.loadKarma();

    const name = this.person()?.name ?? 'them';
    const message = rating ? `${rating.value > 0 ? '+1' : '−1'} for ${name}` : `Took back your rating for ${name}`;
    const toast = await this.toastController.create({ message, duration: 1500, position: 'top' });
    await toast.present();
  }

  private async loadKarma(): Promise<void> {
    const all = await this.profileService.getAllWithKarma();
    this.person.set(all.find((p) => p.profile_id === this.id()) ?? null);
  }
}
