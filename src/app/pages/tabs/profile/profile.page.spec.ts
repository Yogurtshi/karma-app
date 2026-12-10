import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';

import { ProfileService } from '../../../services/profile.service';
import { SettingsService } from '../../../services/settings.service';

import { ProfilePage } from './profile.page';

describe('ProfilePage', () => {
  let component: ProfilePage;
  let fixture: ComponentFixture<ProfilePage>;
  const profileService = { getById: vi.fn(), getAllWithKarma: vi.fn(), delete: vi.fn() };
  const settingsService = { getProfileId: vi.fn(async () => 'me'), clearProfileId: vi.fn() };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ProfileService, useValue: profileService },
        { provide: SettingsService, useValue: settingsService },
      ],
    });
    fixture = TestBed.createComponent(ProfilePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deletes the profile, forgets it and goes to login', async () => {
    const navigate = vi.spyOn(TestBed.inject(NavController), 'navigateRoot').mockResolvedValue(true);
    await component.delete();
    expect(profileService.delete).toHaveBeenCalledWith('me');
    expect(settingsService.clearProfileId).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
