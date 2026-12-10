import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProfileService } from '../../services/profile.service';

import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  const profileService = {
    getAllWithKarma: vi.fn(async () => [
      { profile_id: 'bot', name: 'Bowser', is_bot: true, karma: -35 },
      { profile_id: 'me', name: 'Yoshi', is_bot: false, karma: 0 },
    ]),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProfileService, useValue: profileService }],
    });
    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only offers real people, no bots', async () => {
    await component.ionViewWillEnter();
    expect(component.profiles()?.map((p) => p.name)).toEqual(['Yoshi']);
  });
});
