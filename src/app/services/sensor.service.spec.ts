import { TestBed } from '@angular/core/testing';

import { SensorService, unwrapAngle } from './sensor.service';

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

  it('turns alpha into a clockwise compass heading', () => {
    expect(service.toHeading(0, 1000)).toBe(0);
    expect(service.toHeading(90, 2000)).toBe(270);
    expect(service.toHeading(null, 3000)).toBeNull();
  });

  it('only gives a heading every 100 ms', () => {
    expect(service.toHeading(10, 1000)).toBe(350);
    expect(service.toHeading(20, 1050)).toBeNull();
    expect(service.toHeading(20, 1100)).toBe(340);
  });

  it('always takes the short way round', () => {
    expect(unwrapAngle(350, 10)).toBe(370); // +20, not -340
    expect(unwrapAngle(10, 350)).toBe(-10); // -20, not +340
    expect(unwrapAngle(720, 90)).toBe(810); // keeps counting after several turns
  });
});
