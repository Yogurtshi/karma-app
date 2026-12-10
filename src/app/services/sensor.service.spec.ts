import { TestBed } from '@angular/core/testing';

import { SensorService } from './sensor.service';

describe('SensorService', () => {
  let service: SensorService;
  const resting = { x: 0, y: 0, z: 9.8 };
  const shake = { x: 20, y: 15, z: 9.8 };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SensorService);
  });

  it('ignores the device lying still', () => {
    expect(service.isShake(resting, 10_000)).toBe(false);
  });

  it('detects a shake, then waits 2 s before the next one', () => {
    expect(service.isShake(shake, 10_000)).toBe(true);
    expect(service.isShake(shake, 11_000)).toBe(false);
    expect(service.isShake(shake, 12_000)).toBe(true);
  });
});
