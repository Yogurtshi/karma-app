import { inject, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonRange,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { ProfileService } from '../../services/profile.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-profile-form',
  templateUrl: './profile-form.page.html',
  styleUrls: ['./profile-form.page.scss'],
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonRange,
    IonText,
    IonTitle,
    IonToolbar,
    FormsModule,
    RouterLink,
  ],
})
export class ProfileFormPage {
  private readonly profileService = inject(ProfileService);
  private readonly settingsService = inject(SettingsService);
  private readonly router = inject(Router);

  readonly isEdit = this.router.url === '/profile/edit';

  name = signal('');
  radius = signal(250);
  showError = signal(false);

  async ionViewWillEnter(): Promise<void> {
    if (!this.isEdit) return;

    const id = await this.settingsService.getProfileId();
    if (!id) return;

    const profile = await this.profileService.getById(id);
    if (!profile) return;

    this.name.set(profile.name);
    this.radius.set(profile.warn_radius_m);
  }

  async save(): Promise<void> {
    const name = this.name().trim();
    if (!name) {
      this.showError.set(true);
      return;
    }
    const input = { name, warn_radius_m: this.radius() };

    if (this.isEdit) {
      const id = await this.settingsService.getProfileId();
      if (!id) return;
      await this.profileService.update(id, input);
      this.router.navigateByUrl('/tabs/profile');
    } else {
      const created = await this.profileService.create(input);
      await this.settingsService.setProfileId(created.id);
      this.router.navigateByUrl('/tabs/map');
    }
  }
}
