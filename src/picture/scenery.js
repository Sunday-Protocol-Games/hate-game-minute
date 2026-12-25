// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { screen as words } from '../../content/words.js';
import { colors } from '../../content/figures.js';
import { READING_TICKS } from '../game/doors.js';
import { GROUND } from '../game/rules.js';
import { BLACK, BRIGHT_GREEN, HOT_RED, ORANGE, YELLOW } from './colors.js';
import { WIDTH } from './pen.js';

const CEILING = 18;
const RAIL = 58; // where the wall changes color
const FLOOR_HEIGHT = 9;
const DARK = 'rgba(28, 4, 12, 0.55)'; // laid over the picture while the network is down

// Hell shows at the top of every wall. No human has mentioned it.
const ROCKS = [5, 9, 6, 12, 7, 4, 10, 6];

/**
 * How each kind of place looks. `every` is given a first distance, a gap, and something to draw
 * again and again: see `drawPlace`.
 */
const looks = {
  cubicles: {
    wall: ['#3a0e10', '#4c1414'],
    floor: ['#c07a3a', '#eaa860'],
    rock: '#5e1a18',
    furnish(pen, every) {
      every(20, 56, (x) => {
        pen.box(x, 31, 14, 13, ORANGE);
        pen.box(x + 6, 31, 2, 13, '#5e1a18');
        pen.box(x, 37, 14, 1, '#5e1a18');
      });
      every(0, 190, (x) => {
        pen.box(x, 62, 60, 25, '#3f7f86');
        pen.box(x, 62, 60, 3, '#7fc0c0');
        pen.box(x + 14, 65, 2, 22, '#2a5b61');
        pen.box(x + 44, 65, 2, 22, '#2a5b61');
      });
    },
  },

  breakRoom: {
    wall: ['#4a3a14', '#5c4a1c'],
    floor: ['#7a6a48', '#a8946a'],
    rock: '#6e5a24',
    furnish(pen, every) {
      every(18, 150, (x) => {
        // A refrigerator, with a note about the refrigerator
        pen.box(x, 44, 18, 43, '#8f9a94');
        pen.box(x, 60, 18, 1, '#8a8270');
        pen.box(x + 14, 50, 2, 6, '#8a8270');
        pen.box(x + 14, 64, 2, 8, '#8a8270');
        pen.box(x + 3, 49, 7, 6, '#e8b83a');
      });
      every(118, 170, (x) => {
        // A table, with a coffee maker
        pen.box(x, 70, 34, 3, '#8a5a34');
        pen.box(x + 2, 73, 2, 14, '#6e4526');
        pen.box(x + 30, 73, 2, 14, '#6e4526');
        pen.box(x + 6, 60, 8, 10, '#33303a');
        pen.box(x + 8, 65, 4, 4, '#7a4a26');
      });
    },
  },

  wetFloor: {
    wall: ['#1c2c3a', '#263c4c'],
    floor: ['#3f8fb0', '#9fe0f0'],
    rock: '#34526a',
    furnish(pen, every) {
      every(16, 88, (x) => {
        pen.box(x, 74, 9, 11, YELLOW);
        pen.box(x + 2, 72, 5, 2, YELLOW);
        pen.box(x - 1, 85, 11, 2, YELLOW);
        pen.box(x + 4, 76, 1, 4, '#1a0808');
        pen.box(x + 4, 82, 1, 1, '#1a0808');
        pen.box(x + 40, GROUND + 3, 14, 1, '#dff6ff');
        pen.box(x + 60, GROUND + 6, 8, 1, '#dff6ff');
      });
    },
  },

  lobby: {
    wall: ['#2e1a38', '#3c2448'],
    floor: ['#8a7a98', '#c0b0d0'],
    rock: '#54306a',
    furnish(pen, every) {
      every(40, 120, (x) => {
        pen.box(x, 18, 12, 69, '#6a4a80');
        pen.box(x - 2, 18, 16, 4, '#8a68a0');
        pen.box(x - 2, 82, 16, 5, '#8a68a0');
      });
      every(84, 240, (x) => {
        // A plant
        pen.box(x, 76, 8, 11, '#a8522a');
        pen.box(x + 3, 62, 2, 14, '#3a8a4a');
        pen.box(x - 3, 60, 7, 4, '#3a8a4a');
        pen.box(x + 4, 57, 7, 4, '#3a8a4a');
        pen.box(x - 1, 66, 5, 3, '#3a8a4a');
      });
    },
  },

  parkingLot: {
    wall: ['#1a0a18', '#2c0e14'],
    floor: ['#3a3438', '#5a5258'],
    furnish(pen, every) {
      every(60, 130, (x) => {
        pen.box(x, 34, 2, 53, '#5a5258');
        pen.box(x - 8, 32, 12, 3, '#8a8288');
        pen.box(x - 7, 35, 8, 2, '#ffe9a8');
      });
      every(96, 130, (x, position) => {
        const paint = ['#3f7f86', '#8a4a8a', '#a8522a'][Math.floor(position / 2) % 3];
        pen.box(x, 73, 34, 9, paint);
        pen.box(x + 6, 66, 20, 7, paint);
        pen.box(x + 9, 68, 6, 5, BLACK);
        pen.box(x + 18, 68, 6, 5, BLACK);
        drawWheels(pen, x + 4, x + 24);
      });
    },
  },
};

export function drawScenery(pen, camera, game) {
  const { level } = game;
  for (const [index, place] of level.places.entries()) {
    const to = level.places[index + 1]?.from ?? level.length;
    if (camera.sees(place.from, to - place.from)) drawPlace(pen, camera, game, place, to);
  }
  drawFurnace(pen, camera, game);
  for (const x of level.leaners) drawDoorway(pen, camera, x);
  drawExit(pen, camera, level.exit);
  drawCar(pen, camera, level.car);
  if (level.heading < 0) drawWayBack(pen, camera, game);
  if (game.outage && !game.downstairs) pen.box(0, CEILING, WIDTH, 96 - CEILING, DARK);
  for (const pit of level.pits) drawPit(pen, camera, pit);
}

/** What he only meets on the way back: the stairs, the doors that are shut, and his desk. */
function drawWayBack(pen, camera, game) {
  const { doors, level } = game;
  if (camera.sees(level.lobby, 30)) {
    const x = camera.toScreen(level.lobby);
    pen.box(x + 2, 46, 24, 41, '#8a5a34');
    pen.box(x + 5, 49, 18, 38, BLACK);
    pen.box(x, 36, 28, 8, '#1f6b3a');
    pen.text(words.stairs, x + 3, 38, '#eafff0');
  }
  for (const door of doors) drawBadgeDoor(pen, camera, door);
  if (camera.sees(0, 40)) drawDesk(pen, camera);
}

function drawBadgeDoor(pen, camera, { dead, open, read, x: position }) {
  if (!camera.sees(position - 4, 24)) return;
  const x = camera.toScreen(position);
  pen.box(x - 4, CEILING, 8, 14, '#8f9a94');
  if (!open) pen.box(x - 3, 32, 6, 55, '#a09888');
  pen.box(x + 5, 44, 8, 11, BLACK);
  const lights = Math.floor((read / READING_TICKS) * 4);
  for (let light = 0; light < 4; light++) {
    const isLit = open || light < lights;
    pen.box(x + 6 + (light % 2) * 4, 46 + Math.floor(light / 2) * 4, 2, 2, lightColor(isLit, dead));
  }
}

function lightColor(isLit, isDead) {
  if (isLit) return BRIGHT_GREEN;
  return isDead ? '#4a4440' : HOT_RED;
}

function drawDesk(pen, camera) {
  const x = camera.toScreen(4);
  pen.box(x, 72, 32, 3, '#8a5a34');
  pen.box(x + 2, 75, 2, 12, '#6e4526');
  pen.box(x + 28, 75, 2, 12, '#6e4526');
  pen.box(x + 3, 53, 24, 17, '#c9b79c');
  pen.box(x + 5, 55, 20, 12, '#1c2c5a');
  pen.box(x + 7, 63, 16, 2, '#4a5a8a');
  pen.box(x + 7, 63, 15, 2, BRIGHT_GREEN);
}

function drawPlace(pen, camera, game, place, to) {
  const look = looks[place.look];
  const left = Math.max(0, camera.toScreen(place.from));
  const width = Math.min(WIDTH, camera.toScreen(to)) - left;
  pen.box(left, CEILING, width, GROUND - CEILING, look.wall[0]);
  pen.box(left, RAIL, width, GROUND - RAIL, look.wall[1]);
  pen.box(left, GROUND, width, FLOOR_HEIGHT, look.floor[0]);
  pen.box(left, GROUND, width, 2, look.floor[1]);

  if (place.look === 'parkingLot') drawFire(pen, camera, game.ticks, place.from);
  else drawRocks(pen, camera, place.from, to, look.rock);

  look.furnish(pen, (first, gap, draw) => {
    for (let x = place.from + first; x < to - 12; x += gap) {
      if (camera.sees(x - 20, 70)) draw(camera.toScreen(x), x);
    }
  });
}

function drawRocks(pen, camera, from, to, color) {
  const end = Math.min(to, camera.left + WIDTH);
  for (let index = Math.floor(Math.max(from, camera.left) / 8); index * 8 < end; index++) {
    pen.box(camera.toScreen(index * 8), CEILING, 8, ROCKS[index % 8], color);
  }
}

/** Outside, there is no ceiling to hide it, and all of Hell is on the horizon. */
function drawFire(pen, camera, ticks, from) {
  const left = Math.max(0, camera.toScreen(from));
  for (let index = Math.floor(camera.left / 10); index * 10 < camera.left + WIDTH; index++) {
    if (index * 10 < from) continue;
    const x = camera.toScreen(index * 10);
    const height = ROCKS[index % 8] + ((Math.floor(ticks / 16) + index) % 3);
    pen.box(x, RAIL - height, 10, height, '#c8401f');
    pen.box(x + 3, RAIL - height + 4, 4, Math.max(1, height - 4), ORANGE);
  }
  pen.box(left, RAIL, WIDTH - left, GROUND - RAIL, '#241418');
}

function drawFurnace(pen, camera, { level, ticks }) {
  if (!camera.sees(level.furnace, 30)) return;
  const x = camera.toScreen(level.furnace);
  const flicker = Math.floor(ticks / 16) % 3;
  pen.box(x, 48, 28, 39, '#33303a');
  pen.box(x + 11, 18, 6, 30, '#33303a');
  pen.box(x + 5, 64, 18, 14, BLACK);
  pen.box(x + 7, 71 - flicker, 14, 7 + flicker, ORANGE);
  pen.box(x + 10, 73, 8, 5, YELLOW);
}

function drawDoorway(pen, camera, position) {
  if (!camera.sees(position - 8, 24)) return;
  const x = camera.toScreen(position);
  pen.box(x - 8, 18, 5, 69, '#8a5a34');
  pen.box(x + 9, 18, 5, 69, '#8a5a34');
  pen.box(x - 8, 52, 22, 5, '#8a5a34');
  pen.box(x - 3, 18, 12, 34, '#5e1a18');
}

function drawExit(pen, camera, position) {
  if (!camera.sees(position - 14, 26)) return;
  const x = camera.toScreen(position);
  pen.box(x - 14, 50, 20, 37, '#8a5a34');
  pen.box(x - 11, 53, 14, 34, '#241418');
  pen.box(x - 14, 40, 20, 8, '#1f6b3a');
  pen.text(words.exit, x - 12, 42, '#eafff0');
}

function drawCar(pen, camera, position) {
  if (!camera.sees(position - 6, 46)) return;
  const x = camera.toScreen(position) + 4;
  pen.box(x, 72, 38, 10, '#e8b83a');
  pen.box(x + 7, 64, 22, 8, '#e8b83a');
  pen.box(x + 10, 66, 7, 6, BLACK);
  pen.box(x + 20, 66, 7, 6, BLACK);
  drawWheels(pen, x + 5, x + 27);
  pen.box(x, 75, 3, 2, '#fff4e0');
}

function drawWheels(pen, back, front) {
  pen.box(back, 81, 6, 6, '#0c0808');
  pen.box(front, 81, 6, 6, '#0c0808');
}

/** A pit is a meeting, seen from above: heads around a table. */
function drawPit(pen, camera, pit) {
  if (!camera.sees(pit.x, pit.width)) return;
  const x = camera.toScreen(pit.x);
  pen.box(x, GROUND, pit.width, FLOOR_HEIGHT, '#241016');
  for (let offset = 5; offset < pit.width - 6; offset += 9) {
    pen.box(x + offset, 90, 4, 4, colors.D);
    pen.box(x + offset, 89, 1, 1, colors.O);
    pen.box(x + offset + 3, 89, 1, 1, colors.O);
  }
  pen.box(x + 3, 94, pit.width - 6, 2, colors.P);
}
