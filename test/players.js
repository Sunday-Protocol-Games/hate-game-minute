// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Pretend players. Each is a function that looks at the game and answers with the keys it holds down.

const MOST_TICKS = 12000;

export function play(game, player) {
  for (let tick = 0; tick < MOST_TICKS && !game.isOver; tick++) game.step(player(game, tick));
  return game;
}

/** The same numbers every time for the same seed, so that a test which fails, fails again. */
export function randomFrom(seed) {
  let state = seed * 7919 + 1;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

/** Knows how, in both directions: waits for a pause, jumps what can be jumped, ducks under arms, and rides the chair. */
export function expert(game, tick) {
  if (game.mode === 'talk') return { jump: game.conversation.pausing && tick % 2 === 0 };
  if (game.mode === 'meeting') return { jump: game.meeting.item.jump === 'nod' && tick % 2 === 0 };
  if (game.mode === 'elevator') return { jump: tick % 12 === 0 };

  if (game.mode === 'stairs') return { jump: tick % 12 === 0 };
  if (game.mode === 'closet') return { jump: game.closet.step !== 'count' && tick % 12 === 0 };
  if (game.waitingAt) return {};

  const { player } = game;
  const { heading } = game.level;
  const ahead = ({ x }, from, to) => {
    const distance = (x - player.x) * heading;
    return distance > from && distance < to;
  };
  const near = ({ x }, distance) => Math.abs(x - player.x) < distance;
  const walkers = game.talkers.filter(({ kind, state }) => kind === 'walker' && state !== 'paired');
  const leaners = game.talkers.filter(({ kind, dazed }) => kind === 'leaner' && !dazed);

  const mustJump =
    game.level.pits.some((pit) => ahead(edgeOf(pit, heading), 0, player.chair ? 8 : 6)) ||
    (!player.chair && game.chairs.some((chair) => chair.speed === 0 && ahead(chair, 34, 40))) ||
    (!player.chair && !player.immune && walkers.some((one) => !one.dazed && ahead(one, 10, 24))) ||
    (!player.immune && game.geese.some((goose) => !goose.dazed && ahead(goose, 6, 20)));
  const invitationAhead = game.invitations.some(
    (one) => ['hanging', 'falling'].includes(one.state) && ahead(one, 4, 15),
  );

  const go = mustJump || !invitationAhead || Boolean(player.chair) || player.speedY !== 0;
  return {
    right: heading > 0 && go,
    left: heading < 0 && go,
    jump: mustJump && tick % 2 === 0,
    down: !player.immune && leaners.some((leaner) => near(leaner, 9)),
    phone: game.cake.held && !walkers.some((walker) => near(walker, 60)),
  };
}

/** The side of a pit that he comes to first. */
function edgeOf(pit, heading) {
  return { x: heading > 0 ? pit.x : pit.x + pit.width };
}

/** Somebody new: plays the same way, but loses track now and then, and misses a third of the jumps. */
export function beginner(seed) {
  const random = randomFrom(seed);
  let distracted = 0;
  return (game, tick) => {
    if (distracted > 0) {
      distracted--;
      const drifting = game.mode === 'play' && distracted < 25;
      return game.level.heading > 0 ? { right: drifting } : { left: drifting };
    }
    if (random() < 0.012) distracted = 20 + Math.floor(random() * 45);
    const keys = expert(game, tick);
    if (keys.jump && game.mode === 'play' && random() < 0.35) keys.jump = false;
    return keys;
  };
}

/** Hits the keys without looking. */
export function cat(seed, heading = 1) {
  const random = randomFrom(seed);
  let keys = {};
  return (game, tick) => {
    if (tick % 9 === 0) {
      keys = {
        right: random() < (heading > 0 ? 0.8 : 0.1),
        left: random() < (heading > 0 ? 0.1 : 0.8),
        jump: random() < 0.4,
        down: random() < 0.12,
        phone: random() < 0.08,
      };
    }
    return keys;
  };
}
