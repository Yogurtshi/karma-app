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
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonRange,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { BotAvatarComponent } from '../../components/bot-avatar/bot-avatar.component';
import { ProfileService } from '../../services/profile.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-profile-form',
  templateUrl: './profile-form.page.html',
  styleUrls: ['./profile-form.page.scss'],
  imports: [
    BotAvatarComponent,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonRange,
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

  name = signal('');
  radius = signal(250);
  showError = signal(false);

  readonly formatMetres = (value: number): string => `${value} m`;

  async save(): Promise<void> {
    const name = this.name().trim();
    if (!name) {
      this.showError.set(true);
      return;
    }
    const input = { name, warn_radius_m: this.radius() };

    const created = await this.profileService.create(input);
    await this.settingsService.setProfileId(created.id);
    this.router.navigateByUrl('/tabs/map');
  }
}
