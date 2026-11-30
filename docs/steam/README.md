# The Steam page kit (first pass, 2026-11-30)

Made only from the game itself: every frame is rendered by the game (headless Chrome, `&film=2`, HUD hidden), the
music is the game's own tunes (`src/audio/tunes.ts`: "Still Water", "Hammer and Bellows", "A Golden Wedge"), and the
lettering is the title screen's own logo style (`src/ui/boot.ts`).

- `STORE_PAGE_TEXT.md`: short description, About This Game, tags, settings.
- `scripts/`: how it was made (run from a working folder with the game built and served on port 5198).
  - `shoot.mjs` films a clip (`node shoot.mjs raw/widow 270 "level=widowpit&god&autofight&chase=-4,2,5" 20`).
  - `still.mjs` renders one still at any size (the capsule key art: the intro held at t=18.6 with `&eye=&look=`).
  - `cards.mjs` renders the logo and the trailer's title cards; `overlay.mjs` the disclaimer.
  - `compose.py` builds every capsule; `edit.py` cuts the trailer (the music mix is in the ffmpeg line in the notes).
The rendered files (trailer, 13 screenshots, capsules) are too big for the repository: they were sent to the owner.
