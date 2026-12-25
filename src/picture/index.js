// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { Camera } from './camera.js';
import { BLACK } from './colors.js';
import { drawFigures } from './figures.js';
import { drawRoom } from './rooms.js';
import { drawIntro, drawMessage, drawPopups, drawStatus } from './messages.js';
import { HEIGHT, Pen, WIDTH } from './pen.js';
import { drawScenery } from './scenery.js';

const SCALE = 4; // pixels to a block
const EDGE = 20; // pixels around the picture, which the curve of the glass hides

/**
 * Returns a function that draws a game on `canvas`. It draws the whole picture every time: there are
 * so few blocks that working out what has changed would cost more.
 */
export function createPicture(canvas) {
  canvas.width = WIDTH * SCALE + EDGE * 2;
  canvas.height = HEIGHT * SCALE + EDGE * 2;
  const pen = new Pen(canvas.getContext('2d'), SCALE, EDGE);
  const camera = new Camera();

  return function draw(game, { started, touch }) {
    camera.follow(game);
    pen.clear(BLACK);
    if (game.stairs || game.closet) {
      drawRoom(pen, game);
    } else {
      drawScenery(pen, camera, game);
      drawFigures(pen, camera, game);
    }
    drawPopups(pen, camera, game);
    drawStatus(pen, game);
    if (started) drawMessage(pen, game, touch);
    else drawIntro(pen, game, touch);
  };
}
