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
});
