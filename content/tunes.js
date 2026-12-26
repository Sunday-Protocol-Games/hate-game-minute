// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Each number is a note, as on a MIDI keyboard, and 0 is a rest. `step` is how many seconds one lasts.
// The bass is an octave too high, because the chip can't go any lower.

export default {
  hall: {
    step: 0.13,
    lead: [
      69, 0, 72, 69, 0, 67, 69, 0, 76, 0, 74, 72, 0, 69, 67, 0, 69, 0, 72, 69, 0, 67, 64, 0, 67, 67,
      0, 69, 0, 0, 0, 0,
    ],
    bass: [57, 0, 57, 0, 57, 0, 64, 0, 53, 0, 53, 0, 55, 0, 55, 0],
  },
  meeting: {
    step: 0.42,
    lead: [64, 0, 0, 0, 64, 0, 0, 0, 65, 0, 0, 0, 64, 0, 0, 0],
    bass: [52, 52, 0, 52, 52, 0, 52, 0],
  },
  outage: {
    step: 0.15,
    lead: [
      69, 0, 70, 0, 69, 0, 0, 0, 69, 0, 70, 0, 72, 70, 69, 0, 64, 0, 65, 0, 64, 0, 0, 0, 64, 65, 67,
      65, 64, 0, 0, 0,
    ],
    bass: [57, 57, 0, 57, 57, 0, 58, 0, 57, 57, 0, 57, 53, 0, 52, 0],
  },
  five: { step: 1, lead: [0], bass: [0] },
  drinks: {
    step: 0.2,
    lead: [72, 71, 70, 69, 0, 0, 0, 0],
    bass: [57, 0, 56, 0, 55, 0, 0, 0],
    once: true,
  },
  car: {
    step: 0.12,
    lead: [69, 72, 76, 81, 0, 81, 0, 0],
    bass: [57, 0, 64, 0, 57, 0, 57, 0],
    once: true,
  },
};
