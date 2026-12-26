// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { lines } from '../../content/words.js';
import { arriveInLobby } from './elevator.js';
import { GRAVITY, GROUND } from './rules.js';

const PATIENCE_COST = 0.006;
const GOODBYE_COST = 0.003;
const PAUSE = 80;
const FIRST_PAUSE = 130; // longer, because the first time there is something to read
const EARLY = 12; // "anyway" also works this many ticks before a pause
const MOST_RESTARTS = 3;

export function startConversation(game, talker, sentences) {
  const { player } = game;
  game.mode = 'talk';
  player.speedX = 0;
  player.ducking = false;
  player.onPhone = false;
  game.conversation = {
    talker,
    sentences,
    sentence: 0,
    round: 0,
    restarts: 0,
    ticksLeftBefore: game.ticksLeft,
  };
  startSentence(game.conversation);
  game.event('talk');
}

function startSentence(conversation) {
  conversation.text = conversation.sentences[conversation.sentence];
  conversation.length = 40 + Math.round(conversation.text.length * 1.5);
  conversation.ticks = conversation.length;
  conversation.pausing = false;
}

/** They talk, and pause for breath. A pause is the only time to say "anyway". */
export function continueConversation(game, jump) {
  const { conversation } = game;
  land(game.player);
  game.losePatience(conversation.talker.kind === 'goodbye' ? GOODBYE_COST : PATIENCE_COST);

  if (jump && (conversation.pausing || conversation.ticks <= EARLY)) return reply(game);
  if (jump && canRestart(conversation)) return restart(game);

  conversation.ticks--;
  if (conversation.ticks > 0) return;

  if (!conversation.pausing) {
    conversation.pausing = true;
    conversation.ticks = game.anyways > 0 ? PAUSE : FIRST_PAUSE;
    game.event('pause');
  } else if (conversation.sentence + 1 < conversation.sentences.length) {
    conversation.sentence++;
    startSentence(conversation);
  } else {
    game.addTask();
    endConversation(game, lines.whileYoureUp, 'other');
  }
}

/** He may have been caught in the air. */
function land(player) {
  if (player.y >= GROUND) return;
  player.speedY += GRAVITY;
  player.y = Math.min(GROUND, player.y + player.speedY);
  if (player.y === GROUND) player.speedY = 0;
}

function reply(game) {
  const { conversation } = game;
  const isGoodbye = conversation.talker.kind === 'goodbye';
  const { atTheDoor } = game.level.words;

  if (game.patience === 0) {
    game.addTask();
    endConversation(game, lines.sure);
    return;
  }

  game.anyways++;
  game.event('free');
  if (isGoodbye && conversation.round + 1 < atTheDoor.length) {
    conversation.round++;
    conversation.sentences = atTheDoor[conversation.round];
    conversation.sentence = 0;
    startSentence(conversation);
  } else {
    endConversation(game, isGoodbye ? lines.bye : lines.anyway);
  }
}

function canRestart({ ticks, length, restarts }) {
  return ticks < length - EARLY && restarts < MOST_RESTARTS;
}

/** Interrupting only makes them start again. */
function restart(game) {
  const { conversation } = game;
  conversation.restarts++;
  conversation.sentence = 0;
  startSentence(conversation);
  conversation.text = lines.asIWasSaying + conversation.text;
  game.event('again');
}

function endConversation(game, text, who = 'player') {
  const { player } = game;
  const { talker } = game.conversation;
  talker.dazed = 170;
  if (talker.kind === 'goodbye') talker.state = 'done';

  game.conversation = null;
  game.mode = 'play';
  player.immune = 110;
  player.speedY = 0;
  player.y = GROUND;
  game.say(text, 120, who);
  if (talker.kind === 'rider') arriveInLobby(game);
}
