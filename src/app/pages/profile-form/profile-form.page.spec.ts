import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProfileService } from '../../services/profile.service';

import { ProfileFormPage } from './profile-form.page';

describe('ProfileFormPage', () => {
  let component: ProfileFormPage;
  let fixture: ComponentFixture<ProfileFormPage>;
  const profileService = { create: vi.fn(), update: vi.fn(), getById: vi.fn() };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProfileService, useValue: profileService }],
    });
    fixture = TestBed.createComponent(ProfileFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not save an empty name', async () => {
    component.name.set('   ');
    await component.save();
    expect(component.showError()).toBe(true);
    expect(profileService.create).not.toHaveBeenCalled();
  });
});
