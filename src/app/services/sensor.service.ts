import { Service } from '@angular/core';
import { type Acceleration, Motion } from '@capacitor/motion';

// resting = ~9.8 m/s² (gravity); a firm shake goes well above 2.5 g
const SHAKE_THRESHOLD = 25;
const COOLDOWN_MS = 2000;
const HEADING_INTERVAL_MS = 100;

/**
 * Turns a 0–360° heading into a continuous angle close to the previous one,
 * so a CSS transition from 359° to 1° turns 2° instead of 358° the long way round.
 */
export function unwrapAngle(previous: number, heading: number): number {
  const delta = ((((heading - previous) % 360) + 540) % 360) - 180; // -180 … 180
  return previous + delta;
}

@Service()
export class SensorService {
  private lastShake = 0;
  private lastHeading = 0;

  /** True if this reading is a shake and the cooldown is over. */
  isShake(a: Acceleration, now: number): boolean {
    const force = Math.hypot(a.x, a.y, a.z);
    if (force < SHAKE_THRESHOLD || now - this.lastShake < COOLDOWN_MS) return false;
    this.lastShake = now;
    return true;
  }

  /** Calls onShake on every shake; returns a function that stops listening. */
  async watchShake(onShake: () => void): Promise<() => Promise<void>> {
    const handle = await Motion.addListener('accel', (event) => {
      if (this.isShake(event.accelerationIncludingGravity, Date.now())) onShake();
    });
    return () => handle.remove();
  }

  /** Compass heading in degrees (0 = north, 90 = east) from an orientation alpha, or null if unknown. */
  toHeading(alpha: number | null, now: number): number | null {
    if (alpha === null || now - this.lastHeading < HEADING_INTERVAL_MS) return null;
    this.lastHeading = now;
    // alpha counts counter-clockwise, a compass clockwise
    return (360 - alpha) % 360;
  }

  /** Calls onHeading with the device heading; returns a function that stops listening. */
  async watchHeading(onHeading: (heading: number) => void): Promise<() => Promise<void>> {
    const handle = (alpha: number | null) => {
      const heading = this.toHeading(alpha, Date.now());
      if (heading !== null) onHeading(heading);
    };

    // absolute = relative to real north (Android / Chrome); the normal event is often relative to the start position
    if ('ondeviceorientationabsolute' in window) {
      const listener = (e: DeviceOrientationEvent) => handle(e.alpha);
      window.addEventListener('deviceorientationabsolute', listener);
      return async () => window.removeEventListener('deviceorientationabsolute', listener);
    }
    const listener = await Motion.addListener('orientation', (e) => handle(e.alpha));
    return () => listener.remove();
  }
}
