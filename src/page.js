// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { createGlass } from './glass/index.js';
import { Machine } from './machine/index.js';

const find = (selector) => document.querySelector(selector);

const machine = new Machine({
  createGlass,
  screen: find('#screen'),
  stick: find('#stick'),
  knob: find('#knob'),
  jump: find('#jump'),
  phone: find('#phone'),
  status: find('#status'),
});
void machine.power(true);

function connectSwitch(button, change) {
  button.addEventListener('click', () => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(on));
    change(on);
  });
}

connectSwitch(find('#sound'), (on) => machine.setSound(on));
connectSwitch(find('#glass'), (on) => machine.setGlass(on));
