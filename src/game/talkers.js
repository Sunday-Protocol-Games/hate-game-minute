// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { popups } from '../../content/words.js';
import { startConversation } from './conversation.js';
import { isDoorBetween } from './doors.js';
import { GROUND } from './rules.js';

const NOTICES = 72;
const WALK_SPEED = 0.5;
const CAKE_SPEED = 0.62; // somebody has seen that he has cake
const PAIR_DISTANCE = 9;

/**
 * Everybody who wants a word. A walker comes to him, and can be jumped over. A leaner has an arm
 * across the hall, and can be ducked under. The goodbye is at the door, and can't be avoided.
 *
 * `state` is 'waiting', 'walking', 'paired' or 'done'.
 */
export function newTalker(kind, x) {
  return { kind, x, state: 'waiting', facing: -1, stride: 0, dazed: 0 };
}

export function moveTalkers(game) {
  for (const talker of game.talkers) {
    if (talker.state === 'paired' || talker.state === 'done') continue;
    if (talker.dazed > 0) {
      talker.dazed--;
      continue;
    }
    if (talker.x < game.leftWall || talker.x > game.rightWall) continue;

    const touching = isTouching(game, talker);
    if (talker.kind === 'walker') approach(game, talker);
    if (!touching) continue;

    if (game.player.chair && talker.kind !== 'goodbye') {
      talker.dazed = 200;
      game.event('spin');
    } else if (canStop(game.player, talker)) {
      stop(game, talker);
      break;
    }
  }
  pairOff(game);
}

function approach(game, talker) {
  const { level, player } = game;
  const distance = player.x - talker.x;
  if (talker.state === 'waiting' && Math.abs(distance) < NOTICES) talker.state = 'walking';
  if (talker.state !== 'walking' || player.onPhone) return;

  if (Math.abs(distance) > 2) talker.facing = Math.sign(distance);
  const next = talker.x + talker.facing * (game.cake.held ? CAKE_SPEED : WALK_SPEED);
  const rightmost = Math.min(level.goodbye - 16, game.rightWall - 30);
  const atPit = level.pits.some((pit) => next > pit.x - 5 && next < pit.x + pit.width + 5);
  if (atPit || isDoorBetween(game, talker.x, next)) return;
  if (next <= game.leftWall + 8 || next >= rightmost) return;
  talker.x = next;
  talker.stride += 0.5;
}

function isTouching({ extensions, level, player }, talker) {
  if (talker.kind === 'goodbye') return (player.x - talker.x) * level.heading > -9;
  if (extensions.has('goose')) return false;
  if (player.onPhone || player.immune > 0) return false;
  return Math.abs(player.x - talker.x) < (talker.kind === 'leaner' ? 5 : 6);
}

function canStop(player, talker) {
  if (talker.kind === 'walker') return player.y > GROUND - 19;
  if (talker.kind === 'leaner') return !player.ducking;
  return true;
}

function stop(game, talker) {
  const { level, player, talkers } = game;
  if (talker.kind === 'goodbye') {
    player.x = talker.x - 9 * level.heading;
    player.chair = null;
    player.facing = level.heading;
    startConversation(game, talker, level.words.atTheDoor[0]);
  } else {
    const isFixed = level.outage && !game.outage;
    const talks = isFixed ? level.words.fixedTalks : level.words.talks;
    startConversation(game, talker, talks[talkers.indexOf(talker) % talks.length]);
  }
}

/** Two walkers who meet have found each other, and are no longer his problem. */
function pairOff(game) {
  const looking = game.talkers.filter(
    (talker) => talker.state === 'walking' && !talker.dazed && talker !== game.conversation?.talker,
  );
  for (const [index, one] of looking.entries()) {
    for (const other of looking.slice(index + 1)) {
      if (one.state === 'paired' || other.state === 'paired') continue;
      if (Math.abs(one.x - other.x) >= PAIR_DISTANCE) continue;

      const middle = (one.x + other.x) / 2;
      one.facing = Math.sign(other.x - one.x) || 1;
      other.facing = -one.facing;
      one.x = middle - 5 * one.facing;
      other.x = middle - 5 * other.facing;
      one.state = 'paired';
      other.state = 'paired';
      game.pairs++;
      game.popUp(popups.pairedOff, 'good');
      game.event('pair');
    }
  }
}
