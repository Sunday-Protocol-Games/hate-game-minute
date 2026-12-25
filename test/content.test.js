// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import test from 'node:test';
import { colors, figures } from '../content/figures.js';
import tunes from '../content/tunes.js';
import * as words from '../content/words.js';
import { blocksOf } from '../src/picture/letters.js';

/** Every piece of writing, however deep it is. Functions are asked for an example. */
function textsIn(value) {
  if (typeof value === 'string') return [value];
  if (typeof value === 'function') return textsIn(value.name === 'totals' ? value({}) : value(5));
  return Object.values(value).flatMap(textsIn);
}

test('every character on the screen can be drawn', () => {
  const { buttons, ...onScreen } = words;
  for (const text of textsIn(onScreen)) {
    for (const character of text.replaceAll(' ', '').replaceAll('undefined', '')) {
      assert.ok(blocksOf(character).length > 0, `"${character}" in "${text}"`);
    }
  }
});

test('every figure is a rectangle, in colors that exist', () => {
  for (const [name, rows] of Object.entries(figures)) {
    for (const row of rows) {
      assert.equal(row.length, rows[0].length, `${name}: ${row}`);
      for (const letter of row.replaceAll('.', '')) assert.ok(colors[letter], `${name}: ${letter}`);
    }
  }
});

test('what is said fits on two lines', () => {
  const said = [words.talks, words.elevatorTalk, words.goodbyes, words.meeting, words.lines];
  for (const text of textsIn(said)) assert.ok(text.length <= 70, text);
});

test('every tune has something to play', () => {
  for (const { lead, bass, step } of Object.values(tunes)) {
    assert.ok(step > 0 && lead.length > 0 && bass.length > 0);
  }
});
