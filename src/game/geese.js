// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { lines } from '../../content/words.js';
import { GROUND } from './rules.js';

const SPEED = 0.55;
const SEES = 90;
const TERRITORY = 80;
const COST = 5;

export function newGoose(x) {
  return { x, home: x, facing: -1, stride: 0, dazed: 0 };
}

export function moveGeese(game) {
  const { player } = game;
  for (const goose of game.geese) {
    if (goose.dazed > 0) {
      goose.dazed--;
      continue;
    }

    const distance = player.x - goose.x;
    if (Math.abs(distance) < SEES) {
      goose.facing = Math.sign(distance) || 1;
      const next = goose.x + goose.facing * SPEED;
      goose.x = Math.max(goose.home - TERRITORY, Math.min(goose.home + TERRITORY, next));
      goose.stride += SPEED;
    }

    // A goose knows a goose.
    const safe = player.immune || game.extensions.has('goose');
    if (!safe && Math.abs(distance) < 7 && player.y > GROUND - 9) honk(game, goose);
  }
}

function honk(game, goose) {
  const { player } = game;
  goose.dazed = 150;
  player.immune = 100;
  player.speedX = -player.facing * 1.3;
  player.speedY = -1.5;
  game.loseSeconds(COST, 'goose');
  game.say(lines.honk, 90, 'other');
  game.event('honk');
}
