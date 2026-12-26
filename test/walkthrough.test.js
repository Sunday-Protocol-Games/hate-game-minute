// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A guide that is wrong is worse than none, so docs/walkthrough.txt is checked against the game.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Game } from '../src/game/game.js';
import { wayBack, wayOut } from '../src/game/level.js';
import { TICKS_PER_SECOND } from '../src/game/rules.js';
import { clockOf, mapOf } from './guide.js';
import { expert } from './players.js';

const guide = readFileSync(new URL('../docs/walkthrough.txt', import.meta.url), 'utf8');
const [, out] = guide.split(/^ 6\. THE WAY OUT.*$/m);
const [thereText, backText] = out.split(/^ 7\. THE WAY BACK IN.*$/m);
const right = () => ({ right: true });

const quiet = { ...wayOut };
for (const kind of ['walkers', 'leaners', 'invitations', 'chairs', 'cans', 'geese']) {
  quiet[kind] = [];
}

for (const [level, text, name] of [
  [wayOut, thereText, 'the way out'],
  [wayBack, backText, 'the way back'],
]) {
  test(`the walkthrough has the right maps, and a good run's clock, for ${name}`, () => {
    const game = new Game(level);
    let place = -1;
    for (let tick = 0; !game.isOver; tick++) {
      if (game.place !== place) {
        place = game.place;
        const heading = level.places[place].name || 'YOUR DESK';
        const map = mapOf(level, place)
          .map((row) => `  ${row}`.trimEnd())
          .join('\n');
        const page = `  ${heading.padEnd(40)}${clockOf(game.seconds)}\n\n${map}\n`;
        assert.ok(text.includes(page), `the guide should have:\n${page}`);
      }
      game.step(expert(game, tick));
    }
    assert.ok(text.includes(`good run has ${clockOf(game.seconds)} left`), clockOf(game.seconds));
  });
}

test('four presses shut the elevator, and three do not', () => {
  for (const [presses, company] of [
    [3, true],
    [4, false],
  ]) {
    const game = new Game({ ...quiet, start: 1930 });
    while (game.mode !== 'elevator') game.step(right());
    for (let press = 0; press < presses; press++) {
      game.step({ jump: true });
      game.step();
    }
    while (!game.elevator?.shut) game.step();
    assert.equal(game.elevator.company, company);
  }
});

test('a meeting costs what it says, with nods and without', () => {
  const cost = (nods) => {
    const game = new Game(quiet);
    while (game.mode !== 'meeting') game.step(right());
    const before = game.ticksLeft;
    for (let tick = 0; game.mode === 'meeting'; tick++) {
      game.step({ jump: nods && game.meeting.item.jump === 'nod' && tick % 2 === 0 });
    }
    return Math.round((before - game.ticksLeft) / TICKS_PER_SECOND);
  };
  assert.equal(cost(true), 10);
  assert.equal(cost(false), 22);
});

test('the phone lasts about seven seconds', () => {
  const game = new Game({ ...quiet, pits: [] });
  while (game.patience > 0) game.step({ right: true, phone: true });
  assert.equal(Math.round(game.ticks / TICKS_PER_SECOND), 7);
});

test('the extensions in the walkthrough are the ones that he can dial', () => {
  const lines = guide.match(/^ +(?:(?:DOWN|LEFT|RIGHT) +){4}/gm);
  const dialed = new Set();
  for (const line of lines) {
    const game = new Game(quiet);
    game.step();
    for (const key of line.trim().toLowerCase().split(/ +/)) {
      game.step({ phone: true, [key]: true });
      game.step({ phone: true });
    }
    assert.equal(game.extensions.size, 1, line);
    for (const name of game.extensions) dialed.add(name);
  }
  assert.equal(dialed.size, 5);
});

test('the walkthrough is plain text, 79 columns wide', () => {
  for (const line of guide.split('\n')) {
    assert.ok(line.length <= 79, line);
    assert.match(line, /^[ -~]*$/);
  }
});
