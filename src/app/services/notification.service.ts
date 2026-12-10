import { inject, Service } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { ToastController } from '@ionic/angular';

import { type NearbyPerson } from '../models/location.model';

const MESSAGE = 'Person with negative karma nearby';

@Service()
export class NotificationService {
  private readonly toastController = inject(ToastController);
  // in memory only: lives exactly one app session
  private readonly warned = new Set<string>();

  /** People with negative karma inside the radius that were not warned about yet. */
  newDangers(nearby: NearbyPerson[], radius: number): NearbyPerson[] {
    return nearby.filter((p) => p.karma < 0 && p.distance_m <= radius && !this.warned.has(p.profile_id));
  }

  async warnIfNeeded(nearby: NearbyPerson[], radius: number): Promise<void> {
    const dangers = this.newDangers(nearby, radius);
    if (dangers.length === 0) return;
    for (const p of dangers) this.warned.add(p.profile_id);

    const toast = await this.toastController.create({ message: MESSAGE, duration: 3000, color: 'warning' });
    await toast.present();

    // the toast is enough if the user said no to notifications
    const { display } = await LocalNotifications.requestPermissions();
    if (display !== 'granted') return;
    await LocalNotifications.schedule({
      notifications: [{ id: Date.now() % 2147483647, title: 'Karma', body: MESSAGE }],
    });
  }
}
