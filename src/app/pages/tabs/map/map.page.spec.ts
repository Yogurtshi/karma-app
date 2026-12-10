import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LocationService } from '../../../services/location.service';
import { NotificationService } from '../../../services/notification.service';
import { ProfileService } from '../../../services/profile.service';
import { SensorService } from '../../../services/sensor.service';
import { SettingsService } from '../../../services/settings.service';

import { MapPage } from './map.page';

describe('MapPage', () => {
  let component: MapPage;
  let fixture: ComponentFixture<MapPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: LocationService, useValue: {} },
        { provide: NotificationService, useValue: { dangers: () => [] } },
        { provide: ProfileService, useValue: {} },
        { provide: SettingsService, useValue: {} },
        { provide: SensorService, useValue: {} },
      ],
    });
    fixture = TestBed.createComponent(MapPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('names the direction you face for screen readers', () => {
    component.heading.set(0);
    expect(component.facing()).toBe('north');
    component.heading.set(50);
    expect(component.facing()).toBe('north-east');
    component.heading.set(-90); // unwrapped angles can be negative
    expect(component.facing()).toBe('west');
    component.heading.set(725);
    expect(component.facing()).toBe('north');
  });
});
