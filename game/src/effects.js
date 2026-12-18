/**
 * Visual effects manager: particles, floating combat text, screen shake, and hit flashes.
 */

export class EffectsManager {
  constructor() {
    this.particles = [];
    this.floaters = [];
    this.shake = 0;
    this.playerFlash = 0;
    this.opponentFlash = 0;
    this.arenaPulse = 0;
  }

  reset() {
    this.particles.length = 0;
    this.floaters.length = 0;
    this.shake = 0;
    this.playerFlash = 0;
    this.opponentFlash = 0;
    this.arenaPulse = 0;
  }

  spawnBurst(x, y, color, count = 18, speed = 220) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 2.5 + Math.random() * 3.5,
        color,
      });
    }
  }

  spawnFloater(x, y, text, color = '#ffffff', size = 22) {
    this.floaters.push({
      x,
      y,
      vy: -54,
      text,
      color,
      size,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  triggerShake(amount = 8) {
    this.shake = Math.max(this.shake, amount);
  }

  update(dt) {
    this.shake = Math.max(0, this.shake - dt * 28);
    this.playerFlash = Math.max(0, this.playerFlash - dt * 3.2);
    this.opponentFlash = Math.max(0, this.opponentFlash - dt * 3.2);
    this.arenaPulse = Math.max(0, this.arenaPulse - dt * 2.2);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.y += f.vy * dt;
      f.vy *= 0.96;
      f.life -= dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
  }
}
