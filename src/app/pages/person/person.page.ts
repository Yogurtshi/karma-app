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
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, navigateOutline, remove } from 'ionicons/icons';

import { type ProfileKarma } from '../../models/profile.model';
import { type Rating } from '../../models/rating.model';
import { RATING_RADIUS_M } from '../../services/location.service';
import { ProfileService } from '../../services/profile.service';
import { RatingService } from '../../services/rating.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-person',
  templateUrl: './person.page.html',
  styleUrls: ['./person.page.scss'],
  imports: [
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
    IonTitle,
    IonToolbar,
  ],
})
export class PersonPage {
  private readonly profileService = inject(ProfileService);
  private readonly ratingService = inject(RatingService);
  private readonly settingsService = inject(SettingsService);

  // filled from the route /person/:id (withComponentInputBinding in main.ts)
  readonly id = input.required<string>();

  constructor() {
    addIcons({ add, remove, navigateOutline });
  }

  myId = signal<string | null>(null);
  person = signal<ProfileKarma | null>(null);
  distance = signal<number | null>(null);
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
    this.distance.set(nearby.find((p) => p.profile_id === this.id())?.distance_m ?? null);
  }

  async vote(value: Rating['value']): Promise<void> {
    const me = this.myId();
    if (!me || !this.canRate()) return;
    const rating = await this.ratingService.vote(me, this.id(), value);
    this.myVote.set(rating?.value ?? null);
    await this.loadKarma();
  }

  private async loadKarma(): Promise<void> {
    const all = await this.profileService.getAllWithKarma();
    this.person.set(all.find((p) => p.profile_id === this.id()) ?? null);
  }
}
