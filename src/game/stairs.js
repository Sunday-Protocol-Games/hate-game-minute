// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { lines } from '../../content/words.js';
import { GROUND } from './rules.js';

export const STAIRS = 12;
const TICKS_PER_STAIR = 50;

/** He goes up by himself, slowly. Each jump is another stair. */
export function startStairs(game) {
  const { player } = game;
  player.speedX = 0;
  player.speedY = 0;
  player.y = GROUND;
  player.chair = null;
  player.onPhone = false;
  player.ducking = false;
  game.mode = 'stairs';
  game.stairs = { climbed: 0, ticks: 0 };
  game.say(lines.noElevator, 150);
  game.event('talk');
}

export function climbStairs(game, jump) {
  const { stairs } = game;
  stairs.ticks++;
  if (jump || stairs.ticks >= TICKS_PER_STAIR) {
    stairs.climbed++;
    stairs.ticks = 0;
    game.event('nod');
  }
  if (stairs.climbed >= STAIRS) arriveUpstairs(game);
}

function arriveUpstairs(game) {
  const { level, player } = game;
  game.stairs = null;
  game.mode = 'play';
  game.downstairs = false;
  player.x = level.elevator;
  player.facing = level.heading;
  player.immune = 60;
  game.say(lines.upstairs, 130);
  game.event('free');
}
