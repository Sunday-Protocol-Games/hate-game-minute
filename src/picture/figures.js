// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { screen as words } from '../../content/words.js';
import { colors } from '../../content/figures.js';
import { DOOR_TICKS } from '../game/elevator.js';
import { GROUND } from '../game/rules.js';
import { BLACK, BRIGHT_RED, GREEN, PALE, YELLOW } from './colors.js';

// Standing, a figure's feet are on the ground and its head is this far above it.
const DEMON_HEIGHT = 21;
const MOST_PAPERS = 9;

/** Everything that moves, from the back of the picture to the front. */
export function drawFigures(pen, camera, game) {
  const { elevator, level } = game;
  const elevatorInView = !game.downstairs && camera.sees(level.elevator - 18, 40);

  if (elevatorInView) drawElevator(pen, camera, game);
  drawThings(pen, camera, game);
  for (const goose of game.geese) drawGoose(pen, camera, goose);
  for (const talker of game.talkers) drawTalker(pen, camera, game, talker);
  if (elevator) drawRunner(pen, camera, game);
  for (const invitation of game.invitations) drawInvitation(pen, camera, invitation);
  if (!game.isOver) drawPlayer(pen, camera, game);
  if (elevatorInView && elevator && !elevator.company) drawDoors(pen, camera, game);
}

function drawThings(pen, camera, game) {
  const { cake, level } = game;
  if (level.cake && !cake.offered && camera.sees(level.cake - 6, 30)) {
    pen.figure('cake', camera.toScreen(level.cake) + 4, 65);
  }
  if (camera.sees(game.snail - 8, 16)) {
    pen.figure('snail', camera.toScreen(game.snail) - 7, GROUND - 9);
  }
  for (const can of game.cans) {
    if (!can.gone && camera.sees(can.x - 2, 4)) {
      pen.figure('can', camera.toScreen(can.x) - 2, GROUND - 8);
    }
  }
  for (const chair of game.chairs) {
    if (!chair.gone && camera.sees(chair.x - 6, 12)) {
      pen.figure('chair', camera.toScreen(chair.x) - 4, GROUND - 9, chair.speed < 0);
    }
  }
}

function drawGoose(pen, camera, goose) {
  if (!camera.sees(goose.x - 8, 16)) return;
  const x = camera.toScreen(goose.x);
  const bob = goose.dazed ? 0 : Math.floor(goose.stride / 4) % 2;
  pen.figure('goose', x - 5, GROUND - 9 - bob, goose.facing < 0);
  if (goose.dazed > 80) pen.text(words.honk, x - 7, GROUND - 17, PALE);
}

function drawTalker(pen, camera, game, talker) {
  if (!camera.sees(talker.x - 16, 32)) return;
  // Upstairs and downstairs are side by side, and neither can be seen from the other.
  if (talker.x < game.leftWall || talker.x > game.rightWall) return;

  const x = camera.toScreen(talker.x);
  if (talker.kind === 'leaner') {
    pen.figure('leaner', x - 6, GROUND - DEMON_HEIGHT);
    return;
  }

  const moving = game.mode === 'play' || game.mode === 'leaving';
  const walking = talker.state === 'walking' && !talker.dazed && moving;
  drawDemon(pen, x, {
    flipped: isFlipped(game, talker),
    nodding: isTalking(game, talker) && Math.floor(game.ticks / 8) % 2 === 1,
    stride: walking ? talker.stride : 0,
  });
  if (talker.state === 'paired' && talker.facing > 0) {
    const chatter = words.chatter[Math.floor(game.ticks / 32) % 2];
    pen.text(chatter, x - 3, GROUND - 31, colors.O);
  }
}

function isFlipped({ conversation, level, player, ticks }, talker) {
  if (talker.kind === 'goodbye') return level.heading > 0;
  if (talker.dazed > 120) return Math.floor(ticks / 8) % 2 === 0; // looking both ways for him
  if (conversation?.talker === talker) return player.x < talker.x;
  return talker.facing < 0;
}

function isTalking({ conversation }, talker) {
  if (talker.state === 'paired') return true;
  return conversation?.talker === talker && !conversation.pausing;
}

export function drawDemon(pen, x, { flipped, nodding = false, stride = 0 }) {
  const legs = Math.floor(stride / 5) % 2 ? 'demonStriding' : 'demonStanding';
  pen.figure('demon', x - 5, GROUND - DEMON_HEIGHT - (nodding ? 1 : 0), flipped);
  pen.figure(legs, x - 5, GROUND - 6, flipped);
}

/** Whoever is running for the elevator, and then, if he was slow, whoever is in it with him. */
function drawRunner(pen, camera, game) {
  const { conversation, elevator, ticks } = game;
  if (!elevator.shut && camera.sees(elevator.runner - 8, 16)) {
    drawDemon(pen, camera.toScreen(elevator.runner), { flipped: false, stride: elevator.runner });
  }
  if (elevator.company && conversation) {
    const nodding = !conversation.pausing && Math.floor(ticks / 8) % 2 === 1;
    drawDemon(pen, camera.toScreen(conversation.talker.x), { flipped: false, nodding });
  }
}

function drawInvitation(pen, camera, { state, x, y }) {
  if (!camera.sees(x - 5, 10)) return;
  if (state === 'hanging') pen.box(camera.toScreen(x) - 4, 19, 9, 3, YELLOW);
  if (state === 'falling') pen.figure('invitation', camera.toScreen(x) - 4, Math.round(y) - 6);
}

function drawPlayer(pen, camera, game) {
  const { player } = game;
  const x = camera.toScreen(player.x) - 5;
  const y = Math.round(player.y) - 23;
  const flipped = player.facing < 0;
  if (game.extensions.has('goose')) {
    const bob = Math.floor(player.stride / 4) % 2;
    pen.figure('goose', x, y + 14 - bob, flipped);
    return;
  }
  const carrying = game.tasks > 0 || game.cake.held;

  if (player.chair) {
    pen.figure('face', x, y + 2, flipped);
    pen.figure('bodyWithPapers', x, y + 14, flipped);
    pen.figure('legsSitting', x, y + 19, flipped);
  } else if (player.ducking) {
    pen.figure('face', x, y + 8, flipped);
    pen.figure('bodyDucking', x, y + 20, flipped);
  } else {
    let body = 'body';
    if (player.onPhone) body = 'bodyOnPhone';
    else if (carrying) body = 'bodyWithPapers';
    pen.figure('face', x, y - 1, flipped);
    pen.figure(body, x, y + 11, flipped);
    pen.figure(legsOf(player), x, y + 17, flipped);
  }
  if (!player.ducking && !player.onPhone) drawPapers(pen, game, x, y, flipped);
}

/** In a room without a camera: `y` is where his feet are. */
export function drawStandingPlayer(pen, game, x, y, striding) {
  pen.figure('face', x, y - 24, true);
  pen.figure(game.tasks > 0 ? 'bodyWithPapers' : 'body', x, y - 12, true);
  pen.figure(striding ? 'legsApart' : 'legsStanding', x, y - 6, true);
  drawPapers(pen, game, x, y - 23, true);
}

function legsOf(player) {
  if (player.speedY !== 0) return 'legsApart';
  if (Math.abs(player.speedX) <= 0.1) return 'legsStanding';
  const stride = ['legsApart', 'legsTogether', 'legsStanding', 'legsTogether'];
  return stride[Math.floor(player.stride / 5) % stride.length];
}

/** His tasks are a pile of paper in his arms, and the cake goes on top. */
function drawPapers(pen, game, x, y, flipped) {
  const top = y + (game.player.chair ? 15 : 13);
  const sheets = Math.min(MOST_PAPERS, game.tasks * 2);
  for (let sheet = 0; sheet < sheets; sheet++) {
    pen.box(flipped ? x - 1 : x + 7, top - sheet, 6, 1, sheet % 2 ? '#c9b79c' : '#fff4e0');
  }
  if (game.cake.held) pen.figure('slice', flipped ? x : x + 8, top - sheets - 2, flipped);
}

function drawElevator(pen, camera, { elevator, level }) {
  const x = camera.toScreen(level.elevator);
  pen.box(x - 14, 46, 28, 41, '#7a7468');
  pen.box(x - 12, 49, 24, 38, '#4a4440');
  pen.box(x - 4, 39, 8, 6, BLACK);
  pen.box(x - 2, 41, 4, 2, elevator?.shut || level.outage ? BRIGHT_RED : GREEN);
}

function drawDoors(pen, camera, { elevator, level }) {
  const x = camera.toScreen(level.elevator);
  const closed = elevator.shut ? 1 : 1 - elevator.doors / DOOR_TICKS;
  const width = Math.round(12 * closed);
  pen.box(x - 12, 49, width, 38, '#a09888');
  pen.box(x + 12 - width, 49, width, 38, '#a09888');
  if (elevator.shut) pen.box(x, 49, 1, 38, '#6a6458');
}
