// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { waitAtDoor } from './doors.js';
import { pitAt, placeAt } from './level.js';
import { fallIntoMeeting } from './meeting.js';
import { callElevator } from './elevator.js';
import { CHAIR_HEIGHT, GRAVITY, GROUND } from './rules.js';
import { startStairs } from './stairs.js';
import { findKeys } from './sure.js';
import { eatCake, touchThings } from './things.js';

const RUN_SPEED = 0.95;
const BUSY_SPEED = 0.5;
const DUCK_SPEED = 0.42;
const PHONE_COST = 0.012;

// On a wet floor he gets only this much nearer, each tick, to the speed he wants.
const WET_GRIP = 0.022;

const CHAIR_PUSH = 2.35;
const CHAIR_FRICTION = 0.9955;
const CHAIR_SLOWEST = 0.7;

const PIT_DEPTH = 14;
const CAKE_WEIGHT = 1.5;

export function newPlayer({ start, heading }) {
  return {
    x: start,
    y: GROUND, // his feet
    speedX: 0,
    speedY: 0,
    facing: heading,
    stride: 0,
    ducking: false,
    onPhone: false,
    chair: null,
    immune: 0, // ticks in which nobody can stop him
  };
}

/** The speed at which a jump starts. It is negative, because up is less. Tasks make it slower. */
export function jumpSpeed(weight) {
  return -2.32 + Math.min(4, weight) * 0.16;
}

export function movePlayer(game, keys, jump) {
  const { player } = game;
  if (player.immune > 0) player.immune--;

  if (player.chair) rideChair(game, jump);
  else walk(game, keys, jump);

  player.x = Math.max(game.leftWall + 6, Math.min(game.rightWall - 6, player.x));
  waitAtDoor(game, keys);
  if (Math.abs(player.speedX) > 0.05) player.stride += Math.abs(player.speedX);

  fall(game);
  if (game.mode === 'play') touchThings(game);
  if (game.mode === 'play') lookAround(game);
}

function walk(game, keys, jump) {
  const { player, level } = game;
  const standing = player.speedY === 0 && player.y >= GROUND;
  const busy = Boolean(keys.phone) && standing;
  const eating = busy && game.cake.held;
  const direction = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

  player.onPhone = busy && !eating && game.patience > 0;
  player.ducking = Boolean(keys.down) && standing && !player.onPhone;
  if (direction !== 0) player.facing = direction;
  if (player.onPhone) game.losePatience(PHONE_COST);
  if (eating) eatCake(game);

  if (standing) {
    let speed = RUN_SPEED;
    if (player.ducking) speed = DUCK_SPEED;
    else if (player.onPhone || eating) speed = BUSY_SPEED;

    const wet = level.wet && player.x > level.wet.from && player.x < level.wet.to;
    if (wet) player.speedX += (direction * speed - player.speedX) * WET_GRIP;
    else player.speedX = direction * speed;

    if (jump && !player.ducking) startJump(game);
  } else if (Math.abs(player.speedX) > 1) {
    // Only a chair goes this fast, and he keeps its speed when he jumps off.
    player.speedX = player.speedX * 0.996 + direction * 0.01;
  } else {
    player.speedX = direction * RUN_SPEED;
  }
  player.x += player.speedX;
}

function startJump(game) {
  const weight = game.tasks + (game.cake.held ? CAKE_WEIGHT : 0);
  game.player.speedY = jumpSpeed(weight);
  game.event(game.extensions.has('goose') ? 'honk' : 'jump');
}

function rideChair(game, jump) {
  const { player } = game;
  const { chair } = player;
  player.onPhone = false;
  player.ducking = false;

  chair.speed *= CHAIR_FRICTION;
  chair.x += chair.speed;
  player.x = chair.x;
  player.y = GROUND - CHAIR_HEIGHT;
  player.facing = Math.sign(chair.speed) || player.facing;

  if (jump) {
    player.chair = null;
    player.speedX = chair.speed;
    startJump(game);
  } else if (pitAt(game.level, chair.x)) {
    chair.gone = true;
    player.chair = null;
    player.speedX = chair.speed * 0.4;
    player.speedY = 0.3;
  } else if (Math.abs(chair.speed) < CHAIR_SLOWEST) {
    chair.speed = 0;
    player.chair = null;
    player.speedX = 0;
    player.y = GROUND;
  }
}

function fall(game) {
  const { player } = game;
  if (player.chair) return;
  const pit = pitAt(game.level, player.x);
  if (player.speedY === 0 && player.y >= GROUND && !pit) return;

  const before = player.y;
  player.speedY += GRAVITY;
  player.y += player.speedY;
  if (player.speedY <= 0) return;

  const chair = chairUnder(game, before);
  if (chair) {
    sit(game, chair);
  } else if (player.y >= GROUND && !pit && before < GROUND + 4) {
    player.y = GROUND;
    player.speedY = 0;
  } else {
    if (pit && player.y > GROUND) {
      player.x = Math.max(pit.x + 5, Math.min(pit.x + pit.width - 5, player.x));
    }
    if (player.y > GROUND + PIT_DEPTH) {
      player.y = GROUND + PIT_DEPTH;
      player.speedY = 0;
      fallIntoMeeting(game, pit);
    }
  }
}

/** The chair whose seat he passed on the way down in this tick. */
function chairUnder({ player, chairs }, before) {
  const seat = GROUND - CHAIR_HEIGHT;
  if (before > seat || player.y < seat) return undefined;
  return chairs.find((chair) => !chair.gone && Math.abs(chair.x - player.x) < 7);
}

function sit(game, chair) {
  const { player } = game;
  player.chair = chair;
  player.y = GROUND - CHAIR_HEIGHT;
  player.speedY = 0;
  chair.speed = player.facing * CHAIR_PUSH;
  game.event('chair');
}

/** Notices where he is: a new place, something to remark on, or the end of a floor. */
function lookAround(game) {
  const { level, player } = game;

  const place = placeAt(level, player.x);
  if (place !== game.place) {
    game.place = place;
    game.say(level.places[place].name, 130, 'place');
  }

  const remark = level.remarks[game.nextRemark];
  if (remark && (player.x - remark.x) * level.heading > 0) {
    if (!game.speech) game.say(remark.text, 170);
    game.nextRemark++;
  }

  if (level.heading > 0) lookForCar(game);
  else lookForDesk(game);
}

function lookForCar(game) {
  const { downstairs, level, player } = game;
  if (!downstairs && player.x >= level.elevator) {
    callElevator(game);
  } else if (player.x >= level.car) {
    player.x = level.car;
    player.y = GROUND;
    game.end('car');
  }
}

function lookForDesk(game) {
  const { downstairs, level, player } = game;
  if (downstairs && player.x <= level.lobby + 16) startStairs(game);
  else if (!downstairs && player.x <= level.desk) findKeys(game);
}
