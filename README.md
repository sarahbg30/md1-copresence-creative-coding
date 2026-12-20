# 3stops 2gether

A silly, cute shared bus ride, where the only thing you do is look.

You wait at the bus stop. When the bus comes, you get on with the others. Nobody chats and nobody likes anything: you ride side by side and see what the others are doing. Your mouse is your eyes: wherever you put it, your character's head turns, and everyone else sees where you are looking. You can look out at a bird or a cloud, or look at someone. They may look back, or they may not. When two people really look at each other, the screen slowly closes in on the two of them, like a very dramatic movie about nothing. It is silly and cute on purpose: big round heads turning, staring contests with strangers, everyone checking out the same little bird.

## Live sites

| Version | Play |
|---|---|
| **12-24-2026** (latest: looking, the mini bus, the bird that lands) | **[sarahbg30.github.io/…/3steps2gether-12-24-2026](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-12-24-2026/code/)** · only the bus stop: **[…/code/?stop](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-12-24-2026/code/?stop)** |
| **12-17-2026** | **[sarahbg30.github.io/…/3steps2gether-12-17-2026](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-12-17-2026/code/)** · only the bus stop: **[…/code/?stop](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-12-17-2026/code/?stop)** |
| **12-11-2026** (puppet test) | **[sarahbg30.github.io/…/3steps2gether-12-11-2026](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-12-11-2026/code/)** |
| **12-03-2026** | **[sarahbg30.github.io/…/3steps2gether-12-03-2026](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-12-03-2026/code/)** |
| **11-27-2026** (first) | **[sarahbg30.github.io/…/3steps2gether-11-27-2026](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-11-27-2026/code/)** |

Each version has its own bus: people on one don't meet people on the other.

### Early prototypes (November 2026)

The first tries, before *3stops 2gether*. In these, everyone else on the bus is a fake rider, so you ride alone.

| Prototype | Play |
|---|---|
| **Illustrated** (Nov 18): the orange departure board, the bus GIF, faces in the windows, a `next` button to skip the wait | **[…/prototypes-11-2026/](https://sarahbg30.github.io/md1-copresence-creative-coding/prototypes-11-2026/)** |
| **ASCII** (Nov 18): everything drawn in text, a double decker on phones | **[…/prototypes-11-2026/ascii/](https://sarahbg30.github.io/md1-copresence-creative-coding/prototypes-11-2026/ascii/)** |
| **p5.js bus** (Nov 27): the drawings in p5.js with the dreamcore filter, starting at the bus stop | **[…/prototypes-11-2026/bus-p5/](https://sarahbg30.github.io/md1-copresence-creative-coding/prototypes-11-2026/bus-p5/)** |
| **Drawn bus game** (Nov 17): the first game with the drawings, walk buttons on phones | **[…/prototypes-11-2026/bus/](https://sarahbg30.github.io/md1-copresence-creative-coding/prototypes-11-2026/bus/)** |

## Context

Made for the course *Creative Coding & Future Web* (Master Media Design, HEAD–Genève, MD1 2026–27). The brief was ambient co-presence on the web: being on the same site at the same time and noticing each other, without the usual chats, clicks and likes.

A bus is a place where we do exactly that. We share a small space with strangers and see them out of the corner of our eye, but we rarely speak. What happens between us is mostly looks: we glance at someone, look away when they notice, stare out of the window, catch someone's eye by accident. Seen from outside, it is a little absurd.

*3stops 2gether* plays with those looks and pushes them until they get funny. The first versions gave each rider things to do (an action, then a checklist of three). Since 12-11 we have taken almost everything away and kept the looking: it is the one thing everyone does on a bus, and with exaggerated heads, a zoom that takes a stare far too seriously and birds that wait to be noticed, it turns into a silly, cute game of being together without speaking.

## Looking (12-24)

The version we work on now. Everything in it is built around where you look.

- **Your mouse is your eyes.** Your character's head follows the mouse, in twelve directions, and tips far up and down. Put the mouse right on your face and you look straight ahead.
- **Everyone sees where you look.** The other players see your head turn, live, and you see theirs.
- **Looking at things.** Put the mouse on a **bird** or a **cloud**: your head turns to it and follows it as it moves. Only birds and clouds can be looked at, so the look doesn't jump around.
- **Looking at someone.** Put the mouse on another player's face: your head turns to them, and they see it. They can look back, or keep looking elsewhere.
- **Looking at each other.** When both of you look at each other at the same time, the screen slowly zooms in on the two of you, for as long as you hold it. When one of you looks away, it comes back.
- **The demo bird teaches you to look.** At the beginning, the yellow bird of the loading screen keeps flying into the game and lands on the left of the shelter's roof. You can't walk yet, only look. The bird waits for you to look at it: put your mouse on it, a "!" shows, it flies off, and you walk in to the stop. This is your alone time; only then do you see the other players, and they see you. Dev panel **6** turns the demo off (and on again); the browser remembers it.
- **A bot to look at.** Dev panel **4** adds a rider who sometimes looks back when you look at it, sometimes not, and sometimes looks at you first. It is how we test looks when we are alone.

### Where we want to go

Ideas we are working on, not in the game yet:

- Looking at someone who doesn't look back.
- A small drop of sweat when a look goes on a bit too long.
- Being able to look at the birds together, and the birds reacting to looks.

### The rest of 12-24

It starts from 12-17, plus:

- **WASD** walk like the arrow keys (ZQSD on a French keyboard: the keys are read by where they are).
- **The mini bus.** The bus is cut down to three windows and two wheels, and the whole of it fits on the screen, so you can see everyone's heads at once.
- **20 names, in English.** Your pass gives you one of 20 names: Snail, Egg, Yeast, Coconut, Cherry, Pig, Cat, Pigeon, Octopus, Clementine, Banana, Pomegranate, Cantaloupe, Crab, Tomato, Artichoke, Frog, Blueberry, Broccoli, Sheep. Each one will get its own little sign on the character (pig ears, cherry earrings…). Two riders never share a name, unless there are more than 20 people. The game is only in English now; the other languages stay in 12-03.
- **Your bus pass.** There is no pass button any more: click the **"Waiting for the bus"** board (or press **P**). Its back says "The bus will come when it will come". Any key, or a click outside the pass, puts it away.
- **The sky** is a light blue, #8FD8FF, and goes through the dreamcore filter like the drawings. Dev panel **7** tries other blues, **8** comes back to this one.
- On your own computer (localhost), **N** skips the waiting.

## How to play (12-17)

This version builds on the puppets of 12-11 and lets you move around everywhere.

1. **At the bus stop**, click the sidewalk or use the **arrow keys** to walk (up and down move you nearer or further). You can't walk off the screen or into the bus stop's posts. Hover a free seat on the bench and click it to sit down.
2. **The others** are shown where they really are: standing where they stopped, or on the seat they chose, walking when they move.
3. **In the bus**, the arrow keys walk you along the aisle, and you click a free seat to sit down.
4. **At your last stop**, you walk to the front and get off by the door next to the driver, onto the sidewalk.

**Only the bus stop.** Add `?stop` to the address ([this link](https://sarahbg30.github.io/md1-copresence-creative-coding/3steps2gether-12-17-2026/code/?stop)) and the bus never comes: you stay at the stop with everyone else who opened the same link. It is the link to give testers.

**Dev panel.** Without `?stop`, the **space bar** shows a small panel: **1** the stop, **2** the bus, **3** the end, **4** adds a bot, **5** turns "only the bus stop" on and off. In 12-24 it also has **6** the demo on or off, **7** another blue for the sky, **8** the sky's own blue.

After a new version is pushed, GitHub keeps the old one for about ten minutes: reload with **Cmd+Shift+R** to get it. A page that meets riders on a newer version reloads itself.

## How to play (12-11)

This version tries the characters as puppets made in Blender, played only with the mouse. It is in English, with no names, no actions and no checklist yet.

1. **At the bus stop**, the board says "Waiting for the bus". Your character's head follows the mouse, like the hand of a clock: 12 directions around the face, and it turns further when the mouse is far away (up at the birds). The others look around on their own.
2. **Click the sidewalk** to walk there. **Hover a free seat** on the bench to see a light ellipse on it, and **click it** to sit down. Click anywhere else to get up again.
3. **In the bus**, everyone sits in profile, facing the front of the bus, and your head still follows the mouse. The windows are clear.
4. The little pass in the top left corner still opens your bus pass.

The blue and orange characters are puppets: their bodies are the drawings inflated into 3D in Blender, with a skeleton to turn the head and walk, then rendered as pictures (`resized-assets/puppet/`). The brown character keeps its drawing for now.

## How to play (12-03)

0. **Choose your language**: while the game loads, the yellow bird follows your mouse (or your finger). Then clouds drift in from the left and birds come in from the left (flying backwards) with the languages in their feet: Čeština, Deutsch, English, Español, Français, Lebnēni (Lebanese, written in Arabizi) and हिन्दी (Hindi). Riders in different languages share the same bus: each one reads what the others do in their own language, with the riders' names translated too.
1. **At the bus stop**, you wait for the bus with the others, on the bench or standing. Everyone's name floats above them as "?"; yours shows once you have looked at your pass. The board on the shelter says "Welcome to the bus stop". Some rides it rains or snows.
2. **Your bus pass**: the little pass in the top left corner (or the **P** key) opens it. It shows your name and what the game is; it is a card in 3D, so drag it to turn it around ("Write your own journey" is on the back). Press the little pass (or **P**) again to put it away.
3. **When the bus arrives**, you get on. Your name is in blue; the other riders' names float above their heads.
4. **Arrow keys** (or the ‹ › buttons on a phone held sideways) walk you along the bus. Stand still next to a free seat to sit down.
5. **Your checklist**: the little clipboard in the top right corner (or the **L** key) opens it. There are three things to do on the ride:
   - **Something fun** (do the 67): when you are next to someone.
   - **Something gross** (burp): when you are sitting.
   - **Something sweet** (blow bubbles): when a bird flies past your window.

   The **"do something"** button, in the white band above your window, only shows when you can do one of them. Each one gets a tick on the clipboard when you have done it. What everyone does comes out of their window and goes round the bus on the orange ribbon, like a conveyor belt: along the top to the back, then back along the bottom to the front. Several lines can ride it at once; they never pile up.
6. You ride three stops, then get off. The route map at the top shows your four stops; every stop is just "the bus stop". **"Next bus"** takes you straight back to the bus stop for another ride.

Add `?speed=40` to the address to make the ride go 40 times faster, for testing, `?lang=fr` (or `en`, `es`, `de`, `cs`, `hi`, `leb`) to skip the language question, `?weather=rain` (or `snow`, `clear`) to choose the weather, and `?sky` to try background colours live. On your own computer (localhost), the **S** key skips the waiting.

### Riding together

The other riders are real people who have the page open at the same time as you. Everyone shares one bus, on the same clock. It never stops running: it keeps the timing of Geneva's tpg lines 6, 10 and 22, one line after the other, then starts again. When you arrive you wait for its next stop, get on, and ride three stops.

While you ride, the others see where you sit or stand, your name and what you do. When what you do meets what your neighbour did, both windows write the moment down. Nothing is saved: when you close the page, you are gone from the bus. This goes through [playhtml](https://playhtml.fun)'s server, which only passes it along live.

The shared clock only runs at normal speed: with `?speed=40` you ride alone.

## Folders

```
3steps2gether-12-24-2026/   the latest: looking at each other, the mini bus, the demo bird
3steps2gether-12-17-2026/   walking in the bus and at the stop, ?stop, riders seen where they are
3steps2gether-12-11-2026/   the puppet test (Blender characters, walking at the stop, looking around)
3steps2gether-12-03-2026/   the checklist, the 3D pass
3steps2gether-11-27-2026/   the first version (one action per rider)
prototypes-11-2026/         the November prototypes: illustrated (/), ascii/, bus-p5/, bus/
  code/              the website
    index.html       the page: the language screen, the loading bird, the 3D pass
    sketch.js        the game, drawn with p5.js
    rules.js         the rules: seats, stops, the checklist and what happens when two actions meet
    texts.js         every word of the game, in each language
    dreamcore-assets.js / dreamcore-filter.js   the dreamcore filter on the drawings
    live.js          connects the riders to each other with playhtml
  resized-assets/    the drawings, cut to their edges
    bus-stop/        shelter, ground, people waiting
    bus-pass/        the bus pass and its birds
    bus-ride/        the bus, seats, driver and riders
    background-assets/   road, landscape, clouds, yellow bird
    positions.js     where each drawing sits on the scene
  logbook/           research and process: notes, texts, images
```

The landscape behind the bus (`background-assets/landscape.png`, grey hills for now) can be swapped for any drawing of the same size, 2544 × 590, with a transparent sky and left and right edges that meet.

### Run it on your computer

The filter reads the drawings' pixels, so the page has to be opened through a small local server, not by double-clicking it. From the repo folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/3steps2gether-12-24-2026/code/

### How the code is written

Every file follows the same few rules, so you can find your way in any of them:

1. **Each file starts by saying what it does** and which other files it uses.
2. **Sections** start with `// --- Name ---`. Settings come first, then the things that change, then the functions.
3. **Names.** Values that never change are in `CAPITALS` (`STOP_PAUSE`, `WINDOWS`). Values that change are in `camelCase` (`boardStop`, `shownWindow`). Functions say what they do: `drawBus`, `loadAll`, `walk`. A function that makes a picture once and keeps it is called `somethingPicture` (`routePicture`, `namePicture`).
4. **Time.** `now` is the page's time in milliseconds, the one the drawing uses. `t` is the time of the ride. Every `draw…` function is given `now`; none reads the clock itself.
5. **Units.** Bus units are pixels of the 2544 × 590 drawings. View units are the 980 × 650 window on them. Screen pixels are only used to place things on the screen.
6. **Movement in jumps.** Everything that moves (road, landscape, clouds, birds, the language screen) moves in jumps, like a flipbook. They all use the same helper, `inJumps(time, ms)`, and each layer says its `speed` (units per ms) and `step` (ms between two jumps).
7. **The filter.** Every drawing, name and picture goes through the dreamcore filter in `dreamcore-assets.js` and is shown with `DreamAssets.frame(picture, now)`.
8. **Colours** are named once: at the top of `sketch.js` for the canvas, and as CSS variables at the top of `index.html` for the page, with the same values.
9. **Words** are only in `texts.js`, in every language. The code never writes a sentence itself.

## Credits

- **Drawings, concept and design:** sarahbg30
- **[p5.js](https://p5js.org/)** 1.11.1, for drawing the game (LGPL)
- **[Gaegu](https://fonts.google.com/specimen/Gaegu)** by JIKJI SOFT, **[Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand)** by Patrick Wagesreiter (the accented letters) and **[Kalam](https://fonts.google.com/specimen/Kalam)** by the Indian Type Foundry (Hindi), from Google Fonts (SIL Open Font License); the first version also uses **[Courier Prime](https://fonts.google.com/specimen/Courier+Prime)** by Alan Dague-Greene
- **[playhtml](https://github.com/spencerc99/playhtml)** 2.16.0 by Spencer Chang, for sharing the bus between riders (MIT)
- **[gifenc](https://github.com/mattdesl/gifenc)** by Matt DesLauriers, for the colour palette of the filter (MIT)
- Code written with help from Claude Code (Anthropic)
- Course: *Creative Coding & Future Web*, HEAD–Genève. Professor: Amaury Hamon. Assistants: Pablo Bellon, Sarah Meylan

## Team

- Sarah ([sarahbg30](https://github.com/sarahbg30))
- Julianna ([sleeplessclarke](https://github.com/sleeplessclarke))
