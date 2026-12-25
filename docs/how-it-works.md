# How it works

Sixty times a second, this game does the same three things: it reads the keys, moves everything a little, and
draws the result. This guide follows one of those sixtieths of a second, and then looks at the parts that are
less obvious.

## 1. The loop

[`src/machine/index.js`](../src/machine/index.js) asks the browser to call it before each frame. It can't simply
move the game one step each time, because screens differ: on a 120 Hz screen, everybody would walk twice as fast.

So it keeps an account. Each frame pays in the time that has passed, and each tick of the game costs a sixtieth
of a second. Most frames buy one tick. Some buy two, or none. If the computer stalls, the debt is capped at six
ticks, because a game that jumps ahead by five seconds is worse than one that lost them.

## 2. The keys

[`src/machine/controls.js`](../src/machine/controls.js) turns a keyboard, a stick on the screen and two buttons
into the same five words: `left`, `right`, `down`, `jump` and `phone`. The rest of the game never learns which
one you used.

A quick tap can begin and end between two ticks. If only the keys that are down _now_ counted, it would be lost.
So `read()` also returns whatever was pressed since the last time it was called.

## 3. The rules

`game.step(keys)` in [`src/game/game.js`](../src/game/game.js) is one tick. The game is always in one mode, and
each mode has a function: running down the hall, listening to somebody, sitting in a meeting, or waiting for the
elevator. That replaces a great many questions such as "can he jump while he's talking?" There is no such
question. Jumping belongs to one mode, and talking to another.

A jump, in [`player.js`](../src/game/player.js), is two lines of physics:

```js
player.speedY += GRAVITY;
player.y += player.speedY;
```

He starts with a speed of -2.32 (up is less), and gravity adds 0.1 each tick until he comes down again. Every
task he has been given makes the first number a little worse.

**The order matters.** Talkers check whether they have reached him before they take their step. The other way
around, everybody's arms would be half a block longer, and a jump that looks clear would fail now and then.

**There are two levels and one set of rules.** The way back is the same building in the other direction. A level has
a `heading`, which is 1 or -1, and any rule that means "ahead of him" multiplies by it:

```js
const distance = (invitation.x - player.x) * level.heading;
```

The end of the game, in [`sure.js`](../src/game/sure.js), is a small list of scenes. Each runs until it returns the
name of the next. It never looks at the keys, and that is the joke.

## 4. The picture

[`src/picture/`](../src/picture/index.js) reads the game and draws all of it, from the back to the front, every
time. Everything is made of one operation, a box of blocks:

```js
pen.box(x, y, width, height, color);
```

The figures are drawings made of letters, in [`content/figures.js`](../content/figures.js). You can see the snail
in the source code. The alphabet is smaller still: five digits for each letter, explained at the top of
[`letters.js`](../src/picture/letters.js).

## 5. The sound

The consoles of the 1970s divided one fixed frequency by a whole number to make a note. There are only 32 notes
in that, and most of them are out of tune. [`chip.js`](../src/sound/chip.js) does the same with today's audio, by
rounding every note to the nearest one that such a chip could play.

Music needs better timing than a browser's timers can give. So [`sound/index.js`](../src/sound/index.js) wakes up
every 40 milliseconds and schedules the next 140 on the audio clock. If a timer is late, the notes are already
waiting.

## 6. The glass

[`src/glass/`](../src/glass/index.js) knows nothing about this game. It takes any canvas and shows it on an old
television. Three small programs run on the graphics card:

1. **Phosphor** keeps some of the last frame, so that light fades instead of going out.
2. **Blur**, across and then down, makes the glow. It runs twice, so that the glow is wide.
3. **Tube** bends the picture, and adds the scanlines, the colored stripes and the reflection of a room.

Anybody who has asked their computer for less motion gets a tube that stands still.

## How it's tested

The rules don't know about a screen, so a test can play two minutes of game in a few milliseconds.
[`players.js`](../test/players.js) has three pretend players: an expert, a beginner who loses track now and then,
and a cat on the keyboard.

- The **expert** has to win. If not, the game is too hard, or broken.
- The **beginner** has to win sometimes. The test prints how often, and that number is how the game was balanced.
- The **cat** plays 300 games, to find the places where you can get stuck.

## Things to try

1. Draw yourself in `content/figures.js`.
2. Move a pit in [`level.js`](../src/game/level.js), run `npm test`, and see what the beginners make of it.
3. Add a `purr` to [`effects.js`](../src/sound/effects.js).
4. Put the glass over a canvas of your own. It needs `createGlass(screen, picture)`, and `power(true)`.
