import { computed, inject, signal, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonFooter,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { BotAvatarComponent } from '../../../components/bot-avatar/bot-avatar.component';
import { type ProfileKarma } from '../../../models/profile.model';
import { ProfileService } from '../../../services/profile.service';
import { SettingsService } from '../../../services/settings.service';

@Component({
  selector: 'app-leaderboard',
  templateUrl: './leaderboard.page.html',
  styleUrls: ['./leaderboard.page.scss'],
  imports: [
    BotAvatarComponent,
    IonContent,
    IonFooter,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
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

  // the service already sorts by karma desc, so Bottom is just the reversed copy
  shown = computed(() => (this.order() === 'top' ? this.profiles() : [...this.profiles()].reverse()));
  podium = computed(() => this.shown().slice(0, 3));
  rest = computed(() => this.shown().slice(3));

  /** Display order 2 – 1 – 3, like a real podium. */
  podiumOrder = computed(() => {
    const [first, second, third] = this.podium();
    return [
      { person: second, rank: 2 },
      { person: first, rank: 1 },
      { person: third, rank: 3 },
    ];
  });

  /** Your own place in the best-karma ranking (footer). */
  me = computed(() => {
    const index = this.profiles().findIndex((p) => p.profile_id === this.myId());
    return index === -1 ? null : { ...this.profiles()[index], rank: index + 1 };
  });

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
