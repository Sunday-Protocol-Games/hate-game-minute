// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { GlassCanvas } from './canvas.js';

const LINES = 240;
const AFTERGLOW = 1e-9; // how much of the light is left after a second
const SHARPEST = 2; // screen pixels to a CSS pixel; more would only cost
const WARM_UP = 1.9;
const COOL_DOWN = 3.2;
const SETTLING_FRAMES = 4;

/**
 * Shows `picture`, which is any canvas, on `screen`, as an old television would. Nothing in it
 * flashes. Whoever asks for less motion gets a tube that stands still, and it can be turned off.
 */
export function createGlass(screen, picture) {
  const options = { alpha: false, antialias: false, powerPreference: 'low-power' };
  const gl = screen.getContext('webgl', options);
  return gl ? new Glass(screen, picture, gl) : new PlainScreen(screen, picture);
}

class Glass {
  #calm = matchMedia('(prefers-reduced-motion: reduce)');
  #effects = true;
  #power = 0;
  #targetPower = 0;
  #whenPowered = null;
  #framesLeft = SETTLING_FRAMES;
  #lastFrameAt = 0;
  #frame = 0;
  #stopped = false;

  constructor(screen, picture, gl) {
    this.screen = screen;
    this.picture = picture;
    this.canvas = new GlassCanvas(gl);
    this.refresh = this.refresh.bind(this);
    this.sizes = new ResizeObserver(this.refresh);
    this.sizes.observe(screen);
    this.#calm.addEventListener('change', this.refresh);
  }

  get #still() {
    return this.#calm.matches || !this.#effects;
  }

  /** Call it when the picture has changed. A tube that stands still is only drawn when it must be. */
  refresh() {
    this.#framesLeft = SETTLING_FRAMES;
    this.#requestFrame();
  }

  setEffects(on) {
    this.#effects = on;
    this.refresh();
  }

  power(on) {
    this.#targetPower = on ? 1 : 0;
    this.refresh();
    return new Promise((resolve) => {
      this.#whenPowered = resolve;
    });
  }

  stop() {
    this.#stopped = true;
    cancelAnimationFrame(this.#frame);
    this.sizes.disconnect();
    this.#calm.removeEventListener('change', this.refresh);
  }

  #requestFrame() {
    if (this.#frame || this.#stopped) return;
    this.#frame = requestAnimationFrame((now) => this.#draw(now));
  }

  #draw(now) {
    this.#frame = 0;
    const seconds = Math.min(0.05, (now - this.#lastFrameAt) / 1000);
    this.#lastFrameAt = now;
    this.#changePower(seconds);

    if (this.#fitScreen()) {
      const { width, height } = this.screen;
      this.canvas.draw(this.picture, this.#still ? 0 : AFTERGLOW ** seconds, {
        size: [width, height],
        time: (now / 1000) % 1000,
        power: this.#power,
        effects: this.#effects ? 1 : 0,
        lines: LINES,
        still: this.#calm.matches ? 1 : 0,
      });
    }

    this.#framesLeft--;
    if (!this.#still || this.#framesLeft > 0) this.#requestFrame();
  }

  #changePower(seconds) {
    if (this.#power !== this.#targetPower) {
      this.#framesLeft = SETTLING_FRAMES;
      if (this.#still) this.#power = this.#targetPower;
      else if (this.#targetPower === 1) this.#power = Math.min(1, this.#power + seconds * WARM_UP);
      else this.#power = Math.max(0, this.#power - seconds * COOL_DOWN);
    }
    if (this.#power === this.#targetPower) {
      this.#whenPowered?.();
      this.#whenPowered = null;
    }
  }

  /** Returns false while the screen has no size, as in a dialog that is still closed. */
  #fitScreen() {
    const { screen } = this;
    const ratio = Math.min(devicePixelRatio || 1, SHARPEST);
    const width = Math.round(screen.clientWidth * ratio);
    const height = Math.round(screen.clientHeight * ratio);
    if (width === 0 || height === 0) return false;
    if (screen.width !== width || screen.height !== height)
      Object.assign(screen, { width, height });
    return true;
  }
}

/** For a browser without WebGL: the picture as it is, with the same methods. */
class PlainScreen {
  constructor(screen, picture) {
    this.screen = screen;
    this.picture = picture;
  }

  refresh() {
    const { screen, picture } = this;
    screen.width = picture.width;
    screen.height = picture.height;
    screen.getContext('2d')?.drawImage(picture, 0, 0);
  }

  async power() {
    this.refresh();
  }

  setEffects() {}

  stop() {}
}
