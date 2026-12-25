// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { popups } from '../../content/words.js';
import { continueConversation } from './conversation.js';
import { waitForDoors } from './elevator.js';
import { wayOut } from './level.js';
import { sitInMeeting } from './meeting.js';
import { newPlayer, movePlayer } from './player.js';
import { FULL_PATIENCE, GROUND, TICKS_PER_SECOND, TIME_LIMIT } from './rules.js';
import { moveGeese, newGoose } from './geese.js';
import { moveTalkers, newTalker } from './talkers.js';
import { dropInvitations } from './things.js';

const SNAIL_SPEED = 0.36;
const POPUP_TICKS = 95;
const MOST_POPUPS = 3;
const ALARM_TICKS = 60;
const FIVE_O_CLOCK_TICKS = 110;

// What happens in one tick, for each mode in which the clock is running.
const modes = {
  play: movePlayer,
  talk: (game, keys, jump) => continueConversation(game, jump),
  meeting: (game, keys, jump) => sitInMeeting(game, jump),
  elevator: (game, keys, jump) => waitForDoors(game, jump),
};

/**
 * One attempt to leave work. Call `step` sixty times a second with the keys that are down, and read
 * the state to draw it. Nothing in here knows about a screen, a clock on the wall or a keyboard, so
 * a test can play a two-minute game in a few milliseconds.
 *
 * `mode` is 'play', 'talk', 'meeting' or 'elevator'; then 'five' for a moment if the time runs out;
 * and in the end 'car' or 'drinks'.
 */
export class Game {
  constructor(level = wayOut) {
    this.level = level;
    this.mode = 'play';
    this.ticks = 0;
    this.ticksLeft = TIME_LIMIT;
    this.previousKeys = {};

    this.player = newPlayer();
    this.patience = FULL_PATIENCE;
    this.tasks = 0;
    this.cake = { offered: false, held: false, eaten: 0 };

    // Exactly one of these is set in the mode of the same name.
    this.conversation = null;
    this.meeting = null;
    this.elevator = null;

    this.talkers = [
      ...level.walkers.map((x) => newTalker('walker', x)),
      ...level.leaners.map((x) => newTalker('leaner', x)),
      newTalker('goodbye', level.goodbye),
    ];
    this.geese = level.geese.map(newGoose);
    this.chairs = level.chairs.map((x) => ({ x, speed: 0, gone: false }));
    this.cans = level.cans.map((x) => ({ x, gone: false }));
    this.invitations = level.invitations.map((x) => ({ x, y: 14, state: 'waiting' }));
    this.snail = -150;

    this.place = 0;
    this.nextRemark = 0;
    this.leftWall = 0;

    // For the screen and the sound. `events` holds only what happened in the latest tick.
    this.events = [];
    this.speech = null;
    this.popups = [];
    this.alarm = 0;

    // For the count at the end.
    this.lost = { chats: 0, meetings: 0, invitations: 0, goose: 0 };
    this.anyways = 0;
    this.pairs = 0;
  }

  get seconds() {
    return Math.ceil(this.ticksLeft / TICKS_PER_SECOND);
  }

  get isOver() {
    return this.mode === 'car' || this.mode === 'drinks';
  }

  /** What the present chat or meeting has cost so far, in seconds. */
  get cost() {
    const held = this.conversation ?? this.meeting;
    return held ? Math.ceil((held.ticksLeftBefore - this.ticksLeft) / TICKS_PER_SECOND) : 0;
  }

  step(keys = {}) {
    const jump = Boolean(keys.jump) && !this.previousKeys.jump;
    this.previousKeys = { ...keys };
    this.events = [];
    this.ticks++;
    this.#ageMessages();

    if (this.isOver) return;
    if (this.mode === 'five') {
      this.fiveOClockTicks--;
      if (this.fiveOClockTicks <= 0) this.end('drinks');
      return;
    }

    this.#runClock();
    if (this.mode === 'five') return;

    this.snail += SNAIL_SPEED;
    modes[this.mode](this, keys, jump);

    // These look at the mode again: the player may just have been caught.
    const playing = this.mode === 'play';
    dropInvitations(this);
    if (playing) moveGeese(this);
    if (playing) moveTalkers(this);
  }

  #ageMessages() {
    if (this.speech && --this.speech.ticks <= 0) this.speech = null;
    if (this.alarm > 0) this.alarm--;
    for (const popup of this.popups) popup.ticks--;
    this.popups = this.popups.filter((popup) => popup.ticks > 0);
  }

  #runClock() {
    const secondsBefore = this.seconds;
    this.ticksLeft--;
    if (this.mode === 'talk') this.lost.chats++;
    if (this.mode === 'meeting') {
      // Time in a meeting passes at twice the speed.
      this.ticksLeft--;
      this.lost.meetings += 2;
    }

    if (this.ticksLeft <= 0) this.#strikeFive();
    else if (this.seconds < secondsBefore && this.seconds <= 10) this.event('tick');
  }

  #strikeFive() {
    this.mode = 'five';
    this.ticksLeft = 0;
    this.fiveOClockTicks = FIVE_O_CLOCK_TICKS;
    this.conversation = null;
    this.meeting = null;
    this.elevator = null;
    this.player.chair = null;
    this.player.speedX = 0;
    this.player.y = Math.min(GROUND, this.player.y);
    this.popups = [];
    this.event('five');
  }

  end(mode) {
    this.mode = mode;
    this.event('end');
  }

  event(name) {
    this.events.push(name);
  }

  /** `who` is 'player', 'other' or 'place', and decides the color. */
  say(text, ticks, who = 'player') {
    this.speech = { text, ticks, who };
  }

  popUp(text, kind) {
    this.popups.push({ text, kind, ticks: POPUP_TICKS });
    if (this.popups.length > MOST_POPUPS) this.popups.shift();
  }

  /** `reason` is a name in `lost`, so whatever costs time is also in the count at the end. */
  loseSeconds(seconds, reason) {
    this.ticksLeft = Math.max(0, this.ticksLeft - seconds * TICKS_PER_SECOND);
    this.lost[reason] += seconds * TICKS_PER_SECOND;
    this.popUp(popups.seconds(seconds), 'bad');
    this.alarm = ALARM_TICKS;
    this.event('hit');
  }

  losePatience(amount) {
    const before = this.patience;
    this.patience = Math.max(0, before - amount);
    if (before > 0 && this.patience === 0) {
      this.popUp(popups.empty, 'bad');
      this.event('empty');
    }
  }

  addTask() {
    this.tasks++;
    this.popUp(popups.task, 'bad');
    this.event('task');
  }
}
