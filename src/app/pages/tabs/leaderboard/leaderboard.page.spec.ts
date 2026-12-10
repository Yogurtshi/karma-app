import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import type { ProfileKarma } from '../../../models/profile.model';
import { ProfileService } from '../../../services/profile.service';
import { SettingsService } from '../../../services/settings.service';

import { LeaderboardPage } from './leaderboard.page';

describe('LeaderboardPage', () => {
  let component: LeaderboardPage;
  let fixture: ComponentFixture<LeaderboardPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ProfileService, useValue: { getAllWithKarma: vi.fn(async () => []) } },
        { provide: SettingsService, useValue: { getProfileId: vi.fn(async () => null) } },
      ],
    });
    fixture = TestBed.createComponent(LeaderboardPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows highest first on Top and lowest first on Bottom', () => {
    const list = [
      { name: 'A', karma: 5 },
      { name: 'B', karma: 0 },
      { name: 'C', karma: -3 },
    ] as ProfileKarma[];
    component.profiles.set(list);
    expect(component.shown().map((p) => p.name)).toEqual(['A', 'B', 'C']);
    component.order.set('bottom');
    expect(component.shown().map((p) => p.name)).toEqual(['C', 'B', 'A']);
    expect(component.profiles()[0].name).toBe('A'); // original not mutated
  });
});
