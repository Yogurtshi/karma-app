import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';

import { botColorVar, botFeeling, botMood, botMouthPath } from '../../shared/bot-face';

/**
 * A bot (or the user) as a little character. The face follows the karma:
 * smile for good karma, flat mouth around 0, frown and angry brows for bad karma.
 *
 * Usage: <app-bot-avatar [botId]="bot.id" [karma]="bot.karma" [size]="96" />
 */
@Component({
  selector: 'app-bot-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 100 100"
      [attr.width]="size()"
      [attr.height]="size()"
      [class.bounce]="bouncing()"
      (animationend)="bouncing.set(false)"
      role="img"
      [attr.aria-label]="label()"
    >
      <rect x="4" y="4" width="92" height="92" rx="30" [attr.fill]="bodyColor()" />
      <g fill="var(--app-bot-face)" stroke="var(--app-bot-face)" stroke-linecap="round">
        <circle cx="36" cy="44" r="6" stroke="none" />
        <circle cx="64" cy="44" r="6" stroke="none" />
        @if (mood() < -0.4) {
          <line x1="27" y1="31" x2="42" y2="36" stroke-width="5" />
          <line x1="73" y1="31" x2="58" y2="36" stroke-width="5" />
        }
        <path [attr.d]="mouth()" fill="none" stroke-width="6" />
      </g>
    </svg>
  `,
  styles: `
    :host {
      display: inline-block;
      line-height: 0;
    }
    svg {
      overflow: visible;
    }
    .bounce {
      animation: bounce var(--app-bounce);
      transform-origin: 50% 100%;
    }
    @keyframes bounce {
      0% {
        transform: scale(1, 1);
      }
      35% {
        transform: scale(1.08, 0.92);
      }
      70% {
        transform: scale(0.96, 1.05);
      }
      100% {
        transform: scale(1, 1);
      }
    }
  `,
})
export class BotAvatarComponent {
  readonly botId = input.required<string | number>();
  readonly karma = input(0);
  readonly size = input(64);
  /** Text for screen readers, e.g. the bot's name. */
  readonly name = input('Bot');

  readonly mood = computed(() => botMood(this.karma()));
  readonly mouth = computed(() => botMouthPath(this.karma()));
  readonly bodyColor = computed(() => botColorVar(this.botId()));
  readonly label = computed(() => `${this.name()}, looking ${botFeeling(this.karma())}`);

  /** Bounces once whenever the karma changes (answers the user's tap). */
  readonly bouncing = signal(false);
  private firstRun = true;

  constructor() {
    effect(() => {
      this.karma();
      if (this.firstRun) {
        this.firstRun = false;
        return;
      }
      this.bouncing.set(true);
    });
  }
}
