import { STATES, GameStateManager } from './js/gameState.js';
import { Player } from './js/player.js';
import { WEAPONS, canAttack, performWeaponAttack } from './js/weapons.js';
import { spawnWave, maxWave } from './js/enemies.js';
import { InputController } from './js/input.js';
import { Renderer } from './js/renderer.js';
import { DialogueController, introDialogue } from './js/dialogue.js';
import { updateProjectiles, updateEffects } from './js/attacks.js';
import { AudioManager } from './js/audio.js';

const canvas = document.querySelector('#gameCanvas');
const renderer = new Renderer(canvas);
const input = new InputController(canvas);
const player = new Player();
const states = new GameStateManager();
const audio = new AudioManager();

const screens = {
  menu: document.querySelector('#menuScreen'),
  settings: document.querySelector('#settingsScreen'),
  dialogue: document.querySelector('#dialogueScreen'),
  weapon: document.querySelector('#weaponScreen'),
  gameOver: document.querySelector('#gameOverScreen'),
  exit: document.querySelector('#exitScreen'),
  ui: document.querySelector('#ui')
};

const ui = {
  healthFill: document.querySelector('#healthFill'),
  weaponName: document.querySelector('#weaponName'),
  waveText: document.querySelector('#waveText'),
  endTitle: document.querySelector('#endTitle'),
  endMessage: document.querySelector('#endMessage'),
  vibrationBtn: document.querySelector('#vibrationBtn'),
  musicBtn: document.querySelector('#musicBtn')
};

const dialogue = new DialogueController({
  screen: screens.dialogue,
  speakerEl: document.querySelector('#speakerName'),
  textEl: document.querySelector('#dialogueText'),
  portraitCanvas: document.querySelector('#portraitCanvas'),
  onComplete: () => showWeaponSelect()
});

let enemies = [];
let projectiles = [];
let effects = [];
let wave = 1;
let lastTime = performance.now();
let vibration = true;
let music = true;
let exited = false;

function resize() {
  renderer.resize();
}

window.addEventListener('resize', resize);
resize();

function showOnly(screenName) {
  for (const screen of Object.values(screens)) {
    screen.classList.add('hidden');
  }
  if (screenName) screens[screenName].classList.remove('hidden');
}

function showMenu() {
  exited = false;
  states.set(STATES.MENU);
  screens.ui.classList.add('hidden');
  showOnly('menu');
}

function showSettings() {
  states.set(STATES.SETTINGS);
  showOnly('settings');
}

function startIntro() {
  audio.ensure();
  if (music) audio.startMusic();
  states.set(STATES.DIALOGUE);
  showOnly(null);
  dialogue.start(introDialogue);
}

function showWeaponSelect() {
  states.set(STATES.WEAPON_SELECT);
  showOnly('weapon');
}

function startGame(weaponId) {
  audio.ensure();
  if (music) audio.startMusic();
  states.set(STATES.GAMEPLAY);
  showOnly(null);
  screens.ui.classList.remove('hidden');

  player.reset();
  player.setWeapon(WEAPONS[weaponId]);
  player.moveTo(window.innerWidth / 2, window.innerHeight / 2);

  wave = 1;
  enemies = spawnWave(wave, window.innerWidth, window.innerHeight);
  projectiles = [];
  effects = [];
  updateUI();
}

function endGame(victory) {
  states.set(victory ? STATES.VICTORY : STATES.GAME_OVER);
  screens.ui.classList.add('hidden');
  showOnly('gameOver');
  ui.endTitle.textContent = victory ? 'Victory' : 'Game Over';
  ui.endMessage.textContent = victory
    ? 'You cleared the prototype dungeon waves.'
    : 'The dungeon hit your cursor too many times.';
}

function exitGame() {
  exited = true;
  states.set(STATES.EXIT);
  screens.ui.classList.add('hidden');
  enemies = [];
  projectiles = [];
  effects = [];
  audio.stopMusic();
  showOnly('exit');
  window.close();
}

function updateUI() {
  ui.healthFill.style.width = `${Math.max(0, player.hp / player.maxHp * 100)}%`;
  ui.weaponName.textContent = player.weapon ? player.weapon.name : 'None';
  ui.waveText.textContent = String(wave);
}

function getClickedEnemy() {
  // Small direct-pick radius first, then the weapon module adds attack magnet / forgiveness.
  let best = null;
  let bestDist = Infinity;
  const directRadius = player.weapon ? Math.max(26, player.weapon.forgivenessRadius || 26) : 26;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    if (enemy.dead) continue;
    const dist = Math.hypot(enemy.x - input.mouse.x, enemy.y - input.mouse.y) - enemy.radius;
    if (dist <= directRadius && dist < bestDist) {
      best = enemy;
      bestDist = dist;
    }
  }

  return best;
}

function shake(amount) {
  if (vibration) renderer.hitShake(amount);
}

function handleAttackFeedback(result) {
  if (!result.attacked) return;
  audio.playWeapon(result.weaponId, result.crit);

  if (result.weaponId === 'sword') shake(result.crit ? 12 : 4);
  if (result.weaponId === 'axe' && result.hitCount > 0) shake(8 + Math.min(result.hitCount, 3) * 2);
  if (result.weaponId === 'hammer' && result.hitCount > 0) shake(13);
}

function onPlayerHit() {
  shake(14);
  audio.playHurt();
}

function updateGameplay(dt, now) {
  player.moveTo(input.mouse.x, input.mouse.y);

  if (input.consumeClick()) {
    const clickedEnemy = getClickedEnemy();
    const result = performWeaponAttack({
      player,
      enemies,
      target: clickedEnemy,
      effects,
      now
    });
    handleAttackFeedback(result);
  }

  const bounds = { width: window.innerWidth, height: window.innerHeight };
  for (const enemy of enemies) enemy.update(dt, player, projectiles, effects, bounds);

  enemies = enemies.filter(enemy => !enemy.dead);
  projectiles = updateProjectiles(projectiles, player, dt, now, bounds, onPlayerHit);
  effects = updateEffects(effects, player, dt, now, onPlayerHit);

  if (!player.alive) {
    endGame(false);
    return;
  }

  if (enemies.length === 0) {
    wave += 1;
    if (wave > maxWave()) {
      endGame(true);
      return;
    }
    enemies = spawnWave(wave, window.innerWidth, window.innerHeight);
    projectiles = [];
    effects.push({ type: 'shockwave', x: window.innerWidth / 2, y: window.innerHeight / 2, radius: 160, life: 500, maxLife: 500 });
    shake(7);
  }

  updateUI();
}

function loop(now) {
  const dt = Math.min(33, now - lastTime);
  lastTime = now;

  if (states.is(STATES.DIALOGUE)) {
    if (input.consumeClick() || input.consumeKey('Space')) dialogue.advance();
    dialogue.draw(dt);
  }

  if (states.is(STATES.GAMEPLAY)) {
    updateGameplay(dt, now);
  }

  const weaponReady = player.weapon ? canAttack(player, now) : false;
  renderer.draw({ player, enemies, projectiles, effects, weaponReady, screenShake: vibration });

  requestAnimationFrame(loop);
}

// Buttons

document.querySelector('#startBtn').addEventListener('click', startIntro);
document.querySelector('#settingsBtn').addEventListener('click', showSettings);
document.querySelector('#exitBtn').addEventListener('click', exitGame);
document.querySelector('#reopenBtn').addEventListener('click', showMenu);
document.querySelector('#backFromSettingsBtn').addEventListener('click', showMenu);
document.querySelector('#retryBtn').addEventListener('click', () => showWeaponSelect());
document.querySelector('#menuBtn').addEventListener('click', showMenu);

ui.vibrationBtn.addEventListener('click', () => {
  vibration = !vibration;
  ui.vibrationBtn.textContent = vibration ? 'On' : 'Off';
  ui.vibrationBtn.classList.toggle('off', !vibration);
});

ui.musicBtn.addEventListener('click', () => {
  audio.ensure();
  music = !music;
  ui.musicBtn.textContent = music ? 'On' : 'Off';
  ui.musicBtn.classList.toggle('off', !music);
  audio.setMusic(music);
});

for (const card of document.querySelectorAll('.weaponCard')) {
  card.addEventListener('click', () => startGame(card.dataset.weapon));
}

showMenu();
requestAnimationFrame(loop);
