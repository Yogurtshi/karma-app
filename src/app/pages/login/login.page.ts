import { inject, Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonNote, IonTitle, IonToolbar } from '@ionic/angular';

import { type ProfileKarma } from '../../models/profile.model';
import { ProfileService } from '../../services/profile.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonNote, IonTitle, IonToolbar, RouterLink],
})
export class LoginPage {
  private readonly profileService = inject(ProfileService);
  private readonly settingsService = inject(SettingsService);
  private readonly router = inject(Router);

  profiles = signal<ProfileKarma[] | null>(null);

  async ionViewWillEnter(): Promise<void> {
    const list = await this.profileService.getAllWithKarma();
    this.profiles.set(list);
  }

  async select(id: string): Promise<void> {
    await this.settingsService.setProfileId(id);
    this.router.navigateByUrl('/tabs/map');
  }
}
