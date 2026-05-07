export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shake = 0;
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  draw({ player, enemies, projectiles, effects, weaponReady, screenShake }) {
    const ctx = this.ctx;
    const width = window.innerWidth;
    const height = window.innerHeight;

    ctx.save();
    ctx.clearRect(0, 0, width, height);

    const shakeAmount = screenShake ? this.shake : 0;
    if (shakeAmount > 0.1) {
      ctx.translate((Math.random() - 0.5) * shakeAmount, (Math.random() - 0.5) * shakeAmount);
      this.shake *= 0.86;
    }

    this.drawDungeon(ctx, width, height);
    for (const effect of effects) this.drawEffect(ctx, effect);
    for (const projectile of projectiles) this.drawProjectile(ctx, projectile);
    for (const enemy of enemies) this.drawEnemy(ctx, enemy);
    this.drawWeaponCursor(ctx, player, weaponReady);

    ctx.restore();
  }

  hitShake(amount = 9) {
    this.shake = Math.max(this.shake, amount);
  }

  drawDungeon(ctx, width, height) {
    const gradient = ctx.createRadialGradient(width / 2, height / 2, 80, width / 2, height / 2, Math.max(width, height) * 0.75);
    gradient.addColorStop(0, '#292018');
    gradient.addColorStop(1, '#100c0a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const tile = 64;
    ctx.strokeStyle = 'rgba(219, 186, 118, 0.08)';
    ctx.lineWidth = 2;
    for (let x = 0; x < width; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(238, 203, 135, 0.35)';
    ctx.lineWidth = 8;
    ctx.strokeRect(26, 26, width - 52, height - 52);
  }

  drawEnemy(ctx, enemy) {
    if (enemy.dead) return;
    const { x, y, radius, type } = enemy;

    if (enemy.warning) {
      ctx.strokeStyle = 'rgba(255, 67, 67, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(enemy.warning.x1, enemy.warning.y1);
      ctx.lineTo(enemy.warning.x2, enemy.warning.y2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = enemyColor(type.id);
    ctx.strokeStyle = '#120c09';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (type.id === 'crawler') {
      ctx.strokeStyle = '#120c09';
      ctx.lineWidth = 3;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * radius * 0.6, radius * 0.15);
        ctx.lineTo(side * radius * 1.15, radius * 0.45);
        ctx.moveTo(side * radius * 0.55, -radius * 0.15);
        ctx.lineTo(side * radius * 1.05, -radius * 0.4);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#100b08';
    ctx.beginPath();
    ctx.arc(-radius * 0.35, -radius * 0.16, 3, 0, Math.PI * 2);
    ctx.arc(radius * 0.35, -radius * 0.16, 3, 0, Math.PI * 2);
    ctx.fill();

    if (type.id === 'shield') {
      ctx.strokeStyle = '#d8c58d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 2, radius + 5, Math.PI * 0.15, Math.PI * 1.85);
      ctx.stroke();
    }

    if (type.id === 'bomber') {
      ctx.strokeStyle = '#ffef99';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -radius - 2);
      ctx.lineTo(8, -radius - 16);
      ctx.stroke();
    }

    ctx.restore();

    const hpW = radius * 2.4;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(x - hpW / 2, y - radius - 15, hpW, 5);
    ctx.fillStyle = '#dc4444';
    ctx.fillRect(x - hpW / 2, y - radius - 15, hpW * Math.max(0, enemy.hp / enemy.maxHp), 5);
  }

  drawProjectile(ctx, projectile) {
    ctx.fillStyle = '#f25757';
    ctx.strokeStyle = '#210909';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  drawEffect(ctx, effect) {
    const t = effect.life / effect.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, t);

    if (effect.type === 'slash' || effect.type === 'crit') {
      ctx.strokeStyle = effect.type === 'crit' ? '#fff5a9' : '#e9ddc2';
      ctx.lineWidth = effect.type === 'crit' ? 8 : 5;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 32 * (1.2 - t), -0.6, 1.8);
      ctx.stroke();
      if (effect.type === 'crit') {
        ctx.fillStyle = 'rgba(255, 245, 169, 0.7)';
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 0.4 + (1 - t) * 2;
          ctx.beginPath();
          ctx.arc(effect.x + Math.cos(a) * 34, effect.y + Math.sin(a) * 34, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (effect.type === 'wave') {
      ctx.translate(effect.x, effect.y);
      ctx.rotate(effect.angle);
      ctx.strokeStyle = '#ded0af';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(60 + (1 - t) * 90, 0, 60, -0.7, 0.7);
      ctx.stroke();
    }

    if (effect.type === 'magnetLine') {
      ctx.strokeStyle = 'rgba(255, 241, 190, 0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.moveTo(effect.x1, effect.y1);
      ctx.lineTo(effect.x2, effect.y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (effect.type === 'shockwave' || effect.type === 'enemyShockwave' || effect.type === 'enemyExplosion') {
      const radius = effect.radius * (1.08 - t * 0.25);
      ctx.strokeStyle = effect.type === 'shockwave' ? '#e2d0b4' : '#ff6c4a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawWeaponCursor(ctx, player, ready) {
    const { x, y, weapon } = player;
    if (!weapon) return;

    const now = performance.now();
    const invincible = now < player.invincibleUntil;
    const hurtFlash = now < player.damageFlashUntil;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.68);
    ctx.globalAlpha = invincible ? 0.50 + Math.sin(now / 55) * 0.22 : 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = ready ? 'rgba(255, 229, 166, 0.4)' : 'transparent';
    ctx.shadowBlur = ready ? 8 : 0;

    if (weapon.id === 'sword') this.drawSword(ctx, ready);
    if (weapon.id === 'axe') this.drawAxe(ctx, ready);
    if (weapon.id === 'hammer') this.drawHammer(ctx, ready);

    ctx.restore();

    if (hurtFlash || invincible) {
      ctx.save();
      ctx.strokeStyle = hurtFlash ? 'rgba(255, 45, 45, 0.9)' : 'rgba(255, 238, 190, 0.5)';
      ctx.lineWidth = hurtFlash ? 4 : 3;
      ctx.beginPath();
      ctx.arc(x, y, player.radius + 11 + Math.sin(now / 18) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = ready ? 'rgba(255, 238, 190, 0.58)' : 'rgba(130, 120, 105, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, player.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawSword(ctx, ready) {
    const blade = ready ? '#f7f1dc' : '#827766';
    const edge = ready ? '#d0d8e4' : '#5f5b56';
    ctx.fillStyle = blade;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(8, -24);
    ctx.quadraticCurveTo(10, -31, 16, -36);
    ctx.quadraticCurveTo(8, -35, 2, -28);
    ctx.lineTo(-7, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-13, 18);
    ctx.lineTo(7, 8);
    ctx.stroke();

    ctx.strokeStyle = '#4a2f1d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-7, 25);
    ctx.lineTo(0, 14);
    ctx.stroke();
  }

  drawAxe(ctx, ready) {
    const handle = ready ? '#b87a3a' : '#71543a';
    const metal = ready ? '#dedbd2' : '#75716a';
    ctx.strokeStyle = handle;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-13, 22);
    ctx.lineTo(18, -26);
    ctx.stroke();

    ctx.fillStyle = metal;
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, -31);
    ctx.quadraticCurveTo(38, -29, 39, -10);
    ctx.quadraticCurveTo(26, -16, 17, -6);
    ctx.lineTo(3, -18);
    ctx.quadraticCurveTo(11, -21, 12, -31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  drawHammer(ctx, ready) {
    const handle = ready ? '#b8793a' : '#705237';
    const metal = ready ? '#cfc4ad' : '#736c61';
    ctx.strokeStyle = handle;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-12, 22);
    ctx.lineTo(17, -20);
    ctx.stroke();

    ctx.fillStyle = metal;
    ctx.strokeStyle = '#21160e';
    ctx.lineWidth = 3;
    roundRect(ctx, 8, -38, 35, 22, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, 12, -35, 25, 5, 3);
    ctx.fill();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function enemyColor(id) {
  if (id === 'grunt') return '#8fbb5b';
  if (id === 'crawler') return '#a4d47f';
  if (id === 'dasher') return '#d96b5f';
  if (id === 'spitter') return '#6aa8d9';
  if (id === 'shield') return '#b98f55';
  if (id === 'bomber') return '#a66bd9';
  return '#aaa';
}
