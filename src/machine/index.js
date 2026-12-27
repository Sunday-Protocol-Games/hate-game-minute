// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { buttons as words } from '../../content/words.js';
import { Game } from '../game/game.js';
import { wayBack, wayOut } from '../game/level.js';
import { TICKS_PER_SECOND } from '../game/rules.js';
import { createPicture } from '../picture/index.js';
import { Sound } from '../sound/index.js';
import { Controls } from './controls.js';

const MOST_TICKS_AT_ONCE = 6;
const PLAY_AGAIN_AFTER = 700; // milliseconds, so that a last jump doesn't start a new game
const SYLLABLE_TICKS = 7;
const HURRY_SECONDS = 30;

const TUNES = {
  play: 'hall',
  elevator: 'hall',
  stairs: null,
  closet: null,
  leaving: null,
  talk: null,
  meeting: 'meeting',
  five: null,
  car: 'car',
  sure: 'drinks',
  drinks: 'drinks',
};

/**
 * Runs the game in any cabinet that has the parts for it: a canvas, `stick` with its `knob`, the
 * buttons `jump` and `phone`, and `status`, which a screen reader reads out. `createGlass` puts the
 * picture on the canvas: see src/glass/. `awake` is for a page where somebody has already pressed
 * something to get here, so that the sound needn't wait for another press.
 */
export class Machine {
  #parts;
  #touch = matchMedia('(pointer: coarse)').matches;
  #game = new Game();
  #started = false;
  #held = false; // by whoever has opened a menu over it
  #endedAt = 0;
  #lastFrameAt = 0;
  #ticksOwed = 0;
  #frame = 0;
  #sound = new Sound();
  #soundWanted;
  #listeners = new AbortController();

  constructor({
    screen,
    createGlass,
    stick,
    knob,
    jump,
    phone,
    status,
    sound = true,
    awake = false,
  }) {
    this.#parts = { jump, phone, status };
    this.#soundWanted = sound;

    const picture = document.createElement('canvas');
    this.draw = createPicture(picture);
    this.glass = createGlass(screen, picture);
    this.controls = new Controls(
      { stick, knob, jump, phone },
      {
        onPress: (control) => this.#press(control),
        isHeld: () => this.#held,
        signal: this.#listeners.signal,
      },
    );
    this.#listenToPage();
    if (awake && sound) this.#sound.start();

    this.#frame = requestAnimationFrame((now) => {
      this.#lastFrameAt = now;
      this.#runFrame(now);
    });
  }

  /** Resolves when the tube has warmed up, or gone dark. */
  power(on) {
    return this.glass.power(on);
  }

  setGlass(on) {
    this.glass.setEffects(on);
  }

  setSound(on) {
    this.#soundWanted = on;
    if (!on) {
      this.#sound.stop();
    } else {
      this.#sound.start();
      if (this.#started) this.#sound.restart(tuneFor(this.#game));
    }
    if (this.#paused) this.#sound.pause();
  }

  /**
   * For a menu that opens over the game. Time stops, and the sound, and nothing that's pressed is the
   * game's, until `pause(false)`.
   */
  pause(on) {
    if (this.#held === on) return;
    this.#held = on;
    this.#settle();
  }

  stop() {
    cancelAnimationFrame(this.#frame);
    this.#listeners.abort();
    this.#sound.close();
    this.glass.stop();
  }

  get #paused() {
    return this.#held || document.hidden;
  }

  /** After anything that pauses it, or stops pausing it. */
  #settle() {
    this.controls.release();
    if (this.#paused) this.#sound.pause();
    else this.#sound.resume();
  }

  #listenToPage() {
    const { signal } = this.#listeners;
    document.addEventListener('visibilitychange', () => this.#settle(), { signal });

    // Some phones allow sound only from the moment that a finger lifts.
    for (const type of ['pointerup', 'touchend', 'keydown']) {
      window.addEventListener(type, () => this.#paused || this.#sound.resume(), { signal });
    }
  }

  /** The first press starts the game. After the end, a jump starts another. */
  #press(control) {
    if (!this.#started) {
      this.#started = true;
      if (this.#soundWanted) this.#sound.start();
      this.#sound.restart(tuneFor(this.#game));
      return true;
    }
    const rested = performance.now() - this.#endedAt > PLAY_AGAIN_AFTER;
    if (control === 'jump' && this.#game.isOver && rested) {
      this.#game = new Game(levelAfter(this.#game));
      this.#started = this.#game.level.heading > 0; // the way back has something to read first
      this.controls.release();
      this.#sound.restart(tuneFor(this.#game));
      return false;
    }
    return true;
  }

  /**
   * Screens refresh at different speeds, and the game must not. Each frame adds up the time that has
   * passed, and runs as many ticks as fit in it: usually one, and none or two now and then.
   */
  #runFrame(now) {
    this.#frame = requestAnimationFrame((next) => this.#runFrame(next));
    const elapsed = now - this.#lastFrameAt;
    this.#lastFrameAt = now;
    if (this.#paused) return;

    this.#ticksOwed += (elapsed / 1000) * TICKS_PER_SECOND;
    this.#ticksOwed = Math.min(MOST_TICKS_AT_ONCE, this.#ticksOwed);
    if (this.#ticksOwed < 1) return;

    while (this.#ticksOwed >= 1) {
      this.#ticksOwed--;
      if (this.#started) this.#tick();
    }
    this.draw(this.#game, { started: this.#started, touch: this.#touch });
    this.glass.refresh();
    this.#updateWords();
  }

  #tick() {
    const game = this.#game;
    game.step(this.controls.read());

    for (const event of game.events) {
      this.#sound.effect(event);
      if (event === 'hit') navigator.vibrate?.(60);
      if (event === 'end') this.#endedAt = performance.now();
    }

    const somebodyTalks =
      game.mode === 'meeting' || (game.mode === 'talk' && !game.conversation.pausing);
    if (somebodyTalks && game.ticks % SYLLABLE_TICKS === 0) this.#sound.effect('blah');
    this.#sound.hurried = game.seconds <= HURRY_SECONDS;
    this.#sound.play(tuneFor(game));
  }

  /** The buttons say what they would do now. */
  #updateWords() {
    const game = this.#game;
    const { jump, phone, status } = this.#parts;
    const pausing = game.mode === 'talk' && game.conversation.pausing;
    const doorsOpen = game.mode === 'elevator' && !game.elevator.shut;

    setText(jump, jumpWord(game));
    setText(phone, game.cake.held ? words.eat : words.phone);
    jump.toggleAttribute('data-now', pausing || doorsOpen);
    setText(status, endingWords(game));
  }
}

/** Out to the car, then back for the keys. Whoever stays for drinks tries the same way again. */
function levelAfter({ level, mode }) {
  if (mode === 'car') return wayBack;
  return mode === 'sure' ? wayOut : level;
}

function tuneFor({ mode, outage }) {
  return mode === 'play' && outage ? 'outage' : TUNES[mode];
}

function jumpWord({ closet, isOver, mode, patience }) {
  if (isOver) return mode === 'car' ? words.goBack : words.again;
  if (mode === 'stairs') return words.climb;
  if (mode === 'closet')
    return { off: words.turnOff, count: words.answer, on: words.turnOn }[closet.step];
  if (mode === 'talk') return patience > 0 ? words.anyway : words.sure;
  if (mode === 'elevator') return words.close;
  if (mode === 'meeting') return words.nod;
  return words.jump;
}

function endingWords({ mode, seconds }) {
  if (mode === 'car') return words.won(seconds);
  if (mode === 'sure') return words.saidSure;
  return mode === 'drinks' ? words.stayed : '';
}

/** Writing the same text again would make some screen readers say it again. */
function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
