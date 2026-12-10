import { Service } from '@angular/core';
import { type Acceleration, Motion } from '@capacitor/motion';

// resting = ~9.8 m/s² (gravity); a firm shake goes well above 2.5 g
const SHAKE_THRESHOLD = 25;
const COOLDOWN_MS = 2000;

@Service()
export class SensorService {
  private lastShake = 0;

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
}
