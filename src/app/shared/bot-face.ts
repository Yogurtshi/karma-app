/**
 * Shared drawing logic for bot faces.
 * Used by <app-bot-avatar> (Angular pages) and by the map markers (Leaflet needs an HTML string).
 */

const BOT_COLOR_COUNT = 6;

/** -1 (very bad) … +1 (very good). Karma of ±20 counts as "full" mood. */
export function botMood(karma: number): number {
  return Math.max(-1, Math.min(1, karma / 20));
}

/** Same id → same body colour, every time. Colours are --app-bot-1 … --app-bot-6. */
export function botColorVar(id: string | number): string {
  let hash = 0;
  for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return `var(--app-bot-${(hash % BOT_COLOR_COUNT) + 1})`;
}

/** Mouth curve: control point lower = smile, higher = frown. */
export function botMouthPath(karma: number): string {
  const curve = 66 + botMood(karma) * 14;
  return `M 32 66 Q 50 ${curve} 68 66`;
}

export function botFeeling(karma: number): 'happy' | 'neutral' | 'grumpy' {
  const m = botMood(karma);
  return m > 0.2 ? 'happy' : m < -0.2 ? 'grumpy' : 'neutral';
}

/** The face as an SVG string, for places that can't use the Angular component (map markers). */
export function botSvg(id: string | number, karma: number, size: number): string {
  const brows =
    botMood(karma) < -0.4
      ? '<line x1="27" y1="31" x2="42" y2="36" stroke-width="5"/><line x1="73" y1="31" x2="58" y2="36" stroke-width="5"/>'
      : '';
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <rect x="4" y="4" width="92" height="92" rx="30" fill="${botColorVar(id)}"/>
    <g fill="var(--app-bot-face)" stroke="var(--app-bot-face)" stroke-linecap="round">
      <circle cx="36" cy="44" r="6" stroke="none"/><circle cx="64" cy="44" r="6" stroke="none"/>
      ${brows}
      <path d="${botMouthPath(karma)}" fill="none" stroke-width="6"/>
    </g>
  </svg>`;
}
