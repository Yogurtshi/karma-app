import { inject, Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { SettingsService } from './services/settings.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // apply the saved dark mode on app start
    inject(SettingsService)
      .getDarkMode()
      .then((on) => document.documentElement.classList.toggle('ion-palette-dark', on));
  }
}
