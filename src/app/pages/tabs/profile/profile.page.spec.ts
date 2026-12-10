import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';

import { type Profile } from '../../../models/profile.model';
import { ProfileService } from '../../../services/profile.service';
import { RatingService } from '../../../services/rating.service';
import { SettingsService } from '../../../services/settings.service';

import { ProfilePage } from './profile.page';

describe('ProfilePage', () => {
  let component: ProfilePage;
  let fixture: ComponentFixture<ProfilePage>;
  const alex = { id: 'me', name: 'Alex', warn_radius_m: 250 } as Profile;
  const profileService = {
    getById: vi.fn(async () => alex),
    getAllWithKarma: vi.fn(async () => [
      { profile_id: 'x', karma: 9 },
      { profile_id: 'me', karma: 3 },
    ]),
    update: vi.fn(async (id: string, input: Partial<Profile>) => ({ ...alex, ...input })),
    delete: vi.fn(),
  };
  const ratingService = { countGiven: vi.fn(async () => ({ plus: 4, minus: 1 })) };
  const settingsService = {
    getProfileId: vi.fn(async () => 'me'),
    clearProfileId: vi.fn(),
    getAlertsOn: vi.fn(async () => true),
    setAlertsOn: vi.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ProfileService, useValue: profileService },
        { provide: SettingsService, useValue: settingsService },
        { provide: RatingService, useValue: ratingService },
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

  it('shows rank and ratings given', async () => {
    await component.ionViewWillEnter();
    expect(component.rank()).toBe(2);
    expect(component.karma()).toBe(3);
    expect(component.given()).toEqual({ plus: 4, minus: 1 });
  });

  it('saves the warning radius on the profile in Supabase', async () => {
    await component.ionViewWillEnter();
    await component.setRadius(400);
    expect(profileService.update).toHaveBeenCalledWith('me', { name: 'Alex', warn_radius_m: 400 });
    expect(component.profile()?.warn_radius_m).toBe(400);
  });

  it('renames the profile in Supabase', async () => {
    await component.ionViewWillEnter();
    await component.saveName('Alexander');
    expect(profileService.update).toHaveBeenCalledWith('me', { name: 'Alexander', warn_radius_m: 250 });
    expect(component.profile()?.name).toBe('Alexander');
  });

  it('turns alerts off and saves it', async () => {
    await component.setAlertsOn(false);
    expect(component.alertsOn()).toBe(false);
    expect(settingsService.setAlertsOn).toHaveBeenCalledWith(false);
  });
});
