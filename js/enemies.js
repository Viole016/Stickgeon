export class Enemy {
  constructor(type, x, y, wave = 1) {
    this.type = scaleType(type, wave);
    this.baseType = type;
    this.wave = wave;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = this.type.radius;
    this.hp = this.type.hp;
    this.maxHp = this.type.hp;
    this.dead = false;
    this.attackTimer = this.type.attackDelay * (0.75 + Math.random() * 0.55);
    this.stateTimer = 0;
    this.warning = null;
  }

  takeDamage(amount) {
    this.hp -= amount;
    if (this.hp <= 0) this.dead = true;
  }

  update(dt, player, projectiles, effects, bounds) {
    if (this.dead) return;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;

    this.attackTimer -= dt;
    this.stateTimer -= dt;

    if (this.type.id === 'grunt') {
      this.x += nx * this.type.speed * dt / 1000;
      this.y += ny * this.type.speed * dt / 1000;
      if (this.attackTimer <= 0) {
        shoot(projectiles, this.x, this.y, nx, ny, this.type.projectileSpeed, 7, 7);
        this.attackTimer = this.type.attackDelay;
      }
    }

    if (this.type.id === 'crawler') {
      this.x += nx * this.type.speed * dt / 1000;
      this.y += ny * this.type.speed * dt / 1000;
      if (dist < this.radius + player.radius + 5) {
        effects.push({ type: 'enemyExplosion', x: this.x, y: this.y, radius: 55, damage: 7, hasHit: false, life: 220, maxLife: 220 });
        this.dead = true;
      }
    }

    if (this.type.id === 'dasher') {
      if (!this.warning && this.attackTimer <= 700 && this.attackTimer > 0) {
        this.warning = { x1: this.x, y1: this.y, x2: player.x, y2: player.y };
      }
      if (this.attackTimer <= 0) {
        this.vx = nx * this.type.dashSpeed;
        this.vy = ny * this.type.dashSpeed;
        this.stateTimer = 220;
        this.attackTimer = this.type.attackDelay;
        this.warning = null;
      }
      if (this.stateTimer > 0) {
        this.x += this.vx * dt / 1000;
        this.y += this.vy * dt / 1000;
      } else {
        this.x += nx * this.type.speed * dt / 1000;
        this.y += ny * this.type.speed * dt / 1000;
      }
    }

    if (this.type.id === 'spitter') {
      if (dist < 270) {
        this.x -= nx * this.type.speed * dt / 1000;
        this.y -= ny * this.type.speed * dt / 1000;
      } else if (dist > 380) {
        this.x += nx * this.type.speed * 0.45 * dt / 1000;
        this.y += ny * this.type.speed * 0.45 * dt / 1000;
      }
      if (this.attackTimer <= 0) {
        const base = Math.atan2(ny, nx);
        const spread = this.wave >= 3 ? [-0.24, 0, 0.24] : [0];
        for (const offset of spread) {
          shoot(projectiles, this.x, this.y, Math.cos(base + offset), Math.sin(base + offset), this.type.projectileSpeed, 7, 7);
        }
        this.attackTimer = this.type.attackDelay;
      }
    }

    if (this.type.id === 'shield') {
      this.x += nx * this.type.speed * dt / 1000;
      this.y += ny * this.type.speed * dt / 1000;
      if (this.attackTimer <= 0) {
        effects.push({ type: 'enemyShockwave', x: this.x, y: this.y, radius: 80, damage: 11, hasHit: false, life: 380, maxLife: 380 });
        this.attackTimer = this.type.attackDelay;
      }
    }

    if (this.type.id === 'bomber') {
      this.x += nx * this.type.speed * dt / 1000;
      this.y += ny * this.type.speed * dt / 1000;
      if (dist < 72 || this.attackTimer <= 0) {
        this.dead = true;
        effects.push({ type: 'enemyExplosion', x: this.x, y: this.y, radius: 100, damage: 17, hasHit: false, life: 420, maxLife: 420 });
      }
    }

    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(bounds.height - this.radius, this.y));
  }
}

function scaleType(type, wave) {
  const speedMult = 0.72 + wave * 0.10;
  const attackMult = Math.max(0.62, 1.25 - wave * 0.09);
  return {
    ...type,
    hp: Math.round(type.hp * (0.92 + wave * 0.08)),
    speed: type.speed * speedMult,
    dashSpeed: (type.dashSpeed || 520) * (0.82 + wave * 0.08),
    projectileSpeed: (type.projectileSpeed || 210) * (0.82 + wave * 0.08),
    attackDelay: type.attackDelay * attackMult
  };
}

function shoot(projectiles, x, y, nx, ny, speed, radius, damage) {
  projectiles.push({
    x,
    y,
    vx: nx * speed,
    vy: ny * speed,
    radius,
    damage,
    life: 4400
  });
}

export const ENEMY_TYPES = Object.freeze({
  grunt: { id: 'grunt', name: 'Dungeon Grunt', hp: 18, radius: 17, speed: 48, projectileSpeed: 185, attackDelay: 2100 },
  crawler: { id: 'crawler', name: 'Tiny Crawler', hp: 12, radius: 13, speed: 50, attackDelay: 9999 },
  dasher: { id: 'dasher', name: 'Dasher', hp: 22, radius: 15, speed: 62, dashSpeed: 510, attackDelay: 2700 },
  spitter: { id: 'spitter', name: 'Spitter', hp: 16, radius: 16, speed: 58, projectileSpeed: 220, attackDelay: 2200 },
  shield: { id: 'shield', name: 'Shield Bug', hp: 38, radius: 21, speed: 34, attackDelay: 3000 },
  bomber: { id: 'bomber', name: 'Bomber', hp: 14, radius: 18, speed: 76, attackDelay: 5400 }
});

const WAVE_TABLE = [
  null,
  ['grunt', 'grunt', 'grunt', 'crawler', 'crawler'],
  ['grunt', 'grunt', 'crawler', 'crawler', 'dasher', 'spitter'],
  ['grunt', 'crawler', 'dasher', 'dasher', 'spitter', 'spitter', 'shield'],
  ['grunt', 'dasher', 'spitter', 'shield', 'shield', 'bomber', 'crawler', 'crawler'],
  ['grunt', 'dasher', 'dasher', 'spitter', 'spitter', 'shield', 'bomber', 'bomber', 'crawler']
];

export function maxWave() {
  return WAVE_TABLE.length - 1;
}

export function spawnWave(wave, width, height) {
  const plan = WAVE_TABLE[Math.min(wave, WAVE_TABLE.length - 1)];
  const enemies = [];
  const margin = 90;
  const centerX = width / 2;
  const centerY = height / 2;

  for (let i = 0; i < plan.length; i++) {
    const type = ENEMY_TYPES[plan[i]];
    const angle = (Math.PI * 2 * i) / plan.length + Math.random() * 0.35;
    const radius = Math.min(width, height) * (0.34 + Math.random() * 0.08);
    let x = centerX + Math.cos(angle) * radius;
    let y = centerY + Math.sin(angle) * radius;
    x = Math.max(margin, Math.min(width - margin, x));
    y = Math.max(margin, Math.min(height - margin, y));
    enemies.push(new Enemy(type, x, y, wave));
  }

  return enemies;
}
