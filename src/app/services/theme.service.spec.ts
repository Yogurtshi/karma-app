import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  const isDark = () => document.documentElement.classList.contains('ion-palette-dark');

  beforeEach(async () => {
    await Preferences.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('Day and Night switch the class and survive a restart', async () => {
    await service.set('dark');
    expect(isDark()).toBe(true);
    await service.set('light');
    expect(isDark()).toBe(false);

    await service.set('dark');
    const afterRestart = TestBed.runInInjectionContext(() => new ThemeService());
    await afterRestart.init();
    expect(afterRestart.choice()).toBe('dark');
    expect(isDark()).toBe(true);
    await service.set('light');
  });
});
