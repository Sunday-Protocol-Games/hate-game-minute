// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import * as words from '../../content/words.js';

const { places, remarks } = words;

/** The way out, from the desk to the car. Each number is a distance from the left end. */
export const wayOut = {
  heading: 1,
  words: words.wayOut,
  start: 40,
  snail: { from: -150, speed: 0.36 },
  falling: 'invitations', // what drops from the ceiling: also its name in the count at the end

  length: 2940,
  car: 2890,
  exit: 2400,

  // `look` chooses the walls and the floor: see src/picture/scenery.js.
  places: [
    { from: 0, look: 'cubicles', name: places.desk },
    { from: 760, look: 'breakRoom', name: places.breakRoom },
    { from: 1060, look: 'cubicles', name: places.accounts },
    { from: 1440, look: 'wetFloor', name: places.wetFloor },
    { from: 1700, look: 'cubicles', name: places.elevator },
    { from: 2000, look: 'lobby', name: places.lobby },
    { from: 2400, look: 'parkingLot', name: places.parkingLot },
  ],
  remarks: [
    { x: 45, text: remarks.leaving },
    { x: 235, text: remarks.hallway },
    { x: 385, text: remarks.dad },
    { x: 1095, text: remarks.chair },
    { x: 1330, text: remarks.furnace },
    { x: 2430, text: remarks.weather },
    { x: 2480, text: remarks.bird },
  ],

  // The second pit is too wide to jump. The chair is there for that.
  pits: [
    { x: 340, width: 26 },
    { x: 1250, width: 60 },
    { x: 1622, width: 28 },
  ],
  wet: { from: 1440, to: 1690 },
  furnace: 1335,
  elevator: 1940,
  lobby: 2004,

  walkers: [165, 470, 545, 935, 990, 1385, 1500, 1840, 2110, 2170],
  leaners: [650, 1760],
  goodbye: 2330,
  geese: [2560, 2740],

  invitations: [250, 300, 420, 505, 700, 1090, 1180, 1350, 1420, 1560, 1810, 1880, 2090, 2220],
  chairs: [1125, 2060],
  cans: [600, 1040, 1720, 2255],
  cake: 850,
  doors: [],
};

/**
 * The way back, from the car to the desk, through the same building. The network is down, so the
 * elevator doesn't run, and each door has to think about who he is.
 */
export const wayBack = {
  ...wayOut,
  heading: -1,
  words: words.wayBack,
  outage: true,
  start: 2862,
  snail: { from: 2215, speed: 0.36 },
  falling: 'tickets',

  remarks: [
    { x: 2790, text: remarks.birdAgain },
    { x: 2280, text: remarks.snail },
    { x: 1900, text: remarks.dark },
    { x: 1395, text: remarks.furnaceAgain },
    { x: 960, text: remarks.quiet },
  ],

  walkers: [2255, 2190, 2095, 1800, 1560, 1490, 1190, 940, 880, 640, 575, 240, 150],
  leaners: [1760, 780],
  geese: [2740, 2560],
  invitations: [2300, 2140, 1850, 1600, 1530, 1420, 1160, 1010, 900, 720, 610, 280, 200],
  chairs: [2230, 1385],
  cans: [2060, 1700, 1040, 660],
  cake: 0,

  // The last door never opens by itself. The closet beside it is where the trouble is.
  doors: [
    { x: 1700, dead: false },
    { x: 1060, dead: false },
    { x: 470, dead: true },
  ],
  desk: 46,
};

/** The pit under `x`, if there is one. Two blocks at each edge will still hold you up. */
export function pitAt(level, x) {
  return level.pits.find((pit) => x > pit.x + 2 && x < pit.x + pit.width - 2);
}

/** The number of the place that `x` is in. */
export function placeAt(level, x) {
  return level.places.findLastIndex((place) => x >= place.from);
}
