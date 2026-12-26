// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { extensions as words } from '../../content/words.js';
import { findKeys } from './sure.js';

const VOLUNTEERED = 5;

// The cheat codes. While he pretends to be on the phone, he may as well dial something: hold the
// phone, and press these one after another. docs/extensions.md is the directory.
const extensions = {
  lunch: ['down', 'down', 'left', 'right'],
  goose: ['down', 'left', 'down', 'right'],
  energy: ['down', 'down', 'down', 'left'],
  shuttle: ['down', 'right', 'down', 'left'],
  volunteer: ['down', 'down', 'right', 'left'],
};

const LONGEST = 4;

/** Looks at every key that goes down while the phone is held, and forgets them when it's put away. */
export function dial(game, keys, pressed) {
  if (!keys.phone) {
    game.dialed = [];
    return;
  }
  for (const control of ['left', 'right', 'down', 'jump']) {
    if (pressed(control)) game.dialed.push(control);
  }
  game.dialed = game.dialed.slice(-LONGEST);

  const dialed = game.dialed.join();
  const name = Object.keys(extensions).find((one) => extensions[one].join() === dialed);
  if (name && game.mode === 'play') answer(game, name);
}

function answer(game, name) {
  game.dialed = [];
  game.extensions.add(name);
  game.say(words[name], 150, 'place');
  game.event('can');

  if (name === 'volunteer') {
    for (let task = 0; task < VOLUNTEERED; task++) game.addTask();
  } else if (name === 'shuttle') {
    if (game.level.heading > 0) game.end('car');
    else findKeys(game);
  }
}
