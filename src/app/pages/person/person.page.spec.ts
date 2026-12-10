import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProfileService } from '../../services/profile.service';
import { RatingService } from '../../services/rating.service';
import { SettingsService } from '../../services/settings.service';

import { PersonPage, timeAgo } from './person.page';

describe('PersonPage', () => {
  let component: PersonPage;
  let fixture: ComponentFixture<PersonPage>;
  let karma = 0;
  let distance = 50; // inside the 100 m rating radius
  const profileService = { getAllWithKarma: vi.fn(async () => [{ profile_id: 'other', name: 'Mara', karma }]) };
  const ratingService = { getMyRating: vi.fn(async () => null), vote: vi.fn() };
  const settingsService = {
    getProfileId: vi.fn(async () => 'me'),
    getCachedNearby: vi.fn(async () => [{ profile_id: 'other', distance_m: distance }]),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ProfileService, useValue: profileService },
        { provide: RatingService, useValue: ratingService },
        { provide: SettingsService, useValue: settingsService },
      ],
    });
    fixture = TestBed.createComponent(PersonPage);
    fixture.componentRef.setInput('id', 'other');
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the new vote and reloads karma after voting', async () => {
    await component.ionViewWillEnter();
    expect(component.person()?.karma).toBe(0);

    ratingService.vote.mockResolvedValue({ value: 1 });
    karma = 1;
    await component.vote(1);

    expect(ratingService.vote).toHaveBeenCalledWith('me', 'other', 1);
    expect(component.myVote()).toBe(1);
    expect(component.person()?.karma).toBe(1);
  });

  it('does not let you rate someone further away than 100 m', async () => {
    distance = 150;
    ratingService.vote.mockClear();
    await component.ionViewWillEnter();
    expect(component.canRate()).toBe(false);
    await component.vote(1);
    expect(ratingService.vote).not.toHaveBeenCalled();
    distance = 50;
  });

  it('says how long ago someone was seen', () => {
    const now = Date.parse('2026-12-10T12:00:00Z');
    expect(timeAgo('2026-12-10T11:59:40Z', now)).toBe('just now');
    expect(timeAgo('2026-12-10T11:57:00Z', now)).toBe('3 min ago');
    expect(timeAgo('2026-12-10T10:00:00Z', now)).toBe('2 h ago');
    expect(timeAgo('2026-12-06T12:00:00Z', now)).toBe('4 days ago');
  });
});
