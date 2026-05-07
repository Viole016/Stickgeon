export function updateProjectiles(projectiles, player, dt, now, bounds, onPlayerHit) {
  for (const projectile of projectiles) {
    projectile.x += projectile.vx * dt / 1000;
    projectile.y += projectile.vy * dt / 1000;
    projectile.life -= dt;

    const dist = Math.hypot(projectile.x - player.x, projectile.y - player.y);
    if (dist <= projectile.radius + player.radius) {
      if (player.hurt(projectile.damage, now)) onPlayerHit?.();
      projectile.life = 0;
    }

    if (projectile.x < -40 || projectile.x > bounds.width + 40 || projectile.y < -40 || projectile.y > bounds.height + 40) {
      projectile.life = 0;
    }
  }

  return projectiles.filter(projectile => projectile.life > 0);
}

export function updateEffects(effects, player, dt, now, onPlayerHit) {
  for (const effect of effects) {
    effect.life -= dt;

    const dangerous = effect.type === 'enemyShockwave' || effect.type === 'enemyExplosion';
    if (dangerous && !effect.hasHit && effect.life < effect.maxLife * 0.55) {
      const dist = Math.hypot(effect.x - player.x, effect.y - player.y);
      if (dist <= effect.radius + player.radius) {
        effect.hasHit = true;
        if (player.hurt(effect.damage, now)) onPlayerHit?.();
      }
    }
  }

  return effects.filter(effect => effect.life > 0);
}
