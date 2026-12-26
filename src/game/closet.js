// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { lines, popups } from '../../content/words.js';

const TEN = 10;
const COUNT_TICKS = 40;
const KNOCK_AT = [2, 5, 8];
const KNOCK_TICKS = 70;
const SETTLE_TICKS = 25; // a jump that was meant for the hall does nothing in here

/**
 * The server closet. Turn it off, count to ten, turn it on. The counting goes by itself, and all he
 * has to do is nothing, while people knock. `step` is 'off', 'count' or 'on'.
 */
export function enterCloset(game, door) {
  const { player } = game;
  player.speedX = 0;
  player.onPhone = false;
  player.ducking = false;
  game.mode = 'closet';
  game.closet = { door, step: 'off', settle: SETTLE_TICKS, count: 0, ticks: 0, knock: null };
  game.say(lines.noBadge, 170);
  game.event('talk');
}

export function countToTen(game, jump) {
  const { closet } = game;
  if (closet.settle > 0) {
    closet.settle--;
    return;
  }

  if (closet.step === 'off' && jump) {
    closet.step = 'count';
    game.event('empty');
  } else if (closet.step === 'count') {
    if (jump) loseCount(game);
    else count(game);
  } else if (closet.step === 'on' && jump) {
    leaveCloset(game);
  }
}

function count(game) {
  const { closet, level } = game;
  if (closet.knock && --closet.knock.ticks <= 0) closet.knock = null;

  closet.ticks++;
  if (closet.ticks < COUNT_TICKS) return;
  closet.ticks = 0;
  closet.count++;
  game.event('nod');

  const knock = KNOCK_AT.indexOf(closet.count);
  if (knock >= 0) {
    closet.knock = { text: level.words.knocks[knock], ticks: KNOCK_TICKS };
    game.event('knock');
  }
  if (closet.count === TEN) {
    closet.step = 'on';
    closet.knock = null;
    game.event('pause');
  }
}

/** Whoever knocks has something for him, and then he has to begin at one. */
function loseCount(game) {
  const { closet } = game;
  if (closet.knock) game.addTask();
  game.popUp(popups.lostCount, 'bad');
  game.event('again');
  Object.assign(closet, { count: 0, ticks: 0, knock: null });
}

function leaveCloset(game) {
  game.closet.door.open = true;
  game.closet = null;
  game.outage = false;
  game.mode = 'play';
  game.player.immune = 60;
  game.popUp(popups.fixed, 'good');
  game.say(lines.fixed, 130);
  game.event('ding');
}
