// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

const talks = [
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

const goodbyes = [
  ['WELL! HAVE A GOOD WEEKEND!'],
  ['OH! BEFORE YOU GO...'],
  ['SAY HI TO EVERYBODY FOR ME!'],
  ["ANYWAY, I'LL LET YOU GO. DRIVE SAFE."],
];

const meeting = {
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

  birdAgain: 'SAME BIRD.',
  snail: 'EVEN THE SNAIL IS GOING HOME.',
  dark: 'DAD FORGOT THE ELECTRIC BILL.',
  furnaceAgain: 'I KNEW IT. IT WAS THE FURNACE.',
  quiet: 'WHO LEFT ALL THESE PEOPLE ON?',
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
  energyDrink: 'AN ENERGY DRINK. DINNER, THEN.',
  cakeOffered: 'HAVE SOME CAKE! YOU HAVE TO.',
  cakeEaten: 'IT WAS CARROT.',
  honk: 'HONK.',

  noElevator: 'THE ELEVATOR NEEDS THE NETWORK. STAIRS, THEN.',
  upstairs: 'IT WAS NEVER THIS MANY STAIRS.',
  noBadge: "NO NETWORK, NO BADGE. WHAT'S IN THIS CLOSET?",
  fixed: "I DIDN'T TOUCH ANYTHING.",
  keys: 'MY KEYS! UNDER THE KEYS I THOUGHT WERE MY KEYS.',
  asks: 'GOT A MINUTE?',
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
  opened: 'BEEP!',
  readAgain: 'READ ERROR',
  lostCount: 'LOST COUNT',
  fixed: "IT'S BACK!",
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
  stairs: 'STAIR',
  knock: 'KNOCK',
  honk: 'HONK',
  chatter: ['HA HA', 'BLAH'],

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

  holdStill: 'HOLD STILL FOR THE BADGE READER.',
  climb: 'JUMP = CLIMB',
  turnOff: 'JUMP = TURN IT OFF',
  turnOn: 'JUMP = TURN IT ON',
  answerDoor: 'JUMP = ANSWER',
  closet: 'TURN IT OFF. COUNT TO TEN. TURN IT ON.',
  counting: 'COUNT TO TEN. DO NOTHING ELSE.',
  update: 'UPDATE 46 OF 47. DO NOT TURN OFF.',

  won: 'YOU MADE IT!',
  wonBut: (seconds) => `${seconds} SEC LEFT. YOUR KEYS ARE INSIDE.`,
  stayed: 'YOU STAYED.',
  saidSure: 'YOU SAID SURE.',
  saidSureBut: 'YOU HAD YOUR KEYS AND EVERYTHING.',
  whereItWent: 'WHERE YOUR TWO MINUTES WENT',
  spent: {
    chats: 'CHATTING',
    meetings: 'MEETINGS',
    invitations: 'INVITES',
    tickets: 'TICKETS',
    goose: 'THE GOOSE',
    leaving: 'LEAVING',
  },
  seconds: (number) => `${number} SEC`,
  totals: ({ tasks, anyways, pairs }) =>
    `TASKS ${tasks}    ANYWAYS ${anyways}    PAIRED OFF ${pairs}`,
  again: 'JUMP = AGAIN',
  goBack: 'JUMP = GO BACK IN',
  helped: 'WITH HELP FROM AN EXTENSION',
};

/** The buttons, which are named for what they would do now, and what a screen reader is told. */
export const buttons = {
  jump: 'Jump',
  anyway: 'Anyway',
  sure: 'Sure',
  close: 'Close',
  nod: 'Nod',
  again: 'Again',
  goBack: 'Go back in',
  climb: 'Climb',
  turnOff: 'Turn it off',
  answer: 'Answer',
  turnOn: 'Turn it on',
  phone: 'Phone',
  eat: 'Eat',
  won: (seconds) => `You reached the car with ${seconds} seconds left. Your keys are on your desk.`,
  saidSure:
    'You got your keys, and reached the car. Somebody asked if you had a minute. You said sure.',
  stayed: 'It’s five. You stayed for drinks.',
};

/** What is different about each way through the building. */
export const wayOut = {
  start: 'GO RIGHT >>',
  intro: [
    'IT IS FRIDAY. YOU HAVE TWO MINUTES.',
    "DON'T LET ANYBODY STOP YOU TO CHAT.",
    'CAUGHT? WAIT FOR A PAUSE, THEN JUMP.',
    'DUCK UNDER ARMS. CHAIRS HAVE WHEELS.',
  ],
  talks,
  atTheDoor: goodbyes,
  meeting,
  caught: 'ACCEPTED A MEETING. IT WAS OPTIONAL.',
  stayedFor: 'IT IS DRINKS WITH EVERYBODY, THEN.',
};

export const wayBack = {
  start: '<< GO LEFT',
  intro: [
    'YOUR KEYS ARE ON YOUR DESK.',
    'THE NETWORK JUST WENT DOWN.',
    'THE CLOCK WENT WITH IT, AND SAYS 2:00.',
    'EVERYBODY KNOWS THAT YOU DO COMPUTERS.',
  ],
  talks: [
    ['IS IT DOWN FOR YOU TOO?', 'IT WAS FINE THIS MORNING.', 'I ONLY CLICKED IT THE ONCE.'],
    ['OH, THANK GOODNESS. IT.', "YOU'RE NOT IT?", 'YOU HAVE A LOOK OF IT ABOUT YOU.'],
    ['IS IT THE CLOUD?', 'I CAN SEE ONE FROM MY WINDOW.', 'IT LOOKS ALL RIGHT TO ME.'],
    ["I'VE TURNED MY SCREEN OFF AND ON.", 'NOW THE SCREEN IS OFF.', 'IS THAT PART OF IT?'],
    ['SHOULD WE ALL GO HOME?', 'NOBODY HAS SAID THAT WE CAN.', 'WHO WOULD SAY?'],
    ['I HAD A SPREADSHEET OPEN.', 'IT GOES BACK TO 1987.', 'DID I SAVE IT, DO YOU KNOW?'],
    ['WHILE YOU ARE FIXING IT...', 'MY CHAIR SQUEAKS.', 'IT ONLY SQUEAKS WHEN I SIT IN IT.'],
  ],
  fixedTalks: [
    [
      "IT'S BACK! WHAT DID YOU DO?",
      'YOU SHOULD WRITE THAT DOWN.',
      'COULD YOU SHOW EVERYBODY MONDAY?',
    ],
    ["IT'S FASTER NOW.", 'IT IS TOO FAST.', 'CAN YOU PUT IT BACK?'],
  ],
  atTheDoor: [
    ["YOU'RE BACK! HOW WAS THE WEEKEND?"],
    ['IS IT DOWN OUTSIDE AS WELL?'],
    ["ANYWAY, I'LL LET YOU GO. DRIVE SAFE."],
  ],
  meeting: {
    waiting: 'THANKS FOR JOINING THE OUTAGE CALL.',
    screen: "I'D SHARE MY SCREEN, BUT IT'S DOWN.",
    volunteer: 'WHO WAS THE LAST PERSON TO TOUCH IT?',
    sense: 'SHALL WE MEET AGAIN IN TEN MINUTES?',
    repeat: 'SORRY, YOU BROKE UP. SAY THAT AGAIN?',
  },
  knocks: ['IS IT BACK YET?', 'WAS THAT FOUR, OR FIVE?', 'ARE YOU COUNTING? I CAN COUNT.'],
  caught: "A TICKET. IT'S ASSIGNED TO ME.",
  stayedFor: 'NOBODY CAN PAY. THE NETWORK IS DOWN.',
};

/** What it says when an extension is dialed: see src/game/extensions.js. */
export const extensions = {
  lunch: 'EVERY CLOCK IS AT LUNCH.',
  goose: 'NOBODY STOPS A GOOSE.',
  energy: 'YOU HAVE HAD ELEVEN ENERGY DRINKS.',
  shuttle: 'THE SHUTTLE IS HERE.',
  volunteer: 'THANK YOU FOR VOLUNTEERING.',
};
