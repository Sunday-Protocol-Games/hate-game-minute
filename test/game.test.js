// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import test from 'node:test';
import { lines, popups } from '../content/words.js';
import { Game } from '../src/game/game.js';
import { wayBack, wayOut } from '../src/game/level.js';
import { jumpSpeed } from '../src/game/player.js';
import { FULL_PATIENCE, GRAVITY, GROUND, TIME_LIMIT } from '../src/game/rules.js';
import { beginner, cat, expert, play } from './players.js';

const right = () => ({ right: true });
const left = () => ({ left: true });
const nothing = () => ({});

/** The same office on a day when nobody else came in. */
const emptyOffice = {
  ...wayOut,
  walkers: [],
  leaners: [],
  invitations: [],
  chairs: [],
  cans: [],
  geese: [],
  pits: [],
  cake: 0,
};

const emptyWayBack = { ...wayBack };
for (const name of ['walkers', 'leaners', 'invitations', 'chairs', 'cans', 'geese', 'pits']) {
  emptyWayBack[name] = [];
}

function stepUntil(game, isDone, player = nothing) {
  for (let tick = 0; !isDone(game); tick++) {
    assert.ok(tick < 5000, 'it never happened');
    game.step(player(game, tick));
  }
}

function caughtByWalker() {
  const game = new Game({ ...emptyOffice, walkers: [90] });
  stepUntil(game, () => game.mode === 'talk', right);
  return game;
}

test('somebody who knows how gets to the car, and then to the keys', (t) => {
  for (const [level, ending] of [
    [wayOut, 'car'],
    [wayBack, 'sure'],
  ]) {
    const game = play(new Game(level), expert);
    t.diagnostic(`${ending}: ${game.seconds} seconds to spare`);
    assert.equal(game.mode, ending);
  }
});

test('somebody new often gets there, and often does not', (t) => {
  for (const level of [wayOut, wayBack]) {
    const games = Array.from({ length: 200 }, (_, seed) =>
      play(new Game(level), beginner(seed + 1)),
    );
    const won = games.filter((game) => game.mode !== 'drinks').length;
    t.diagnostic(`${won} of ${games.length} beginners got ${level.heading > 0 ? 'out' : 'back'}`);
    assert.ok(won > 40 && won < 190);
  }
});

test('doing nothing ends in drinks, when the clock says so', () => {
  const game = play(new Game(), nothing);
  assert.equal(game.mode, 'drinks');
  assert.equal(game.seconds, 0);
  assert.ok(Math.abs(game.ticks - TIME_LIMIT) < 130);
});

test('a cat on the keyboard always finishes, and never leaves the building by the floor', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const level = seed % 2 ? wayOut : wayBack;
    const typing = cat(seed, level.heading);
    const game = play(new Game(level), (current, tick) => {
      const { x, y } = current.player;
      assert.ok(x >= 0 && x <= wayOut.length && y <= GROUND + 15, `at ${x}, ${y}`);
      assert.ok(current.patience >= 0 && current.patience <= FULL_PATIENCE);
      return typing(current, tick);
    });
    assert.ok(game.isOver);
  }
});

test('lost time is shown when it is lost, counted at the end, and never stops him', () => {
  const game = new Game({ ...emptyOffice, invitations: [200] });
  stepUntil(game, () => game.player.x >= 170, right);
  game.invitations[0] = { x: game.player.x + 4, y: 70, state: 'falling' };
  const { ticksLeft } = game;
  const { x } = game.player;

  stepUntil(game, () => game.events.includes('hit'), right);
  assert.equal(game.popups.at(-1).text, popups.seconds(5));
  for (let tick = 0; tick < 20; tick++) game.step({ right: true });
  assert.equal(game.lost.invitations, 300);
  assert.ok(ticksLeft - game.ticksLeft > 300);
  assert.ok(game.player.x - x > 18);
});

test('"anyway" works at a pause', () => {
  const game = caughtByWalker();
  stepUntil(game, () => game.conversation.pausing);
  game.step({ jump: true });
  assert.equal(game.mode, 'play');
  assert.equal(game.tasks, 0);
});

test('"anyway" also works just before a pause', () => {
  const game = caughtByWalker();
  stepUntil(game, () => game.conversation.ticks <= 8);
  game.step({ jump: true });
  assert.equal(game.mode, 'play');
});

test('interrupting in the middle of a sentence makes them start again', () => {
  const game = caughtByWalker();
  for (let tick = 0; tick < 20; tick++) game.step();
  game.step({ jump: true });
  assert.equal(game.mode, 'talk');
  assert.ok(game.conversation.text.startsWith(lines.asIWasSaying));
});

test('with no patience left, all he can say is "sure"', () => {
  const game = caughtByWalker();
  game.patience = 0;
  stepUntil(game, () => game.conversation.pausing);
  game.step({ jump: true });
  assert.equal(game.speech.text, lines.sure);
  assert.equal(game.tasks, 1);
});

test('a talk wears patience down, and a can brings some back', () => {
  const game = caughtByWalker();
  for (let tick = 0; tick < 60; tick++) game.step();
  assert.ok(game.patience < FULL_PATIENCE - 0.1);

  const thirsty = new Game({ ...emptyOffice, cans: [60] });
  thirsty.patience = 0;
  stepUntil(thirsty, () => thirsty.cans[0].gone, right);
  assert.equal(thirsty.patience, 2);
});

test('two talkers who meet talk to each other, for good', () => {
  const game = new Game({ ...emptyOffice, walkers: [100, 150] });
  game.player.x = 125;
  game.player.immune = 999;
  stepUntil(game, () => game.pairs === 1);
  game.player.immune = 0;
  for (let tick = 0; tick < 200; tick++) game.step();
  assert.equal(game.mode, 'play');
});

test('pressing the button shuts the elevator in time, and waiting politely does not', () => {
  const press = (game, tick) => ({ jump: tick % 10 === 0 });
  for (const [player, company] of [
    [press, false],
    [nothing, true],
  ]) {
    const game = new Game(emptyOffice);
    game.player.x = wayOut.elevator - 20;
    stepUntil(game, () => game.mode === 'elevator', right);
    stepUntil(game, () => game.elevator.shut, player);
    assert.equal(game.elevator.company, company);
    stepUntil(game, () => game.mode === 'play');
    assert.ok(game.player.x > wayOut.lobby);
  }
});

test('the goodbye takes four goodbyes', () => {
  const game = new Game(emptyOffice);
  game.downstairs = true;
  game.player.x = wayOut.goodbye - 40;
  stepUntil(game, () => game.mode === 'talk', right);
  for (let goodbye = 1; goodbye <= 4; goodbye++) {
    assert.equal(game.mode, 'talk', `before goodbye ${goodbye}`);
    stepUntil(game, () => game.conversation.pausing);
    game.step({ jump: true });
  }
  assert.equal(game.mode, 'play');
});

test('the wide pit needs the chair, and the narrow ones do not, even with a pile of work', () => {
  const ticksInAir = (weight) => {
    let speed = jumpSpeed(weight);
    let height = 0;
    let ticks = 0;
    do {
      speed += GRAVITY;
      height += speed;
      ticks++;
    } while (height < 0);
    return ticks;
  };
  const [, wide, narrow] = wayOut.pits;
  const onFoot = 0.95;
  const onChair = 1.9;
  assert.ok(ticksInAir(0) * onFoot < wide.width - 4);
  assert.ok(ticksInAir(0) * onChair > wide.width);
  assert.ok(ticksInAir(2) * onFoot > narrow.width - 4);
});

/** Presses the keys of an extension, one at a time, with the phone held. */
function dial(game, ...keys) {
  game.step();
  for (const key of keys) {
    game.step({ phone: true, [key]: true });
    game.step({ phone: true });
  }
}

test('a badge reader wants him to hold still, and starts again if he moves', () => {
  const game = new Game({ ...emptyWayBack, start: 1750 });
  stepUntil(game, () => game.waitingAt, left);
  for (let tick = 0; tick < 50; tick++) game.step();
  assert.ok(game.doors[0].read >= 50);
  game.step({ left: true });
  assert.equal(game.doors[0].read, 0);
  stepUntil(game, () => game.doors[0].open);
  stepUntil(game, () => game.player.x < 1680, left);
});

test('nobody gets past a shut door, on foot, in the air or on a chair', () => {
  for (const player of [left, (_, tick) => ({ left: true, jump: tick % 7 === 0 })]) {
    const game = new Game({ ...emptyWayBack, start: 1780, chairs: [1745] });
    for (let tick = 0; tick < 400; tick++) {
      game.step(player(game, tick));
      assert.ok(game.player.x > 1700);
    }
  }
});

test('the closet: ten seconds of doing nothing, and answering the door loses count', () => {
  const game = new Game({ ...emptyWayBack, start: 500 });
  stepUntil(game, () => game.mode === 'closet', left);
  stepUntil(
    game,
    () => game.closet.step === 'count',
    (_, tick) => ({ jump: tick % 2 === 0 }),
  );
  stepUntil(game, () => game.closet.knock);
  game.step({ jump: true });
  assert.equal(game.closet.count, 0);
  assert.equal(game.tasks, 1);

  stepUntil(game, () => game.closet.step === 'on');
  game.step({ jump: true });
  assert.equal(game.mode, 'play');
  assert.equal(game.outage, false);
  assert.ok(game.doors[2].open);
});

test('once he has his keys, nothing that is pressed can stop him from saying "sure"', () => {
  const game = new Game({ ...emptyWayBack, start: 60, doors: [] });
  stepUntil(game, () => game.mode === 'leaving', left);
  const { ticksLeft } = game;
  const everything = { left: true, right: true, jump: true, down: true, phone: true };
  const said = new Set();
  stepUntil(
    game,
    () => game.isOver,
    (_, tick) => {
      if (game.speech) said.add(game.speech.text);
      return tick % 2 ? everything : {};
    },
  );
  assert.equal(game.mode, 'sure');
  assert.ok(said.has(lines.sure));
  assert.equal(game.ticksLeft, ticksLeft);
});

test('extensions: lunch stops the clock, energy keeps patience, and nobody stops a goose', () => {
  const lunch = new Game(emptyOffice);
  dial(lunch, 'down', 'down', 'left', 'right');
  const { ticksLeft } = lunch;
  for (let tick = 0; tick < 100; tick++) lunch.step();
  assert.equal(lunch.ticksLeft, ticksLeft);

  const energy = new Game(emptyOffice);
  dial(energy, 'down', 'down', 'down', 'left');
  const { patience } = energy;
  energy.losePatience(3);
  assert.equal(energy.patience, patience);

  const goose = new Game({ ...emptyOffice, walkers: [90], leaners: [130] });
  dial(goose, 'down', 'left', 'down', 'right');
  stepUntil(goose, () => goose.player.x > 200, right);
  assert.equal(goose.mode, 'play');
});

test('extensions: the shuttle goes to the end of either way, and volunteers get work', () => {
  for (const [level, mode] of [
    [emptyOffice, 'car'],
    [emptyWayBack, 'leaving'],
  ]) {
    const game = new Game(level);
    dial(game, 'down', 'right', 'down', 'left');
    assert.equal(game.mode, mode);
    if (mode === 'leaving') assert.equal(game.player.x, wayBack.desk);
  }
  const volunteer = new Game(emptyOffice);
  dial(volunteer, 'down', 'down', 'right', 'left');
  assert.equal(volunteer.tasks, 5);
});
