import { inject, signal, Component } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonRange,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToggle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  createOutline,
  moonOutline,
  phonePortraitOutline,
  sunnyOutline,
  swapHorizontal,
  trashOutline,
} from 'ionicons/icons';

import { BotAvatarComponent } from '../../../components/bot-avatar/bot-avatar.component';
import { type Profile } from '../../../models/profile.model';
import { ProfileService } from '../../../services/profile.service';
import { RatingService } from '../../../services/rating.service';
import { SettingsService } from '../../../services/settings.service';
import { ThemeService } from '../../../services/theme.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    BotAvatarComponent,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonRange,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToggle,
    IonToolbar,
  ],
})
export class ProfilePage {
  private readonly profileService = inject(ProfileService);
  private readonly ratingService = inject(RatingService);
  private readonly settingsService = inject(SettingsService);
  private readonly navController = inject(NavController);
  private readonly alertController = inject(AlertController);
  readonly theme = inject(ThemeService);

  profile = signal<Profile | null>(null);
  karma = signal(0);
  rank = signal(0);
  given = signal({ plus: 0, minus: 0 });
  alertsOn = signal(true);

  readonly formatMetres = (value: number): string => `${value} m`;

  constructor() {
    addIcons({ phonePortraitOutline, sunnyOutline, moonOutline, swapHorizontal, createOutline, trashOutline });
  }

  async ionViewWillEnter(): Promise<void> {
    this.alertsOn.set(await this.settingsService.getAlertsOn());
    const id = await this.settingsService.getProfileId();
    if (!id) return;

    const [profile, all, given] = await Promise.all([
      this.profileService.getById(id),
      this.profileService.getAllWithKarma(),
      this.ratingService.countGiven(id),
    ]);
    if (!profile) return;

    // getAllWithKarma() is sorted by karma, so the position is the rank
    const index = all.findIndex((p) => p.profile_id === id);
    this.profile.set(profile);
    this.karma.set(all[index]?.karma ?? 0);
    this.rank.set(index + 1);
    this.given.set(given);
  }

  async setAlertsOn(on: boolean): Promise<void> {
    this.alertsOn.set(on);
    await this.settingsService.setAlertsOn(on);
  }

  /** The warning radius is part of the profile in Supabase (update), the map reads it from there. */
  async setRadius(radius: number): Promise<void> {
    const profile = this.profile();
    if (!profile || radius === profile.warn_radius_m) return;
    const updated = await this.profileService.update(profile.id, { name: profile.name, warn_radius_m: radius });
    this.profile.set(updated);
  }

  /** Rename in a dialog; the dialog stays open while the name is empty. */
  async rename(): Promise<void> {
    const profile = this.profile();
    if (!profile) return;
    const alert = await this.alertController.create({
      header: 'Change name',
      inputs: [{ name: 'name', type: 'text', value: profile.name, placeholder: 'Enter name' }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (data: { name: string }) => {
            const name = data.name.trim();
            if (!name) {
              alert.message = 'Name cannot be empty';
              return false; // keep the dialog open
            }
            this.saveName(name);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async saveName(name: string): Promise<void> {
    const profile = this.profile();
    if (!profile || name === profile.name) return;
    const updated = await this.profileService.update(profile.id, { name, warn_radius_m: profile.warn_radius_m });
    this.profile.set(updated);
  }

  async switchProfile(): Promise<void> {
    await this.settingsService.clearProfileId();
    // new root: drops the cached tab pages of the old profile
    this.navController.navigateRoot('/login');
  }

  async confirmDelete(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Are you sure you want to delete?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive', handler: () => this.delete() },
      ],
    });
    await alert.present();
  }

  async delete(): Promise<void> {
    const id = await this.settingsService.getProfileId();
    if (!id) return;
    await this.profileService.delete(id);
    await this.switchProfile();
  }
}
