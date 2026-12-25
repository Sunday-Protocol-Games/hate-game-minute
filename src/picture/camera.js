// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { WIDTH } from './pen.js';

const LOBBY_EDGE = 4;
const FAR = 120;

/** Follows the player, and looks a little ahead of him. */
export class Camera {
  #position = 0;
  left = 0;

  follow({ leftWall, level, player }) {
    // Upstairs and downstairs are side by side in the level, and neither may show the other.
    const divide = level.lobby - LOBBY_EDGE;
    const upstairs = leftWall === 0;
    const lowest = upstairs ? 0 : divide;
    const highest = upstairs ? divide - WIDTH : level.length - WIDTH;
    const keepWithin = (x) => Math.max(lowest, Math.min(highest, x));

    const target = keepWithin(player.x - (player.facing > 0 ? 54 : 86));
    const distance = target - this.#position;
    this.#position += Math.abs(distance) > FAR ? distance : distance * 0.06;
    this.left = Math.round(keepWithin(this.#position));
  }

  toScreen(x) {
    return Math.round(x) - this.left;
  }

  sees(x, width) {
    return this.toScreen(x) < WIDTH && this.toScreen(x) + width > 0;
  }
}
