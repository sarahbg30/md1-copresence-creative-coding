// Every word of the game. The game is in English only; the earlier versions
// (12-03) have the other languages. The ride (rules.js) and the game
// (sketch.js) pick their texts here by language code, "en".
//
// actions: what someone does, after their name ({who} is their neighbour).
// yours: the same said to you, on your checklist and your pass.
// passLine: what the game is, written on your bus pass; backLine: what's written on its back.
// board: what's written on the bus stop's blue board.
// mixes: one line for every pair of actions, {A} and {B} as in rules.js.
// stops: the four stops on the route; every one is just "the bus stop".
// names: the riders' names (rules.js takes the list from these).
// The functions write the bus's own lines: who gets on and off, and so on.

(() => {
  const ORDER = ["burp", "sixseven", "bubbles"];
  const MIXES = ["burp+burp", "burp+sixseven", "burp+bubbles", "sixseven+sixseven", "sixseven+bubbles", "bubbles+bubbles"];
  // The riders' names: 20, each one will get its own little sign on the
  // character (pig ears, cherry earrings…).
  const NAMES = ["SNAIL", "EGG", "YEAST", "COCONUT", "CHERRY", "PIG", "CAT", "PIGEON", "OCTOPUS", "CLEMENTINE", "BANANA", "POMEGRANATE", "CANTALOUPE", "CRAB", "TOMATO", "ARTICHOKE", "FROG", "BLUEBERRY", "BROCCOLI", "SHEEP"];
  const zip = (keys, list) => Object.fromEntries(keys.map((k, i) => [k, list[i]]));
  const TEXTS = {
  "en": {
    name: "English",
    actions: zip(ORDER, ["burps", "does the 67 with {who}", "blows bubbles at a bird"]),
    yours: zip(ORDER, ["burp", "do the 67", "blow bubbles"]),
    passLine: "You are going to spend time with strangers for three bus stops.", backLine: "The bus will come when it will come", board: "Waiting for the bus",
    nobody: "nobody",
    mixes: zip(MIXES, [
      "{A} and {B} burp at the same time, then look out of the window",
      "{B} does the 67 right as {A} burps",
      "{A} burps and pops {B}'s bubble",
      "{A} and {B} do the 67 together, perfectly in sync",
      "{A} does the 67 through {B}'s bubbles",
      "{A}'s bubble and {B}'s bubble stick together",
    ]),
    stops: ["the bus stop", "the bus stop", "the bus stop", "the bus stop"],
    names: zip(NAMES, ["Snail", "Egg", "Yeast", "Coconut", "Cherry", "Pig", "Cat", "Pigeon", "Octopus", "Clementine", "Banana", "Pomegranate", "Cantaloupe", "Crab", "Tomato", "Artichoke", "Frog", "Blueberry", "Broccoli", "Sheep"]),
    turn: "turn your phone sideways\nto ride the bus", full: "full screen",
    hint: "To play full screen, tap <b>Share</b>, then <b>Add to Home Screen</b>.<br>Then open 3stops 2gether from your home screen.<br><br><small>(tap to close)</small>",
    and: "and",
    stop: () => "Bus stop.",
    endAll: n => `End of the line. Everybody gets off, ${n} too.`,
    endHere: n => `${n} gets off here.`,
    on: (who, c) => `${who} ${c > 1 ? "get" : "gets"} on.`,
    off: (who, c) => `${who} ${c > 1 ? "get" : "gets"} off.`,
    wait: (more, n, p) => `${more ? "No more room this time" : "The bus is full"}. ${n} keeps their place in the line, ${p + ({ 1: "st", 2: "nd", 3: "rd" }[p % 100 > 10 && p % 100 < 14 ? 0 : p % 10] ?? "th")}.`,
    welcome: (n, stop, line, todo) => `You are ${n}, waiting at ${stop}${line ? ` for the ${line}` : ""}. Your things to do: ${todo}.`,
    ride3: last => `You ride three stops and get off at ${last}.`,
  },
  };
  globalThis.BusTexts = TEXTS;
})();
