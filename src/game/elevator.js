// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { elevatorTalk, lines, popups } from '../../content/words.js';
import { startConversation } from './conversation.js';
import { GROUND } from './rules.js';

export const DOOR_TICKS = 230;
const PRESS_HELPS = 16;
const RUNNER_START = 175;
const RUNNER_SPEED = 0.98;
const TRIP_TICKS = 100;

/** The doors take their time, and somebody is running for them. */
export function callElevator(game) {
  const { level, player } = game;
  player.x = level.elevator;
  player.y = GROUND;
  player.speedX = 0;
  player.speedY = 0;
  player.chair = null;
  player.facing = -1;
  player.ducking = false;
  player.onPhone = false;
  game.mode = 'elevator';
  game.elevator = {
    doors: DOOR_TICKS,
    runner: level.elevator - RUNNER_START,
    shut: false,
    company: false,
    trip: 0,
  };
  game.event('talk');
}

export function waitForDoors(game, jump) {
  const { elevator, level } = game;
  if (elevator.shut) {
    elevator.trip--;
    if (elevator.trip <= 0) arriveInLobby(game);
    return;
  }

  if (jump) {
    elevator.doors -= PRESS_HELPS;
    game.event('nod');
  }
  elevator.doors--;
  elevator.runner += RUNNER_SPEED;

  if (elevator.doors <= 0) {
    elevator.shut = true;
    elevator.trip = TRIP_TICKS;
    game.say(lines.doors, 100);
    game.popUp(popups.gotAway, 'good');
    game.event('free');
  } else if (elevator.runner >= level.elevator - 9) {
    elevator.shut = true;
    elevator.company = true;
    const rider = {
      kind: 'rider',
      x: level.elevator - 12,
      state: 'waiting',
      facing: 1,
      stride: 0,
      dazed: 0,
    };
    startConversation(game, rider, elevatorTalk);
  }
}

export function arriveInLobby(game) {
  const { level, player } = game;
  game.elevator = null;
  game.mode = 'play';
  game.leftWall = level.lobby;
  player.x = level.lobby + 14;
  player.y = GROUND;
  player.facing = 1;
  player.immune = 60;
  // The snail takes the stairs. Nobody has seen it do so.
  game.snail = Math.max(game.snail, level.lobby - 120);
  game.event('ding');
}
