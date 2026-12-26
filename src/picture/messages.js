// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { popups, screen as words } from '../../content/words.js';
import { colors } from '../../content/figures.js';
import { TICKS_PER_SECOND, TIME_LIMIT } from '../game/rules.js';
import {
  AMBER,
  BLACK,
  BRIGHT_GREEN,
  BRIGHT_RED,
  DARK_GREEN,
  DIM,
  GREEN,
  HOT_RED,
  ORANGE,
  PALE,
  PINK,
  RED,
  TAN,
  THEIR_WORDS,
  WHITE,
  YELLOW,
} from './colors.js';
import { WIDTH, widthOf } from './pen.js';

// Two rules hold for everything in this file: nothing that must be read blinks, and whatever costs
// something says so where the player is looking, which is over his head.

const POPUPS_SHOWN = 2;
const POPUP_TICKS = 95;

/** The bar at the top: patience, tasks, and the time, twice, because it is the point. */
export function drawStatus(pen, game) {
  const { patience, seconds, tasks } = game;
  const inMeeting = game.mode === 'meeting';
  const alarmed = game.alarm > 0 || inMeeting;

  pen.box(0, 0, WIDTH, 18, BLACK);
  pen.box(0, 96, WIDTH, 14, BLACK);

  pen.text(words.patience, 3, 2, TAN);
  pen.text(words.reportedValue, 39, 2, GREEN);
  pen.text(words.reported, 58, 2, DIM);
  pen.text(patience.toFixed(2), 39, 9, patienceColor(patience));
  pen.text(words.measured, 58, 9, DIM);

  pen.text(inMeeting ? words.double : words.toFive, 96, 2, inMeeting ? BRIGHT_RED : TAN);
  pen.text(words.tasks(tasks), 96, 9, tasks > 0 ? YELLOW : DIM);

  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const onRed = alarmed || game.mode === 'five';
  if (onRed) pen.box(126, 0, 34, 14, RED);
  pen.text(clock, 128, 2, onRed ? WHITE : timeColor(seconds, PALE), 2);

  pen.box(0, 15, WIDTH, 2, '#3a1a14');
  const left = Math.ceil((WIDTH * game.ticksLeft) / TIME_LIMIT);
  pen.box(0, 15, left, 2, alarmed ? HOT_RED : timeColor(seconds, GREEN));
}

function patienceColor(patience) {
  if (patience < 1.5) return BRIGHT_RED;
  return patience < 3 ? AMBER : GREEN;
}

function timeColor(seconds, plenty) {
  if (seconds <= 10) return HOT_RED;
  return seconds <= 30 ? ORANGE : plenty;
}

/** What it cost, over his head. */
export function drawPopups(pen, camera, game) {
  const x = camera.toScreen(game.player.x);
  if (game.mode === 'talk') {
    drawLabel(pen, popups.seconds(game.cost), x, 45, WHITE, RED);
  } else if (['play', 'elevator', 'leaving'].includes(game.mode)) {
    const shown = game.popups.slice(-POPUPS_SHOWN);
    for (const [index, { text, kind, ticks }] of shown.entries()) {
      const risen = Math.min(8, (POPUP_TICKS - ticks) / 4);
      const y = 48 - risen - (shown.length - 1 - index) * 15;
      if (kind === 'bad') drawLabel(pen, text, x, y, WHITE, RED);
      else drawLabel(pen, text, x, y, BRIGHT_GREEN, DARK_GREEN);
    }
  }
}

function drawLabel(pen, text, center, y, color, background) {
  const width = widthOf(text, 2) + 4;
  const x = Math.max(1, Math.min(WIDTH - width - 1, center - width / 2));
  pen.box(x, y - 2, width, 14, background);
  pen.text(text, x + 2, y, color, 2);
}

/** Before the first move: what to do, in the words of somebody who is late. */
export function drawIntro(pen, { level }, touch) {
  pen.box(3, 19, 154, 43, BLACK);
  const [first, ...rest] = level.words.intro;
  const controls = touch ? words.touchControls : words.controls;
  const rows = [
    [first, YELLOW],
    ...rest.map((text) => [text, PALE]),
    ...controls.map((text) => [text, AMBER]),
  ];
  for (const [index, [text, color]] of rows.entries()) pen.centered(text, 21 + index * 7, color);
  pen.prompt(level.words.start, BRIGHT_GREEN);
}

/** The foot of the picture, and whatever covers the middle of it. */
export function drawMessage(pen, game, touch) {
  if (game.mode === 'talk') drawConversation(pen, game);
  else if (game.mode === 'elevator') drawElevatorRide(pen, game);
  else if (game.mode === 'meeting') drawMeeting(pen, game);
  else if (game.mode === 'stairs') pen.prompt(words.climb, BRIGHT_GREEN);
  else if (game.mode === 'closet') drawClosetPrompt(pen, game);
  else if (game.mode === 'five') drawFive(pen);
  else if (game.isOver) drawEnding(pen, game);
  else drawSpeech(pen, game, touch);
  if (game.leaving?.scene === 'desk') pen.centered(words.update, 24, PALE);
}

function drawConversation(pen, { conversation, patience }) {
  if (!conversation.pausing) pen.subtitle(conversation.text, THEIR_WORDS);
  else if (patience > 0) pen.prompt(words.sayAnyway, BRIGHT_GREEN);
  else pen.prompt(words.saySure, PINK);
}

function drawElevatorRide(pen, { elevator, speech }) {
  if (!elevator.shut) pen.prompt(words.closeDoor, BRIGHT_GREEN);
  else if (speech) pen.subtitle(speech.text, PALE);
}

function drawClosetPrompt(pen, { closet }) {
  const { knock, step } = closet;
  if (step === 'count') {
    if (knock) {
      pen.box(0, 88, WIDTH, 8, BLACK);
      pen.centered(knock.text, 89, THEIR_WORDS);
      pen.prompt(words.answerDoor, PINK);
    } else {
      pen.subtitle(words.counting, PALE);
    }
    return;
  }
  if (step === 'off') pen.centered(words.closet, 22, PALE);
  pen.prompt(step === 'off' ? words.turnOff : words.turnOn, BRIGHT_GREEN);
}

function drawSpeech(pen, game, touch) {
  const { cake, patience, speech } = game;
  if (game.waitingAt && !game.waitingAt.dead) {
    pen.subtitle(words.holdStill, BRIGHT_GREEN);
    return;
  }
  if (speech?.text) {
    if (speech.who === 'place') pen.prompt(speech.text, YELLOW);
    else pen.subtitle(speech.text, speech.who === 'player' ? PALE : THEIR_WORDS);
  } else if (cake.held) {
    pen.subtitle(touch ? words.touchEat : words.eat, YELLOW);
  } else if (patience === 0) {
    pen.subtitle(words.noPatience, PINK);
  }
}

/** A video call. The third window is his. */
function drawMeeting(pen, game) {
  const { meeting } = game;
  pen.box(14, 20, 132, 48, '#241016');
  for (let person = 0; person < 4; person++) {
    const x = 24 + person * 30;
    if (person === 2) {
      pen.box(x, 23, 22, 15, BLACK);
      pen.text(words.muted, x + 4, 28, DIM);
    } else {
      const speaking = person === 0 && Math.floor(game.ticks / 8) % 2 === 1;
      drawCaller(pen, x, speaking);
    }
  }

  const [text, color] = meetingPrompt(meeting);
  pen.centered(text, 42, color);
  drawLabel(pen, popups.seconds(game.cost), WIDTH / 2, 53, WHITE, RED);
  const said = game.level.words.meeting;
  pen.subtitle(said[meeting.repeating ? 'repeat' : meeting.item.says], THEIR_WORDS);
}

function drawCaller(pen, x, speaking) {
  pen.box(x, 23, 22, 15, '#3f7f86');
  pen.box(x + 7, 28, 8, 8, colors.D);
  pen.box(x + 6, 26, 2, 2, colors.O);
  pen.box(x + 14, 26, 2, 2, colors.O);
  pen.box(x + 9, 30, 1, 1, colors.Y);
  pen.box(x + 12, 30, 1, 1, colors.Y);
  if (speaking) pen.box(x + 9, 33, 4, 1, colors.e);
}

function meetingPrompt({ answer, item }) {
  if (answer === 'nod') return [words.nodded, GREEN];
  if (answer === 'volunteer') return [words.volunteered, BRIGHT_RED];
  if (item.jump === 'nod') return [words.nod, GREEN];
  if (item.jump === 'volunteer') return [words.dontMove, GREEN];
  return [words.inMeeting, GREEN];
}

function drawFive(pen) {
  pen.box(0, 32, WIDTH, 34, RED);
  pen.centered(words.timesUp, 37, WHITE, 2);
  pen.centered(words.five, 52, YELLOW, 2);
  pen.subtitle(words.standingThere, THEIR_WORDS);
}

function drawEnding(pen, game) {
  const { title, but, color, next } = endingOf(game);
  pen.box(4, 20, 152, 72, BLACK);
  pen.centered(title, 23, color, 2);
  pen.centered(but, 36, YELLOW);

  pen.centered(words.whereItWent, 45, TAN);
  for (const [index, [reason, ticks]] of Object.entries(timeSpent(game)).entries()) {
    const y = 53 + index * 6;
    const amount = words.seconds(Math.round(ticks / TICKS_PER_SECOND));
    pen.text(words.spent[reason], 12, y, PALE);
    const length = Math.round((64 * ticks) / TIME_LIMIT);
    pen.box(52, y + 1, length, 3, reason === 'leaving' ? GREEN : BRIGHT_RED);
    pen.text(amount, 148 - widthOf(amount), y, PALE);
  }

  const helped = game.extensions.size > 0;
  pen.centered(helped ? words.helped : words.totals(game), 85, helped ? AMBER : DIM);
  pen.prompt(next, BRIGHT_GREEN);
}

function endingOf({ level, mode, seconds }) {
  if (mode === 'car') {
    const but = words.wonBut(seconds);
    return { title: words.won, but, color: BRIGHT_GREEN, next: words.goBack };
  }
  if (mode === 'sure') {
    return { title: words.saidSure, but: words.saidSureBut, color: PINK, next: words.again };
  }
  return { title: words.stayed, but: level.words.stayedFor, color: PINK, next: words.again };
}

/** Whatever wasn't taken from him, he spent on leaving. */
function timeSpent({ lost, ticksLeft }) {
  const taken = Object.values(lost).reduce((sum, ticks) => sum + ticks, 0);
  return { ...lost, leaving: Math.max(0, TIME_LIMIT - ticksLeft - taken) };
}
