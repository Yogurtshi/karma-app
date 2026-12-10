import { inject, signal, Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
  private readonly router = inject(Router);
  private readonly alertController = inject(AlertController);

  profile = signal<Profile | null>(null);
  karma = signal(0);

  async ionViewWillEnter(): Promise<void> {
    const id = await this.settingsService.getProfileId();
    if (!id) return;

    const profile = await this.profileService.getById(id);
    if (!profile) return;

    const all = await this.profileService.getAllWithKarma();
    const me = all.find((p) => p.profile_id === id);

    this.profile.set(profile);
    this.karma.set(me?.karma ?? 0);
  }

  async switchProfile(): Promise<void> {
    await this.settingsService.clearProfileId();
    this.router.navigateByUrl('/login');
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
    await this.settingsService.clearProfileId();
    this.router.navigateByUrl('/login');
  }
}
