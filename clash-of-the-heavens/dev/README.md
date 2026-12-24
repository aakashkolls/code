# Working files of Clash of the Heavens

The game itself is `../index.html`, one file with everything in it. It is put together from the pieces in `parts/`.

- `bash build.sh` joins `parts/` and `fonts/fonts.css` into `dev/index.html`. After testing, that file is copied over `../index.html`.
- `parts/20_roster.js` holds the gods, `40_looks.js` how they are drawn, `85_powers.js` their powers, `60_stage.js` the arenas, `96_online.js` online play, `99_ui.js` the screens.
- `t_*.js` check controls, combat, menus, touch, sound and game controllers. `sim.js` with `both.sh` lets the computer play thousands of matches to check the balance. `fuzz2.js` presses random buttons. `net/roll.js` checks that both computers of an online match always agree.
- `online.sh 1` to `online.sh 6` play online matches between two browsers. They need `npm install peer ws aedes` inside `net/srv` and the `mosquitto` program.

All tests need Node with Playwright.

## Gifts, lives and chat

- `parts/88_gifts.js` holds the gifts that drop into the arena. `giftsim.js` plays whole matches with gifts and any number of lives.
- Chance that decides something in a match goes through `luck`, never `rnd`: `rnd` also feeds the sparks and can differ between two computers.
- Raise `PROTOCOL` in `parts/96_online.js` whenever a rule of the match or the message format changes.
