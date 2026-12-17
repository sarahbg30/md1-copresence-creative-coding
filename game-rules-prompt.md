# 3stops 2gether: the rules as a prompt (prototype of 19 November 2026)

Copy everything below the line into an AI chat, or use it as a brief.

---

You are helping with **3stops 2gether**, a small browser game about co-presence, made by Julianna Clarke and Sarah Courtade for the MD1 Creative Coding class.

It is a playful website about all the goofy, annoying and sweet little moments that can happen on a public bus. Players take part in a bus journey and witness what happens on it. The game exaggerates things that really happen on public transport. You share the ride with strangers and never talk to them: you only notice each other through tiny gestures. These are the rules of the prototype as it was on **19 November 2026**.

## The idea

- Each player is one rider on a city bus.
- The ride looks shared, but **everyone else on the bus is a fake rider** controlled by the game. There is no server, and every browser tab has its own bus.
- Nobody can chat. The only way to exist for the others is your **one action**, and the story of the ride gets written from those actions.
- **Co-presence** has two sides:
  - **Alone**, you have a name, one unique action, the freedom to move around, and the right to just *be*.
  - **Together** starts from the moment you enter the website, at the bus stop and on the bus: when actions meet, they merge into something new.
  - In one line: **action + action = new occurrence**.

## The journey, in three phases

1. **Bus stop.** You see the time until your bus, the other people waiting, and your bus pass (your ticket). When the bus is close, you get ready.
2. **Bus.** Everyone waiting gets on. You can move to different parts of the bus and sit, and you have one action that is yours alone.
3. **Bus stop (again).** Your ride is over, you get off, the bus pulls away, and your bus pass shows a summary of your ride.

## Your rider

- When you arrive, you get a **ticket** with three things on it:
  - a **name**, like COOKIE, TIGER, SHY or MUFFIN;
  - a **look** (see "The three versions" below);
  - **one action** that you keep for the whole ride.
- The seven actions:

  | Action | Line in the story |
  |---|---|
  | sun | "contemplates the sun" |
  | rain | "follows the raindrops with their fingers" |
  | read | "pretends to read" |
  | think | "thinks very hard" |
  | bar | "couldn't grab the bar" |
  | wave | "waves at {neighbour}" |
  | photo | "tries to take a picture of {neighbour}" |

- You can do your action **as often as you like**. Each time, the story gets a line such as "TIGER contemplates the sun".
- If nobody is near you, {neighbour} becomes "nobody".

## Neighbours and mixes

- Your **neighbour** is the closest rider:
  - first the seat beside you;
  - then the seat in front of or behind you;
  - then a diagonal seat.
- The other side of the aisle is too far.
- When you act next to someone, the game can add a **mix**: one hand-written line that combines your two actions. There is a line for each of the 28 pairs. For example:
  - sun + bar: "{B} misses the bar and falls into {A}'s sun"
  - rain + rain: "{A} and {B} race their fingers down the same window"
  - photo + photo: "{A} and {B} try to take a picture of each other. both pictures are of phones"
- A mix can happen **at most once every 10 seconds** for the whole bus, so mixes stay special. In the p5 version, each pair of people also gets only one mix per ride.

## Moving

- You can change seats to sit next to someone else. Moving is silent: it is never written in the story, only your figure moves.

## Stops

- The bus runs along a route of stops. At each stop:
  - riders whose ride is over get off;
  - up to **5 people** from the line get on;
  - **2 new fake riders** join.
- A stop is a single line in the story, for example "next stop. AYA and SHY got off. TONY got on."
- If the bus is full, you keep your place in the line for the next stop. A real person always gets a seat before a fake one.

## Fake riders

- They have a name, a look and an action, like you.
- They do their action on their own every **1 to 3 minutes** (1 to 2 minutes in the p5 version), which can create mixes with you.
- In the p5 version they also walk: they get on at the front door, walk to a free seat, sometimes change seats, and walk back to the door before their stop.

## Time

- Everything happens in real time:
  - the first wait at the stop lasts about **2 to 3 minutes**;
  - the bus stops every 2 to 3 minutes;
  - a ride lasts **8 to 20 minutes**.
- In the last 10 seconds before you board, your ticket comes out of your pocket, you look at it, and it goes back in.
- For testing, `?speed=20` in the address makes all the waiting 20 times shorter.

## The end

- When your time is up, you get off at the next stop.
- You leave with a **memories ticket**: the two best moments of your ride. A mix beats a plain action, and your own moments beat other people's.
- Reloading the page keeps your ride. If you already got off, it does not start a new one.

## The three versions (same rules, three aesthetics)

1. **ASCII**, also called "Ascii-bidi bus" (`/ascii/`)
   - Everything is text in one monospace font, black on plain white.
   - Riders are text faces in the bus windows, like `[^w^]` or `{o_O}`. For a few seconds after their action they show a pose, like `\X/` arms up to the sun or `[X]` behind a book.
   - The bus has 25 seats: 5 rows of 2 + aisle + 2, and a back bench of 5.
   - You move with the arrow keys or by clicking a free seat. Your action is a button under the bus.
2. **Illustrated** (`/`)
   - The same game as the ASCII one, on a drawn bus driving under a moving sky with clouds.
   - The story scrolls as a log above the bus.
3. **p5.js** (`/bus-p5/`)
   - The bus seen from the side, hand-drawn and animated: 14 rows with a window seat and an aisle seat each, plus standing room.
   - You are the only **blue** rider. Everyone else is brown or orange.
   - You walk along the bus with ← → (or the ‹ › buttons on a phone held sideways). You sit down by yourself after standing still for 3 seconds next to a free seat.
   - Your action is the button under your window.
   - The story appears on the frosted glass of the windows, next to the people it is about.
   - A route at the top shows 4 stops: Plum Lane, the Market, Old Bridge, the End of the Line. At the last one, everybody gets off.

## Next stops (planned, not in the game yet)

- **Expanding the new style:**
  - bring back the bus stop waiting screen;
  - add an ending screen at the bus stop, with the summary on the bus pass.
- **Adding details:**
  - sounds: a soft bus engine, the bus braking, the next stop announcement;
  - flesh out the possible actions;
  - tweak the interactions: how do two people's actions affect each other?
- **More anticipation, better UX:**
  - right now it can feel like there isn't much to do;
  - three stops can feel too long, or the stops too far apart;
  - we want more of a feeling of patience and/or anticipation;
  - make it obvious that you can move with the arrow keys;
  - make the relationships between people on the bus clearer.
- **Online multiplayer, at some point:**
  - today every rider except you is a fake rider, and each browser tab has its own bus;
  - later, we'd like real people to share the same bus online, so the other riders, their actions and the mixes come from real players.
