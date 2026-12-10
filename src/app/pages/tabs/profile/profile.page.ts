import { inject, signal, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonText,
  IonTitle,
  IonToggle,
  IonToolbar,
  NavController,
} from '@ionic/angular';

import { type Profile } from '../../../models/profile.model';
import { ProfileService } from '../../../services/profile.service';
import { SettingsService } from '../../../services/settings.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonText,
    IonTitle,
    IonToggle,
    IonToolbar,
    RouterLink,
  ],
})
export class ProfilePage {
  private readonly profileService = inject(ProfileService);
  private readonly settingsService = inject(SettingsService);
  private readonly navController = inject(NavController);
  private readonly alertController = inject(AlertController);

  profile = signal<Profile | null>(null);
  karma = signal(0);
  darkMode = signal(false);

  async ionViewWillEnter(): Promise<void> {
    this.darkMode.set(await this.settingsService.getDarkMode());
    const id = await this.settingsService.getProfileId();
    if (!id) return;

    const [profile, all] = await Promise.all([this.profileService.getById(id), this.profileService.getAllWithKarma()]);
    if (!profile) return;

    const me = all.find((p) => p.profile_id === id);

    this.profile.set(profile);
    this.karma.set(me?.karma ?? 0);
  }

  async setDarkMode(on: boolean): Promise<void> {
    this.darkMode.set(on);
    document.documentElement.classList.toggle('ion-palette-dark', on);
    await this.settingsService.setDarkMode(on);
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
