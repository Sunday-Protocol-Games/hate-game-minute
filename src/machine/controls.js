// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Three ways to say the same five things: a keyboard, a stick on the screen, and two buttons.

const KEYS = {
  ArrowLeft: 'left',
  a: 'left',
  ArrowRight: 'right',
  d: 'right',
  ArrowDown: 'down',
  s: 'down',
  ArrowUp: 'jump',
  w: 'jump',
  ' ': 'jump',
  x: 'phone',
};

// How far the thumb must be from the middle of the stick, as a part of its size.
const LEAN = 0.13;
const LEAN_DOWN = 0.24;
const CLICK_LENGTH = 60; // milliseconds

function controlFor(event) {
  return KEYS[event.key] ?? KEYS[event.key.toLowerCase()];
}

/**
 * `onPress` is told about each press, and may return false to keep it from the game. While `isHeld`,
 * nothing is heard. All listeners end when `signal` is aborted.
 */
export class Controls {
  #held = {};
  #pressed = {};

  constructor({ stick, knob, jump, phone }, { onPress, isHeld, signal }) {
    this.onPress = onPress;
    this.isHeld = isHeld;
    this.signal = signal;
    this.stick = stick;
    this.knob = knob;
    this.#listenToKeys();
    this.#listenToStick();
    this.#listenToButton(jump, 'jump');
    this.#listenToButton(phone, 'phone');
  }

  /** What is down now, and whatever went down and up again since the last time this was called. */
  read() {
    const keys = { ...this.#held, ...this.#pressed };
    this.#pressed = {};
    return keys;
  }

  release() {
    this.#held = {};
    this.#pressed = {};
  }

  #press(control) {
    if (this.onPress(control) === false) return;
    this.#held[control] = true;
    this.#pressed[control] = true;
  }

  #on(target, types, listener) {
    for (const type of types) {
      const isLettingGo = ['keyup', 'pointerup', 'pointercancel', 'blur'].includes(type);
      const hear = (event) => {
        if (isLettingGo || !this.isHeld()) listener(event);
      };
      target.addEventListener(type, hear, { signal: this.signal });
    }
  }

  #listenToKeys() {
    this.#on(window, ['keydown'], (event) => {
      const control = controlFor(event);
      if (!control || event.ctrlKey || event.metaKey || event.altKey) return;
      // On a button or a link, the space bar already has a job.
      if (event.key === ' ' && event.target.closest?.('button, a')) return;
      event.preventDefault();
      if (!event.repeat) this.#press(control);
    });
    this.#on(window, ['keyup'], (event) => {
      this.#held[controlFor(event)] = false;
    });
    // A key let go in another window is never reported here.
    this.#on(window, ['blur'], () => this.release());
  }

  #listenToStick() {
    const { stick } = this;
    let thumb = null;
    this.#on(stick, ['pointerdown'], (event) => {
      event.preventDefault();
      thumb = event.pointerId;
      stick.setPointerCapture(thumb);
      this.#lean(event);
    });
    this.#on(stick, ['pointermove'], (event) => {
      if (event.pointerId === thumb) this.#lean(event);
    });
    this.#on(stick, ['pointerup', 'pointercancel'], (event) => {
      if (event.pointerId !== thumb) return;
      thumb = null;
      Object.assign(this.#held, { left: false, right: false, down: false });
      this.knob.style.translate = '';
    });
    this.#on(stick, ['contextmenu'], (event) => event.preventDefault());
  }

  #lean(event) {
    const box = this.stick.getBoundingClientRect();
    const x = (event.clientX - box.x) / box.width - 0.5;
    const y = (event.clientY - box.y) / box.height - 0.5;
    const leaning = {
      left: x < -LEAN,
      right: x > LEAN,
      down: y > LEAN_DOWN && y > Math.abs(x) * 0.7,
    };
    for (const [control, isDown] of Object.entries(leaning)) {
      if (isDown && !this.#held[control]) this.#press(control);
      this.#held[control] = isDown;
    }

    const across = Math.max(-0.3, Math.min(0.3, x)) * box.width;
    const down = Math.max(-0.2, Math.min(0.3, y)) * box.height;
    this.knob.style.translate = `${across}px ${down}px`;
  }

  #listenToButton(button, control) {
    this.#on(button, ['pointerdown'], (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      this.#press(control);
    });
    this.#on(button, ['pointerup', 'pointercancel'], () => {
      this.#held[control] = false;
    });
    this.#on(button, ['click'], (event) => {
      // A pointer has been dealt with above. A click without one comes from a keyboard or a switch.
      if (event.detail !== 0) return;
      this.#press(control);
      setTimeout(() => {
        this.#held[control] = false;
      }, CLICK_LENGTH);
    });
    this.#on(button, ['contextmenu'], (event) => event.preventDefault());
  }
}
