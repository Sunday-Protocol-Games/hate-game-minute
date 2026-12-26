// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { lines } from '../../content/words.js';
import { newTalker } from './talkers.js';
import { GROUND } from './rules.js';

const AT_DESK = 200;
const WALK_FROM = 150; // blocks before the car
const WALK_BACK = 125;
const SPEED = 0.95;
const BEHIND = 26;
const ASKING = 120;
const ANSWERING = 80;

/** He has his keys. From here on the player can only watch: this is the joke of the whole game. */
export function findKeys(game) {
  const { level, player } = game;
  Object.assign(player, { x: level.desk, y: GROUND, speedX: 0, speedY: 0, chair: null });
  Object.assign(player, { ducking: false, onPhone: false });
  game.downstairs = false;
  game.outage = false;
  game.mode = 'leaving';
  game.leaving = { scene: 'desk', ticks: AT_DESK, asker: null };
  game.popups = [];
  game.say(lines.keys, AT_DESK);
  game.event('free');
}

// Each scene goes on until it returns the name of the next one.
const scenes = {
  desk({ leaving, level, player }) {
    if (--leaving.ticks > 0) return 'desk';
    player.x = level.car - WALK_FROM;
    player.facing = 1;
    return 'toCar';
  },

  toCar(game) {
    const { leaving, level, player } = game;
    game.downstairs = true;
    walk(player, 1);
    if (player.x < level.car) return 'toCar';
    player.speedX = 0;
    leaving.asker = { ...newTalker('asker', player.x - 90), state: 'walking', facing: 1 };
    game.talkers.push(leaving.asker);
    return 'nearly';
  },

  nearly(game) {
    const { leaving, player } = game;
    walk(leaving.asker, 1);
    if (leaving.asker.x < player.x - BEHIND) return 'nearly';
    leaving.asker.state = 'waiting';
    leaving.ticks = ASKING;
    game.say(lines.asks, ASKING, 'other');
    game.event('talk');
    return 'asked';
  },

  asked(game) {
    const { leaving, player } = game;
    if (--leaving.ticks > 0) return 'asked';
    player.facing = -1;
    leaving.ticks = ANSWERING;
    game.say(lines.sure, ANSWERING + WALK_BACK);
    game.event('pause');
    return 'sure';
  },

  sure({ leaving }) {
    if (--leaving.ticks > 0) return 'sure';
    leaving.asker.state = 'walking';
    leaving.asker.facing = -1;
    return 'back';
  },

  back(game) {
    const { leaving, level, player } = game;
    walk(player, -1);
    walk(leaving.asker, -1);
    if (player.x < level.car - WALK_BACK) game.end('sure');
    return 'back';
  },
};

export function saySure(game) {
  const { leaving } = game;
  leaving.scene = scenes[leaving.scene](game);
}

function walk(somebody, direction) {
  somebody.speedX = SPEED * direction;
  somebody.x += somebody.speedX;
  somebody.stride += SPEED;
}
