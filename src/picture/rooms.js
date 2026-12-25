// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { screen as words } from '../../content/words.js';
import { STAIRS } from '../game/stairs.js';
import { AMBER, BLACK, BRIGHT_GREEN, HOT_RED, PALE, YELLOW } from './colors.js';
import { drawDemon, drawStandingPlayer } from './figures.js';
import { WIDTH } from './pen.js';

// Two places that he isn't walking through: the stairs, and the closet with the server in it.

const TOP = 18;
const FLOOR = 87;
const STAIR_WIDTH = 11;
const STAIR_HEIGHT = 4;
const LIGHTS = 12;

export function drawRoom(pen, game) {
  if (game.stairs) drawStairs(pen, game);
  else drawCloset(pen, game);
}

function drawStairs(pen, game) {
  const { climbed } = game.stairs;
  pen.box(0, TOP, WIDTH, 78, '#241a2c');
  for (let y = TOP + 6; y < 90; y += 12) pen.box(0, y, WIDTH, 1, '#32243e');

  // They go up to the left, and the last one is the landing.
  for (let stair = 0; stair <= STAIRS; stair++) {
    const x = stair === STAIRS ? 0 : stairLeft(stair);
    const width = stair === STAIRS ? Math.ceil(stairLeft(STAIRS - 1)) : STAIR_WIDTH;
    const y = stairTop(stair);
    pen.box(x, y, width, 96 - y, '#6a4a80');
    pen.box(x, y, width, 1, '#c0b0d0');
  }
  pen.box(1, TOP, 10, stairTop(STAIRS) - TOP, '#8a5a34');
  pen.box(3, TOP + 2, 6, stairTop(STAIRS) - TOP - 2, BLACK);
  drawStandingPlayer(pen, game, stairLeft(climbed) - 1, stairTop(climbed), climbed % 2 === 1);
}

function stairLeft(stair) {
  return WIDTH - (stair + 1.5) * STAIR_WIDTH;
}

function stairTop(stair) {
  return FLOOR + 3 - stair * STAIR_HEIGHT;
}

function drawCloset(pen, game) {
  const { count, knock, step } = game.closet;
  const isOn = step !== 'count';
  pen.box(0, TOP, WIDTH, 78, '#1c1418');
  pen.box(0, FLOOR, WIDTH, 9, '#33262c');
  drawServer(pen, game, isOn);
  drawDoor(pen, game, knock);
  drawStandingPlayer(pen, game, 58, FLOOR, false);

  if (step === 'count') {
    const text = String(count);
    pen.centered(text, 26, YELLOW, 4);
  }
}

function drawServer(pen, { closet, ticks }, isOn) {
  pen.box(20, 34, 28, 53, '#33303a');
  pen.box(22, 36, 24, 49, BLACK);
  for (let light = 0; light < LIGHTS; light++) {
    const y = 39 + Math.floor(light / 2) * 8;
    const x = light % 2 ? 36 : 25;
    pen.box(x, y, 8, 4, '#4a4440');
    const color = closet.step === 'on' ? BRIGHT_GREEN : HOT_RED;
    const isLit = isOn && (Math.floor(ticks / 20) + light) % 3 !== 0;
    pen.box(x + 5, y + 1, 2, 2, isLit ? color : BLACK);
  }
}

function drawDoor(pen, { ticks }, knock) {
  pen.box(112, 40, 26, 47, '#8a5a34');
  pen.box(115, 43, 20, 44, knock ? AMBER : '#5e3a20');
  if (!knock) return;
  drawDemon(pen, 126, { flipped: true, nodding: Math.floor(ticks / 8) % 2 === 1 });
  pen.text(words.knock, 116, 33, PALE);
}
