<p align="center">
  <img src="art/banner.jpg" alt="A rendering made to look like a photograph: the box of Got a Minute?, a Humans &amp; Tax Evasion adventure, stands on a wooden desk beside an old monitor that is running the game. On its cover, a bearded man runs from an enormous clock and three demons with paperwork." width="960">
  <br><sub>There is no box. The game is real, and it is free.</sub>
</p>

# Got a Minute?

**A Humans & Tax Evasion Adventure**

It's Friday, you have two minutes, and everybody wants a word.

This is a blocky side-scroller about leaving work. Run, jump over your colleagues, duck under their arms, and wait
for a pause to say "anyway". Then you remember your keys, the network goes down, and you have to go back in. Nobody can
lose: at five o'clock, there are drinks.

For mature audiences, 18 and up.\*<br>
<sub>\*There is nothing in here that would harm a 13-year-old. They just have not suffered enough to enjoy it.</sub>

It's one of the games of the tabletop roleplaying game
[Humans & Tax Evasion](https://humansandtaxevasion.com)™, in which demons play humans.

<p align="center">
  <img src="art/talk.png" alt="Caught by a colleague. The game says: jump to say anyway" width="312">
  <img src="art/chair.png" alt="Leaping from an office chair, over a pit with a meeting in it" width="312">
  <img src="art/elevator.png" alt="Waiting for the elevator to close, while somebody runs for it" width="312">
</p>

## The manual

<p align="center">
  <img src="art/manual.jpg" alt="The manual, a card folded in three. On the front, a bearded man runs down an office corridor while a demon leans out of every cubicle. Behind it, a large friendly demon with a mug of coffee blocks the way and asks: Got a minute? Inside are six safety-card pictures, the keys, and a map of the way out" width="940">
</p>

There's a [manual](manual/got-a-minute-manual.pdf), as there used to be one in the box. Nobody has time to read one, so
it's a single card, like the one in the seat pocket of an airplane, and reading it takes two minutes. Somebody will stop
you when you open it. There's also a [sheet](manual/got-a-minute-manual-sheet.pdf) to print, on both sides, flipped on the
short edge, and fold in three.

## Run it

You need [Node.js](https://nodejs.org) 22 or later. There is nothing to install.

```shell
npm run dev      # in a browser, at http://localhost:4350/
npm test
npm run build    # writes dist/, which any web server can serve
```

## Read it

The code is meant to be read. It's plain JavaScript, with no framework, no game engine and no packages: the
picture is drawn in blocks, the sound is made from square waves, and the old television is a shader.
[How it works](docs/how-it-works.md) is a tour, and there are [cheat codes](docs/extensions.md) and a
[walkthrough](docs/walkthrough.txt), which gives away the ending.

| Folder         | What's in it                                                      |
| -------------- | ----------------------------------------------------------------- |
| `src/game/`    | The rules, sixty ticks a second. They know nothing about a screen |
| `src/picture/` | Draws the game, 160 blocks by 110                                 |
| `src/sound/`   | A bad sound chip, on purpose                                      |
| `src/glass/`   | Shows any canvas on an old television                             |
| `src/machine/` | The keys, the stick, and the loop that runs it all                |
| `content/`     | The writing, the figures and the tunes                            |
| `art/`         | The box, the logos and the screenshots                            |
| `manual/`      | The printed manual, to read or to fold                            |
| `test/`        | Plays the game several hundred times, well and badly              |

## Rules for changing it

- Nothing that must be read blinks.
- Whatever costs time or patience says so when it happens, over his head, and again in the count at the end.
- The controls are never taken away unless the player can see what is holding him.
- Somebody who knows how gets out with time to spare. Somebody new often does. `npm test` says how often.

## What it can't do yet

It's played by eye, and somebody who uses a screen reader can't play it.

## Privacy and security

The game has no accounts, no server and no trackers, and it stores nothing.

Each change is tested and scanned, and the scans run again every week. The
[OpenSSF Scorecard](https://scorecard.dev/viewer/?uri=github.com/Sunday-Protocol-Games/hate-game-minute) for this
repository is public. To report a problem, see the
[security policy](https://github.com/Sunday-Protocol-Games/.github/blob/main/SECURITY.md).

## License

The code is under the [Apache License 2.0](LICENSE-APACHE-2.0.txt). The writing, figures, music, names and
characters are not licensed. [LICENSE.md](LICENSE.md) says which files are which.

AI tools helped to make the code and the pictures, under a human's direction.

---

<p align="center">
  <a href="https://humansandtaxevasion.com"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="art/hte-initials-on-dark.svg">
    <img src="art/hte-initials-on-light.svg" alt="Humans &amp; Tax Evasion" height="90">
  </picture></a>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://github.com/Sunday-Protocol-Games"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="art/spg-full-light-ink.svg">
    <img src="art/spg-full-dark-ink.svg" alt="Sunday Protocol Games" height="90">
  </picture></a>
</p>

<p align="center"><sub>Sunday Protocol Games™ and Humans &amp; Tax Evasion™ are trademarks of their owner.</sub></p>
