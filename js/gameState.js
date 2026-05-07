export const STATES = Object.freeze({
  MENU: 'MENU',
  SETTINGS: 'SETTINGS',
  DIALOGUE: 'DIALOGUE',
  WEAPON_SELECT: 'WEAPON_SELECT',
  GAMEPLAY: 'GAMEPLAY',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY',
  EXIT: 'EXIT'
});

export class GameStateManager {
  constructor() {
    this.state = STATES.MENU;
  }

  set(nextState) {
    this.state = nextState;
  }

  is(state) {
    return this.state === state;
  }
}
