// Copyright 2026 Sunday Protocol Games. All rights reserved: see LICENSE.md.

export const talks = [
  [
    'GOT A MINUTE?',
    "IT'S ABOUT THE THING I SENT YOU.",
    "DID YOU SEE IT? I'LL JUST READ IT TO YOU.",
  ],
  [
    "HEADING OUT? I WON'T KEEP YOU.",
    'SO MY SISTER IS SELLING HER HOUSE.',
    "WELL. IT'S MORE OF A BARN.",
  ],
  ["I'D PUT IN A TICKET, BUT I SAW YOU.", 'IT MAKES A NOISE.', "IT ISN'T MAKING IT NOW."],
  ['ANY PLANS FOR THE WEEKEND?', 'WE HAVE A BOAT NOW.', "IT DOESN'T FLOAT YET."],
  ['IS THERE ANY CAKE LEFT?', 'I ONLY HAD THE ONE PIECE.', 'WHOSE BIRTHDAY IS IT, DO YOU KNOW?'],
  ['QUICK QUESTION.', 'IT HAS FOUR PARTS.', 'THE FIRST PART HAS A HISTORY.'],
  [
    'OH GOOD, YOU ARE STILL HERE.',
    'IS THE PRINTER DOWN FOR YOU TOO?',
    'WHO WOULD KNOW ABOUT THAT?',
  ],
  ['YOU KNOW COMPUTERS, RIGHT?', "IT'S MY COUSIN'S, ACTUALLY.", 'IT WAS IN A FIRE.'],
];

export const elevatorTalk = [
  'THANKS FOR HOLDING IT!',
  "SLOW TODAY, ISN'T IT?",
  'I ONCE GOT STUCK IN HERE.',
];

export const goodbyes = [
  ['WELL! HAVE A GOOD WEEKEND!'],
  ['OH! BEFORE YOU GO...'],
  ['SAY HI TO EVERYBODY FOR ME!'],
  ["ANYWAY, I'LL LET YOU GO. DRIVE SAFE."],
];

export const meeting = {
  waiting: "LET'S GIVE IT ANOTHER MINUTE FOR PEOPLE TO JOIN.",
  screen: 'CAN EVERYBODY SEE MY SCREEN?',
  volunteer: 'WHO WANTS TO TAKE THIS ONE?',
  sense: 'DOES THAT MAKE SENSE?',
  repeat: 'LET ME GO OVER THAT AGAIN.',
};

export const places = {
  desk: '',
  breakRoom: 'THE BREAK ROOM',
  accounts: 'ACCOUNTS',
  wetFloor: 'THE FLOOR IS WET',
  elevator: 'THE ELEVATOR',
  lobby: 'THE LOBBY',
  parkingLot: 'THE PARKING LOT',
};

export const remarks = {
  leaving: 'JUST HEADING OUT!',
  hallway: 'DID MOM REDO THE HALLWAY?',
  dad: 'FRIENDS OF DAD, PROBABLY.',
  chair: 'OH NICE, A CHAIR WITH WHEELS.',
  furnace: 'SOMEBODY SHOULD LOOK AT THAT FURNACE.',
  weather: 'WARM FOR THIS TIME OF YEAR.',
  bird: 'NICE BIRD.',
};

/** What is said when something happens. */
export const lines = {
  anyway: 'ANYWAY!',
  sure: 'SURE!',
  bye: 'BYE! BYE NOW. BYE.',
  asIWasSaying: 'SO, AS I WAS SAYING. ',
  whileYoureUp: "WHILE YOU'RE UP, COULD YOU ALSO...",
  doors: 'OH NO. THE DOORS. SORRY!',
  meetingOver: 'THAT COULD HAVE BEEN AN EMAIL.',
  accepted: 'ACCEPTED A MEETING. IT WAS OPTIONAL.',
  energyDrink: 'AN ENERGY DRINK. DINNER, THEN.',
  cakeOffered: 'HAVE SOME CAKE! YOU HAVE TO.',
  cakeEaten: 'IT WAS CARROT.',
  honk: 'HONK.',
};

/** What floats up over his head: always what something cost, or what it gave. */
export const popups = {
  seconds: (number) => `-${number} SEC`,
  patience: (amount) => `+${amount.toFixed(2)} PATIENCE`,
  full: 'PATIENCE IS FULL',
  empty: 'OUT OF PATIENCE',
  task: '+1 TASK',
  cake: '+1 CAKE',
  pairedOff: 'PAIRED OFF!',
  gotAway: 'GOT AWAY!',
  meeting: 'CLOCK X2',
};

export const screen = {
  patience: 'PATIENCE',
  reported: 'REPORTED',
  reportedValue: '5.00',
  measured: 'MEASURED',
  toFive: 'TO FIVE',
  double: 'TIME X2',
  tasks: (number) => `TASKS ${number}`,

  exit: 'EXIT',
  honk: 'HONK',
  chatter: ['HA HA', 'BLAH'],

  start: 'GO RIGHT >>',
  intro: [
    'IT IS FRIDAY. YOU HAVE TWO MINUTES.',
    "DON'T LET ANYBODY STOP YOU TO CHAT.",
    'CAUGHT? WAIT FOR A PAUSE, THEN JUMP.',
    'DUCK UNDER ARMS. CHAIRS HAVE WHEELS.',
  ],
  controls: ['ARROWS: RUN AND DUCK. SPACE: JUMP', 'X: PRETEND TO BE ON THE PHONE'],
  touchControls: ['STICK: RUN AND DUCK', 'PHONE: PRETEND TO BE ON A CALL'],

  sayAnyway: 'JUMP = ANYWAY!',
  saySure: 'JUMP = SURE!',
  closeDoor: 'JUMP=CLOSE DOOR',
  eat: 'HOLD X TO EAT IT. HIDE FIRST.',
  touchEat: 'HOLD EAT. HIDE FIRST.',
  noPatience: "NO PATIENCE: YOU CAN'T SAY NO. DRINK SOMETHING.",

  muted: 'MUTE',
  inMeeting: 'YOU FELL INTO A MEETING',
  nod: 'JUMP TO NOD',
  nodded: 'YOU NOD.',
  dontMove: "DON'T MOVE",
  volunteered: 'YOU JUST VOLUNTEERED. +1 TASK',

  timesUp: "TIME'S UP!",
  five: "IT'S FIVE.",
  standingThere: 'AND EVERYBODY SAW YOU STANDING THERE.',

  won: 'YOU MADE IT!',
  wonBut: (seconds) => `${seconds} SEC LEFT. YOUR KEYS ARE INSIDE.`,
  stayed: 'YOU STAYED.',
  stayedFor: 'IT IS DRINKS WITH EVERYBODY, THEN.',
  whereItWent: 'WHERE YOUR TWO MINUTES WENT',
  spent: {
    chats: 'CHATTING',
    meetings: 'MEETINGS',
    invitations: 'INVITES',
    goose: 'THE GOOSE',
    leaving: 'LEAVING',
  },
  seconds: (number) => `${number} SEC`,
  totals: ({ tasks, anyways, pairs }) =>
    `TASKS ${tasks}    ANYWAYS ${anyways}    PAIRED OFF ${pairs}`,
  again: 'JUMP = AGAIN',
};

/** The buttons, which are named for what they would do now, and what a screen reader is told. */
export const buttons = {
  jump: 'Jump',
  anyway: 'Anyway',
  sure: 'Sure',
  close: 'Close',
  nod: 'Nod',
  again: 'Again',
  phone: 'Phone',
  eat: 'Eat',
  won: (seconds) => `You reached the car with ${seconds} seconds left.`,
  stayed: 'It’s five. You stayed for drinks.',
};
