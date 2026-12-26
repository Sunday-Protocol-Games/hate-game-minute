// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { colors, figures } from '../../content/figures.js';
import { blocksOf } from './letters.js';

export const WIDTH = 160;
export const HEIGHT = 110;

const LETTER_WIDTH = 4; // three blocks and a gap
const LONGEST_LINE = 38; // characters

/** Draws in blocks instead of pixels. Everything in the picture is made of `box`. */
export class Pen {
  constructor(context, scale, edge) {
    this.context = context;
    this.scale = scale;
    this.edge = edge;
  }

  clear(color) {
    this.context.fillStyle = color;
    this.context.fillRect(0, 0, this.context.canvas.width, this.context.canvas.height);
  }

  box(x, y, width, height, color) {
    const left = Math.max(0, Math.round(x));
    const right = Math.min(WIDTH, Math.round(x) + width);
    if (right <= left) return;
    const { context, scale, edge } = this;
    context.fillStyle = color;
    context.fillRect(
      edge + left * scale,
      edge + Math.round(y) * scale,
      (right - left) * scale,
      height * scale,
    );
  }

  /** Draws one of the figures in content/figures.js. They face right, unless flipped. */
  figure(name, x, y, flipped = false) {
    for (const [row, letters] of figures[name].entries()) {
      for (let column = 0; column < letters.length; column++) {
        const letter = letters[flipped ? letters.length - 1 - column : column];
        if (letter !== '.') this.box(Math.round(x) + column, y + row, 1, 1, colors[letter]);
      }
    }
  }

  /** `size` 2 is for whatever must be read while running. */
  text(text, x, y, color, size = 1) {
    for (const [index, character] of [...text].entries()) {
      const left = x + index * LETTER_WIDTH * size;
      for (const [column, row] of blocksOf(character)) {
        this.box(left + column * size, y + row * size, size, size, color);
      }
    }
  }

  centered(text, y, color, size = 1) {
    this.text(text, Math.round((WIDTH - widthOf(text, size)) / 2), y, color, size);
  }

  /** What somebody says, at the foot of the picture, on one line or two. */
  subtitle(text, color) {
    const lines = wrap(text);
    if (lines.length === 1) {
      this.centered(lines[0], 100, color);
    } else {
      this.centered(lines[0], 97, color);
      this.centered(lines[1], 104, color);
    }
  }

  /** The one thing to do now, in the same place as a subtitle. */
  prompt(text, color) {
    this.centered(text, 98, color, 2);
  }
}

export function widthOf(text, size = 1) {
  return (text.length * LETTER_WIDTH - 1) * size;
}

function wrap(text) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (longer.length > LONGEST_LINE) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return [...lines, line];
}
