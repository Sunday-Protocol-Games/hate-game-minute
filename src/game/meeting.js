// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { lines, popups } from '../../content/words.js';
import { GROUND } from './rules.js';

const PATIENCE_COST = 0.0025;
const NODDED = 30;
const REPEATED = 110;

// `says` is a name in the words of the level. A nod gets the meeting over with sooner. Any movement at "Who wants to take this one?" is a yes.
const agenda = [
  { says: 'waiting', ticks: 120 },
  { says: 'screen', ticks: 100, jump: 'nod' },
  { says: 'volunteer', ticks: 110, jump: 'volunteer' },
  { says: 'sense', ticks: 100, jump: 'nod' },
];

export function fallIntoMeeting(game, pit) {
  game.mode = 'meeting';
  game.meeting = { pit: pit ?? nearestPit(game), ticksLeftBefore: game.ticksLeft };
  startItem(game.meeting, 0);
  game.popUp(popups.meeting, 'bad');
  game.event('meeting');
}

function nearestPit({ level, player }) {
  const distance = (pit) => Math.abs(pit.x - player.x);
  return level.pits.reduce((nearest, pit) => (distance(nearest) < distance(pit) ? nearest : pit));
}

function startItem(meeting, number) {
  meeting.number = number;
  meeting.item = agenda[number];
  meeting.ticks = meeting.item.ticks;
  meeting.answer = null;
  meeting.repeating = false;
}

export function sitInMeeting(game, jump) {
  const { meeting } = game;
  game.losePatience(PATIENCE_COST);
  if (jump && !meeting.answer) answer(game);

  meeting.ticks--;
  if (meeting.ticks > 0) return;

  const ignored = meeting.item.jump === 'nod' && !meeting.answer;
  if (ignored && !meeting.repeating) {
    meeting.repeating = true;
    meeting.ticks = REPEATED;
  } else if (meeting.number + 1 < agenda.length) {
    startItem(meeting, meeting.number + 1);
  } else {
    climbOut(game);
  }
}

function answer(game) {
  const { meeting } = game;
  if (meeting.item.jump === 'nod') {
    meeting.answer = 'nod';
    meeting.ticks = Math.min(meeting.ticks, NODDED);
    game.event('nod');
  } else if (meeting.item.jump === 'volunteer') {
    meeting.answer = 'volunteer';
    game.addTask();
  }
}

function climbOut(game) {
  const { level, meeting, player } = game;
  const { pit } = meeting;
  player.x = level.heading > 0 ? pit.x + pit.width + 9 : pit.x - 9;
  player.y = GROUND;
  player.speedX = 0;
  player.speedY = 0;
  player.facing = level.heading;
  player.immune = 110;
  game.meeting = null;
  game.mode = 'play';
  game.say(lines.meetingOver, 140);
  game.event('free');
}
