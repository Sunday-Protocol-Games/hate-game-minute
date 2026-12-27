// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import tunes from '../../content/tunes.js';
import { Chip, frequencyOf } from './chip.js';
import { effects } from './effects.js';

const SOON = 0.05;
const LOOK_AHEAD = 0.14;
const CHECK_EVERY = 40; // milliseconds
const HALLWAYS = ['hall', 'outage'];
const HURRY = 0.68;

/** The music and the effects. Until `start` is called it is silent, and until somebody has pressed something. */
export class Sound {
  hurried = false;
  #chip = null;
  #playing = false;
  #timer = 0;
  #tune = null;
  #step = 0;
  #nextStepAt = 0;
  #leadBusyUntil = 0;

  start() {
    if (!this.#chip) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      this.#chip = new Chip(AudioContext);
    }
    void this.#chip.audio.resume();
    this.#playing = true;
    this.#nextStepAt = this.#chip.now + SOON;
    clearInterval(this.#timer);
    this.#timer = setInterval(() => this.#playAhead(), CHECK_EVERY);
  }

  stop() {
    this.#playing = false;
    clearInterval(this.#timer);
    this.pause();
  }

  close() {
    this.stop();
    void this.#chip?.audio.close();
  }

  pause() {
    void this.#chip?.audio.suspend();
  }

  resume() {
    if (this.#playing && this.#chip.audio.state !== 'running') void this.#chip.audio.resume();
  }

  /** `name` is a tune in content/tunes.js, or null for none. A tune already playing goes on. */
  play(name) {
    if (this.#tune !== name) this.restart(name);
  }

  restart(name) {
    this.#tune = name;
    this.#step = 0;
    if (this.#chip) this.#nextStepAt = this.#chip.now + SOON;
  }

  /** An effect takes the voice of the tune while it lasts, because the chip has only two. */
  effect(name) {
    if (!this.#playing || !effects[name]) return;
    const start = this.#chip.now + 0.005;
    effects[name](this.#chip, start);
    this.#leadBusyUntil = name === 'blah' ? 0 : start + 0.25;
  }

  /**
   * Timers in a browser are often late, and an ear notices. So this runs more often than it has to,
   * and hands the notes of the next moment to the audio clock, which is never late.
   */
  #playAhead() {
    const tune = tunes[this.#tune];
    if (!tune) return;
    const { now } = this.#chip;
    if (this.#nextStepAt < now - 0.3) this.#nextStepAt = now + SOON;

    while (this.#nextStepAt < now + LOOK_AHEAD) {
      if (tune.once && this.#step >= tune.lead.length) {
        this.#tune = null;
        return;
      }
      this.#playStep(tune);
      const hurry = HALLWAYS.includes(this.#tune) && this.hurried;
      this.#nextStepAt += tune.step * (hurry ? HURRY : 1);
      this.#step++;
    }
  }

  #playStep({ lead, bass, step }) {
    const time = this.#nextStepAt;
    const high = lead[this.#step % lead.length];
    const low = bass[this.#step % bass.length];
    if (high && time > this.#leadBusyUntil) {
      this.#chip.beep(frequencyOf(high), time, step * 0.8, 0.42);
    }
    if (low) this.#chip.beep(frequencyOf(low), time, step * 0.55, 0.5);
    if (this.#tune === 'hall' && this.#step % 4 === 2) this.#chip.noise(time, 0.025, 0.22);
  }
}
