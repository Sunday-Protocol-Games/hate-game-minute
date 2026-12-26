// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The maps in docs/walkthrough.txt, drawn from the level itself. If the level changes, the test that
// compares them fails, and prints the map that belongs in the guide.

const SCALE = 10; // blocks to a letter
const LETTERS = {
  walkers: 'w',
  leaners: 'L',
  geese: 'G',
  chairs: 'h',
  cans: 'c',
};

function row(level, base) {
  return Array(Math.ceil(level.length / SCALE)).fill(base);
}

function put(cells, letter, places) {
  for (const place of places) cells[Math.floor((place.x ?? place) / SCALE)] = letter;
}

/** Three rows: what drops from the ceiling, who is in the hall, and the floor. */
function draw(level) {
  const ceiling = row(level, ' ');
  put(ceiling, '!', level.invitations);

  const hall = row(level, ' ');
  for (const kind of ['walkers', 'leaners', 'geese']) put(hall, LETTERS[kind], level[kind]);
  put(hall, 'B', [level.goodbye]);
  put(hall, 'E', [level.elevator]);
  put(hall, 'D', level.doors);
  put(hall, '$', [level.car]);
  if (level.cake) put(hall, '%', [level.cake]);

  const floor = row(level, '_');
  for (const kind of ['chairs', 'cans']) put(floor, LETTERS[kind], level[kind]);
  for (const { x, width } of level.pits) {
    for (let at = x; at < x + width; at += SCALE) put(floor, 'U', [at]);
  }
  return [ceiling, hall, floor];
}

/** The map of one place in the building, by its number in `level.places`. */
export function mapOf(level, number) {
  const from = level.places[number].from / SCALE;
  const to = (level.places[number + 1]?.from ?? level.length) / SCALE;
  return draw(level).map((cells) => cells.slice(from, to).join('').trimEnd());
}

export function clockOf(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
