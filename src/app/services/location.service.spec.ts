import { TestBed } from '@angular/core/testing';

import { distanceInMeters, LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  const alex = { latitude: 47.5233, longitude: 7.6453 };
  const seed = [
    { name: 'Lea', latitude: 47.5216, longitude: 7.647, expected: 228 },
    { name: 'Mara', latitude: 47.5241, longitude: 7.6461, expected: 107 },
    { name: 'Ben', latitude: 47.5285, longitude: 7.642, expected: 629 },
    { name: 'Jonas', latitude: 47.525, longitude: 7.64, expected: 441 },
    { name: 'Mila', latitude: 47.521, longitude: 7.6425, expected: 331 },
  ];

  for (const person of seed) {
    it(`distance Alex → ${person.name} ≈ ${person.expected} m`, () => {
      expect(Math.abs(distanceInMeters(alex, person) - person.expected)).toBeLessThanOrEqual(10);
    });
  }

  it('distance to the same point is 0', () => {
    expect(distanceInMeters(alex, alex)).toBe(0);
  });
});
