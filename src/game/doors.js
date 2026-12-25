// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { popups } from '../../content/words.js';
import { enterCloset } from './closet.js';
import { GROUND } from './rules.js';

const REACH = 9;
export const READING_TICKS = 70;

/** A shut door stops him. Its reader wants him to hold still, and starts again if he doesn't. */
export function waitAtDoor(game, keys) {
  const { player, level } = game;
  const door = game.doors.find(({ open, x }) => !open && isAt(player, x, level.heading));
  game.waitingAt = door ?? null;
  if (!door) return;

  player.x = door.x - REACH * level.heading;
  player.speedX = 0;
  if (player.chair) {
    player.chair.speed = 0;
    player.chair = null;
    player.speedY = 0.1;
  }
  if (player.y < GROUND) return;

  if (door.dead) {
    enterCloset(game, door);
  } else if (keys.left || keys.right) {
    if (door.read > READING_TICKS / 3) {
      game.popUp(popups.readAgain, 'bad');
      game.event('again');
    }
    door.read = 0;
  } else {
    door.read++;
    if (door.read % 14 === 0) game.event('tick');
    if (door.read >= READING_TICKS) open(game, door);
  }
}

function isAt(player, x, heading) {
  const past = (player.x - x) * heading;
  return past >= -REACH && past < REACH;
}

function open(game, door) {
  door.open = true;
  game.waitingAt = null;
  game.popUp(popups.opened, 'good');
  game.event('ding');
}

/** Whether a shut door is in the way of somebody who would walk from one place to another. */
export function isDoorBetween({ doors }, from, to) {
  const left = Math.min(from, to) - 6;
  const right = Math.max(from, to) + 6;
  return doors.some(({ open, x }) => !open && x > left && x < right);
}
