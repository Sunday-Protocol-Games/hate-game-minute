// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { lines, popups } from '../../content/words.js';
import { FULL_PATIENCE, GROUND } from './rules.js';

const INVITATION_COST = 5;
const INVITATION_WARNING = 26; // ticks it hangs from the ceiling before it drops
const INVITATION_SPEED = 0.8;
const CAN_PATIENCE = 2;
const CAKE_PATIENCE = 1;
const CAKE_TICKS = 70;

/** Whatever he can pick up, or be hit by, just by being there. */
export function touchThings(game) {
  touchInvitations(game);
  touchCans(game);
  takeCake(game);
}

/** An invitation waits until he is near, hangs for a moment so that he can see it, and drops. */
export function dropInvitations(game) {
  const { level, player } = game;
  for (const invitation of game.invitations) {
    const distance = (invitation.x - player.x) * level.heading;
    if (invitation.state === 'waiting' && game.mode === 'play' && distance > -10 && distance < 82) {
      invitation.state = 'hanging';
      invitation.ticks = INVITATION_WARNING;
    } else if (invitation.state === 'hanging') {
      invitation.ticks--;
      if (invitation.ticks <= 0) invitation.state = 'falling';
    } else if (invitation.state === 'falling') {
      invitation.y += INVITATION_SPEED;
      if (invitation.y > GROUND - 2) invitation.state = 'gone';
    }
  }
}

function touchInvitations(game) {
  const { level, player } = game;
  if (player.onPhone) return;
  const head = player.y - (player.ducking ? 15 : 24);
  const caught = game.invitations.find(
    ({ state, x, y }) =>
      state === 'falling' && Math.abs(x - player.x) < 7 && y > head && y < player.y,
  );
  if (!caught) return;
  caught.state = 'gone';
  game.loseSeconds(INVITATION_COST, level.falling);
  game.say(level.words.caught, 110);
}

function touchCans(game) {
  const { player } = game;
  for (const can of game.cans) {
    if (can.gone || Math.abs(can.x - player.x) >= 7 || player.y <= GROUND - 12) continue;
    can.gone = true;
    const gained = Math.min(CAN_PATIENCE, FULL_PATIENCE - game.patience);
    game.patience += gained;
    game.popUp(gained > 0.01 ? popups.patience(gained) : popups.full, 'good');
    game.say(lines.energyDrink, 110);
    game.event('can');
  }
}

function takeCake(game) {
  const { cake, level, player } = game;
  if (cake.offered || !level.cake || player.x <= level.cake) return;
  cake.offered = true;
  cake.held = true;
  game.popUp(popups.cake, 'bad');
  game.say(lines.cakeOffered, 170, 'other');
  game.event('talk');
}

/** One tick of eating. It is the only way to be rid of cake. */
export function eatCake(game) {
  const { cake } = game;
  cake.eaten++;
  if (cake.eaten % 20 === 0) game.event('munch');
  if (cake.eaten < CAKE_TICKS) return;
  cake.held = false;
  game.patience = Math.min(FULL_PATIENCE, game.patience + CAKE_PATIENCE);
  game.popUp(popups.patience(CAKE_PATIENCE), 'good');
  game.say(lines.cakeEaten, 120);
}
