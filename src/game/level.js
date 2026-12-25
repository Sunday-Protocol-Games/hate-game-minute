// Copyright 2026 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import { places, remarks } from '../../content/words.js';

/** The way out, from the desk to the car. Each number is a distance from the left end. */
export const wayOut = {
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
};

/** The pit under `x`, if there is one. Two blocks at each edge will still hold you up. */
export function pitAt(level, x) {
  return level.pits.find((pit) => x > pit.x + 2 && x < pit.x + pit.width - 2);
}
