// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

/**
 * A sound for each event in the game. Every one is given the chip and the time to start. `beep` takes
 * a frequency, a start, a length, a loudness, and perhaps a frequency to slide to.
 */
export const effects = {
  jump(chip, time) {
    chip.beep(200, time, 0.16, 0.8, 620);
  },
  chair(chip, time) {
    chip.noise(time, 0.3, 0.5);
    chip.beep(180, time, 0.4, 0.6, 900);
  },
  spin(chip, time) {
    for (let i = 0; i < 4; i++) chip.beep(400 + i * 180, time + i * 0.05, 0.05, 0.7);
  },
  can(chip, time) {
    chip.noise(time, 0.12, 0.5);
    chip.beep(524, time + 0.1, 0.07, 0.8);
    chip.beep(1048, time + 0.18, 0.12, 0.8);
  },
  munch(chip, time) {
    chip.noise(time, 0.07, 0.8);
  },

  hit(chip, time) {
    chip.noise(time, 0.16, 1);
    chip.beep(437, time, 0.1, 1);
    chip.beep(262, time + 0.11, 0.1, 1);
    chip.beep(164, time + 0.22, 0.26, 1);
  },
  honk(chip, time) {
    chip.beep(291, time, 0.12, 1, 220);
    chip.beep(262, time + 0.16, 0.2, 1, 190);
  },
  task(chip, time) {
    chip.noise(time, 0.09, 1);
    chip.beep(175, time + 0.09, 0.22, 0.9, 164);
  },
  empty(chip, time) {
    chip.beep(437, time, 0.8, 0.9, 164);
  },

  talk(chip, time) {
    chip.beep(330, time, 0.07, 0.9);
    chip.beep(262, time + 0.09, 0.14, 0.9);
  },
  // One syllable of somebody talking.
  blah(chip, time) {
    chip.beep(190 + Math.random() * 130, time, 0.045, 0.45);
  },
  pause(chip, time) {
    chip.beep(1048, time, 0.12, 0.8);
  },
  again(chip, time) {
    for (let i = 0; i < 3; i++) chip.beep(300 - i * 50, time + i * 0.09, 0.08, 0.9);
  },
  free(chip, time) {
    chip.beep(524, time, 0.07, 0.8);
    chip.beep(655, time + 0.08, 0.07, 0.8);
    chip.beep(1048, time + 0.16, 0.14, 0.8);
  },
  pair(chip, time) {
    for (let i = 0; i < 6; i++) chip.beep(i % 2 ? 437 : 582, time + i * 0.06, 0.05, 0.7);
  },

  meeting(chip, time) {
    chip.beep(700, time, 0.6, 0.9, 164);
  },
  knock(chip, time) {
    for (let i = 0; i < 3; i++) chip.noise(time + i * 0.14, 0.05, 1);
  },
  nod(chip, time) {
    chip.beep(262, time, 0.08, 0.7);
  },
  ding(chip, time) {
    chip.beep(1048, time, 0.12, 0.8);
    chip.beep(873, time + 0.16, 0.3, 0.7);
  },
  tick(chip, time) {
    chip.beep(1310, time, 0.05, 0.9);
  },
  five(chip, time) {
    for (let i = 0; i < 5; i++) {
      chip.beep(655, time + i * 0.3, 0.2, 1);
      chip.beep(327, time + i * 0.3, 0.2, 0.7);
    }
  },
};
