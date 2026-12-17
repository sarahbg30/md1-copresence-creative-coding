// 3stops 2gether, drawn with p5.js.
//
// Uses rules.js (BusRules: seats, stops, actions), texts.js (BusTexts: every
// word), dreamcore-assets.js (DreamAssets: the filter and the jumps) and
// live.js (window.Live: the other people). The drawings come from
// ../resized-assets/, cut to their edges; positions.js says where each sits.
// Everything is painted on one canvas, every frame.
//
// Units: every drawing shares one 2544 x 590 canvas ("bus units"). We look
// at a 980 x 650 slice of it ("view units"), with the bus 60 units down to
// leave room for the route. README.md, "How the code is written", has the
// rules every file follows.

const R = BusRules;
const ASSETS = "../resized-assets/";

const W = 2544, H = 590;                     // the bus canvas
const VIEW_W = 980, VIEW_H = 650, BUS_TOP = 60;

// --- Settings from the address ---------------------------------------------------
const query = new URLSearchParams(location.search);
// ?speed=40 makes the ride go 40 times faster, for testing (on your own: the
// shared bus only runs at normal speed).
const SPEED = Number(query.get("speed")) || 1;
const LIVE = SPEED === 1;
// ?font=Special+Elite tries another Google font for all the text. By default
// Gaegu, a round handwritten face, with the accents it lacks filled in
// ("Gaegu FR" in index.html).
const FONT = query.get("font") || "Gaegu FR";
if (FONT !== "Gaegu FR") {
  // Plain, and with a bold too (some fonts have no bold: that one just fails).
  const family = encodeURIComponent(FONT).replace(/%20/g, "+");
  for (const weights of ["", ":wght@400;700"]) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${family}${weights}&display=swap`;
    document.head.appendChild(link);
  }
}
// The language: English, or ?lang=fr in the address (index.html sets window.LANG).
const lang = () => window.LANG || "en";
const texts = () => BusTexts[lang()] || BusTexts.en;   // every word, from texts.js

// --- Colours (index.html has the same ones as CSS variables) ---------------------
const SKY_BLUE = "#5cc9ff";       // behind everything (?sky lets you try others: window.skyColour)
const CLOUD_BLUE = "#7896ff";     // the clouds are tinted halfway to this blue (CLOUD_TINT)
const CLOUD_TINT = 0.5;
const INK = "#676b6e";            // outlines: the route, the buttons
const PAPER = "#f6ecf0";          // inside the buttons, and the stops not reached yet
const BLUE = "#4f6ff0";           // button words, stops passed, the bus on the route
const GREY_BLUE = "#8e9bb8";      // a button you can't press yet
const TEXT_INK = "#1C2B1C";       // the story on the windows: almost black, a little green
const NAME_FILL = "#ff86d6";      // other people's names, pink…
const MY_NAME_FILL = "#4f8dff";   // …your own, blue…
const NAME_OUTLINE = "#000000";   // …in a black outline
const GLASS = [85, 128, 251];     // the blue of the front window's glass
const PASS_INK = "#3b3330";       // the writing on your bus pass

// --- Where things are on the bus drawing -----------------------------------------
const WINDOWS = [190, 318, 615, 912, 1240, 1548, 1866, 2163];   // left edges, front to back
const WINDOW_BOTTOM = 432;        // below this the bus's body hides what's outside
const SEAT_X = {
  [R.LANE.window]: [409, 528, 685, 804, 997, 1134, 1327, 1438, 1634, 1765, 1951, 2057, 2256, 2383],
  [R.LANE.aisle]: [400, 517, 677, 788, 994, 1124, 1322, 1431, 1628, 1754, 1946, 2052, 2256, 2375],
};
// Each drawing has its character on one seat (or standing at one spot);
// shifting it by (seat - DRAWN_ON) puts it on another seat.
const DRAWN_ON = {
  blue: { [R.LANE.window]: 1438, [R.LANE.aisle]: 994, stand: 553 },
  brown: { [R.LANE.window]: 804, [R.LANE.aisle]: 1124, stand: 466 },
  orange: { [R.LANE.window]: 685, [R.LANE.aisle]: 1322, stand: 383 },
};
const FILE = { blue: "Blue", brown: "Brown", orange: "Orange" };
// The front seats sit lower towards the back: in the last two windows the
// front-row riders drop to sit on their seat.
const FRONT_SEAT_BOTTOM = [354, 353, 347, 346, 355, 352, 356, 367, 364, 357, 363, 366, 373, 375];
const dropFor = (colour, row) => {
  if (row < 10) return 0;
  const home = SEAT_X[R.LANE.aisle].indexOf(DRAWN_ON[colour][R.LANE.aisle]);
  return FRONT_SEAT_BOTTOM[row] - FRONT_SEAT_BOTTOM[home];
};
const standX = row => SEAT_X[R.LANE.window][row] - 25;
const windowOf = row => 1 + Math.floor(row / 2);    // two rows per window; window 0 is the driver's

// Traced from the small front window in BusCoque (percent of the bus).
const FRONT_GLASS = "7.39 29.32,7.59 29.32,7.74 22.37,7.90 20.34,8.06 18.31,8.22 16.61,8.37 15.93,8.53 14.92,8.69 14.41,8.84 13.90,9.00 13.22,9.16 12.71,9.32 12.37,9.47 12.20,9.63 11.86,9.79 11.86,9.94 11.86,10.10 12.20,10.26 12.54,10.42 13.22,10.57 14.07,10.73 15.93,10.89 21.19,11.05 29.15,11.20 35.08,11.36 40.00,11.52 47.63,11.67 49.66,11.87 49.66,11.87 53.56,11.67 53.56,11.52 54.92,11.36 55.76,11.20 56.10,11.05 56.61,10.89 56.78,10.73 56.95,10.57 56.78,10.42 56.78,10.26 56.44,10.10 56.44,9.94 56.27,9.79 56.10,9.63 55.76,9.47 55.42,9.32 55.08,9.16 54.92,9.00 54.41,8.84 53.90,8.69 52.88,8.53 51.36,8.37 49.66,8.22 47.46,8.06 45.76,7.90 44.24,7.74 41.86,7.59 35.76,7.39 35.76"
  .split(",").map(p => p.split(" ").map(Number)).map(([x, y]) => [x / 100 * W, y / 100 * H]);
const SHADOW = "M210 528 C 220 506, 420 500, 900 503 S 2200 498, 2460 510 C 2540 516, 2530 548, 2440 552 S 1500 562, 900 558 S 230 556, 210 528 Z";
const ROUTE = "M130 142 C 300 132, 380 150, 430 140 S 800 128, 1162 144 S 1600 132, 1862 140";
const STOP_RINGS = [[130, 140, 64, 60, -8], [430, 141, 60, 64, 6], [1162, 139, 65, 61, -4], [1862, 141, 61, 65, 9]];

// --- The live bus: one timetable for everyone ------------------------------------
let t0 = 0;                              // performance.now() when the ride's time was 0
const clock = () => (performance.now() - t0) * SPEED;   // the ride's time, `t`

// One bus for everyone. It never stops running: it drives the stops of
// Geneva's tpg lines 6, 10 and 22 one after the other (only for the timing:
// on screen every stop is just "the bus stop"),
// then starts again, on the same clock for everyone (the time of day,
// counted from 1970). When you arrive you wait for the next stop it calls at
// (at least CATCH_BY away, so you have time to get ready), get on there
// and ride three stops. At the end of a line the bus carries on as the next one. Stops
// are numbered from 1970 too, so everyone agrees on them (boardStop). The
// clock is negative while you wait.
const LINES = {
  6: ["Vernier-Village", "Vernier-Marché", "Vernier-École", "Champ-Claude", "Gare de Vernier", "De-Sauvage",
      "Bois-des-Frères", "Châtelaine", "Les Ouches", "Guye", "Charmilles", "Dôle", "Prairie", "Gare Cornavin",
      "Chantepoulet", "Mont-Blanc", "Métropole", "Rive", "Place des Eaux-Vives", "Rue du Lac", "Vollandes",
      "Merle-d'Aubigné", "Parc Plage Eaux-Vives", "Genève-Plage"],
  10: ["Rive", "Place des Eaux-Vives", "Métropole", "Molard", "Jonction", "Cirque", "Théâtre", "Bel-Air",
       "Coutance", "Gare Cornavin", "Prairie", "Dôle", "Charmilles", "Guye", "Franchises", "Bouchet",
       "Balexert-Pailly", "Avanchets-Casaï", "De-Joinville", "Aéroport Tour-Contrôle", "Aéroport WTC", "Aéroport Terminal"],
  22: ["Jardin Botanique", "Gare de Sécheron", "Nations", "Appia", "OMS-BIT", "Morillons", "Le Pommier", "Sonnex",
       "Maison des Parlements", "Tourelle", "Petit-Saconnex", "Moillebeau", "Trembley", "Mervelet",
       "Collège Rousseau", "Bouchet", "Franchises", "Les Ouches", "Châtelaine", "Avenue de l'Ain", "Chemin du Bac",
       "Bossons", "Les Esserts", "Pré-Monnard", "Lancy Piscine", "Palettes", "Pontets", "Gare de Lancy-Bachet",
       "Stade de Genève", "Tours", "Rondeau"],
};
const LINE_STOPS = Object.entries(LINES).flatMap(([line, stops]) => stops.map(name => ({ line, name })));
// From each stop to the next: 30 s to 60 s, the same for everyone.
const LINE_LEGS = LINE_STOPS.map((_, i) => 30000 + ((i * 7919) % 7) * 5000);
const LINE_AT = LINE_LEGS.reduce((at, leg) => [...at, at.at(-1) + leg], [0]);   // LINE_AT[i]: stop i, from the start of a round
const LINE_LOOP = LINE_AT.pop();
const CATCH_BY = 3000;
// The bus timetable's version. Riders on another version have another
// timetable, so they're on another bus: an older page reloads itself.
const TIMETABLE = 3;   // 3: ?stop riders all wait at the same stop (older pages reload)
const routeStop = n => LINE_STOPS[n % LINE_STOPS.length];
const routeStopAt = n => Math.floor(n / LINE_STOPS.length) * LINE_LOOP + LINE_AT[n % LINE_STOPS.length];   // Date.now() time of stop n
let boardStop = 0;                       // the stop where you get on, numbered from 1970
let busLine = null;                      // the line you ride: "6", "10" or "22"
function joinLoop() {
  const now = Date.now();
  let n = Math.floor(now / LINE_LOOP) * LINE_STOPS.length;
  while (routeStopAt(n) - now < CATCH_BY) n++;
  boardStop = n;
  me.since = now;   // when you got to the stop: everyone sits on the bench in this order
  busLine = routeStop(n).line;
  ride.legs = [0, 1, 2].map(i => LINE_LEGS[(n + i) % LINE_STOPS.length]);
  t0 = performance.now() - (now - (routeStopAt(n) - R.FIRST_STOP_AT));
}

// Only real people ride: no fake riders. The others are added from live.js.
// A new ride each time you play again (newRide), without reloading the page.
let ride, me, boardedAt = -1;           // boardedAt: millis() when you got on
let passSeen = false;   // you've opened your pass this ride: at the stop you know your own name
function newRide() {
  boardedAt = -1;
  passSeen = false;
  ride = R.createRide({ fakes: false });
  me = R.you(ride);
  // Riding alone (not LIVE), the bus comes after 20 s. On the live bus
  // joinLoop() sets the real time.
  ride.nextStopAt = 20000;
}
newRide();

// --- Loading the drawings --------------------------------------------------------
// The drawings have no filter baked in. Each one is loaded, cut down to the
// box it fills, and given the dreamcore filter (bake). `sprites` holds them
// by name as { x, y, w, h, frames }, x and y being where the box sits on
// the bus canvas.
const sprites = {};
const RIDE = "bus-ride/", STOP = "bus-stop/", OTHER = "background-assets/";
// Puppet frames are named by where the head looks, like a clock: "c" straight
// at you, "0" to "11" a little towards that hour (0 up, 3 right, 6 down,
// 9 left), "f0" to "f11" further (when the mouse is far: up at the birds).
const PUPPET = "puppet/", HOURS = [...Array(12).keys()];
const BODY_FRAMES = { Sway: 8, SitSway: 8, SitDown: 3 };
const PUPPET_DIRS = ["c", ...HOURS.map(String), ...HOURS.map(h => "f" + h)];   // resized-assets is sorted into folders
const TO_LOAD = [
  ["window", RIDE + "Window.png"], ["interior", RIDE + "InteriorBus.png"], ["seats", RIDE + "FrontSeats.png"],
  ["coque", RIDE + "BusCoque.png"], ["road", OTHER + "road.png"], ["landscape", OTHER + "landscape.png"],
  ["cloud1", OTHER + "cloud1.png"], ["cloud2", OTHER + "cloud2.png"], ["cloud3", OTHER + "cloud3.png"], ["cloud4", OTHER + "cloud4.png"],
  ...["Blue", "Brown", "Orange"].flatMap(c => [[c + "Sitting", RIDE + c + "Sitting.png"], [c + "SittingFront", RIDE + c + "SittingFront.png"], [c + "Standing", RIDE + c + "Standing.png"]]),
  // The bus stop: shelter, sidewalk, and someone of each colour on the bench.
  ["StopShelter", STOP + "StopShelter.png"], ["StopGround", STOP + "StopGround.png"],
  ...["Blue", "Brown", "Orange"].map(c => [c + "Stop", STOP + c + "Stop.png"]),
  // The Blender puppets (test): blue and orange, standing and sitting, the
  // head turned 25 ways (PUPPET_DIRS).
  // "Side": sitting in profile on the bus seats, facing the front of the bus.
  ...["Blue", "Orange"].flatMap(c => ["Stand", "Sit", "Side"].flatMap(p =>
    PUPPET_DIRS.map(d => ["P" + c + p + d, PUPPET + c + p + "_" + d + ".png?v=9"]))),
  // and walking to the right, 8 steps (drawn flipped to walk left).
  ...["Blue", "Orange"].flatMap(c => [0, 1, 2, 3, 4, 5, 6, 7].map(i => ["P" + c + "Walk" + i, PUPPET + c + "Walk_" + i + ".png?v=1"])),
  // what the body does on its own (BODY_MOVES), and sitting down
  ...["Blue", "Orange"].flatMap(c => Object.entries(BODY_FRAMES).flatMap(([m, n]) =>
    [...Array(n).keys()].map(i => ["P" + c + m + i, PUPPET + c + m + "_" + i + ".png?v=1"]))),
];
let loaded = 0, ready = false, failed = null;

// Three at a time: quicker over the network, without holding all the full
// frames in memory at once.
function loadAll() {
  let asked = 0;
  const next = () => {
    if (asked === TO_LOAD.length) return;
    const [key, src] = TO_LOAD[asked++];
    loadImage(ASSETS + src, img => {
      bake(img, key.startsWith("cloud") ? CLOUD_BLUE : null, key === "landscape").then(s => {
        const [px, py] = (window.ASSET_POS || {})[src.split("/").pop()] || [0, 0];   // back where it sat on the full canvas
        s.x += px; s.y += py;
        sprites[key] = s;
        if (++loaded === TO_LOAD.length) start(); else next();
      }, () => { failed = src; });
    }, () => { failed = src; });
  };
  for (let n = 0; n < 3; n++) next();
}

// Cut the picture down to the box the drawing fills, tint it if asked, then filter it.
// The crop is done on the pixels themselves, with no canvas in between:
// Safari on iPhone swapped red and blue when big pictures went from one
// canvas to another (the blue bus came out orange).
// `tint` (a colour, or null): the drawing is mixed CLOUD_TINT of the way to it.
// `wraps`: the drawing repeats side by side (the landscape), so the filter is
// given WRAP columns of the other side at each edge, then they are cut off
// again: its blur meets the next copy instead of fading out at the edges.
const WRAP = 24;
async function bake(img, tint, wraps = false) {
  const w = img.width, h = img.height;
  const d = img.canvas.getContext("2d").getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3]) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const crop = new ImageData(bw, bh);
  for (let y = 0; y < bh; y++) {
    const from = ((y0 + y) * w + x0) * 4;
    crop.data.set(d.subarray(from, from + bw * 4), y * bw * 4);
  }
  if (tint) {
    const c = color(tint), rgb = [red(c), green(c), blue(c)];
    for (let i = 0; i < crop.data.length; i += 4)
      for (let k = 0; k < 3; k++) crop.data[i + k] += (rgb[k] - crop.data[i + k]) * CLOUD_TINT;
  }
  // The filter turns one picture into a few, with moving grain.
  let crops = [crop];
  if (DreamAssets.on) {
    await new Promise(r => setTimeout(r, 0));   // a short break, so the page can paint
    crops = wraps ? DreamAssets.apply(widen(crop, WRAP)).map(d => narrow(d, WRAP)) : DreamAssets.apply(crop);
  }
  const frames = await Promise.all(crops.map(c => {
    if (window.createImageBitmap) return createImageBitmap(c);
    const canvas = document.createElement("canvas");   // older browsers
    canvas.width = bw; canvas.height = bh;
    canvas.getContext("2d").putImageData(c, 0, 0);
    return canvas;
  }));
  return { x: x0, y: y0, w: bw, h: bh, frames };
}
// The picture with `p` columns more on each side, taken from the other side.
function widen(d, p) {
  const w = d.width, out = new ImageData(w + 2 * p, d.height);
  for (let y = 0; y < d.height; y++)
    for (let x = -p; x < w + p; x++) {
      const from = (y * w + ((x + w) % w)) * 4;
      out.data.set(d.data.subarray(from, from + 4), (y * (w + 2 * p) + x + p) * 4);
    }
  return out;
}
// …and back: the middle, without the `p` columns on each side.
function narrow(d, p) {
  const w = d.width - 2 * p, out = new ImageData(w, d.height);
  for (let y = 0; y < d.height; y++)
    out.data.set(d.data.subarray((y * d.width + p) * 4, (y * d.width + p + w) * 4), y * w * 4);
  return out;
}

// Draw a drawing where it sits on the bus canvas, moved by (dx, dy).
function paint(ctx, s, now, dx = 0, dy = 0) {
  ctx.drawImage(DreamAssets.frame(s, now), s.x + dx, s.y + dy, s.w, s.h);
}

// --- Smooth moves (like CSS transitions) -----------------------------------------
const easeInOut = p => p * p * (3 - 2 * p);
const linear = p => p;
class Tween {
  constructor(dur, ease, v = 0) { this.dur = dur; this.ease = ease; this.from = this.to = v; this.start = -1e9; }
  set(v, now, instant) {
    if (v === this.to && !instant) return;
    this.from = instant ? v : this.at(now);
    this.to = v;
    this.start = now;
  }
  at(now) {
    const p = Math.min(1, (now - this.start) / this.dur);
    return this.from + (this.to - this.from) * this.ease(p);
  }
}
const viewX = new Tween(600, easeInOut);   // left edge of the view on the bus canvas
const holeL = new Tween(600, easeInOut);   // the clear window's left and right edges
const holeR = new Tween(600, easeInOut);
const meX = new Tween(600, linear);       // even steps, so the feet don't slide
// Walking down the bus: while a Tween moves, which step of the walk (Walk0-7,
// one every BUS_STEP ms) and which way. null when standing still.
const BUS_STEP = 85;
function stepOf(tw, now) {
  if (now - tw.start >= tw.dur || Math.abs(tw.to - tw.from) < 1) return null;
  return { frame: Math.floor((now - tw.start) / BUS_STEP) % 8, left: tw.to < tw.from };
}
const walkers = new Map();                 // rider id -> Tween of their x, while standing
let meBobAt = -1e9;                        // when you last took a step

// --- Screen layout ---------------------------------------------------------------
// The view (980 x 650 units) is as big as fits, in the middle of the screen.
// The road, the sky and the bus carry on past it to the screen edges.
let zoom = 1, viewLeft = 0, viewTop = 0;   // view units to screen pixels, and where the view starts
function layout() {
  const vw = Math.min(width, height * VIEW_W / VIEW_H);
  zoom = vw / VIEW_W;
  viewLeft = (width - vw) / 2;
  viewTop = (height - VIEW_H * zoom) / 2;
}
const screenLeft = () => -viewLeft / zoom;               // the screen edges, in view units
const screenRight = () => (width - viewLeft) / zoom;
const touchScreen = () => matchMedia("(pointer: coarse)").matches;
const smallScreen = () => matchMedia("(max-height: 500px), (max-width: 700px)").matches;
const portrait = () => touchScreen() && height > width;

// --- Bus motion ------------------------------------------------------------------
// The road, the clouds and the bus's bounce only run while the bus drives:
// they all follow `drive`, which stands still at the stops.
const STOP_PAUSE = 4000;
let drive = 0, lastMillis = 0, stoppedUntil = 0;
// The clouds follow `sky`: like `drive`, but barely moving while you wait at the stop.
let sky = 0;
const SKY_AT_STOP = 0.3;
const atStop = () => me.where === "queue" && !ride.over;

// Keyframes of the bounce, 1.7 s: [time, lift (units), tilt (deg)]; and the
// shadow's [time, width scale, height scale, opacity].
const WIGGLE = [[0, 0, 0], [0.2, -3.54, -0.12], [0.45, 1.18, 0.08], [0.7, -2.36, 0.14], [1, 0, 0]];
const SHADOW_KEYS = [[0, 1, 1, 1], [0.2, 0.985, 0.9, 0.85], [0.45, 1.005, 1.03, 1], [0.7, 0.99, 0.93, 0.9], [1, 1, 1, 1]];
function keyframe(keys, t) {
  const p = (t % 1700) / 1700;
  let i = 0;
  while (keys[i + 1][0] < p) i++;
  const [a, b] = [keys[i], keys[i + 1]];
  const e = easeInOut((p - a[0]) / (b[0] - a[0]));
  return a.map((v, n) => v + (b[n] - v) * e).slice(1);
}

// From screen to the view, and from the view to the bus (with its bounce).
function toView(g = window) {
  g.translate(viewLeft, viewTop);
  g.scale(zoom);
}
function toBus(g, now) {
  toView(g);
  g.translate(-viewX.at(now), BUS_TOP);
  const [lift, tilt] = keyframe(WIGGLE, drive);
  g.translate(0.5 * W, 0.9 * H + lift);
  g.rotate(radians(tilt));
  g.translate(-0.5 * W, -0.9 * H);
}

// --- The clear window, and the view centred on it --------------------------------
let shownWindow = -1;
function centreView(now, instant) {
  const i = leaving?.door ? -1 : me.where === "bus" || leaving ? windowOf(me.row) : 1;
  if (i === shownWindow) return;
  shownWindow = i;
  if (i < 0) {   // at the door: the view the stop will have once you're off, so nothing jumps
    viewX.set(-(VIEW_W / 2 + (DROP.x - STOP_CX) * STOP_SCALE), now, instant);
    holeL.set(WINDOWS[0], now, instant);
    holeR.set(WINDOWS[1], now, instant);
    fresh = null;
    return;
  }
  const right = (WINDOWS[i + 1] ?? WINDOWS[i] + 302) - 32;
  viewX.set((WINDOWS[i] + right) / 2 - VIEW_W / 2, now, instant);
  holeL.set(WINDOWS[i], now, instant);
  holeR.set(WINDOWS[i + 1] ?? W, now, instant);
  fresh = null;
}

// --- The story, written on the windows -------------------------------------------
// Everything (actions, the stops, what happens between people) on the window
// to the right of yours; at the very back of the bus, on the one to its left.
const KEEP = 9;
const logs = { actions: [], mixes: [] };
let fresh = null;                          // the newest line fades in
const pane = n => {
  const left = WINDOWS[n];
  const l = left + 30, r = (WINDOWS[n + 1] ?? left + 302) - 32 - 30;
  return { x: l, y: 125, w: r - l, h: 290 - 125 };
};
function write(line) {
  if (line.stop) return;   // "Bus stop.": the pass already shows the stops
  if (ride.over) return;   // the end of the ride: no "… gets off here", the bus takes you back to the stop
  const log = line.kind === "mix" ? logs.mixes : logs.actions;
  log.push(line);
  if (log.length > KEEP) log.shift();
  line.at = millis();
  // The window it comes out of on the ribbon, fixed now so it doesn't jump
  // when people walk: the one it's about, or yours.
  line.win = line.row != null ? windowOf(line.row) : me?.where === "bus" ? windowOf(me.row) : 1;
  fresh = line;
}

function wrap(g, text, width) {
  const out = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const tryLine = cur ? cur + " " + word : word;
    if (cur && g.textWidth(tryLine) > width) { out.push(cur); cur = word; } else cur = tryLine;
  }
  if (cur) out.push(cur);
  return out;
}

// How each kind of line looks, from loudest to quietest: the stop as a
// heading, your own lines, what others do, then who gets on and off. All in
// the same ink; the names keep their person's colour.
const LINE_STYLE = {
  heading: { size: 1.3, bold: true },    // "The bus stops at …"
  mine:    { size: 1.05, bold: true },   // what you did
  act:     { size: 1, bold: false },     // what the others do
  info:    { size: 0.85, bold: false },  // who gets on and off, smaller
};
function styleOf(line) {
  if (line.mine) return LINE_STYLE.mine;
  if (line.kind === "act") return LINE_STYLE.act;
  if (line.heading) return LINE_STYLE.heading;
  return LINE_STYLE.info;
}
// The rules write each name in your language ("Lemon", "Citron"…) with an
// invisible mark (R.MARK) first, so only real names get coloured (not "Plum"
// in "Plum Lane").
const myName = r => R.nameIn(r.name, lang());
// The colour of a word: pink for a name, blue for yours, null for other words.
function nameColour(word) {
  if (!word.includes(R.MARK)) return null;
  const w = word.slice(word.indexOf(R.MARK) + 1);   // "l'aura de ​Citron," -> "Citron,"
  const startsWithName = r => w.startsWith(myName(r)) && !/[\p{L}\p{M}]/u.test(w[myName(r).length] ?? "");
  const r = ride.riders.find(startsWithName);
  if (!r) return null;
  return r === me ? MY_NAME_FILL : NAME_FILL;
}

// Lines stack from the bottom of the pane; only whole lines that fit are shown.
function drawPane(g, box, log, now) {
  const base = smallScreen() ? 0.0095 * W : 0.0075 * W;
  const gap = 0.002 * W;
  const ctx = g.drawingContext;
  g.textFont(FONT);
  g.textAlign(LEFT, TOP);
  g.noStroke();
  let bottom = box.y + box.h;
  for (let n = log.length - 1; n >= 0; n--) {
    const line = log[n], st = styleOf(line), size = base * st.size, lead = size * 1.12;
    g.textSize(size);
    g.textStyle(st.bold ? BOLD : NORMAL);
    const rows = wrap(g, line.text, box.w);
    const extra = st === LINE_STYLE.heading ? gap * 2 : 0;   // room above a heading
    const top = bottom - rows.length * lead;
    if (top < box.y && n < log.length - 1) break;
    const fade = line === fresh ? 1 - Math.pow(1 - Math.min(1, (now - line.at) / 1200), 2) : 1;
    const space = g.textWidth(" ");
    rows.forEach((row, k) => {
      let x = box.x;
      for (const word of row.split(" ")) {
        // Names pink in a black outline, like over people's heads.
        const nameFill = nameColour(word), isName = nameFill !== null;
        const c = color(isName ? nameFill : TEXT_INK);
        c.setAlpha(255 * fade);
        if (isName) {
          const o = color(NAME_OUTLINE);
          o.setAlpha(255 * fade);
          g.stroke(o);
          g.strokeWeight(size * 0.16);
          g.strokeJoin(ROUND);
        }
        g.fill(c);
        g.text(word, x, top + k * lead);
        g.noStroke();
        x += g.textWidth(word) + space;
      }
    });
    bottom = top - gap - extra;
  }
}

function drawLogs(g, now) {
  const i = shownWindow, last = WINDOWS.length - 1;
  const all = [...logs.actions, ...logs.mixes].sort((a, b) => a.at - b.at).slice(-KEEP);
  drawPane(g, pane(i === last ? i - 1 : i + 1), all, now);
}

// The newest line also goes round and round the bus's orange ribbon (a try),
// like on a conveyor belt: towards the back along one orange line, round the
// loop at the back, towards the front along the other, round the loop at the
// front, and again, going straight through where the lines cross. The letters are never upside down. The letters
// stand on the line and turn with it; the line is written once: it comes out under the
// window of the one it's about and goes all the way round to the front. Words in ink, names in their colours with a black outline
// (like on the windows). It moves in jumps, like the rest.
// The ribbon, traced on the bus drawing ([x, y], every 20 units): one orange
// line from the loop at the front to the loop at the back, then the other one
// back, each followed straight through the places where the two cross.
const RIBBON_PATH = [
  [306, 393], [320, 366], [340, 362], [360, 359], [380, 356], [400, 354], [420, 353], [440, 353], [460, 355],
  [480, 359], [500, 367], [520, 378], [540, 390], [560, 394], [580, 393], [600, 392], [620, 389], [640, 383],
  [660, 372], [680, 365], [700, 359], [720, 357], [740, 358], [760, 360], [780, 362], [800, 364], [820, 364],
  [840, 362], [860, 361], [880, 362], [900, 362], [920, 363], [940, 362], [960, 362], [980, 361],
  [1000, 359], [1020, 359], [1040, 359], [1060, 359], [1080, 359], [1100, 359], [1120, 358], [1140, 358],
  [1160, 358], [1180, 358], [1200, 358], [1220, 360], [1240, 360], [1260, 361], [1280, 362], [1300, 363],
  [1320, 364], [1340, 364], [1360, 364], [1380, 365], [1400, 366], [1420, 366], [1440, 365], [1460, 364],
  [1480, 365], [1500, 366], [1520, 366], [1540, 366], [1560, 366], [1580, 366], [1600, 366], [1620, 365],
  [1640, 364], [1660, 362], [1680, 360], [1700, 359], [1720, 358], [1740, 359], [1760, 359], [1780, 359],
  [1800, 359], [1820, 360], [1840, 361], [1860, 362], [1880, 362], [1900, 361], [1920, 361], [1940, 363],
  [1960, 365], [1980, 367], [2000, 368], [2020, 367], [2040, 367], [2060, 366], [2080, 366], [2100, 367],
  [2120, 368], [2140, 370], [2160, 374], [2180, 376], [2200, 378], [2220, 379], [2240, 381], [2260, 382],
  [2280, 381], [2300, 379], [2320, 381], [2340, 384], [2360, 390], [2380, 393], [2400, 390], [2420, 385],
  [2440, 380], [2466, 400], [2440, 420], [2420, 423], [2400, 417], [2380, 410], [2360, 402], [2340, 402],
  [2320, 403], [2300, 402], [2280, 401], [2260, 399], [2240, 397], [2220, 395], [2200, 393], [2180, 391],
  [2160, 390], [2140, 389], [2120, 388], [2100, 388], [2080, 387], [2060, 387], [2040, 386], [2020, 384],
  [2000, 385], [1980, 384], [1960, 383], [1940, 381], [1920, 379], [1900, 378], [1880, 378], [1860, 378],
  [1840, 378], [1820, 378], [1800, 377], [1780, 375], [1760, 374], [1740, 375], [1720, 377], [1700, 380],
  [1680, 382], [1660, 384], [1640, 384], [1620, 385], [1600, 385], [1580, 386], [1560, 387], [1540, 388],
  [1520, 388], [1500, 387], [1480, 386], [1460, 384], [1440, 382], [1420, 382], [1400, 382], [1380, 382],
  [1360, 382], [1340, 382], [1320, 384], [1300, 385], [1280, 385], [1260, 386], [1240, 386], [1220, 386],
  [1200, 386], [1180, 385], [1160, 384], [1140, 382], [1120, 381], [1100, 381], [1080, 381], [1060, 381],
  [1040, 382], [1020, 383], [1000, 385], [980, 386], [960, 387], [940, 387], [920, 386], [900, 385],
  [880, 384], [860, 384], [840, 383], [820, 382], [800, 382], [780, 382], [760, 383], [740, 384], [720, 385],
  [700, 385], [680, 380], [660, 376], [640, 368], [620, 361], [600, 357], [580, 357], [560, 360], [540, 365],
  [520, 371], [500, 371], [480, 372], [460, 371], [440, 372], [420, 376], [400, 383], [380, 393], [360, 406],
  [340, 415], [320, 413]];
const RIBBON = {
  size: 22,                  // letter size, like the story on the windows
  speed: 0.06, step: 33,     // units per ms along the ribbon; ms between two (small) jumps
};
// How the line comes out of the window, as a hook: from low inside the window
// it rises, arcs over, then comes down onto the ribbon ([x, y] from the point
// of the ribbon under the window, on the bus drawing; rounded off like the
// ribbon). OUT_FADE: how far it takes to appear, inside the window.
const OUT_HOOK = [[-110, -40], [-110, -90], [-100, -118], [-75, -130], [-35, -130], [-10, -118], [0, -90], [0, -30]];
const OUT_FADE = 25;
function hookPath(ex, ey) {
  let pts = [...OUT_HOOK.map(([x, y]) => [ex + x, ey + y]), [ex, ey]];
  for (let k = 0; k < 2; k++) {
    pts = [pts[0], ...pts.slice(0, -1).flatMap((p, i) => {
      const q = pts[i + 1];
      return [[0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]], [0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]];
    }), pts.at(-1)];
  }
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = at.at(-1);
  // The point `back` before the end of the hook (where it meets the ribbon).
  const point = back => {
    const d = Math.max(0, length - back);
    let i = 1;
    while (i < pts.length - 1 && at[i] < d) i++;
    const f = (d - at[i - 1]) / (at[i] - at[i - 1] || 1);
    return [pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1])];
  };
  return { length, point };
}
const ON_LINE = 3;           // how far off the line's middle the letters stand (on its edge)
// Evened out (each point's height the average of its neighbours', so the
// little bumps of the hand-drawn line go), then rounded off (corners cut three
// times), so the letters glide without wobbling.
const RIBBON_EVEN = 4;   // how many neighbours on each side
const RIBBON_SMOOTH = (() => {
  const n = RIBBON_PATH.length;
  let pts = RIBBON_PATH.map(([x], i) => {
    let sum = 0;
    for (let k = -RIBBON_EVEN; k <= RIBBON_EVEN; k++) sum += RIBBON_PATH[(i + k + n) % n][1];
    return [x, sum / (2 * RIBBON_EVEN + 1)];
  });
  for (let k = 0; k < 3; k++) {
    pts = pts.flatMap((p, i) => {
      const q = pts[(i + 1) % pts.length];
      return [[0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]], [0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]];
    });
  }
  return pts;
})();
// The path's length at each point, and the point (and its direction) at a
// distance `d` along it, going round.
const RIBBON_AT = RIBBON_SMOOTH.reduce((at, p, i) => {
  const q = RIBBON_SMOOTH[(i + 1) % RIBBON_SMOOTH.length];
  at.push(at[i] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  return at;
}, [0]);
const RIBBON_LENGTH = RIBBON_AT.pop();
// RIBBON_TOP: how many points the line going to the back has (the line coming back comes after).
const RIBBON_TOP = RIBBON_SMOOTH.findIndex((p, i) => i > 0 && p[0] < RIBBON_SMOOTH[i - 1][0]) - 1;
const TIP_FADE = 60;   // how long (along the ribbon) a line takes to fade out before the front loop's tip
// The piece of the path `d` falls in (found by halving: the path has many points).
function ribbonSegment(d) {
  let lo = 0, hi = RIBBON_AT.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (RIBBON_AT[mid] <= d) lo = mid; else hi = mid - 1;
  }
  return lo;
}
// How far along the ribbon (on the line going to the back) it passes under x.
function ribbonUnder(x) {
  let best = 0;
  for (let i = 1; i < RIBBON_TOP; i++)
    if (Math.abs(RIBBON_SMOOTH[i][0] - x) < Math.abs(RIBBON_SMOOTH[best][0] - x)) best = i;
  return RIBBON_AT[best];
}
function ribbonIndex(d) {
  d = ((d % RIBBON_LENGTH) + RIBBON_LENGTH) % RIBBON_LENGTH;
  const i = ribbonSegment(d);
  return i;
}
function ribbonAt(d) {
  d = ((d % RIBBON_LENGTH) + RIBBON_LENGTH) % RIBBON_LENGTH;
  const i = ribbonSegment(d);
  const p = RIBBON_SMOOTH[i], q = RIBBON_SMOOTH[(i + 1) % RIBBON_SMOOTH.length];
  const f = (d - RIBBON_AT[i]) / ((RIBBON_AT[i + 1] ?? RIBBON_LENGTH) - RIBBON_AT[i]);
  return { x: p[0] + f * (q[0] - p[0]), y: p[1] + f * (q[1] - p[1]) };
}
// Which way the ribbon goes at `d`: from a little behind to a little ahead, so
// a letter turns gently even where the line bends.
const TURN_SPAN = 30;
function ribbonAngle(d) {
  const a = ribbonAt(d - TURN_SPAN), b = ribbonAt(d + TURN_SPAN);
  return Math.atan2(b.y - a.y, b.x - a.x);
}
// Where on the ribbon a line from window `win` comes down onto it.
function exitOf(win) {
  win = Math.max(1, win);
  return ribbonUnder((WINDOWS[win] + (WINDOWS[win + 1] ?? WINDOWS[win] + 302)) / 2);
}
// Several lines can be on the ribbon at once, each going its own tour, and
// they never pile up on each other. The ribbon is a conveyor: everything on
// it moves at the same speed, so each line keeps its own place on it (`spot`:
// where its end is, minus how far the ribbon has moved). A new line waits in
// its window (line.go: when it starts) until its place is free of the others,
// with RIBBON_GAP between them.
const RIBBON_GAP = 2 * RIBBON.size;
function drawRibbon(now) {
  const all = [...logs.actions, ...logs.mixes].sort((a, b) => a.at - b.at);
  if (!all.length) return;
  push();
  toBus(window, now);
  textFont(FONT);
  textStyle(BOLD);
  textSize(RIBBON.size);
  const placed = [];
  for (const line of all) {
    if (line.go === undefined) {
      line.along = textWidth(line.text + " ");
      const out = ribbonAt(exitOf(line.win));
      const start = exitOf(line.win) - line.along - hookPath(out.x, out.y).length;   // its spot, if it went at 0
      let spot = start - RIBBON.speed * line.at;
      for (let moved = true; moved;) {                            // behind whoever is in the way
        moved = false;
        for (const o of placed)
          if (spot < o.spot + o.along + RIBBON_GAP && spot + line.along + RIBBON_GAP > o.spot) {
            spot = o.spot - line.along - RIBBON_GAP; moved = true;
          }
      }
      line.spot = spot;
      line.go = (start - spot) / RIBBON.speed;
    }
    placed.push(line);
    drawRibbonLine(line, now);
  }
  pop();
}
function drawRibbonLine(line, now) {
  const ctx = drawingContext, size = RIBBON.size;
  // Where each letter is along the line, and its colours.
  const letters = [];
  let along = 0;
  for (const word of line.text.split(" ")) {
    const nameFill = nameColour(word);
    for (const letter of word) {
      const lw = textWidth(letter);
      letters.push({ letter, lw, at: along + lw / 2, nameFill });
      along += lw;
    }
    along += textWidth(" ");
  }
  // It comes out of the window of whoever it's about (yours when it's about
  // no one): up from low in the window, over in a hook, down onto the ribbon,
  // then along it.
  const exit = exitOf(line.win);
  const out = ribbonAt(exit), hook = hookPath(out.x, out.y);
  const since = now - line.go;
  const crawl = t => DreamAssets.inJumps(Math.max(0, t), RIBBON.step) * RIBBON.speed;
  const tail = crawl(since) - along - hook.length;                // where the end of the line is, from the exit (it starts all inside the window)

  const left = viewX.at(now) - 2 * size, right = viewX.at(now) + VIEW_W + 2 * size;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";   // the letters stand on the line
  ctx.lineJoin = "round";
  ctx.lineWidth = size * 0.16;
  // Coming back along the bottom line it's written the other way round, so it
  // still reads from left to right: it turns round in the loop at the back
  // (staying there, the letters swapping), and fades out in the loop at the front.
  const middle = exit + tail + along / 2;
  const back = tail + along / 2 > 0 && ribbonIndex(middle) >= RIBBON_TOP;   // (still coming out: not back yet)
  // It always finishes its tour: to the back, round, back to the front, where
  // it fades out in the front loop and is gone.
  const toEnd = RIBBON_LENGTH - middle;                           // from the front tip, where its tour ends
  const shown = Math.min(1, Math.max(0, (toEnd - along / 2) / TIP_FADE));
  if (shown <= 0) return;
  for (const l of letters) {
    const offset = back ? along - l.at : l.at;                    // from the end of the body
    const rel = tail + offset;                                    // past the exit
    if (rel < -hook.length) continue;                             // not out yet
    let x, y, angle, appear = 1;
    if (rel < 0) {                                                // on the hook, coming out of the window
      [x, y] = hook.point(-rel);
      const [ax, ay] = hook.point(-rel + 6), [bx, by] = hook.point(-rel - 6);
      angle = Math.atan2(by - ay, bx - ax);
      appear = Math.min(1, (hook.length + rel) / OUT_FADE);
    } else { const on = ribbonAt(exit + rel); x = on.x; y = on.y; angle = ribbonAngle(exit + rel); }
    if (x < left || x > right) continue;                          // only what you can see
    const ink = color(l.nameFill ?? TEXT_INK);
    ink.setAlpha(255 * shown * appear);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.cos(angle) < -0.01 ? angle + Math.PI : angle);   // never upside down
    if (l.nameFill) {                                             // the outline first, so it stays around the letters
      const edge = color(NAME_OUTLINE);
      edge.setAlpha(255 * shown * appear);
      ctx.strokeStyle = edge.toString();
      ctx.strokeText(l.letter, 0, -ON_LINE);
    }
    ctx.fillStyle = ink.toString();
    ctx.fillText(l.letter, 0, -ON_LINE);
    ctx.restore();
  }
}

// --- Outside: the road, the landscape, the clouds and the birds ------------------
// Everything outside moves in jumps, like a flipbook: each layer has a
// `speed` (units per ms) and a `step` (ms between two jumps). The road and
// the clouds seen through the windows follow `drive`, the clouds above
// follow `sky` (see "Bus motion").
const ROAD = { speed: 2 * W / 60000, step: 60000 / 360 };         // two tiles a minute, 6 jumps a second
const LANDSCAPE = { speed: 0.3 * ROAD.speed, step: ROAD.step };   // far away: a third of the road's speed
const SKY_CLOUDS = { speed: 0.0074, step: 500, scale: 0.7 };      // above the roof, at 70% size
const WINDOW_CLOUDS = { speed: 0.0074, step: 500 };               // seen through the windows
// One cloud drifts past in front of the bus every 25 to 50 s of driving.
const FRONT_CLOUD = { speed: 0.035, step: 500, every: [25000, 50000] };
// How far a layer has moved after `time` ms.
const moved = (time, layer) => DreamAssets.inJumps(time, layer.step) * layer.speed;

// The clouds. Each layer repeats one bus-canvas-wide strip holding eight
// clouds (the four drawings, twice): one per slot, at a random spot in the
// slot, random height and size, and now and then one left out. Every repeat
// has the same layout, so the drifting loop never jumps.
let skyClouds, windowClouds;   // made in setup()
function scatter({ dy: [dyLo, dyHi], scale: [sLo, sHi] }) {
  const drawn = [[36, 136, 127], [380, 586, 157], [758, 906, 138], [1012, 1166, 152]];  // left, right, middle y
  const SLOT = W / 8;
  const order = shuffle([0, 1, 2, 3, 0, 1, 2, 3]);
  return order.map((c, slot) => {
    const [left, right, midY] = drawn[c];
    return {
      c, x: slot * SLOT + random(0, Math.max(0, SLOT - (right - left))) - left,
      y: random(dyLo, dyHi), scale: random(sLo, sHi), cx: (left + right) / 2, midY,
      hidden: random() < 0.2,
    };
  });
}
function drawCloudStrip(ctx, layout, now) {
  for (const l of layout) {
    if (l.hidden) continue;
    ctx.save();
    ctx.translate(l.x + l.cx, l.y + l.midY);
    ctx.scale(l.scale, l.scale);
    ctx.translate(-l.cx, -l.midY);
    paint(ctx, sprites["cloud" + (l.c + 1)], now);
    ctx.restore();
  }
}
// Clouds above the roof, drifting right very slowly.
function drawSky(now) {
  const ctx = drawingContext, s = SKY_CLOUDS.scale, tile = W * s;
  const offset = moved(sky, SKY_CLOUDS) % tile;
  push();
  toView();
  for (let n = 0; n < 3; n++) {
    ctx.save();
    ctx.translate(VIEW_W / 2 - 2 * tile + n * tile + offset, 4 - 82 * s);
    ctx.scale(s, s);
    drawCloudStrip(ctx, skyClouds, now);
    ctx.restore();
  }
  pop();
}
// The cloud in front of the bus, at the height of the roof and the tops of
// the windows, from the left edge of the screen to the right.
let frontCloud = null, nextFrontCloud = 12000;
function drawFrontCloud(ctx, now) {
  if (!frontCloud && sky > nextFrontCloud) {
    frontCloud = { c: 1 + Math.floor(random(4)), from: sky, y: random(40, 120), scale: random(0.7, 1) };
  }
  if (!frontCloud) return;
  const s = sprites["cloud" + frontCloud.c];
  const half = s.w * frontCloud.scale / 2;
  const x = screenLeft() - half + moved(sky - frontCloud.from, FRONT_CLOUD);
  if (x - half > screenRight()) {
    frontCloud = null;
    nextFrontCloud = sky + random(...FRONT_CLOUD.every);
    return;
  }
  ctx.save();
  ctx.translate(x, frontCloud.y);
  ctx.scale(frontCloud.scale, frontCloud.scale);
  ctx.translate(-(s.x + s.w / 2), -(s.y + s.h / 2));
  paint(ctx, s, now);
  ctx.restore();
}

// The road. Tile n is drawn from x = 0 (the caller moves there first), every
// second tile flipped so the edges meet. Below the drawing, its plain bottom
// band (under the dashes, from PLAIN_TOP to H) is repeated down to `bottom`,
// every second band upside down so they meet without a line: the same grain
// all the way, one row of dashes. Bands overlap by a unit so no sky shows
// between them.
const PLAIN_TOP = 500;
function drawRoadTile(ctx, n, bottom, now) {
  const road = sprites.road, frame = DreamAssets.frame(road, now), band = H - PLAIN_TOP;
  ctx.save();
  if (n % 2) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  paint(ctx, road, now);
  for (let y = H - 1, m = 0; y < bottom; y += band - 1, m++) {
    ctx.save();
    ctx.translate(0, y);
    if (m % 2 === 0) { ctx.translate(0, band); ctx.scale(1, -1); }
    ctx.drawImage(frame, 0, PLAIN_TOP - road.y, road.w, band, road.x, 0, road.w, band);
    ctx.restore();
  }
  ctx.restore();
}
// Under the bus the road scrolls right. One loop moves two tiles (which
// looks the same), then starts over.
// It is the stop's road (drawStop): same size, same place on the screen, so
// getting off the bus the road doesn't jump. Only here it moves.
function drawRoad(now) {
  drawStopStrip(now, moved(drive, ROAD) / STOP_SCALE, (ctx, n) => {
    const bottom = H + STOP_LIFT + ((height - viewTop) / zoom - VIEW_H) / STOP_SCALE - ROAD_DOWN;
    drawRoadTile(ctx, n, bottom, now);
  });
}
// Tiles in the stop's units, ROAD_DOWN lower than on their canvas, across the
// whole screen, slid right by `offset`; draw(ctx, n) paints tile n.
function drawStopStrip(now, offset, draw) {
  const ctx = drawingContext;
  offset %= 2 * W;
  const stopX = sx => STOP_CX + ((sx - viewLeft) / zoom - VIEW_W / 2) / STOP_SCALE - offset;
  push();
  toStop();
  for (let n = Math.floor(stopX(0) / W) - 1; n * W < stopX(width); n++) {
    ctx.save();
    ctx.translate(n * W + offset, ROAD_DOWN);
    draw(ctx, ((n % 2) + 2) % 2);
    ctx.restore();
  }
  pop();
}

// The landscape behind the road (background-assets/landscape.png, for now
// grey hills): one bus-canvas-wide strip, the same at both ends, its foot
// just under the road's top. It scrolls with the road, slower because it is
// further away; through the windows it is the same landscape, in the same place.
function drawLandscapeStrip(ctx, now, dx) {
  const offset = moved(drive, LANDSCAPE) % W;
  for (let n = 0; n < 5; n++) {
    ctx.save();
    ctx.translate(VIEW_W / 2 - 3 * W + n * W + offset + dx, 0);
    paint(ctx, sprites.landscape, now);
    ctx.restore();
  }
}
// Outside the bus it stands where it does at the stop, its foot on the stop's road.
function drawLandscape(now) {
  drawStopStrip(now, moved(drive, LANDSCAPE) / STOP_SCALE, ctx => paint(ctx, sprites.landscape, now));
}

// The birds.
// Sarah's yellow bird (background-assets/yellow-bird.png), one strip of
// 8 frames, 176 x 216 each, flapping at 8 frames a second. Now and then one
// to three of them fly across the way the bus drives (right to left, so the
// drawing is flipped to face left), in jumps like the clouds.
// Three kinds of flock: in the sky above the roof (half of them), behind
// the bus at window height, seen through the glass (a quarter), and in
// front of the bus across the windows, bigger and a bit faster because they
// are closer (a quarter).
// At the stop, with nothing moving, the birds fly this much faster.
const BIRD_AT_STOP = 4;
const BIRD = { frames: 8, w: 176, h: 216, fps: 8, scale: 0.3, speed: 0.05, step: 80 };    // speed: units per ms; small jumps, nearly smooth
const FRONT_BIRD = { scale: 0.42, speed: 0.07 };
// When the view slides along the bus, the birds slide with it, the far ones
// less than the near ones: 1 moves exactly like the bus.
const BIRD_DEPTH = { sky: 0.6, window: 0.85, front: 1 };
// Drawn at half the size of Sarah's 6307-wide canvas: 1.24 times the bus canvas.
const birdPic = DreamAssets.picture(ASSETS + "background-assets/yellow-bird.png", 6307 / 2544 / 2);
let birds = [], nextFlock = 3000;

function moveBirds(now) {
  const top = -viewTop / zoom + 15;
  if (now > nextFlock) {
    const r = random();
    const kind = r < 0.5 ? "sky" : r < 0.75 ? "window" : "front";
    const front = kind === "front";
    // Sky: between the top of the screen and the roof. Window and front: across the windows.
    const y = kind === "sky" ? random(Math.max(top, -200), 45) : random(130, 300);
    for (let n = 0, many = 1 + Math.floor(random(3)); n < many; n++) {
      birds.push({ kind, start: now + n * random(250, 600), x0: screenRight() + 80 + n * 40 + viewX.at(now) * BIRD_DEPTH[kind],
        y: kind === "sky" ? Math.min(50, y + random(-20, 20)) : y + random(-25, 25),
        phase: random(1000), speed: (front ? FRONT_BIRD.speed : BIRD.speed) * random(0.85, 1.15) * (atStop() ? BIRD_AT_STOP : 1) });
    }
    nextFlock = now + random(9000, 22000) / (atStop() ? 2 : 1);
  }
  birds = birds.filter(b => birdX(b, now) > screenLeft() - 80);
}

// Where a bird is across the view, in view units.
const birdX = (b, now) => b.x0 - DreamAssets.inJumps(now - b.start, BIRD.step) * b.speed - viewX.at(now) * BIRD_DEPTH[b.kind];

// A bird flying past your window, for the bubbles: one at window height
// (behind the bus or in front of it), between the edges of your clear window.
function birdNear(now) {
  const left = holeL.at(now) - viewX.at(now), right = holeR.at(now) - viewX.at(now);
  return birds.some(b => b.kind !== "sky" && now >= b.start && birdX(b, now) > left && birdX(b, now) < right);
}

// One kind of bird ("sky", "window" or "front"), in view units moved by (ox, oy).
function drawBirds(ctx, now, kind, ox = 0, oy = 0) {
  if (!birdPic.frames.length) return;
  const birdImg = DreamAssets.frame(birdPic, now);
  const { w, h } = BIRD;
  for (const b of birds) {
    if (b.kind !== kind || now < b.start) continue;
    const sc = kind === "front" ? FRONT_BIRD.scale : BIRD.scale;
    const t = now - b.start + b.phase;
    const f = Math.floor(t / (1000 / BIRD.fps)) % BIRD.frames;
    const jumped = DreamAssets.inJumps(now - b.start, BIRD.step);
    const x = birdX(b, now) + ox;
    const y = b.y + 6 * Math.sin((jumped + b.phase) / 400) + oy;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-1, 1);                                  // face left, like the bus
    ctx.drawImage(birdImg, f * w, 0, w, h, -w * sc / 2, -h * sc / 2, w * sc, h * sc);
    ctx.restore();
  }
}

// --- The weather ----------------------------------------------------------------
// Some rides it rains or snows, in front of everything outside and the bus.
// On the live bus everyone on the same stretch of the timetable gets the same
// weather (it changes every WEATHER_SPELL of the shared clock); riding alone,
// it's picked at random. ?weather=rain, snow or clear tries one.
const WEATHERS = ["clear", "clear", "clear", "rain", "rain", "snow"];   // one in two rides clear
const WEATHER_SPELL = 10 * 60000;
const RAIN = { count: 60, speed: [0.45, 0.65], drift: 0.15, step: 80 };    // units per ms down, sideways per unit down
const SNOW = { count: 45, speed: [0.03, 0.05], sway: 10, step: 120 };     // how far a flake sways (units)
const WEATHER_RES = 2;
let weather = "clear";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function pickWeather() {
  const asked = query.get("weather");
  if (WEATHERS.includes(asked)) return asked;
  const n = LIVE ? Math.floor(routeStopAt(boardStop) / WEATHER_SPELL) : Math.floor(Math.random() * 1e6);
  return WEATHERS[Math.floor(hash(n) * WEATHERS.length)];
}
// A raindrop (a pale streak) and a snowflake (a soft dot), drawn once and
// put through the filter like everything else.
let dropPic = null, flakePic = null;
function weatherPictures() {
  if (dropPic) return;
  const make = (w, h, paint) => {
    const c = document.createElement("canvas");
    c.width = w * WEATHER_RES; c.height = h * WEATHER_RES;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.scale(WEATHER_RES, WEATHER_RES);
    paint(g);
    return { ...DreamAssets.filterCanvas(c, WEATHER_RES, true), w, h };
  };
  dropPic = make(6, 34, g => {
    g.strokeStyle = "rgba(240, 244, 255, 0.5)";
    g.lineWidth = 2.4;
    g.lineCap = "round";
    g.beginPath(); g.moveTo(3, 3); g.lineTo(3, 31); g.stroke();
  });
  flakePic = make(14, 14, g => {
    const grad = g.createRadialGradient(7, 7, 0, 7, 7, 7);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.55, "rgba(255, 255, 255, 0.9)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 14, 14);
  });
}
// Each drop or flake has its own place, speed and size (from hash, so it's
// the same every frame) and loops down the whole screen, in jumps.
function drawWeather(now) {
  if (weather === "clear") return;
  weatherPictures();
  const rain = weather === "rain", L = rain ? RAIN : SNOW, pic = rain ? dropPic : flakePic;
  const left = screenLeft(), top = -viewTop / zoom;
  const spanW = screenRight() - left + 100, spanH = (height - viewTop) / zoom - top + 60;
  const time = DreamAssets.inJumps(now, L.step), f = DreamAssets.frame(pic, now);
  const ctx = drawingContext;
  push();
  toView();
  for (let i = 0; i < L.count; i++) {
    const v = L.speed[0] + hash(i * 3 + 1) * (L.speed[1] - L.speed[0]);
    const fall = (hash(i * 3 + 2) * spanH + v * time) % spanH;
    let x = hash(i * 3) * spanW + (rain ? L.drift * fall : L.sway * Math.sin(time / 900 + i));
    x = ((x % spanW) + spanW) % spanW + left - 50;
    const y = top - 30 + fall, size = 0.6 + 0.5 * hash(i * 3 + 7);
    ctx.save();
    ctx.translate(x, y);
    if (rain) ctx.rotate(-Math.atan(L.drift));
    ctx.drawImage(f, -pic.w * size / 2, -pic.h * size / 2, pic.w * size, pic.h * size);
    ctx.restore();
  }
  pop();
}

// --- The driver ------------------------------------------------------------------
// Driver.png and Volant.png (the steering wheel) are drawn on a 6307 x 1462
// canvas, the bus canvas at 2.48 times the size. They were cut down to their
// drawings (driver-small.png, volant-driver.png); `at` is where that cut sits
// on the big canvas. The driver sits behind the small front window.
const BIG = W / 6307;
const driverParts = [["bus-ride/driver-small.png", 502, 420], ["bus-ride/volant-driver.png", 494, 672]].map(([src, x, y]) =>
  ({ pic: DreamAssets.picture(ASSETS + src, 1 / BIG), x, y }));
function drawDriver(ctx, now) {
  for (const { pic, x, y } of driverParts) {
    if (!pic.frames.length) continue;
    ctx.drawImage(DreamAssets.frame(pic, now), x * BIG, y * BIG, pic.w * BIG, pic.h * BIG);
  }
}

// --- p5: setup, start and every frame --------------------------------------------
let frost, blurWorks, shadowImg, mainCanvas;

function setup() {
  pixelDensity(Math.min(2, displayDensity()));
  createCanvas(windowWidth, windowHeight);
  mainCanvas = drawingContext.canvas;
  frost = createGraphics(width, height);
  layout();
  // Real blur where the browser can do it; otherwise shrink and stretch.
  // Safari on iPhone keeps a `filter` you set but never blurs, so blur one
  // dot for real and look at its neighbour.
  const test = document.createElement("canvas");
  test.width = test.height = 9;
  const tc = test.getContext("2d", { willReadFrequently: true });
  tc.filter = "blur(2px)";
  tc.fillRect(4, 4, 1, 1);
  blurWorks = tc.getImageData(2, 4, 1, 1).data[3] > 0;
  skyClouds = scatter({ dy: [-35, 25], scale: [0.7, 1.15] });
  windowClouds = scatter({ dy: [-10, 140], scale: [0.8, 1.2] });   // seen through the windows
  shadowImg = shadowPicture();
  // Wait until the loading bird is on screen and flapping before the heavy
  // work starts: an animation that never got shown once can't start later.
  const birdPng = new Image();
  birdPng.src = ASSETS + "background-assets/yellow-bird.png";
  const birdShown = birdPng.decode().catch(() => {})
    .then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300)))));
  Promise.all([document.fonts.load(`20px "${FONT}"`, "Aéà"), document.fonts.load(`bold 20px "${FONT}"`, "Aéà"), DreamAssets.ready, birdShown]).finally(loadAll);
}

// The bird flies for at least this long, even when everything loads fast.
const MIN_LOADING = 2000;
function start() {
  const left = MIN_LOADING - millis();
  if (left > 0) { setTimeout(start, left); return; }
  // No language screen any more: the game is in English (?lang=fr in the
  // address still picks another one).
  window.LANG = window.LANG || "en";
  begin();
}

// The ride starts: at the stop.
function begin() {
  ride.lang = lang();
  ride.stops = texts().stops;   // every stop is just "the bus stop"
  document.getElementById("loading-bird")?.remove();
  routePicture(0); markerPicture();   // and the route map, before the bus
  t0 = performance.now();
  if (LIVE) joinLoop();
  weather = pickWeather();
  lastMillis = millis();
  centreView(0, true);
  meX.set(standX(me.row) - DRAWN_ON[me.colour].stand, 0, true);
  // No welcome lines: your pass already says who you are and where you ride.
  ready = true;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  frost.resizeCanvas(width, height);
  layout();
}

// The bus's shadow on the road, drawn once: soft, dark blue, see-through.
function shadowPicture() {
  const s = 0.5;
  const c = document.createElement("canvas");
  c.width = W * s; c.height = H * s;
  const ctx = c.getContext("2d");
  // Draw the shape far off the canvas and keep only its blurred shadow.
  ctx.shadowColor = "rgba(22, 33, 58, 0.45)";
  ctx.shadowBlur = 10 * s;
  ctx.shadowOffsetX = 10000;
  ctx.scale(s, s);
  ctx.translate(-10000 / s, 0);
  ctx.fill(new Path2D(SHADOW));
  return c;
}

// A soft round shadow on the ground, drawn once, in the colour of the bus's
// shadow; laid under the shelter's feet and under the people at the stop.
let blobPic = null;
function blobPicture() {
  if (blobPic) return blobPic;
  const c = document.createElement("canvas");
  c.width = 200; c.height = 60;
  const ctx = c.getContext("2d");
  ctx.shadowColor = "rgba(22, 33, 58, 0.4)";
  ctx.shadowBlur = 9;
  ctx.shadowOffsetX = 10000;
  ctx.beginPath();
  ctx.ellipse(100 - 10000, 30, 84, 16, 0, 0, 2 * Math.PI);
  ctx.fill();
  return blobPic = c;
}
// A shadow `w` wide, its middle at (x, y).
function drawBlob(ctx, x, y, w) {
  ctx.drawImage(blobPicture(), x - w / 2, y - w * 0.15, w, w * 0.3);
}

function draw() {
  const now = millis();
  background(window.skyColour || SKY_BLUE);
  if (!ready) { drawLoading(); return; }
  if (portrait()) { drawTurn(); return; }

  // The game moves on (with dev option 5, the bus never comes: holdBus).
  holdBus();
  const t = clock();
  syncPeople();
  for (const line of R.tick(ride, t)) {
    centreView(now);
    write(line);
    if (line.stop) { stoppedUntil = t + STOP_PAUSE * SPEED; }
  }
  centreView(now);
  if (me.where === "bus" && boardedAt < 0) boardedAt = now;
  if (passOpen && me.where === "bus" && passOpenedAt < boardedAt) openPass(false);   // opened at the stop
  const stopped = ride.over || (!atStop() && t < stoppedUntil);   // at the bus stop the sky always drifts
  if (!stopped) {
    drive += now - lastMillis;
    sky += (now - lastMillis) * (atStop() ? SKY_AT_STOP : 1);
  }
  lastMillis = now;
  dropAtStop(now);
  stepSeatGoal(now);

  stepBot(now);
  stepGaze(now);
  push();
  applyCloseUp();
  if (atStop()) { drawStop(now, t); pop(); drawButtons(now); return; }

  drawSky(now);
  drawLandscape(now);
  drawRoad(now);
  moveBirds(now);
  push();
  toView();
  drawBirds(drawingContext, now, "sky");
  pop();
  drawStopOutside(now);
  drawShadow(now);
  drawBus(now);
  drawRibbon(now);
  push();
  toView();
  drawFrontCloud(drawingContext, now);
  drawBirds(drawingContext, now, "front");
  pop();
  drawWeather(now);
  pop();
  drawRoute(now, t);   // the bus's way, above it: stops passed filled in
  drawChecklist(now);
  drawCard(drawingContext, now);   // when you open your pass
  drawButtons(now);
}

// --- The bus stop ----------------------------------------------------------------
// While you wait in the line, the view is the stop: the shelter on its
// sidewalk, the first three people of the line on the bench (you always among
// them) with their names, and on the shelter's blue board "Welcome to the bus
// stop". In the last seconds the bus drives
// in from the right; if it leaves without you (full), it drives off to the left.
// The stop drawings share the bus canvas (2544 x 590). They are seen from
// further away than the bus: STOP_SCALE of the size, the shelter's middle
// (STOP_CX) in the middle of the view, the canvas bottom on the view bottom.
// The road runs below the sidewalk: the whole stop is lifted by STOP_LIFT
// (stop units) to make room, and the road drawn ROAD_DOWN lower than on its
// own canvas, its top just under the sidewalk.
const STOP_LIFT = 105, ROAD_DOWN = 150;
const STOP_SCALE = 0.9, STOP_CX = 1342;   // 1342: the middle of the shelter (818 to 1867)
// Where the ones who don't fit on the bench stand, in the order the spots fill
// up: x is the centre of their feet, feet a little below the top of the
// sidewalk (543), or lower for the front row. A crowd covers the board last.
// And how much bigger than on the bus (the bench people are bigger too).
const STAND = [{ x: 960, feet: 556 }, { x: 1060, feet: 584 }, { x: 1470, feet: 592 }, { x: 1385, feet: 586 },
  { x: 1150, feet: 560 }, { x: 1250, feet: 588 }, { x: 1750, feet: 588 }, { x: 1565, feet: 590 }], STAND_SCALE = 1.21;
// The ones standing, each with their spot, back row first so the front row covers it.
// Someone who shares their place (stopAt, from their page) stands where they
// are; an older page doesn't, so it gets the next free spot.
const standers = bench => {
  const rest = stopLine().filter(r => r !== me && !bench.includes(r));
  const placed = rest.filter(r => r.stopAt).map(r => ({ r, at: { x: r.sx, feet: r.sfeet } }));
  const spots = rest.filter(r => !r.stopAt).slice(0, STAND.length).map((r, j) => ({ r, at: STAND[j] }));
  return [...placed, ...spots].sort((a, b) => a.at.feet - b.at.feet);
};
// How far along the bench someone has slid from the middle of their seat.
const scootOf = r => r === me ? myStop.scoot : r.stopAt?.sitting ? r.stopAt.scoot ?? 0 : 0;
const BENCH = [1443, 1550, 1664];            // left edge of each seat on the bench
// Where shadows go on the ground: under each foot of the shelter ([x, y of the
// foot's bottom, width]), under the people on the bench (the middle of their
// feet, from the seat's left edge; on the ground below them), and under the one standing.
const SHELTER_FEET = [[890, 570, 210], [1125, 548, 160], [1400, 533, 160], [1838, 523, 180]];   // a little right of each foot, the light coming from the left
const SEAT_FEET = 66, SEAT_SHADOW_Y = 530;
// The shelter's blue board (1141 to 1347, 228 to 373): its middle, and the
// width and height the words fit in.
const BOARD = { x: 1244, y: 300, w: 180, h: 125 };
function toStop(g = window) {
  toView(g);
  g.translate(VIEW_W / 2, VIEW_H);
  g.scale(STOP_SCALE);
  g.translate(-STOP_CX, -H - STOP_LIFT);
}

// The people waiting at the same stop as you, in the order they got there, so
// everyone's screen puts each of them in the same place (on your own screen
// you are blue, on theirs they are).
function stopLine() {
  return ride.queue.map(id => ride.riders[id]).filter(r => (r.boardAt ?? 0) === 0)
    .map((r, i) => [r.since ?? 1e15 + i, r])
    .sort((a, b) => a[0] - b[0] || (a[1].name < b[1].name ? -1 : 1))
    .map(([, r]) => r);
}
// The three seats, left to right (null: free). The others fill them in the
// order they came, leaving the one you sit on (or walk to) for you.
function benchRiders() {
  const others = stopLine().filter(r => r !== me), bench = [null, null, null];
  if (myStop.seat !== null && myStop.sitting) bench[myStop.seat] = me;
  // Those who share their place sit where they sat (you keep yours if you
  // both took the same seat at once: they stand in front of it).
  for (const r of others) {
    const j = r.stopAt?.sitting ? r.stopAt.seat : -1;
    if (j >= 0 && j < bench.length && !bench[j] && j !== myStop.seat) bench[j] = r;
  }
  // Older pages, sharing nothing: the free seats, in the order they came.
  const old = others.filter(r => !r.stopAt);
  for (let j = 0; j < bench.length; j++) if (!bench[j] && j !== myStop.seat) bench[j] = old.shift() ?? null;
  return bench;
}

// --- Moving around the stop (test) ----------------------------------------------
// You walk where you click on the sidewalk (in stop units: x along it, feet
// how far in front), at WALK_SPEED. Clicking a free seat walks you in front of
// it and sits you down; clicking your seat again gets you up. A free seat
// under the mouse shows a light ellipse where you'd sit.
const WALK_STEP = 26, WALK_SPEED = 330, WALK_X = [720, 1960], WALK_FEET = [548, 592], SEAT_FRONT = 556;
// The shelter's two posts (x of their middle, STOP units): nobody stops on one,
// a spot that would be too close is moved to the nearest side.
const POSTS = [863, 1815], POST_CLEAR = 85;
const offPosts = x => { for (const p of POSTS) if (Math.abs(x - p) < POST_CLEAR) return x < p ? p - POST_CLEAR : p + POST_CLEAR; return x; };
// Only as far as the screen shows (WALK_MARGIN in from its edges, so all of you
// stays in view), and never onto a post: then on the side of it you can reach.
const WALK_MARGIN = 80;
function walkBounds() {
  const sx = p => STOP_CX + ((p - viewLeft) / zoom - VIEW_W / 2) / STOP_SCALE;
  return [Math.max(WALK_X[0], sx(0) + WALK_MARGIN), Math.min(WALK_X[1], sx(width) - WALK_MARGIN)];
}
function fitX(x) {
  const [lo, hi] = walkBounds();
  x = constrain(x, lo, hi);
  for (const p of POSTS) if (Math.abs(x - p) < POST_CLEAR) {
    const a = p - POST_CLEAR, b = p + POST_CLEAR;
    x = a >= lo && (x < p || b > hi) ? a : b;
  }
  return x;
}
const myStop = { ride: null, x: 1300, feet: 578, tx: 1300, tfeet: 578, seat: null, sitting: false, last: 0, walked: 0, sat: -1e9, rose: -1e9, scoot: 0, scooted: 0 };
// Seated, the arrow keys slide you slowly along the bench (SCOOT_SPEED stop
// units a second), towards someone or away, never closer than SCOOT_GAP to the
// middle of their seat nor off the bench's ends (SCOOT_END past the end seats).
const SCOOT_SPEED = 25, SCOOT_GAP = 80, SCOOT_END = 30;
function scootLimits() {
  const bench = benchRiders(), j = myStop.seat;
  let lo = seatX(0) - SCOOT_END, hi = seatX(bench.length - 1) + SCOOT_END;
  bench.forEach((r, k) => {
    if (!r || r === me) return;
    if (k < j) lo = Math.max(lo, seatX(k) + SCOOT_GAP);
    if (k > j) hi = Math.min(hi, seatX(k) - SCOOT_GAP);
  });
  return [lo - seatX(j), hi - seatX(j)];
}
// Sitting down and getting up: the SitDown frames, SIT_FRAME ms each
// (backwards to get up), standing in front of the seat.
const SIT_FRAME = 90, SIT_MS = SIT_FRAME * BODY_FRAMES.SitDown;
function sitFrame(now) {
  if (myStop.sitting && now - myStop.sat < SIT_MS) return "SitDown" + Math.floor((now - myStop.sat) / SIT_FRAME);
  if (!myStop.sitting && now - myStop.rose < SIT_MS) return "SitDown" + (BODY_FRAMES.SitDown - 1 - Math.floor((now - myStop.rose) / SIT_FRAME));
  return null;
}
function stopPoint(px, py) {
  [px, py] = unzoomed(px, py);
  const x = (px - viewLeft) / zoom, y = (py - viewTop) / zoom;
  return [STOP_CX + (x - VIEW_W / 2) / STOP_SCALE, H + STOP_LIFT + (y - VIEW_H) / STOP_SCALE];
}
function seatAt(px, py) {
  const [x, y] = stopPoint(px, py), s = sprites.BlueStop, bench = benchRiders();
  const j = BENCH.findIndex(b => x >= b && x < b + s.w && y >= s.y - 20 && y <= s.y + s.h);
  return j >= 0 && (bench[j] === null || bench[j] === me) ? j : -1;
}
function seatX(j) { return BENCH[j] + sprites.BlueStop.w / 2; }
function stopClick(px, py) {
  if (dropping()) return;   // still getting off the bus
  const j = seatAt(px, py);
  // Seated, only your own seat does something: a click on it gets you up,
  // and you stay standing in front of it. Clicks elsewhere are ignored.
  if (myStop.sitting) {
    const [x, y] = stopPoint(px, py), s = sprites.BlueStop;
    const onMe = Math.abs(x - seatX(myStop.seat) - myStop.scoot) < s.w / 2 && y >= s.y - 20 && y <= s.y + s.h;
    if (j === myStop.seat || onMe) {   // your seat, or you: you get up where you'd slid to
      const x = seatX(j) + myStop.scoot;
      Object.assign(myStop, { rose: millis(), sitting: false, seat: null, x, tx: x, tfeet: myStop.feet, scoot: 0 });
    }
    return;
  }
  if (j >= 0) { myStop.seat = j; myStop.tx = seatX(j); myStop.tfeet = SEAT_FRONT; return; }
  const [x, y] = stopPoint(px, py);
  myStop.seat = null;
  myStop.tx = fitX(x);
  myStop.tfeet = constrain(y, ...WALK_FEET);
}
function stepWalk(now) {
  if (myStop.ride !== ride) Object.assign(myStop, { ride, x: 1300, feet: 578, tx: 1300, tfeet: 578, seat: null, sitting: false, walked: 0 });
  const dt = Math.min(0.1, (now - myStop.last) / 1000);
  myStop.last = now;
  if (myStop.sitting && now - myStop.sat >= SIT_MS) {
    const dir = (keyIsDown(RIGHT_ARROW) ? 1 : 0) - (keyIsDown(LEFT_ARROW) ? 1 : 0), [lo, hi] = scootLimits();
    const was = myStop.scoot;
    myStop.scoot = constrain(myStop.scoot + dir * SCOOT_SPEED * dt, lo, hi);
    myStop.scooted = myStop.scoot !== was ? myStop.scooted + Math.abs(myStop.scoot - was) : 0;
  }
  if (myStop.sitting || now - myStop.rose < SIT_MS) { myStop.walked = 0; return; }
  // Standing, the arrow keys walk you around the stop: left and right along
  // it, up and down further from or nearer to the road.
  const ax = (keyIsDown(RIGHT_ARROW) ? 1 : 0) - (keyIsDown(LEFT_ARROW) ? 1 : 0);
  const ay = (keyIsDown(DOWN_ARROW) ? 1 : 0) - (keyIsDown(UP_ARROW) ? 1 : 0);
  if (atStop() && !dropping() && (ax || ay)) {
    myStop.seat = null;
    // Walking into a post takes you past it, never onto it.
    const tx = constrain(myStop.x + ax * 40, ...WALK_X), p = POSTS.find(p => Math.abs(tx - p) < POST_CLEAR);
    myStop.tx = fitX(p === undefined ? tx : ax > 0 ? (myStop.x < p ? p + POST_CLEAR : tx) : ax < 0 ? (myStop.x > p ? p - POST_CLEAR : tx) : offPosts(tx));
    myStop.tfeet = constrain(myStop.feet + ay * 12, ...WALK_FEET);
  }
  // The window got narrower: back into view.
  if (atStop() && !dropping() && myStop.seat === null) myStop.tx = fitX(myStop.tx);
  const dx =myStop.tx - myStop.x, dy = myStop.tfeet - myStop.feet, d = Math.hypot(dx, dy), step = WALK_SPEED * dt;
  if (d <= step) {
    myStop.x = myStop.tx; myStop.feet = myStop.tfeet;
    if (myStop.seat !== null && !myStop.sitting) Object.assign(myStop, { sitting: true, sat: now, scoot: 0, scooted: 0 });
    myStop.walked = 0;
  } else {
    myStop.x += dx / d * step; myStop.feet += dy / d * step;
    if (Math.abs(dx) > 1) myStop.left = dx < 0;
    myStop.walked += step;
  }
}

// The others at the stop walk to the place their page shares (stopAt), at
// WALK_SPEED, with the steps of the walk, so they don't jump.
let othersAt = 0;
function stepOthers() {
  const now = performance.now(), dt = Math.min(0.1, (now - othersAt) / 1000);
  othersAt = now;
  for (const r of others.values()) {
    const a = r.stopAt;
    if (!a) continue;
    if (r.sx === undefined) { r.sx = a.x; r.sfeet = a.feet; r.walked = 0; }
    const dx = a.x - r.sx, dy = a.feet - r.sfeet, d = Math.hypot(dx, dy), step = WALK_SPEED * 1.2 * dt;
    if (d > 400) { r.sx = a.x; r.sfeet = a.feet; r.walked = 0; continue; }   // too far: there at once
    if (d <= step) { r.sx = a.x; r.sfeet = a.feet; r.walked = 0; continue; }
    r.sx += dx / d * step; r.sfeet += dy / d * step;
    if (Math.abs(dx) > 1) r.left = dx < 0;
    r.walked = (r.walked ?? 0) + step;
  }
}

// --- The puppets at the stop (test) ---------------------------------------------
// Instead of the drawing, the puppet of that colour, made as tall as the
// drawing was (measured on the frame looking straight ahead, so turning the
// head doesn't make the body jump), standing on the same feet.
// Your head follows the mouse: straight at you when the mouse is close to
// your face (PUPPET_STILL, in screen pixels), else one of the 8 directions
// towards it. The others look around on their own, a new way every few seconds.
const PUPPET_STILL = 45, PUPPET_FAR = 230, PUPPET_HEAD = { Stand: 100, Sit: 125, Side: 77 };   // the face, in pixels down the puppet picture
const PUPPET_LOOKS = ["c", "c", "c", ...HOURS.map(String), "f0", "f2", "f10"];
function puppetOf(r, pose) {
  const c = FILE[r.colour];
  return sprites["P" + c + pose + "c"] ? c : null;
}
// Where the head is turned to (the frame shown), per rider. It never jumps:
// every LOOK_STEP ms it moves one frame towards where they look, round the
// clock an hour at a time, through the middle to go the other way.
const LOOK_STEP = 55, shownLooks = new Map();
const parseLook = l => l === "c" ? { ring: 0, hour: 0 } : l[0] === "f" ? { ring: 2, hour: +l.slice(1) } : { ring: 1, hour: +l };
const lookName = ({ ring, hour }) => ring === 0 ? "c" : (ring === 2 ? "f" : "") + hour;
function stepLook(from, to) {
  if (from.ring === 0) return to.ring === 0 ? from : { ring: 1, hour: to.hour };
  if (to.ring === 0) return { ring: from.ring - 1, hour: from.hour };
  const d = ((to.hour - from.hour + 18) % 12) - 6;
  if (Math.abs(d) > 3) return { ring: from.ring - 1, hour: from.hour };
  if (d) return { ring: from.ring, hour: (from.hour + Math.sign(d) + 12) % 12 };
  return { ring: from.ring + Math.sign(to.ring - from.ring), hour: from.hour };
}
// Now and then the body moves too (no arm moves): the weight from one foot
// to the other (standing) or a sway (sitting): every GESTURE_EVERY ms, at their
// own moment; you, only once the mouse has been still for IDLE_MS. The head
// first comes back to the middle (GESTURE_LEAD), then the frames play.
// Returns the frame to draw ("Sway3"…), or null.
const BODY_MOVES = { Stand: [["Sway", 150, 2]], Sit: [["SitSway", 170, 2]] };
const GESTURE_EVERY = 11000, GESTURE_LEAD = 250, IDLE_MS = 4000;
let mouseStill = { x: 0, y: 0, since: 0 };
function gestureAt(r, now, pose) {
  const moves = BODY_MOVES[pose];
  if (!moves) return null;
  let t;
  if (r === me) {
    // still mouse, and not looking at something (else the head would leave it)
    if (mouseX !== mouseStill.x || mouseY !== mouseStill.y || myLook !== "c") mouseStill = { x: mouseX, y: mouseY, since: now };
    t = now - mouseStill.since - IDLE_MS;
    if (t < 0) return null;
  } else if (r === gaze.r || looksAtMe(r)) return null;   // busy looking at each other
  else t = now + seedOf(r) * 53;
  const turn = Math.floor(t / GESTURE_EVERY), [name, ms, loops] = moves[(turn + seedOf(r)) % moves.length];
  const i = Math.floor((t % GESTURE_EVERY - GESTURE_LEAD) / ms);
  if (i >= BODY_FRAMES[name] * loops) return null;
  return i < 0 ? "lead" : name + (i % BODY_FRAMES[name]);
}
// What to draw for `r`: a frame of the body moving, or where the head looks.
function poseOf(r, now, pose) {
  const g = gestureAt(r, now, pose);
  const look = lookOf(r, now, !!g);
  return g && g !== "lead" && look === "c" ? g : look;
}
function lookOf(r, now, front = false) {
  let want = front ? "c" : myLook;
  const atMe = !front && looksAtMe(r) && lookToward(r, me);
  if (atMe) want = atMe;   // their mouse is on your face: their head turns to you
  else if (r !== me && !front) {
    const turn = Math.floor(now / 2600 + seedOf(r) / 97);
    want = PUPPET_LOOKS[(turn * 7 + seedOf(r)) % PUPPET_LOOKS.length];
  }
  let st = shownLooks.get(r);
  if (!st) { st = { at: parseLook(want), next: now }; shownLooks.set(r, st); }
  const to = parseLook(want);
  if (now >= st.next) {   // one frame at a time, never several at once
    st.at = stepLook(st.at, to);
    st.next = Math.max(st.next + LOOK_STEP, now - LOOK_STEP / 2);
  }
  return lookName(st.at);
}
function seedOf(r) {
  let seed = 0;
  for (const ch of r.name || "") seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  return seed;
}
let myLook = "c";
// Draws the puppet so that the middle of its feet is at (x, feet) and it is
// `tall` high; returns where its face is, in the units drawn in.
// `look` can also be "Walk0" to "Walk7": a step of the walk (pose "Stand").
// Still, they breathe: a little taller and back, BREATH of their height, in
// BREATH_STEPS jumps over BREATH_MS (like everything else, a flipbook), each
// one at their own moment (`seed`).
const BREATH = 0.014, BREATH_MS = 3400, BREATH_STEPS = 8;
function breath(now, seed) {
  const step = Math.floor(((now + seed * 37) % BREATH_MS) / BREATH_MS * BREATH_STEPS);
  return 1 + BREATH * (1 - Math.cos(step / BREATH_STEPS * 2 * Math.PI)) / 2;
}
function drawPuppet(ctx, now, c, pose, look, x, feet, tall, seed = 0) {
  const walking = /^[A-Z]/.test(look);   // a frame of the body (Walk3, Wave0…), already moving
  const mid = sprites["P" + c + pose + "c"], s = sprites["P" + c + (walking ? look : pose + look)] || mid;
  const k = tall / mid.h, ky = walking ? k : k * breath(now, seed), cx = mid.x + mid.w / 2, bottom = mid.y + mid.h;
  ctx.drawImage(DreamAssets.frame(s, now), x + (s.x - cx) * k, feet + (s.y - bottom) * ky, s.w * k, s.h * ky);
  return { x, y: feet + (PUPPET_HEAD[pose] - bottom) * ky };
}
// In the bus: the puppet in place of a drawing `s` drawn at (dx, dy), as tall
// as it and standing on the middle of its bottom.
// On the seats ("Side") they sit in profile, as tall as the profile drawing.
// The front row (`front`, drawn as SittingFront) is nearer: the profile
// puppet FRONT_SCALE bigger, and like in the drawing only down to the lap,
// the bottom of the thighs on the drawing's bottom; the legs (FRONT_LEGS of
// the profile drawing's height, lap to feet) are cut off, hidden by the seat.
const FRONT_SCALE = 1.2, FRONT_LEGS = 0.3, FRONT_CUT = 6;
// The seated puppet's picture has its tall hat on top: SIDE_SCALE makes it
// taller so the body, face to feet, is as big as the profile drawing's.
const SIDE_SCALE = 1.2;
function paintRider(ctx, s, now, dx, dy, r, pose, front = false, step = null) {
  const c = puppetOf(r, pose);
  if (!c) { paint(ctx, s, now, dx, dy); return; }
  if (step) {   // walking down the bus: the walk, turned the way they go (like at the stop)
    ctx.save();
    ctx.translate(s.x + dx + s.w / 2, s.y + dy + s.h);
    if (step.left) ctx.scale(-1, 1);
    const face = drawPuppet(ctx, now, c, "Stand", "Walk" + step.frame, 0, 0, s.h, seedOf(r));
    noteFace(ctx, r, face, now);
    ctx.restore();
    return;
  }
  let tall = pose === "Side" ? sprites[c + "Sitting"].h * SIDE_SCALE : s.h, feet = s.y + dy + s.h;
  if (front) {
    tall *= FRONT_SCALE;
    feet -= FRONT_CUT;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-1e4, -1e4, 2e4, feet + 1e4);
    ctx.clip();
    feet += tall * FRONT_LEGS;
  }
  const face = drawPuppet(ctx, now, c, pose, poseOf(r, now, pose), s.x + dx + s.w / 2, feet, tall, seedOf(r));
  if (front) ctx.restore();
  noteFace(ctx, r, face, now);
  if (r === me) followMouse(ctx, face);
}
// --- Looking at each other -------------------------------------------------------
// Put the mouse on someone's face: your head turns to them. Who you look at
// is shared (lookAt in your live state, their pid), so when they put their
// mouse on your face, you see their head turn to you. Only when you both look
// at each other, both heads there, the screen slowly zooms in on the two of you (GAZE_IN ms up to GAZE_MAX); look away
// and it comes back (GAZE_OUT ms). Faces are kept where they'd be without the
// zoom, so zooming doesn't push them out from under the mouse; GAZE_HOLD
// (larger than GAZE_NEAR) keeps the look once it's caught.
const GAZE_NEAR = 60, GAZE_HOLD = 120, GAZE_IN = 9000, GAZE_OUT = 1500, GAZE_MAX = 1.9;
const faces = new Map();   // rider → { x, y, at }: their face last frame, screen pixels without the zoom
let gaze = { r: null, since: 0 };
// Is `r` (another player) looking at you, their mouse on your face?
const looksAtMe = r => !!(r && (r.bot ? r.lookingAtMe : r.lookAt && window.Live?.me && r.lookAt === window.Live.me()));
const pidOf = r => { for (const [pid, o] of others) if (o === r) return pid; return null; };
const closeUp = { p: 0, x: 0, y: 0, last: 0 };   // p: 0 → 1, how far zoomed in, around (x, y)
const closeUpK = () => 1 + (GAZE_MAX - 1) * (0.5 - 0.5 * Math.cos(Math.PI * closeUp.p));
function unzoomed(px, py) {
  const k = closeUpK();
  return [closeUp.x + (px - closeUp.x) / k, closeUp.y + (py - closeUp.y) / k];
}
function noteFace(ctx, r, face, now) {
  const d = pixelDensity(), p = ctx.getTransform().transformPoint(new DOMPoint(face.x, face.y));
  const [x, y] = unzoomed(p.x / d, p.y / d);
  faces.set(r, { x, y, at: now });
}
function hourToward(dx, dy) { return (Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 90) / 30) + 12) % 12; }
function lookToward(a, b) {
  const fa = faces.get(a), fb = faces.get(b);
  if (!fa || !fb) return null;
  // Always the big turn ("f"): the head (and a little the body) goes to them.
  return "f" + hourToward(fb.x - fa.x, fb.y - fa.y);
}
// Once a frame, before drawing: who you look at, and the zoom.
function stepGaze(now) {
  const dt = Math.min(100, now - closeUp.last);
  closeUp.last = now;
  const [mx, my] = unzoomed(mouseX, mouseY), fresh = f => f && now - f.at < 1000;
  let best = null, bd = GAZE_NEAR;
  const held = faces.get(gaze.r);
  if (gaze.r && fresh(held) && Math.hypot(mx - held.x, my - held.y) < GAZE_HOLD) best = gaze.r;
  else for (const [r, f] of faces) {
    const d = Math.hypot(mx - f.x, my - f.y);
    if (r !== me && fresh(f) && d < bd) { bd = d; best = r; }
  }
  if (!fresh(faces.get(me))) best = null;
  if (best !== gaze.r) gaze = { r: best, since: now };
  const shown = r => { const st = shownLooks.get(r); return st && lookName(st.at); };
  const theirs = gaze.r && looksAtMe(gaze.r) && lookToward(gaze.r, me);
  const mutual = theirs && shown(gaze.r) === theirs && myLook !== "c" && shown(me) === myLook;
  if (mutual) {
    const a = faces.get(me), b = faces.get(gaze.r);
    if (closeUp.p === 0) { closeUp.x = (a.x + b.x) / 2; closeUp.y = (a.y + b.y) / 2; }
    else {   // drift with them (they may walk), slowly
      closeUp.x += ((a.x + b.x) / 2 - closeUp.x) * 0.02;
      closeUp.y += ((a.y + b.y) / 2 - closeUp.y) * 0.02;
    }
    closeUp.p = Math.min(1, closeUp.p + dt / GAZE_IN);
  } else closeUp.p = Math.max(0, closeUp.p - dt / GAZE_OUT);
}
function applyCloseUp() {
  const k = closeUpK();
  translate(closeUp.x, closeUp.y);
  scale(k);
  translate(-closeUp.x, -closeUp.y);
}

// Turns my head towards the mouse, from where my face is drawn (stop units).
function followMouse(ctx, face) {
  // The mouse on someone's face: you look at their face itself, not only
  // towards the mouse.
  const at = gaze.r && lookToward(me, gaze.r);
  if (at) { myLook = at; return; }
  const d = pixelDensity(), p = ctx.getTransform().transformPoint(new DOMPoint(face.x, face.y));
  const dx = mouseX - p.x / d, dy = mouseY - p.y / d;
  const far = Math.hypot(dx, dy);
  if (far < PUPPET_STILL) { myLook = "c"; return; }
  const hour = hourToward(dx, dy);
  myLook = (far > PUPPET_FAR ? "f" : "") + hour;
}

// The end of the ride: the bus has stopped at the bus stop, so out of the
// front of the bus you see it (its sidewalk and shelter, nobody on it). It
// stands where it will be once you're off (DROP): the stop drawn as in
// drawStop, slid so the bus's door is at DROP.door.
function drawStopOutside(now) {
  if (!ride.over) return;
  const ctx = drawingContext;
  const shift = -viewX.at(now) - (VIEW_W / 2 + (DROP.x - STOP_CX) * STOP_SCALE);
  push();
  toView();
  translate(shift, 0);
  translate(VIEW_W / 2, VIEW_H);
  scale(STOP_SCALE);
  translate(-STOP_CX, -H - STOP_LIFT);
  paint(ctx, sprites.StopGround, now);
  for (const [x, y, w] of SHELTER_FEET) drawBlob(ctx, x, y, w);
  paint(ctx, sprites.StopShelter, now);
  const board = boardPicture();
  if (board) drawWiggly(ctx, DreamAssets.frame(board, now), BOARD.x - BOARD.w / 2, BOARD.y - BOARD.h / 2, BOARD.w, BOARD.h, now);
  pop();
}

function drawStop(now, t) {
  const ctx = drawingContext;
  drawSky(now);
  moveBirds(now);
  push();
  toView();
  drawBirds(ctx, now, "sky");
  pop();
  push();
  toStop();
  // The road below the sidewalk, standing still, across the whole screen
  // (every second tile flipped so the edges meet, like on the bus).
  const stopX = sx => STOP_CX + ((sx - viewLeft) / zoom - VIEW_W / 2) / STOP_SCALE;
  const bottom = H + STOP_LIFT + ((height - viewTop) / zoom - VIEW_H) / STOP_SCALE - ROAD_DOWN;
  for (let n = Math.floor(stopX(0) / W) - 1; n * W < stopX(width); n++) {
    ctx.save();
    ctx.translate(n * W, ROAD_DOWN);
    paint(ctx, sprites.landscape, now);   // behind the road
    drawRoadTile(ctx, n, bottom, now);
    ctx.restore();
  }
  paint(ctx, sprites.StopGround, now);
  // Shadows on the ground: under the shelter's feet, and under the people.
  for (const [x, y, w] of SHELTER_FEET) drawBlob(ctx, x, y, w);
  stepWalk(now);
  stepOthers();
  const bench = benchRiders();
  bench.forEach((r, j) => r && drawBlob(ctx, BENCH[j] + SEAT_FEET + scootOf(r), SEAT_SHADOW_Y, 90));
  standers(bench).forEach(({ at }) => drawBlob(ctx, at.x, at.feet, 110));
  if (!myStop.sitting && !(dropOff && !dropOff.out)) drawBlob(ctx, myStop.x, myStop.feet, 110);
  paint(ctx, sprites.StopShelter, now);
  const board = boardPicture();
  if (board) drawWiggly(ctx, DreamAssets.frame(board, now), BOARD.x - BOARD.w / 2, BOARD.y - BOARD.h / 2, BOARD.w, BOARD.h, now);
  // Everyone at the stop, left to right, with where their head is, so the ones
  // next to you can show their names.
  const people = [];
  const standing = standers(bench);
  if (!myStop.sitting && !(dropOff && !dropOff.out)) standing.push({ r: me, at: { x: myStop.x, feet: myStop.feet } });
  standing.sort((a, b) => a.at.feet - b.at.feet);
  const stand = ({ r, at }) => {
    const s = sprites[FILE[r.colour] + "Standing"];
    const c = puppetOf(r, "Stand");
    if (c) {
      // Walking: the steps of the walk, one every WALK_STEP, turned the way you go.
      const w = r === me ? myStop.walked : r.walked ?? 0, left = r === me ? myStop.left : r.left;
      ctx.save();
      ctx.translate(at.x, at.feet);
      if (w && left) ctx.scale(-1, 1);
      const look = w ? "Walk" + (Math.floor(w / WALK_STEP) % 8) : (r === me && sitFrame(now)) || poseOf(r, now, "Stand");
      const face = drawPuppet(ctx, now, c, "Stand", look, 0, 0, s.h * STAND_SCALE, seedOf(r));
      noteFace(ctx, r, face, now);
      if (r === me && !w) followMouse(ctx, face);
      ctx.restore();
      people.push({ r, x: at.x, y: at.feet - s.h * STAND_SCALE });
      return;
    }
    ctx.save();
    ctx.translate(at.x, at.feet);
    ctx.scale(STAND_SCALE, STAND_SCALE);
    ctx.drawImage(DreamAssets.frame(s, now), -s.w / 2, -s.h, s.w, s.h);
    ctx.restore();
    people.push({ r, x: at.x, y: at.feet - s.h * STAND_SCALE });
  };
  // The back row stands beside the bench, behind it. But someone standing in
  // front of a seated person (their feet are lower) is drawn in front of them.
  const overSomeone = p => bench.some((r, j) => r && Math.abs(p.at.x - (seatX(j) + scootOf(r))) < 110);
  const behind = p => p.at.feet < 570 && !overSomeone(p);
  standing.filter(behind).forEach(stand);       // the back row, beside the bench
  // The free seat under the mouse, where you'd sit.
  const hover = atStop() ? seatAt(mouseX, mouseY) : -1;
  if (hover >= 0 && !bench[hover]) {
    const s = sprites.BlueStop;
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.ellipse(seatX(hover), s.y + s.h * 0.62, s.w * 0.48, s.h * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  bench.forEach((r, j) => {
    if (!r) return;
    const s = sprites[FILE[r.colour] + "Stop"];
    const c = puppetOf(r, "Sit");
    const sitting = r === me && sitFrame(now);
    if (c && sitting) {   // still sitting down: in front of the seat, like standing
      drawPuppet(ctx, now, c, "Stand", sitting, myStop.x, myStop.feet, sprites[FILE[r.colour] + "Standing"].h * STAND_SCALE);
    } else if (c) {
      // You, sliding along the bench: a wiggle (the sway frames) as you go.
      const sliding = r === me && myStop.scooted > 0;
      const look = sliding ? "SitSway" + (Math.floor(myStop.scooted / 5) % BODY_FRAMES.SitSway) : poseOf(r, now, "Sit");
      const face = drawPuppet(ctx, now, c, "Sit", look, BENCH[j] + s.w / 2 + scootOf(r), s.y + s.h, s.h, seedOf(r));
      noteFace(ctx, r, face, now);
      if (r === me) followMouse(ctx, face);
    } else paint(ctx, s, now, BENCH[j] - s.x);
    people.push({ r, x: BENCH[j] + s.w / 2, y: s.y });
  });
  standing.filter(p => !behind(p)).forEach(stand);      // the front row, in front of everyone
  // Strangers at the stop: no names yet, everyone is only a question mark,
  // except you once you've read your name on your pass.
  people.forEach(p => { p.near = true; p.label = p.r === me && passSeen ? null : "?"; });
  drawNames(ctx, now, people, 34);
  drawDropOff(ctx, now);
  pop();

  push();
  toView();
  drawFrontCloud(ctx, now);
  drawBirds(ctx, now, "front");
  pop();
  drawWeather(now);
  drawCard(ctx, now);
}

// "Waiting for the bus" (texts.js board), written on the blue board in
// paper colour, BOARD_TEXT big (smaller if it doesn't fit), wrapped over a few lines. Drawn through the
// filter once per language, BOARD_RES pixels per stop unit.
const BOARD_RES = 3, BOARD_TEXT = 24;   // the biggest the letters get, in stop units
let boardText = null;
// "Waiting for the bus" wiggles: drawn in thin columns, each moved up or down
// along a little wave that travels across the words. Like everything else, a
// flipbook: the wave moves on WIGGLE_FPS times a second.
const BOARD_WIGGLE = { cols: 36, lift: 0.7, waves: 1.2, fps: 5 };
function drawWiggly(ctx, img, x, y, w, h, now) {
  const step = Math.floor(now / (1000 / BOARD_WIGGLE.fps)), sw = img.width / BOARD_WIGGLE.cols, dw = w / BOARD_WIGGLE.cols;
  for (let i = 0; i < BOARD_WIGGLE.cols; i++) {
    const dy = BOARD_WIGGLE.lift * Math.sin((i / BOARD_WIGGLE.cols) * BOARD_WIGGLE.waves * 2 * Math.PI - step * 0.9);
    ctx.drawImage(img, i * sw, 0, sw + 0.5, img.height, x + i * dw, y + dy, dw + 0.5, h);
  }
}
function boardPicture() {
  if (boardText?.lang === lang()) return boardText;
  if (!document.fonts.check(`bold 30px "${FONT}"`)) return null;
  const c = document.createElement("canvas");
  c.width = BOARD.w * BOARD_RES; c.height = BOARD.h * BOARD_RES;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.scale(BOARD_RES, BOARD_RES);
  g.fillStyle = PAPER;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const words = texts().board.split(" ");
  const linesAt = px => {
    g.font = `bold ${px}px "${FONT}"`;
    const lines = [];
    for (const word of words) {
      const next = lines.length ? lines[lines.length - 1] + " " + word : word;
      if (lines.length && g.measureText(next).width <= BOARD.w) lines[lines.length - 1] = next;
      else lines.push(word);
    }
    return lines;
  };
  let px = BOARD_TEXT, lines = linesAt(px);
  while (px > 14 && (lines.length * px * 1.1 > BOARD.h || lines.some(l => g.measureText(l).width > BOARD.w))) lines = linesAt(--px);
  lines.forEach((l, i) => g.fillText(l, BOARD.w / 2, BOARD.h / 2 + (i - (lines.length - 1) / 2) * px * 1.1));
  return boardText = { lang: lang(), ...DreamAssets.filterCanvas(c, BOARD_RES, true) };
}

// --- The bus card ----------------------------------------------------------------
// Your bus card, opened with its button: it shows in the middle of the
// screen, with the little birds around its edge flapping (3 drawings,
// card-bird-anim in naked assets). Click it to turn it over
// (#pass3d in index.html, with a front and a back).
// card-small.png and card-birds-*.png are cut from the 6307 x 1462 drawings,
// all to the same box, so they sit on top of each other.
const CARD_FADE = 250, CARD_BIRD_FPS = 4;
const cardPic = DreamAssets.picture(ASSETS + "bus-pass/card-small.png", 1);
// The birds around the card: one sheet of 3 frames side by side, each cut to
// CARD_BIRD_BOX ([x, y, w, h]) on the 1200 x 787 card.
const cardBirds = DreamAssets.picture(ASSETS + "bus-pass/card-birds-sheet.png", 1);
const CARD_BIRD_FRAMES = 3, CARD_BIRD_BOX = [57, 53, 1086, 687];
// What's written on the pass, right of the photo: your name, big, and what
// the game is (texts.js passLine). Laid out on the 1200 x 787 card, drawn
// through the filter once per name and language (a new ride, a new name).
const PASS_TEXT = { left: 600, right: 1050, name: 290, line: 400 };
let passText = null;
function passTextPicture() {
  const key = me.name + lang();
  if (passText?.key === key) return passText;
  if (!document.fonts.check(`bold 60px "${FONT}"`)) return null;
  const c = document.createElement("canvas");
  c.width = 1200; c.height = 787;
  const g = c.getContext("2d", { willReadFrequently: true });
  const { left, right } = PASS_TEXT, mid = (left + right) / 2;
  g.fillStyle = PASS_INK;
  g.textAlign = "center";
  let px = 72;
  const name = R.nameIn(me.name, lang());
  do g.font = `bold ${px}px "${FONT}"`; while (g.measureText(name).width > right - left && --px > 30);
  g.fillText(name, mid, PASS_TEXT.name);
  // The sentence, wrapped to the column.
  g.font = `34px "${FONT}"`;
  let y = PASS_TEXT.line, line = "";
  for (const word of texts().passLine.split(" ")) {
    const next = line ? line + " " + word : word;
    if (line && g.measureText(next).width > right - left) { g.fillText(line, mid, y); y += 42; line = word; }
    else line = next;
  }
  g.fillText(line, mid, y);
  return passText = { key, ...DreamAssets.filterCanvas(c, 1, true) };
}
// The stop behind the card goes blurry while the card is out (`a`: 0 to 1).
// Where the browser has no blur filter, it's shrunk and stretched instead.
const CARD_BLUR = 8;   // px
const cardBg = document.createElement("canvas");
// Shrinks part of a canvas to `f` of its size, halving it step by step (one
// big step only keeps every 16th pixel and flickers), so stretching it back
// up looks like a soft blur.
const halves = [document.createElement("canvas"), document.createElement("canvas")];
function shrink(src, sx, sy, sw, sh, f) {
  const tw = Math.max(1, Math.round(sw * f)), th = Math.max(1, Math.round(sh * f));
  let i = 0;
  do {
    const w = Math.max(tw, Math.round(sw / 2)), h = Math.max(th, Math.round(sh / 2));
    const c = halves[i++ % 2];
    c.width = w; c.height = h;
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    [src, sx, sy, sw, sh] = [c, 0, 0, w, h];
  } while (sw > tw || sh > th);
  return src;
}
function blurBehindCard(ctx, a) {
  const c = mainCanvas, pd = pixelDensity();
  if (cardBg.width !== c.width || cardBg.height !== c.height) { cardBg.width = c.width; cardBg.height = c.height; }
  const g = cardBg.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  if (blurWorks) {
    g.filter = `blur(${CARD_BLUR * pd}px)`;
    g.drawImage(c, 0, 0);
    g.filter = "none";
  } else {
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(shrink(c, 0, 0, c.width, c.height, 1 / (CARD_BLUR * pd)), 0, 0, c.width, c.height);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = a;
  ctx.drawImage(cardBg, 0, 0);
  ctx.restore();
}
// The pass opens with its button (top left), at the stop and on the bus,
// and closes when you press it again. Opened at the stop, it goes away by
// itself when you get on the bus.
let passOpen = false, passOpenedAt = -1e9;
function openPass(open) {
  passOpen = open;
  passOpenedAt = millis();
  flipped = false; flippedAt = -1e9;   // it opens on its front
  if (open) passSeen = true;
}
function passButton() {
  const h = checklistSize() * ICON_BUTTON;
  return { id: "pass", x: iconsLeft(), y: 1.5 * PCT, w: h * 1.35, h, icon: drawPassIcon, enabled: true, tilt: 1,
    do: () => openPass(!passOpen) };
}
// Your pass itself, very small.
function drawPassIcon(b, now) {
  const w = b.w * 0.78, h = w * 787 / 1200;
  if (cardPic.frames.length) drawingContext.drawImage(DreamAssets.frame(cardPic, now), -w / 2, -h / 2, w, h);
}

// The card: its two faces (canvases of the 1200 x 787 card) on a page
// element over the game. Click it: it turns over (FLIP_MS) to show its back;
// click again, it turns back. It always opens on its front.
const passStage = document.getElementById("pass-stage"), pass3d = document.getElementById("pass3d");
const [passFront, passBack] = pass3d.querySelectorAll("canvas");
const FLIP_MS = 600;
let flipped = false, flippedAt = -1e9;
pass3d.addEventListener("click", e => { e.stopPropagation(); flipped = !flipped; flippedAt = millis(); });
const flipAngle = now => {
  const p = easeInOut(Math.min(1, (now - flippedAt) / FLIP_MS));
  return 180 * (flipped ? p : 1 - p);
};
for (const type of ["touchstart", "mousedown"]) pass3d.addEventListener(type, e => e.stopPropagation());   // not a press in the game

// The front: the card, what's written on it, the birds around it.
function drawPassFront(now) {
  const g = passFront.getContext("2d");
  g.clearRect(0, 0, 1200, 787);
  g.drawImage(DreamAssets.frame(cardPic, now), 0, 0);
  const writing = passTextPicture();
  if (writing) g.drawImage(DreamAssets.frame(writing, now), 0, 0);
  drawPassBirds(g, now);
}
// The back: the same card turned over (its outline mirrored), and where the
// photo was, the card's own yellow paper (a plain patch of the front,
// PAPER_PATCH, stretched over it), "Write your own journey" (texts.js
// backLine) in the middle, and the birds around it.
const PASS_BACK_PAPER = [110, 130, 980, 540, 40];   // x, y, w, h, corner of the plain paper
const PAPER_PATCH = [640, 480, 380, 160];           // x, y, w, h: plain yellow on the front
let passBackText = null;
function passBackTextPicture() {
  if (passBackText?.key === lang()) return passBackText;
  if (!document.fonts.check(`bold 60px "${FONT}"`)) return null;
  const c = document.createElement("canvas");
  c.width = 1200; c.height = 787;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = PASS_INK;
  g.textAlign = "center";
  let px = 100;
  const line = texts().backLine;
  do g.font = `bold ${px}px "${FONT}"`; while (g.measureText(line).width > 900 && --px > 40);
  g.fillText(line, 600, 420);
  return passBackText = { key: lang(), ...DreamAssets.filterCanvas(c, 1, true) };
}
function drawPassBack(now) {
  const g = passBack.getContext("2d");
  g.clearRect(0, 0, 1200, 787);
  g.save();
  g.translate(1200, 0);
  g.scale(-1, 1);
  g.drawImage(DreamAssets.frame(cardPic, now), 0, 0);
  g.restore();
  const [px, py, pw, ph, corner] = PASS_BACK_PAPER;
  g.save();
  g.beginPath();
  g.roundRect(px, py, pw, ph, corner);
  g.clip();
  g.drawImage(DreamAssets.frame(cardPic, now), ...PAPER_PATCH, px, py, pw, ph);
  g.restore();
  const title = passBackTextPicture();
  if (title) g.drawImage(DreamAssets.frame(title, now), 0, 0);
  drawPassBirds(g, now);
}
function drawPassBirds(g, now) {
  if (!cardBirds.frames.length) return;
  const i = Math.floor(now / (1000 / CARD_BIRD_FPS)) % CARD_BIRD_FRAMES;
  const [bx, by, bw, bh] = CARD_BIRD_BOX;
  g.drawImage(DreamAssets.frame(cardBirds, now), i * bw, 0, bw, bh, bx, by, bw, bh);
}

function drawCard(ctx, now) {
  const shown = passOpen && cardPic.frames.length ? now - passOpenedAt : -1;   // ms since you opened it
  passStage.classList.toggle("open", shown >= 0);
  if (shown < 0) return;
  const a = easeInOut(Math.min(1, shown / CARD_FADE));
  const w = Math.min(width * 0.62, height * 0.75 * cardPic.w / cardPic.h), h = w * cardPic.h / cardPic.w;
  const x = (width - w) / 2, y = (height - h) / 2 + 20 * (1 - a);   // comes up a little
  // no blur: the game stays clear behind the card
  Object.assign(pass3d.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, opacity: a,
    transform: `rotateY(${flipAngle(now)}deg)` });
  drawPassFront(now);
  drawPassBack(now);
}

// --- While loading, and "turn your phone" ----------------------------------------
// While the drawings load, the yellow bird flaps in index.html (#loading-bird),
// where it keeps moving even while the filter keeps the page busy. Here only
// a note if something couldn't load.
function drawLoading() {
  if (!failed) return;
  document.getElementById("loading-bird")?.remove();
  fill(255);
  noStroke();
  textFont(FONT);
  textAlign(CENTER, CENTER);
  textSize(Math.min(28, width / 20));
  text(`couldn't load ${failed}`, width / 2, height / 2);
}

function drawTurn() {
  fill(255);
  noStroke();
  textFont(FONT);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  textSize(28);
  textLeading(36);
  text(texts().turn, width / 2, height / 2);
}

// --- The bus: its shadow, the inside, the riders, the frosted glass --------------
// The shadow slides with the bus but doesn't rock: it shrinks and fades as
// the bus bounces up.
function drawShadow(now) {
  const [sx, sy, alpha] = keyframe(SHADOW_KEYS, drive);
  push();
  toView();
  translate(-viewX.at(now), BUS_TOP);
  translate(0.53 * W, 0.9 * H);
  scale(sx, sy);
  translate(-0.53 * W, -0.9 * H);
  drawingContext.globalAlpha = alpha;
  drawingContext.drawImage(shadowImg, 0, 0, W, H);
  pop();
}

function drawBus(now) {
  const ctx = drawingContext;
  push();
  toBus(window, now);
  busInv = ctx.getTransform().inverse();   // for clicks on the seats

  // Inside: the glass seen from inside, the clouds outside, the bus inside,
  // the riders behind and in front of the front seats.
  paint(ctx, sprites.window, now);
  ctx.save();
  ctx.beginPath();
  // From the glass's left edge: further left, at the front, the bus's
  // body is narrower and the hills would show outside it, in a square.
  const glass = sprites.window.x;
  ctx.rect(glass, 0, 2500 - glass, H);
  ctx.clip();
  const offset = moved(drive, WINDOW_CLOUDS) % W;
  for (let n = 0; n < 3; n++) {
    ctx.save();
    ctx.translate(-2 * W + n * W + offset, 0);
    drawCloudStrip(ctx, windowClouds, now);
    ctx.restore();
  }
  ctx.save();                                                  // the hills, where they are outside,
  ctx.beginPath();                                             // only down to the bottom of the windows
  ctx.rect(-W, 0, 3 * W, WINDOW_BOTTOM);
  ctx.clip();
  drawLandscapeStrip(ctx, now, viewX.at(now));
  ctx.restore();
  drawBirds(ctx, now, "window", viewX.at(now), -BUS_TOP);   // outside, seen through the glass
  ctx.restore();
  paint(ctx, sprites.interior, now);
  const { back, standing, front } = riders(now);
  // Names of the people within a row of you, over their heads (drawn last).
  const near = [...back, ...standing, ...front].map(([s, dx, dy, r]) => ({ r, x: s.x + dx + s.w / 2, y: s.y + dy,
    near: me.where === "bus" && Math.abs(r.row - me.row) <= NEAR_ROWS }));
  back.forEach(([s, dx, dy, r]) => paintRider(ctx, s, now, dx, dy, r, "Side"));
  standing.forEach(([s, dx, dy, r, step]) => paintRider(ctx, s, now, dx, dy, r, "Stand", false, step));
  if ((me.where === "bus" || leaving) && me.lane === R.LANE.standing) {
    meX.set(standX(me.row) - DRAWN_ON[me.colour].stand - (leaving?.door ? EXIT_PAST : 0), now);
    paintRider(ctx, sprites[FILE[me.colour] + "Standing"], now, meX.at(now), 0, me, "Stand", false, stepOf(meX, now));
    const s = sprites[FILE[me.colour] + "Standing"];
    near.push({ r: me, x: s.x + meX.at(now) + s.w / 2, y: s.y, near: true });
  }
  paint(ctx, sprites.seats, now);
  front.forEach(([s, dx, dy, r]) => paintRider(ctx, s, now, dx, dy, r, "Side", true));

  // Where the frosted band is on the screen (device pixels).
  const m = ctx.getTransform();
  const a = m.transformPoint(new DOMPoint(0, 85)), b = m.transformPoint(new DOMPoint(W, H - 175));
  pop();

  drawFrost(now, a, b);

  push();
  toBus(window, now);
  // The driver isn't frosted over like the other windows: always in sight,
  // behind a light blue tint of glass.
  drawDriver(ctx, now);
  noStroke();
  fill(...GLASS, 50);
  beginShape();
  FRONT_GLASS.forEach(([px, py]) => vertex(px, py));
  endShape(CLOSE);
  paint(ctx, sprites.coque, now);
  drawNames(ctx, now, near, 30);
  pop();
}

// Names above people's heads when you're close to them: they fade in as you
// come near and out as you walk away. `people`: [{ r, x, y, near }], x the
// middle and y the top of their head, in the current units; `size` in those units.
const NEAR_ROWS = 0;   // 0: only the people in your own row
const nameFade = new Map();   // rider id -> Tween of how visible (0 to 1)
// This version (the puppet test): no names over the heads, and no actions
// (no "do it" button, no checklist).
const SHOW_NAMES = false, SHOW_ACTIONS = false;
function drawNames(ctx, now, people, size) {
  if (!SHOW_NAMES) return;
  for (const p of people) {
    if (!nameFade.has(p.r.id)) nameFade.set(p.r.id, new Tween(350, easeInOut, 0));
    nameFade.get(p.r.id).set(p.near ? 1 : 0, now);
  }
  textFont(FONT);
  textStyle(BOLD);
  textSize(size);
  textAlign(CENTER, BOTTOM);
  noStroke();
  // Lowest heads first; a label that would cover one already placed goes up.
  const placed = [];
  for (const p of [...people].sort((a, b) => b.y - a.y)) {
    const a = nameFade.get(p.r.id).at(now);
    if (a <= 0.01) continue;
    const label = p.label || myName(p.r);
    const w = textWidth(label) + size * 0.7, h = size * 1.05;
    let y = p.y - 10;
    while (placed.some(q => Math.abs(q.x - p.x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < h + 4)) y -= 2;
    placed.push({ x: p.x, y, w });
    y -= 8 * (1 - a);   // rises a little as it fades in
    const pic = namePicture(label, size, p.r === me ? MY_NAME_FILL : NAME_FILL);
    const f = DreamAssets.frame(pic, now), pw = f.width / NAME_RES, ph = f.height / NAME_RES;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(f, p.x - pw / 2, y + pic.pad / NAME_RES - ph, pw, ph);
    ctx.restore();
  }
}

// Each name drawn once as a picture, pink in a black outline, and put through the
// dreamcore filter like the drawings: grade, glow, grain, the few colours,
// 3 grain frames.
// NAME_RES pixels per unit, so it stays sharp.
const NAME_RES = 1.5;
const namePictures = new Map();
function namePicture(name, size, fill = NAME_FILL) {
  const key = name + "/" + size + "/" + fill;
  if (namePictures.has(key)) return namePictures.get(key);
  const px = size * NAME_RES, pad = Math.ceil(px * 0.3);
  const c = document.createElement("canvas");
  let g = c.getContext("2d");
  const font = `bold ${px}px "${FONT}"`;
  g.font = font;
  c.width = Math.ceil(g.measureText(name).width + 2 * pad);
  c.height = Math.ceil(px * 1.1 + 2 * pad);
  g = c.getContext("2d", { willReadFrequently: true });
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "bottom";
  // Pink letters with a black outline.
  const [x, y] = [c.width / 2, c.height - pad];
  g.lineJoin = "round";
  g.lineWidth = px * 0.18;
  g.strokeStyle = NAME_OUTLINE;
  g.strokeText(name, x, y);
  g.fillStyle = fill;
  g.fillText(name, x, y);
  // soft (true): keep the halo's see-through edge instead of cutting it crisp.
  const pic = { ...DreamAssets.filterCanvas(c, NAME_RES, true), pad };
  if (document.fonts.check(font)) namePictures.set(key, pic);   // try again once the font is in
  return pic;
}

// Riders on the bus, as [drawing, dx, dy], by layer.
function riders(now) {
  const back = [], standing = [], front = [], here = new Set();
  for (const r of R.onBus(ride)) {
    if (r === me && r.lane === R.LANE.standing) continue;
    if (r.lane === R.LANE.standing) {
      here.add(r.id);
      // A little sideways shuffle per rider, so people waiting together at
      // the door don't stand on top of each other.
      const x = standX(r.row) + ((r.id % 5) - 2) * 14 - DRAWN_ON[r.colour].stand;
      let tw = walkers.get(r.id);
      if (!tw) { tw = new Tween(700, linear, x); walkers.set(r.id, tw); }
      tw.set(x, now);
      standing.push([sprites[FILE[r.colour] + "Standing"], tw.at(now), 0, r, stepOf(tw, now)]);
      continue;
    }
    // Just got to their seat: the rules sit them down as they step into the
    // row, but on screen they're still walking there (the step takes a
    // while). They sit once they've arrived.
    const tw = r === me ? meX : walkers.get(r.id);
    if (tw) {
      const x = standX(r.row) + (r === me ? 0 : ((r.id % 5) - 2) * 14) - DRAWN_ON[r.colour].stand;
      tw.set(x, now);
      if (Math.abs(tw.at(now) - x) > 1) {
        here.add(r.id);
        standing.push([sprites[FILE[r.colour] + "Standing"], tw.at(now), 0, r, stepOf(tw, now) || { frame: 0, left: tw.to < tw.from }]);
        continue;
      }
    }
    const isBack = r.lane === R.LANE.window;
    const s = sprites[FILE[r.colour] + (isBack ? "Sitting" : "SittingFront")];
    const dx = SEAT_X[r.lane][r.row] - DRAWN_ON[r.colour][r.lane];
    (isBack ? back : front).push([s, dx, isBack ? 0 : dropFor(r.colour, r.row), r]);
  }
  for (const id of walkers.keys()) if (!here.has(id)) walkers.delete(id);
  return { back, standing, front };
}

// Frosted glass on every window but yours: the band behind it blurred, the
// glass tinted, the story written on it, and a soft-edged hole cut where
// your window is. All on its own layer, then laid over the bus.
// In this version (the puppet test) there is no frost: every window is as
// clear as yours (FROSTED false).
const FROSTED = false;
function drawFrost(now, a, b) {
  const g = frost, ctx = g.drawingContext;
  g.clear();
  if (!FROSTED) return;
  const pd = pixelDensity();
  const [x, y, w, h] = [Math.min(a.x, b.x), a.y, Math.abs(b.x - a.x), b.y - a.y];
  const left = Math.max(0, x), right = Math.min(mainCanvas.width, x + w);
  const top = Math.max(0, y), bottom = Math.min(mainCanvas.height, y + h);
  if (right > left && bottom > top) {
    const [bx, by, bw, bh] = [left, top, right - left, bottom - top];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.clip();
    if (blurWorks) {
      ctx.filter = `blur(${4 * pd}px)`;
      ctx.drawImage(mainCanvas, bx, by, bw, bh, bx, by, bw, bh);
      ctx.filter = "none";
    } else {
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(shrink(mainCanvas, bx, by, bw, bh, 1 / (3 * pd)), bx, by, bw, bh);
    }
    ctx.restore();
  }

  g.push();
  toBus(g, now);
  // Glass: Window, half see-through, cut at the pillar behind the small
  // front window; the front window gets a flat patch of the same blue.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.rect(320, 0, W - 320, H);
  ctx.clip();
  paint(ctx, sprites.window, now);
  ctx.restore();
  g.noStroke();
  g.fill(...GLASS, 128);
  g.beginShape();
  FRONT_GLASS.forEach(([px, py]) => g.vertex(px, py));
  g.endShape(CLOSE);

  // (The story is no longer written on the windows: it goes round the ribbon, drawRibbon.)

  // The hole: fully clear inside your window, fading out at its edges.
  const l = holeL.at(now), r = holeR.at(now);
  const stop = v => Math.min(1, Math.max(0, v / W));
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  const s1 = stop(l - 0.014 * W), s2 = Math.max(s1, stop(l + 0.006 * W));
  const s3 = Math.max(s2, stop(r - 0.02 * W)), s4 = Math.max(s3, stop(r));
  grad.addColorStop(s1, "rgba(0,0,0,0)");
  grad.addColorStop(s2, "rgba(0,0,0,1)");
  grad.addColorStop(s3, "rgba(0,0,0,1)");
  grad.addColorStop(s4, "rgba(0,0,0,0)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = grad;
  ctx.fillRect(0, -H, W, 3 * H);
  ctx.globalCompositeOperation = "source-over";
  g.pop();

  image(g, 0, 0, width, height);
}

// --- The route -------------------------------------------------------------------
// The route above the bus: four stops, the ones passed filled in, and a
// marker for the bus. Drawn once per number of stops passed (and the marker
// once), each put through the dreamcore filter like the drawings.
// The pictures cover the route's box, x 40 to 1960 and y 50 to 250 of its
// own units, at ROUTE_RES pixels a unit.
const ROUTE_RES = 0.5, ROUTE_BOX = [40, 50, 1920, 200], MARKER_R = 36;
const routePictures = new Map();
// Pixels of the picture per unit of the bus canvas, for the filter's glow and grain.
const routeFilterScale = () => ROUTE_RES / (0.48 * VIEW_W / 1920);
function routePicture(passed) {
  if (routePictures.has(passed)) return routePictures.get(passed);
  const [bx, by, bw, bh] = ROUTE_BOX;
  const c = document.createElement("canvas");
  c.width = bw * ROUTE_RES; c.height = bh * ROUTE_RES;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.scale(ROUTE_RES, ROUTE_RES);
  g.translate(-bx, -by);
  g.strokeStyle = INK;
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = 16;
  g.stroke(new Path2D(ROUTE));
  g.lineWidth = 14;
  STOP_RINGS.forEach(([cx, cy, rx, ry, deg], i) => {
    g.fillStyle = i < passed ? BLUE : PAPER;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, deg * Math.PI / 180, 0, 2 * Math.PI);
    g.fill();
    g.stroke();
  });
  const pic = DreamAssets.filterCanvas(c, routeFilterScale(), true);
  routePictures.set(passed, pic);
  return pic;
}
let markerPic = null;
function markerPicture() {
  if (markerPic) return markerPic;
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(2 * MARKER_R * ROUTE_RES);
  const g = c.getContext("2d", { willReadFrequently: true });
  g.scale(ROUTE_RES, ROUTE_RES);
  g.fillStyle = BLUE;
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.beginPath();
  g.arc(MARKER_R, MARKER_R, 26, 0, 2 * Math.PI);
  g.fill();
  g.stroke();
  return markerPic = DreamAssets.filterCanvas(c, routeFilterScale(), true);
}
function drawRoute(now, t) {
  const p = R.progress(ride, t);
  const n = Math.floor(p);
  const xs = STOP_RINGS.map(s => s[0]);
  const mx = n >= xs.length - 1 ? xs.at(-1) : xs[n] + (xs[n + 1] - xs[n]) * (p - n);
  const ctx = drawingContext;
  const route = routePicture(ride.over ? STOP_RINGS.length : ride.nextStop), marker = markerPicture();
  const [bx, by, bw, bh] = ROUTE_BOX;
  push();
  toView();
  const w = 0.48 * VIEW_W, s = w / 1920;
  translate(VIEW_W / 2 - w / 2, 0.006 * VIEW_W);
  scale(s);
  translate(-40, -50);
  ctx.drawImage(DreamAssets.frame(route, now), bx, by, bw, bh);
  ctx.drawImage(DreamAssets.frame(marker, now), mx - MARKER_R, 140 - MARKER_R, 2 * MARKER_R, 2 * MARKER_R);
  pop();
}

// --- The checklist ---------------------------------------------------------------
// While you ride, a button in the top left corner ("CHECKLIST").
// Pressing it opens the list under it, in a hand-drawn note like the
// buttons, and pressing it again closes it. Each thing gets a tick when
// you've done it.
// Each thing is written as what kind it is: "Something fun" (the 67),
// "Something gross" (burp), "Something sweet" (bubbles), in that order.
const CHECKLIST = Object.keys(BusTexts.en.kinds);
const lowerFirst = s => s[0].toLowerCase() + s.slice(1);
let checklistOpen = false;
const checklistShown = () => me.where === "bus" || ride.over;
const iconsRight = () => Math.min(VIEW_W - 1.5 * PCT, screenRight() - 1.5 * PCT);
const iconsLeft = () => Math.max(1.5 * PCT, screenLeft() + 1.5 * PCT);
const checklistSize = () => (touchScreen() ? 2.6 : 2) * PCT;
// The checklist and pass buttons are pictures, not words: ICON_BUTTON times
// the size of the words is their height.
const ICON_BUTTON = 2.6;
// On a computer, the key for each (P, L) is drawn beside it as a little
// keyboard key, this big: right of the pass (top left corner), left of the
// checklist (top right corner). The checklist opens below its button.
const KEY_HINT = 2 * VIEW_W / 100, KEY_CAP = 3.4 * VIEW_W / 100;   // the letter, and the key around it
function checklistButton() {
  const h = checklistSize() * ICON_BUTTON;
  return { id: "checklist", key: "L", x: iconsRight() - h, y: 1.5 * PCT, w: h, h, icon: drawChecklistIcon, enabled: true, tilt: -1.5,
    do: () => { checklistOpen = !checklistOpen; } };
}
// A little clipboard with three lines, a tick in each box you've done.
function drawChecklistIcon(b) {
  const s = b.h, lw = 0.25 * PCT;
  stroke(BLUE);
  strokeWeight(lw);
  noFill();
  rect(-0.27 * s, -0.33 * s, 0.54 * s, 0.68 * s, 0.06 * s);       // the board
  fill(BLUE);
  rect(-0.11 * s, -0.39 * s, 0.22 * s, 0.1 * s, 0.03 * s);         // its clip
  CHECKLIST.forEach((a, i) => {
    const y = -0.14 * s + i * 0.18 * s, box = 0.1 * s, bx = -0.19 * s;
    noFill();
    rect(bx, y - box / 2, box, box, 0.015 * s);
    line(bx + 0.16 * s, y, 0.19 * s, y);
    if (me.done.includes(a)) {
      line(bx + box * 0.15, y, bx + box * 0.45, y + box * 0.35);
      line(bx + box * 0.45, y + box * 0.35, bx + box * 1.05, y - box * 0.55);
    }
  });
}

function drawChecklist(now) {
  if (!checklistShown() || !checklistOpen) return;
  const size = checklistSize();
  const under = checklistButton();
  const things = CHECKLIST.map(a => ({ text: texts().kinds[a], done: me.done.includes(a) }));
  push();
  toView();
  textFont(FONT);
  textStyle(BOLD);
  textSize(size);
  const gap = size * 1.45, box = size * 0.8;
  const w = Math.max(...things.map(t => textWidth(t.text) + size * 1.6)) + 3 * PCT;
  const h = gap * things.length + 1.6 * PCT;
  // Under the checklist button, its right edge on the button's.
  translate(under.x + under.w - w, under.y + under.h + 1.2 * PCT);
  rotate(radians(-1));
  stroke(INK);
  strokeWeight(0.35 * PCT);
  fill(PAPER);
  rect(0, 0, w, h, 2.2 * PCT, 0.8 * PCT, 2 * PCT, 0.9 * PCT);
  textAlign(LEFT, CENTER);
  const bx = 1.5 * PCT;
  let y = 0.8 * PCT - gap / 2;
  for (const t of things) {
    y += gap;
    stroke(INK);
    strokeWeight(0.25 * PCT);
    noFill();
    rect(bx, y - box / 2, box, box, 0.3 * PCT);
    if (t.done) {                                   // a tick
      stroke(BLUE);
      strokeWeight(0.45 * PCT);
      line(bx + box * 0.15, y, bx + box * 0.45, y + box * 0.35);
      line(bx + box * 0.45, y + box * 0.35, bx + box * 1.05, y - box * 0.55);
    }
    noStroke();
    fill(t.done ? GREY_BLUE : BLUE);
    text(t.text, bx + size * 1.6, y);
  }
  pop();
}

// --- Buttons ---------------------------------------------------------------------
// Drawn in the view, in the hand-drawn style of the bus: wobbly corners,
// grey outline. The action button above your window, your pass in the top
// left corner and the checklist in the top right one; on touch screens, walking buttons at either end.
let buttons = [];
let pressed = null, pressedAt = -1e9;
const PCT = VIEW_W / 100;   // 1% of the view's width
// The action button sits in the white band between the roof and your window,
// and rides with the bus (it goes up and down when it bounces).
// The middle of that band above each window, on the bus drawing:
const ACTION_BAND = [59, 43, 47, 52, 61, 67, 74, 72];
const ACTION_Y = 0.155 * VIEW_H;   // at the bus stop, where there's no bus: in the view
// A point of the bus drawing, in view units, as the bus is now (see toBus).
function busToView(bx, by, now) {
  const [lift, tilt] = keyframe(WIGGLE, drive), a = radians(tilt);
  const dx = bx - 0.5 * W, dy = by - 0.9 * H;
  return {
    x: dx * Math.cos(a) - dy * Math.sin(a) + 0.5 * W - viewX.at(now),
    y: dx * Math.sin(a) + dy * Math.cos(a) + 0.9 * H + lift + BUS_TOP,
  };
}
function actionY(now) {
  if (atStop()) return ACTION_Y;
  return busToView(viewX.at(now) + VIEW_W / 2, ACTION_BAND[shownWindow] ?? ACTION_BAND[1], now).y;
}

function drawButtons(now) {
  const touch = touchScreen();
  const label = ride.over ? texts().nextBus : texts().doIt;
  const size = (touch ? 3 : 2.4) * PCT;
  textFont(FONT);
  textStyle(BOLD);
  textSize(size);
  const w = textWidth(label) + 4.8 * PCT, h = size + 1 * PCT;
  buttons = [];
  if (SHOW_ACTIONS && (ride.over || doable(now).length))
    buttons.push({ id: "action", x: VIEW_W / 2 - w / 2, y: actionY(now) - h / 2, w, h, label, size, enabled: true, tilt: -1, do: pressAction });
  if (SHOW_ACTIONS && checklistShown()) buttons.push(checklistButton());
  buttons.push(passButton());
  if (touch && me.where === "bus") {
    const side = 5.5 * PCT, y = 0.725 * VIEW_H;
    buttons.push({ id: "front", x: 3 * PCT, y, w: side, h: side, label: "‹", size: 4 * PCT, enabled: true, tilt: -3, do: () => walk(-1) });
    buttons.push({ id: "back", x: VIEW_W - 3 * PCT - side, y, w: side, h: side, label: "›", size: 4 * PCT, enabled: true, tilt: 2, do: () => walk(+1) });
  }
  const [ux, uy] = [(mouseX - viewLeft) / zoom, (mouseY - viewTop) / zoom];
  let hovering = false;
  push();
  toView();
  for (const b of buttons) {
    const hover = !touch && b.enabled && inside(b, ux, uy);
    hovering ||= hover;
    const down = pressed === b.id && now - pressedAt < 150;
    push();
    translate(b.x + b.w / 2, b.y + b.h / 2);
    rotate(radians(hover && b.id === "action" ? 1 : b.enabled ? b.tilt : 0));
    scale(down ? 0.94 : hover ? 1.04 : 1);
    stroke(INK);
    strokeWeight(0.35 * PCT);
    fill(PAPER);
    rect(-b.w / 2, -b.h / 2, b.w, b.h, 2.2 * PCT, 0.8 * PCT, 2 * PCT, 0.9 * PCT);
    noStroke();
    if (b.icon) b.icon(b, now);
    else {
      fill(b.enabled ? BLUE : GREY_BLUE);
      textSize(b.size);
      textAlign(CENTER, CENTER);
      text(b.label, 0, -0.1 * b.size);
    }
    pop();
    // On a computer, the key that does the same, small, under the button.
    if (b.key && !touch) {
      // Drawn as a little keyboard key: a paper cap on a darker base, which
      // goes down when the key (or the button) is pressed.
      const cap = KEY_CAP, depth = 0.5 * PCT, sink = down ? depth * 0.7 : 0;
      const beside = 0.8 * PCT, ky = b.y + b.h / 2 - cap / 2;
      const kx = b.id === "checklist" ? b.x - beside - cap : b.x + b.w + beside;   // beside its button, on the inner side
      stroke(INK);
      strokeWeight(0.3 * PCT);
      fill(GREY_BLUE);
      rect(kx, ky + depth, cap, cap, 0.9 * PCT);
      fill(PAPER);
      rect(kx, ky + sink, cap, cap, 0.9 * PCT);
      noStroke();
      fill(INK);
      textSize(KEY_HINT);
      textAlign(CENTER, CENTER);
      text(b.key, kx + cap / 2, ky + sink + cap / 2 - 0.15 * KEY_HINT);
    }
  }
  pop();
  cursor(hovering || (me.where === "bus" && !ride.over && busSeatAt(mouseX, mouseY)) ? HAND : ARROW);
}

const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

function pressAt(px, py) {
  if (!ready || portrait()) return;
  const [x, y] = [(px - viewLeft) / zoom, (py - viewTop) / zoom];
  const b = buttons.find(b => b.enabled && inside(b, x, y));
  if (!b) { if (atStop()) stopClick(px, py); else busClick(px, py); return; }
  pressed = b.id;
  pressedAt = millis();
  b.do();
}

// The things on your checklist you can do right now: burp sitting down, the
// 67 next to someone, bubbles while a bird flies past your window. The ones
// not ticked off yet come first.
function doable(now) {
  const can = R.ORDER.filter(a => R.canDo(ride, me, a, birdNear(now)));
  return [...can.filter(a => !me.done.includes(a)), ...can.filter(a => me.done.includes(a))];
}

// Play again: a new ride from the bus stop, with your pass already out. The
// drawings and your language stay, so nothing loads again.
// The ride is over: the bus stays stopped DROP_MS, then drops you at the
// stop for the next one (playAgain, your pass left closed).
// If you were on the bus, first you stand up and walk, row by row, to the
// front (EXIT_ROW), then EXIT_PAST further, to the door by the driver (the
// one you come out of at the stop); DROP_MS after you get there, you're at the stop.
const DROP_MS = 1000, EXIT_ROW = 0, EXIT_STEP = 600, EXIT_PAST = 150;
let overAt = null, leaving = null;
function dropAtStop(now) {
  if (!ride.over) { overAt = null; leaving = null; return; }
  if (overAt === null) {
    overAt = now;
    if (me.where === "gone") {           // the rules took everyone off the bus: you walk out
      leaving = { next: now + (me.lane === R.LANE.standing ? 0 : EXIT_STEP) };
      me.lane = R.LANE.standing;
    }
  }
  if (leaving) {
    if (me.row !== EXIT_ROW) {
      if (now >= leaving.next) { me.row += Math.sign(EXIT_ROW - me.row); leaving.next = now + EXIT_STEP; meBobAt = now; }
      overAt = now;
      return;
    }
    if (!leaving.door) {
      if (now - meX.start >= meX.dur) { leaving.door = true; meBobAt = now; }
      overAt = now;
      return;
    }
    if (now - meX.start < meX.dur) { overAt = now; return; }
  }
  if (now - overAt < DROP_MS) return;
  overAt = null;
  leaving = null;
  playAgain(false);
  // The drop-off (drawn by drawDropOff): the bus stands in front of the stop,
  // you get off at its door, behind it, and walk onto the sidewalk; then it
  // drives off to the left.
  dropOff = { at: now, out: false };
  Object.assign(myStop, { ride, x: DROP.door, feet: DROP.doorFeet, tx: DROP.door, tfeet: DROP.doorFeet,
    seat: null, sitting: false, walked: 0, scoot: 0, scooted: 0 });
}
// The bus at the stop: STOP units. Its left edge at `x`, its wheels on the
// road at `bottom`, `scale` of its own size. You come out at `door`, then
// walk to `to`. Times in ms from the start.
// Its scale undoes STOP_SCALE, so on screen it is exactly as big as the bus
// you just rode in; its bottom on the bottom of the view, like in the bus.
// The door is the front one, by the driver (bus x DROP_DOOR): the bus stops
// with it at `door`, at the right end of the shelter, its back off the
// screen to the right; you walk left onto the sidewalk.
const DROP_DOOR = 300;
const DROP = { x: 1700 - DROP_DOOR / STOP_SCALE, bottom: H + STOP_LIFT, scale: 1 / STOP_SCALE, door: 1700, doorFeet: 560, to: [1450, 578],
  out: 500, leave: 2100, gone: 5400, away: 5200 };
let dropOff = null;
const dropping = () => !!dropOff;
function drawDropOff(ctx, now) {
  if (!dropOff) return;
  const e = now - dropOff.at;
  if (e >= DROP.out && !dropOff.out) {   // off the bus: walk to the sidewalk
    dropOff.out = true;
    [myStop.tx, myStop.tfeet] = DROP.to;
  }
  if (e >= DROP.gone) { dropOff = null; return; }
  // Leaving: slowly at first, then faster, off to the left.
  const go = Math.max(0, e - DROP.leave) / (DROP.gone - DROP.leave);
  const x = DROP.x - DROP.away * go * go;
  const s = DROP.scale, top = DROP.bottom - H * s;
  drawBlob(ctx, x + W * s * 0.5, DROP.bottom - 4, W * s * 0.9);
  ctx.save();
  ctx.translate(x, top);
  ctx.scale(s, s);
  const bounce = go > 0 ? 4 * Math.sin(now / 90) : 0;   // the engine shakes it a little as it goes
  ctx.translate(0, bounce);
  paint(ctx, sprites.window, now);
  paint(ctx, sprites.interior, now);
  paint(ctx, sprites.seats, now);
  paint(ctx, sprites.coque, now);
  ctx.restore();
}
function playAgain(withPass = true) {
  newRide();
  others.clear();                        // the live riders come back on the new ride
  sentState = "";
  logs.actions = []; logs.mixes = []; fresh = null;
  walkers.clear();
  shownWindow = -1;
  stoppedUntil = 0;
  checklistOpen = false;
  openPass(withPass);
  begin();
}

function pressAction() {
  if (ride.over) { playAgain(); return; }
  const action = doable(millis())[0];
  if (!action) return;
  const lines = R.act(ride, clock(), action);
  lines.forEach(write);
  if (lines.length) window.Live?.send({ lines: lines.map(l => ({ text: l.text, texts: l.texts, kind: l.kind, row: l.row })) });
}

// In the bus you sit only when you click a free seat: you walk there, row by
// row (EXIT_STEP ms a row), and sit. A click on your own seat gets you up.
// A seat is clicked near its x (SEAT_X, SEAT_REACH either side), between
// SEAT_TOP and SEAT_BOTTOM; above SEAT_SPLIT the back seat of the row
// (window), below it the front one (aisle), or the other one if it's taken.
const SEAT_REACH = 58, SEAT_TOP = 130, SEAT_BOTTOM = 470, SEAT_SPLIT = 290;
let busInv = null, seatGoal = null;
function busSeatAt(px, py) {
  if (!busInv) return null;
  const d = pixelDensity(), p = busInv.transformPoint(new DOMPoint(px * d, py * d));
  if (p.y < SEAT_TOP || p.y > SEAT_BOTTOM) return null;
  let row = -1, best = SEAT_REACH;
  SEAT_X[R.LANE.window].forEach((sx, i) => { const dx = Math.abs(p.x - sx); if (dx < best) { best = dx; row = i; } });
  if (row < 0) return null;
  if (me.row === row && me.lane !== R.LANE.standing) return { row, lane: me.lane, mine: true };
  const want = p.y < SEAT_SPLIT ? R.LANE.window : R.LANE.aisle;
  const lane = [want, want === R.LANE.window ? R.LANE.aisle : R.LANE.window].find(l => !R.seatTaken(ride, row, l));
  return lane === undefined ? null : { row, lane };
}
function busClick(px, py) {
  if (me.where !== "bus" || ride.over) return;
  const s = busSeatAt(px, py);
  if (!s) return;
  me.lane = R.LANE.standing;
  me.stillSince = clock();
  seatGoal = s.mine ? null : { row: s.row, lane: s.lane, next: millis() };
}
function stepSeatGoal(now) {
  if (!seatGoal) return;
  if (me.where !== "bus" || ride.over) { seatGoal = null; return; }
  if (me.row !== seatGoal.row) {
    if (now >= seatGoal.next) { me.row += Math.sign(seatGoal.row - me.row); seatGoal.next = now + EXIT_STEP; meBobAt = now; }
    return;
  }
  if (now - meX.start < meX.dur) return;       // still taking the last step
  if (!R.seatTaken(ride, me.row, seatGoal.lane)) me.lane = seatGoal.lane;
  seatGoal = null;
}

// Walk one row: arrow keys on a computer, the ‹ › buttons on a phone.
function walk(dir) {
  if (!ready || me.where !== "bus") return;
  seatGoal = null;
  R.move(ride, dir, clock());
  meBobAt = millis();
}

// Arrow keys walk; P opens and closes your pass, L your checklist (like
// pressing their buttons). Opened from your own computer (localhost), S skips
// the wait: the ride's clock jumps to SKIP_TO before the next stop.
const ON_MY_COMPUTER = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const SKIP_TO = 1500;   // ms
function skipWait() {
  const ahead = ride.nextStopAt - clock() - SKIP_TO;
  if (ahead > 0 && Number.isFinite(ahead)) t0 -= ahead / SPEED;
}
// Dev tool: space opens and closes it (little buttons top left). It jumps to
// the bus stop, inside the bus, or the end of the ride (or keys 1 2 3 while
// it's open). The ride's clock jumps ahead; only your window moves.
let devBox = null;
const devOpen = () => devBox?.style.display === "flex";
function passStop() {                    // the clock jumps just past the next stop
  if (!Number.isFinite(ride.nextStopAt)) return false;
  t0 -= (ride.nextStopAt - clock() + 50) / SPEED;
  for (const line of R.tick(ride, clock())) write(line);
  return true;
}
function devJump(where) {
  if (!ready) return;
  if (where === "stop") { playAgain(false); return; }
  if (where === "bus") {
    if (me.where !== "queue" || ride.over) playAgain(false);
    for (let i = 0; i < 10 && me.where !== "bus"; i++) if (!passStop()) break;
    return;
  }
  if (where === "end") {
    for (let i = 0; i < 20 && !ride.over; i++) if (!passStop()) break;
  }
}
// The test bot (dev panel "Bot"): an orange rider next to you, at the stop on
// the bench or in the bus in a seat near yours, to test looking at each other.
// Look at its face: after a moment it often (BOT_BACK) looks back, for a few
// seconds, and the zoom starts. Now and then it looks at you on its own.
const BOT_BACK = 0.7, BOT_REACT = 700, BOT_HOLD = [4000, 10000], BOT_SELF = 0.25;
let bot = null;
function addBot() {
  if (bot && bot.ride === ride) { removeBot(); return; }
  const r = R.newRider(ride, true);
  Object.assign(r, { fake: false, bot: true, ride, colour: "orange", since: 0, boardAt: 0, lookingAtMe: false, until: 0, decided: null, nextSelf: 0 });
  bot = r;
  if (me.where === "bus") seatBot(); else ride.queue.push(r.id);
}
function removeBot() {
  if (!bot) return;
  bot.where = "gone";
  ride.queue = ride.queue.filter(id => id !== bot.id);
  bot = null;
}
function seatBot() {   // the free seat nearest your row
  const taken = (row, lane) => R.seatTaken(ride, row, lane) || (me.row === row && me.lane === lane);
  for (let d = 0; d < R.ROWS; d++)
    for (const row of [me.row + d, me.row - d]) {
      if (row < 0 || row >= R.ROWS) continue;
      for (const lane of [R.LANE.window, R.LANE.aisle])
        if (!taken(row, lane)) { Object.assign(bot, { where: "bus", row, lane, target: null }); return; }
    }
}
function stepBot(now) {
  if (!bot) return;
  if (bot.ride !== ride) { bot = null; return; }
  if (bot.where === "bus" && bot.lane === R.LANE.standing) seatBot();   // the bus came: it sits
  const watched = gaze.r === bot;
  if (bot.lookingAtMe) {
    if (now > bot.until || (!watched && bot.decided === "back")) { bot.lookingAtMe = false; bot.decided = watched ? "done" : null; }
    return;
  }
  if (watched) {
    if (bot.decided === null && now - gaze.since > BOT_REACT) {
      bot.decided = Math.random() < BOT_BACK ? "back" : "no";
      if (bot.decided === "back") { bot.lookingAtMe = true; bot.until = now + random(...BOT_HOLD); }
    }
  } else {
    bot.decided = null;
    if (now > bot.nextSelf) {   // now and then, on its own
      bot.nextSelf = now + random(5000, 9000);
      if (Math.random() < BOT_SELF) { bot.lookingAtMe = true; bot.until = now + 3000; }
    }
  }
}

// Dev option 5: only the bus stop. While it's on, the ride's clock is held
// back so the next bus stays HOLD_AHEAD ms away: it never comes.
// ?stop in the address turns it on from the start (to let people try the stop).
const HOLD_AHEAD = 60000;
let stopOnly = query.has("stop"), stopOnlyButton = null;
function holdBus() {
  if (!stopOnly || !atStop()) return;
  const short = HOLD_AHEAD - (ride.nextStopAt - clock());
  if (short > 0) t0 += short / SPEED;
}
function toggleStopOnly() {
  stopOnly = !stopOnly;
  if (stopOnly && !atStop()) playAgain(false);
  if (stopOnlyButton) stopOnlyButton.style.background = stopOnly ? "#ffd84d" : "";
}

function devPanel() {
  const box = devBox = document.createElement("div");
  box.style.cssText = "position:fixed;top:6px;left:6px;z-index:99;display:none;gap:4px;font:11px sans-serif;opacity:.75";
  for (const [label, where] of [["1 Arrêt", "stop"], ["2 Bus", "bus"], ["3 Fin", "end"], ["4 Bot", "bot"], ["5 Arrêt seul", "stopOnly"]]) {
    const b = document.createElement("button");
    b.textContent = label;
    b.style.cssText = "padding:2px 6px;cursor:pointer";
    b.onclick = e => { e.stopPropagation(); where === "bot" ? addBot() : where === "stopOnly" ? toggleStopOnly() : devJump(where); b.blur(); };
    if (where === "stopOnly") { stopOnlyButton = b; if (stopOnly) b.style.background = "#ffd84d"; }
    box.appendChild(b);
  }
  document.body.appendChild(box);
}
window.addEventListener("load", devPanel);

function keyPressed() {
  if (keyCode === LEFT_ARROW) { walk(-1); return false; }
  if (keyCode === RIGHT_ARROW) { walk(+1); return false; }
  if (keyCode === UP_ARROW || keyCode === DOWN_ARROW) return false;   // the stop: stepWalk reads them
  if (!ready || !window.LANG) return;
  const k = key.toLowerCase();
  if (k === "s" && ON_MY_COMPUTER) { skipWait(); return false; }
  // With ?stop (the link for testers) there is no dev panel: space does nothing.
  if (key === " ") { if (!query.has("stop")) devBox.style.display = devOpen() ? "none" : "flex"; return false; }
  if (devOpen() && (k === "1" || k === "2" || k === "3")) { devJump({ 1: "stop", 2: "bus", 3: "end" }[k]); return false; }
  if (devOpen() && k === "4") { addBot(); return false; }
  if (devOpen() && k === "5") { toggleStopOnly(); return false; }
  const b = buttons.find(b => b.id === (k === "p" ? "pass" : k === "l" ? "checklist" : null));
  if (b) { pressed = b.id; pressedAt = millis(); b.do(); return false; }
}

// A tap is handled as a touch; the mouse press a phone fakes after it is ignored.
let lastTouch = -1e9;
function touchStarted() {
  lastTouch = millis();
  const t = touches[touches.length - 1];
  if (t) pressAt(t.x, t.y);
  return false;
}
function mousePressed() {
  if (millis() - lastTouch < 800) return;
  pressAt(mouseX, mouseY);
}

// --- The other people, live ------------------------------------------------------
// live.js (playhtml) shares where each person is. Here: every frame, your own
// place goes out if it changed, and everyone on the same ride is put on your
// bus as a rider (orange; only you are blue). When someone presses
// their action, their lines arrive in your window.
const others = new Map();                // their playhtml id -> their rider here
let sentState = "";
const colourOf = pid => R.COLOURS[[...pid].reduce((h, c) => h + c.charCodeAt(0), 0) % R.COLOURS.length];

// Your place goes out when it changes: from draw(), and once a second, so it
// still goes out while your tab is in the background (draw() pauses then).
function sendMe() {
  if (!window.Live || !LIVE || !ready) return;
  const state = { v: TIMETABLE, name: me.name, last: me.last, boardAt: boardStop, since: me.since, where: me.where, row: me.row, lane: me.lane,
    lookAt: (gaze.r && pidOf(gaze.r)) || null,     // whose face your mouse is on
    stop: stopOnly,                                  // only the bus stop (?stop): see holdBus
    at: atStop() ? { x: Math.round(myStop.x / 16) * 16, feet: Math.round(myStop.feet / 4) * 4, seat: myStop.seat,
      sitting: myStop.sitting, scoot: Math.round(myStop.scoot) } : null };   // where you are at the stop
  const json = JSON.stringify(state);
  if (json !== sentState) { sentState = json; window.Live.setMe(state); }
}
// In a background tab the ride also moves on here (you still get on the bus).
setInterval(() => {
  if (!ready) return;
  if (document.hidden) { syncPeople(); R.tick(ride, clock()).forEach(write); }
  sendMe();
}, 1000);

function syncPeople() {
  const live = window.Live;
  if (!live || !LIVE) return;
  sendMe();

  const here = new Set();
  for (const { pid, state: st } of live.people) {
    if (!st || st.boardAt == null) continue;
    if ((st.v ?? 1) > TIMETABLE) { location.reload(); return; }   // this page is out of date
    if ((st.v ?? 1) !== TIMETABLE) continue;                       // theirs is: another bus
    here.add(pid);
    let r = others.get(pid);
    if (!r) {
      r = R.newRider(ride, true);
      r.fake = false;                     // the rules leave them alone: they move themselves
      r.colour = colourOf(pid);
      others.set(pid, r);
    }
    r.name = st.name;
    r.lookAt = st.lookAt ?? null;
    r.stopAt = st.at ?? null;
    r.last = st.last ?? null;
    // Counted from your stop, like the rules count them. Only the stop (?stop):
    // the bus never comes, so whoever came later waits for a later bus, but
    // everyone on ?stop waits at the same stop, together.
    r.boardAt = stopOnly && st.stop && st.where === "queue" ? 0 : st.boardAt - boardStop;
    r.since = st.since;
    if (st.where === "queue" && r.where !== "bus") {
      r.where = "queue";
      if (!ride.queue.includes(r.id)) ride.queue.push(r.id);
    } else if (st.where !== "queue") {
      ride.queue = ride.queue.filter(id => id !== r.id);
      r.where = st.where;
      r.row = st.row;
      r.lane = st.lane;
      r.target = null;
    }
  }
  // Never two riders with the same name on the bus: if someone who got there
  // before you has yours, you take another, free one.
  const taken = new Set([...others.values()].filter(r => r.where !== "gone").map(r => r.name));
  const first = [...others.values()].some(r => r.where !== "gone" && r.name === me.name && (r.since ?? 0) < (me.since ?? Infinity));
  if (first) {
    const free = R.NAMES.filter(n => !taken.has(n) && n !== me.name);
    if (free.length) me.name = free[Math.floor(Math.random() * free.length)];
    ride.usedNames.add(me.name);
    sendMe();
  }
  for (const [pid, r] of others) {
    if (here.has(pid)) continue;          // left the page: off the bus
    r.where = "gone";
    ride.queue = ride.queue.filter(id => id !== r.id);
    others.delete(pid);
  }
}

// Someone else pressed their action: their lines, in your window.
window.onLiveAct = ({ pid, loop, lines }) => {
  if (!ready || !others.has(pid)) return;
  for (const l of lines) {
    const text = l.texts?.[lang()] ?? l.text;   // in your language when they sent it in both
    write({ t: clock(), text, row: l.row, kind: l.kind, mine: l.kind === "mix" && text.includes(myName(me)) });
  }
};
