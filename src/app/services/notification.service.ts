import { Service } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';

import { type NearbyPerson } from '../models/location.model';

/** Karma at or below this counts as "bad" for the warning. */
export const BAD_KARMA = -5;

/** e.g. "Rex is 40 m away. Their karma is -8." (map warning card and system notification) */
export function warningText(p: NearbyPerson): string {
  return `${p.name} is ${Math.round(p.distance_m)} m away. Their karma is ${p.karma}.`;
}

@Service()
export class NotificationService {
  // in memory only: lives exactly one app session
  private readonly warned = new Set<string>();

  /** Bad-karma people inside the radius, closest first. */
  dangers(nearby: NearbyPerson[], radius: number): NearbyPerson[] {
    return nearby
      .filter((p) => p.karma <= BAD_KARMA && p.distance_m <= radius)
      .sort((a, b) => a.distance_m - b.distance_m);
  }

  /** Like dangers(), but only the ones not warned about yet. */
  newDangers(nearby: NearbyPerson[], radius: number): NearbyPerson[] {
    return this.dangers(nearby, radius).filter((p) => !this.warned.has(p.profile_id));
  }

  /** System notification, once per person per session. The map shows the in-app warning card. */
  async warnIfNeeded(nearby: NearbyPerson[], radius: number): Promise<void> {
    const dangers = this.newDangers(nearby, radius);
    if (dangers.length === 0) return;
    for (const p of dangers) this.warned.add(p.profile_id);

    const { display } = await LocalNotifications.requestPermissions();
    if (display !== 'granted') return;
    await LocalNotifications.schedule({
      notifications: [{ id: Date.now() % 2147483647, title: 'Watch out', body: warningText(dangers[0]) }],
    });
  }
}
