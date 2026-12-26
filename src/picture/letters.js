// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The alphabet: five rows to a letter, three blocks to a row. Each digit is one row, in binary, so
// 5 is 101, which is a block, a gap and a block. "A" is 2, 5, 7, 5, 5:
//
//   010   . # .
//   101   # . #
//   111   # # #
//   101   # . #
//   101   # . #

// prettier-ignore
const LETTERS = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553',
  H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555',
  O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557',
  V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711',
  5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717',
  '.': '00002', ',': '00024', ':': '02020', '?': '71202', "'": '22000', '!': '22202',
  '-': '00700', '*': '52500', '=': '07070', '<': '12421', '>': '42124', '+': '02720',
};

/** The blocks of one character, as [column, row] pairs. A space, or an unknown one, has none. */
export function blocksOf(character) {
  const blocks = [];
  for (const [row, digit] of [...(LETTERS[character] ?? '')].entries()) {
    for (let column = 0; column < 3; column++) {
      if (Number(digit) & (4 >> column)) blocks.push([column, row]);
    }
  }
  return blocks;
}
