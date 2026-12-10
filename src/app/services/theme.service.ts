import { signal, Service } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export type ThemeChoice = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'theme';
const CHOICES: ThemeChoice[] = ['system', 'light', 'dark'];

/**
 * Manual dark mode: Appearance System / Day / Night on the profile page.
 * Saves the choice with @capacitor/preferences and toggles .ion-palette-dark on <html>.
 */
@Service()
export class ThemeService {
  readonly choice = signal<ThemeChoice>('system');

  private readonly systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  /** Called once at app start (provideAppInitializer in main.ts). */
  async init(): Promise<void> {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (value && CHOICES.includes(value as ThemeChoice)) {
      this.choice.set(value as ThemeChoice);
    }
    this.apply();

    // follow the phone's setting live while "System" is selected
    this.systemDark.addEventListener('change', () => this.apply());
  }

  async set(choice: ThemeChoice): Promise<void> {
    this.choice.set(choice);
    this.apply();
    await Preferences.set({ key: STORAGE_KEY, value: choice });
  }

  private apply(): void {
    const dark = this.choice() === 'dark' || (this.choice() === 'system' && this.systemDark.matches);
    document.documentElement.classList.toggle('ion-palette-dark', dark);
  }
}
