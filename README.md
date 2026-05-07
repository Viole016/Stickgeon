# Stickgeon

A browser-based fantasy dungeon click-dodging prototype.

## Core idea

- The mouse cursor is the player.
- The selected weapon changes the custom cursor drawing and attack behavior.
- Enemies attack the cursor.
- Stickman appears only for dialogue scenes.
- Art is procedural, so no drawings are required yet.

## How to run

Because this project uses JavaScript modules, run it from a local server instead of opening `index.html` directly.

### Option 1: Python

```bash
cd stick-rogue
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

### Option 2: VS Code

Install the Live Server extension, right-click `index.html`, and choose **Open with Live Server**.

## Controls

- Move mouse: dodge enemy attacks
- Click enemy: attack
- Space / Click during dialogue: continue dialogue

## Settings

- Vibration: toggles screen shake feedback.
- Music: toggles generated background music.

## Weapons

### Sword
Fast single-target attacks with critical chance.

### Axe
Medium-speed attack that creates a frontal slash wave.

### Hammer
Slow attack that creates an area shockwave around the clicked enemy.

## Enemy wave balance

Wave 1 now starts with only 5 easier enemies: slow grunts and tiny crawlers. Later waves introduce dashers, spitters, shield enemies, and bombers with slightly faster attacks.

## Enemy types

1. Dungeon Grunt - moves slowly and shoots single projectiles.
2. Tiny Crawler - weak contact enemy, used early.
3. Dasher - warns with a red line, then dashes.
4. Spitter - fires projectiles, gaining spread shots later.
5. Shield Bug - tank enemy with shockwave attack.
6. Bomber - approaches and explodes.

## Current prototype scope

- Stickgeon main menu
- Settings card with vibration and music toggles
- Exit flow
- Intro dialogue with animated stickman
- Weapon selection
- Five balanced waves
- Health system
- Procedural music and SFX
- Cursor damage flash
- Game over and victory screens

## Update notes

- Added longer invulnerability frames after the cursor takes damage. While the cursor flashes, incoming damage is ignored.
- Attacks are no longer strict hover-only hits. Each weapon has a small attack-magnet radius, so near misses can still connect.
- Sword snaps to the nearest nearby enemy.
- Axe can swing freely and uses aim assist for its wave.
- Hammer can slam freely and uses nearby enemies as the center for its AoE when possible.
