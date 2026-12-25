---
name: splashcade-art
description: Draw or change scenes, bosses, cabinets, light bulbs, shaders, particles or transitions in Splashcade. Use for anything in src/view or the look of the menus.
---
# The look: a shiny toy from 1986 that came alive

Three materials, never mixed up:
1. **The toy** is real plastic: formulas in `shaders/toy.js`, lit by a photo studio (`STUDIO`), sharp at any size.
2. **Rings, pegs and bumpers** are 3D and glossy (`solids.js`). They have a dark edge, so they stand out in any water.
3. **Everybody who lives in the tank** is painted vinyl (`paint.js`: `vinyl`, `ball`, `blob`), with a dark outline.
The scenery behind has no outline and never glows (the water shader caps it at 0.9). Light belongs to things that matter.

## A cabinet
Paint it in `view/cases/` (see `kit.js` for the coordinates), add it to `view/cases/index.js`, give it a name, colours and lamps in `content/toys.js`.
- `paint` is printed on the plastic. Buttons hide most of the base, so use bold patterns there: flames, waves, stripes, checkers.
- `over` reaches over the glass: one character in a lower corner, below y -3 and beyond x 3.4, so no ring hides behind it.
- One idea, three colours, too much of it. Pinball cabinets do not whisper.
- Only our own characters. Never a known one, not even "inspired by".

## A scene
`view/scenery/<name>.js` with `back` and `front`. Far things hazier (`haze`), one thing you remember, one joke. Keep the middle calm.

## Bosses
Parts in the atlas, moved by code. Emotions are in the eyes (`bosses/face.js`): they follow the nearest ring. Exaggerate squash and stretch when hurt.

## Motion and transitions
- Nothing cuts. The wave (`WASH`) belongs to the start of a tank only; the owner finds it annoying in menus. Cabinets: the beam of light (`uSwap`). Before a new tank: a trailer (`app/trailer.js`). Menus: float in, float out (`ui/pages.js`). Words: overshoot.
- A flash at most twice a second (`Camera.blink`). *Calm picture* turns off shaking, flashes and zoom; check that everything can still be understood.

## Check
Look at 390x760, 320x568, 844x390 and 1280x800, in at least three worlds. Is the ring you need the first thing you see?
Phones: under 40 draw calls, the atlas is one 2048 sheet, `app/pace.js` lowers the pixels of the tank when a phone is slow.
