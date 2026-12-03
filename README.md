# 3steps 2gether

A bus ride shared with strangers.

You wait at a bus stop and get your travel licence, which gives you one action for the ride: grab a bar, follow raindrops, start an aura battle, clip your nails… When the bus comes, you get on with the others. Nobody chats and nobody likes anything. You just ride side by side, see what the others are doing, and do your one thing. When your action meets someone else's, the window writes down the small moment you shared.

**[Play it online](https://sarahbg30.github.io/md1-copresence-creative-coding/)**

## Context

Made for the course *Creative Coding & Future Web* (Master Media Design, HEAD–Genève, MD1 2026–27). The brief was ambient co-presence on the web: being on the same site at the same time and noticing each other, without the usual chats, clicks and likes.

A bus is a place where we do exactly that. We share a small space with strangers and see them out of the corner of our eye, but we rarely speak. *3steps 2gether* turns that quiet side-by-side feeling into a website: you are present, you see the others, and your one small action can meet theirs.

## How to play

0. **Choose your language**: once the game has loaded, clouds drift in very slowly from the left and birds come in from the right with the languages in their feet: Čeština, Deutsch, English, Español, Français, Lebnēni (Lebanese, written in Arabizi) and हिन्दी (Hindi). Riders in different languages share the same bus: each one reads what the others do in their own language, with the riders' names and the stops (gare, aéroport…) translated too.
1. **At the bus stop**, your travel licence shows your name and your assigned action. Your own name floats above you as "?".
2. **When the bus arrives**, you get on. Your name is in blue; the other riders' names float above their heads.
3. **Arrow keys** (or the ‹ › buttons on a phone held sideways) walk you along the bus. Stand still next to a free seat to sit down.
4. **The button under your window** does your action. Your window tells you what the people around you are doing.
5. You ride three stops, then get off. The route map at the top shows your four stops.

Add `?speed=40` to the address to make the ride go 40 times faster, for testing, and `?lang=fr` (or `en`, `es`, `de`, `cs`, `hi`, `leb`) to skip the language question.

### Riding together

The other riders are real people who have the page open at the same time as you. Everyone shares one bus, on the same clock. It never stops running: it drives the real stops of Geneva's tpg lines 6, 10 and 22, one line after the other, then starts again. When you arrive you wait for its next stop, get on, and ride three stops.

While you ride, the others see where you sit or stand, your name and what you do. When your action meets theirs, both windows write the moment down. Nothing is saved: when you close the page, you are gone from the bus. This goes through [playhtml](https://playhtml.fun)'s server, which only passes it along live.

The shared clock only runs at normal speed: with `?speed=40` you ride alone.

## Folders

```
3steps2gether-11-27-2026/
  code/              the website
    index.html       the page
    sketch.js        the game, drawn with p5.js
    rules.js         the rules: seats, stops, actions and what happens when two actions meet
    texts.js         every word of the game, in each language
    dreamcore-assets.js / dreamcore-filter.js   the dreamcore filter on the drawings
    live.js          connects the riders to each other with playhtml
  resized-assets/    the drawings, cut to their edges
    bus-stop/        shelter, ground, people waiting
    bus-pass/        the travel licence and its birds
    bus-ride/        the bus, seats, driver and riders
    background-assets/   road, clouds, yellow bird
    positions.js     where each drawing sits on the scene
  logbook/           research and process: notes, texts, images
```

### Run it on your computer

The filter reads the drawings' pixels, so the page has to be opened through a small local server, not by double-clicking it. From the repo folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/3steps2gether-11-27-2026/code/

### How the code is written

Every file follows the same few rules, so you can find your way in any of them:

1. **Each file starts by saying what it does** and which other files it uses.
2. **Sections** start with `// --- Name ---`. Settings come first, then the things that change, then the functions.
3. **Names.** Values that never change are in `CAPITALS` (`STOP_PAUSE`, `WINDOWS`). Values that change are in `camelCase` (`boardStop`, `shownWindow`). Functions say what they do: `drawBus`, `loadAll`, `walk`. A function that makes a picture once and keeps it is called `somethingPicture` (`routePicture`, `namePicture`).
4. **Time.** `now` is the page's time in milliseconds, the one the drawing uses. `t` is the time of the ride. Every `draw…` function is given `now`; none reads the clock itself.
5. **Units.** Bus units are pixels of the 2544 × 590 drawings. View units are the 980 × 650 window on them. Screen pixels are only used to place things on the screen.
6. **Movement in jumps.** Everything that moves (road, clouds, birds, the language screen) moves in jumps, like a flipbook. They all use the same helper, `inJumps(time, ms)`, and each layer says its `speed` (units per ms) and `step` (ms between two jumps).
7. **The filter.** Every drawing, name and picture goes through the dreamcore filter in `dreamcore-assets.js` and is shown with `DreamAssets.frame(picture, now)`.
8. **Colours** are named once: at the top of `sketch.js` for the canvas, and as CSS variables at the top of `index.html` for the page, with the same values.
9. **Words** are only in `texts.js`, in every language. The code never writes a sentence itself.

## Credits

- **Drawings, concept and design:** sarahbg30
- **[p5.js](https://p5js.org/)** 1.11.1, for drawing the game (LGPL)
- **[Gaegu](https://fonts.google.com/specimen/Gaegu)** by JIKJI SOFT, **[Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand)** by Patrick Wagesreiter (the accented letters), **[Kalam](https://fonts.google.com/specimen/Kalam)** by the Indian Type Foundry (Hindi) and **[Courier Prime](https://fonts.google.com/specimen/Courier+Prime)** by Alan Dague-Greene, from Google Fonts (SIL Open Font License)
- **[playhtml](https://github.com/spencerc99/playhtml)** 2.16.0 by Spencer Chang, for sharing the bus between riders (MIT)
- **[gifenc](https://github.com/mattdesl/gifenc)** by Matt DesLauriers, for the colour palette of the filter (MIT)
- Code written with help from Claude Code (Anthropic)
- Course: *Creative Coding & Future Web*, HEAD–Genève. Professor: Amaury Hamon. Assistants: Pablo Bellon, Sarah Meylan

## Team

- sarahbg30
