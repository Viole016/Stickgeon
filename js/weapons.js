export const WEAPONS = Object.freeze({
  sword: {
    id: 'sword',
    name: 'Sword',
    icon: '🗡️',
    damage: 8,
    cooldown: 280,
    critChance: 0.28,
    critMultiplier: 2,
    cursorLength: 34,
    magnetRadius: 74,
    forgivenessRadius: 34
  },
  axe: {
    id: 'axe',
    name: 'Axe',
    icon: '🪓',
    damage: 12,
    cooldown: 560,
    waveRange: 185,
    waveWidth: 120,
    cursorLength: 36,
    magnetRadius: 98,
    aimAssistRange: 230
  },
  hammer: {
    id: 'hammer',
    name: 'Hammer',
    icon: '🔨',
    damage: 16,
    cooldown: 880,
    aoeRadius: 105,
    cursorLength: 34,
    magnetRadius: 96
  }
});

const DEFAULT_SWING_ANGLE = -0.68;

export function canAttack(player, now) {
  return player.weapon && now - player.lastAttackAt >= player.weapon.cooldown;
}

function findNearestEnemy(enemies, x, y, radius) {
  let best = null;
  let bestDist = Infinity;

  for (const enemy of enemies) {
    if (enemy.dead) continue;
    const dist = Math.hypot(enemy.x - x, enemy.y - y) - enemy.radius;
    if (dist <= radius && dist < bestDist) {
      best = enemy;
      bestDist = dist;
    }
  }

  return best;
}

function damageEnemy(enemy, amount) {
  enemy.takeDamage(amount);
  return true;
}

export function performWeaponAttack({ player, enemies, target, effects, now }) {
  if (!player.weapon || !canAttack(player, now)) {
    return { attacked: false, hitCount: 0, crit: false, weaponId: player.weapon?.id };
  }

  player.lastAttackAt = now;
  const weapon = player.weapon;
  const lockTarget = target && !target.dead
    ? target
    : findNearestEnemy(enemies, player.x, player.y, weapon.magnetRadius || 72);

  if (weapon.id === 'sword') {
    const targetEnemy = lockTarget;
    const crit = Math.random() < weapon.critChance;

    if (targetEnemy) {
      damageEnemy(targetEnemy, weapon.damage * (crit ? weapon.critMultiplier : 1));
      effects.push({ type: crit ? 'crit' : 'slash', x: targetEnemy.x, y: targetEnemy.y, life: 220, maxLife: 220 });
      effects.push({ type: 'magnetLine', x1: player.x, y1: player.y, x2: targetEnemy.x, y2: targetEnemy.y, life: 120, maxLife: 120 });
      return { attacked: true, hitCount: 1, crit, weaponId: weapon.id };
    }

    const whiffX = player.x + Math.cos(DEFAULT_SWING_ANGLE) * 38;
    const whiffY = player.y + Math.sin(DEFAULT_SWING_ANGLE) * 38;
    effects.push({ type: 'slash', x: whiffX, y: whiffY, life: 160, maxLife: 160 });
    return { attacked: true, hitCount: 0, crit: false, weaponId: weapon.id };
  }

  if (weapon.id === 'axe') {
    const aimTarget = lockTarget || findNearestEnemy(enemies, player.x, player.y, weapon.aimAssistRange || 210);
    const angle = aimTarget ? Math.atan2(aimTarget.y - player.y, aimTarget.x - player.x) : DEFAULT_SWING_ANGLE;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    let hitCount = 0;

    for (const enemy of enemies) {
      if (enemy.dead) continue;
      const ex = enemy.x - player.x;
      const ey = enemy.y - player.y;
      const forward = ex * nx + ey * ny;
      const side = Math.abs(ex * -ny + ey * nx);
      const closeToCursor = Math.hypot(enemy.x - player.x, enemy.y - player.y) <= weapon.magnetRadius + enemy.radius;
      const inWave = forward > -enemy.radius && forward < weapon.waveRange + enemy.radius && side < weapon.waveWidth + enemy.radius;

      if (closeToCursor || inWave) {
        damageEnemy(enemy, weapon.damage);
        hitCount += 1;
      }
    }

    effects.push({ type: 'wave', x: player.x, y: player.y, angle, life: 260, maxLife: 260 });
    if (aimTarget) effects.push({ type: 'magnetLine', x1: player.x, y1: player.y, x2: aimTarget.x, y2: aimTarget.y, life: 130, maxLife: 130 });
    return { attacked: true, hitCount, crit: false, weaponId: weapon.id };
  }

  if (weapon.id === 'hammer') {
    const center = lockTarget || { x: player.x, y: player.y };
    let hitCount = 0;

    for (const enemy of enemies) {
      if (enemy.dead) continue;
      const dist = Math.hypot(enemy.x - center.x, enemy.y - center.y);
      const cursorDist = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (dist <= weapon.aoeRadius + enemy.radius || cursorDist <= weapon.magnetRadius + enemy.radius) {
        damageEnemy(enemy, weapon.damage);
        hitCount += 1;
      }
    }

    effects.push({ type: 'shockwave', x: center.x, y: center.y, radius: weapon.aoeRadius, life: 330, maxLife: 330 });
    if (lockTarget) effects.push({ type: 'magnetLine', x1: player.x, y1: player.y, x2: lockTarget.x, y2: lockTarget.y, life: 140, maxLife: 140 });
    return { attacked: true, hitCount, crit: false, weaponId: weapon.id };
  }

  return { attacked: false, hitCount: 0, crit: false, weaponId: weapon.id };
}
