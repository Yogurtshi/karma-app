import { TestBed } from '@angular/core/testing';

import { type NearbyPerson } from '../models/location.model';

import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  const person = (profile_id: string, karma: number, distance_m: number) =>
    ({ profile_id, karma, distance_m }) as NearbyPerson;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('only finds negative karma inside the radius', () => {
    const nearby = [person('mara', -8, 110), person('lea', 86, 230), person('far', -9, 900), person('meh', -2, 50)];
    // -2 is negative, but above the -5 threshold
    expect(service.newDangers(nearby, 250).map((p) => p.profile_id)).toEqual(['mara']);
  });

  it('warns only once per person', async () => {
    const nearby = [person('mara', -8, 110)];
    await service.warnIfNeeded(nearby, 250).catch(() => undefined); // toast/notification may fail in tests
    expect(service.newDangers(nearby, 250)).toEqual([]);
  });
});
