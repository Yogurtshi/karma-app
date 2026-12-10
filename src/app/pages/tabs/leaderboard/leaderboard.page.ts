import { computed, inject, signal, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { type ProfileKarma } from '../../../models/profile.model';
import { ProfileService } from '../../../services/profile.service';
import { SettingsService } from '../../../services/settings.service';

@Component({
  selector: 'app-leaderboard',
  templateUrl: './leaderboard.page.html',
  styleUrls: ['./leaderboard.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonRefresher,
    IonRefresherContent,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
    RouterLink,
  ],
})
export class LeaderboardPage {
  private readonly profileService = inject(ProfileService);
  private readonly settingsService = inject(SettingsService);

  profiles = signal<ProfileKarma[]>([]);
  myId = signal<string | null>(null);
  order = signal<'top' | 'bottom'>('top');

  shown = computed(() => (this.order() === 'top' ? this.profiles() : [...this.profiles()].reverse()));

  async ionViewWillEnter(): Promise<void> {
    await this.load();
  }

  async refresh(event: CustomEvent): Promise<void> {
    try {
      await this.load();
    } finally {
      await (event.target as HTMLIonRefresherElement).complete();
    }
  }

  private async load(): Promise<void> {
    const [id, list] = await Promise.all([this.settingsService.getProfileId(), this.profileService.getAllWithKarma()]);
    this.myId.set(id);
    this.profiles.set(list);
  }
}
