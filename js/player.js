export class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.hp = 100;
    this.maxHp = 100;
    this.weapon = null;
    this.lastAttackAt = -9999;
    this.invincibleUntil = 0;
    this.damageFlashUntil = 0;
    this.radius = 10;
    this.iframeDuration = 1150;
  }

  reset() {
    this.hp = this.maxHp;
    this.lastAttackAt = -9999;
    this.invincibleUntil = 0;
    this.damageFlashUntil = 0;
  }

  setWeapon(weapon) {
    this.weapon = weapon;
  }

  moveTo(x, y) {
    this.x = x;
    this.y = y;
  }

  hurt(amount, now) {
    if (now < this.invincibleUntil) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invincibleUntil = now + this.iframeDuration;
    this.damageFlashUntil = now + 360;
    return true;
  }

  isInvincible(now) {
    return now < this.invincibleUntil;
  }

  get alive() {
    return this.hp > 0;
  }
}
