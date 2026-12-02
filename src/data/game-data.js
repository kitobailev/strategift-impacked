// Cosmetic roster, level list and run state. Content here comes from docs/design-brief.md.
var HAT_RED = { red: '#d8282f', redD: '#8f1724' };
var HAT_GRN = { red: '#2f9e5b', redD: '#1f6e3f' };

var CHARACTERS = [
  { id: 'andrew', name: 'ANDREW', hair: 'short', pal: { hair: '#2a1c12', shirt: '#3a6fd8', shirtD: '#27489a', pants: '#2b2b3c', pantsD: '#1c1c28' }, hat: HAT_RED },
  { id: 'peter',  name: 'PETER',  hair: 'short', pal: { hair: '#9a9aa4', shirt: '#e08a2a', shirtD: '#a85c14' }, hat: HAT_GRN },
  { id: 'deepa',  name: 'DEEPA',  hair: 'long',  pal: { skin: '#c98a5a', skinD: '#9c6540', hair: '#140c0a', shirt: '#8a4fd0', shirtD: '#5e32a0' }, hat: HAT_RED },
  { id: 'heather',name: 'HEATHER',hair: 'long',  pal: { hair: '#c8502a', shirt: '#1fa6a0', shirtD: '#14706c' }, hat: HAT_GRN },
  { id: 'keith',  name: 'KEITH',  hair: 'short', pal: {}, hat: HAT_RED },
  { id: 'anita',  name: 'ANITA',  hair: 'long',  pal: { skin: '#8a5a3a', skinD: '#64402a', hair: '#140c0a', shirt: '#e0609a', shirtD: '#a43c70' }, hat: HAT_RED },
  { id: 'kay',    name: 'KAY',    hair: 'long',  pal: { hair: '#e8d08a', shirt: '#e8c230', shirtD: '#b08e18', pants: '#2b2b3c', pantsD: '#1c1c28' }, hat: HAT_GRN },
  { id: 'helen',  name: 'HELEN',  hair: 'short', pal: { hair: '#d8d8e0', shirt: '#b03040', shirtD: '#7a1f2c' }, hat: HAT_GRN },
  { id: 'nick',   name: 'NICK',   hair: 'bald',  pal: { skin: '#d89c70', skinD: '#b07848', shirt: '#2a3f8f', shirtD: '#1c2a63', pants: '#5a4630', pantsD: '#3e2f20' }, hat: HAT_RED },
  { id: 'jane',   name: 'JANE',   hair: 'long',  pal: { hair: '#6a3a22', shirt: '#a8a0e8', shirtD: '#7468b8' }, hat: HAT_RED }
];
CHARACTERS.sort(function (a, b) { return a.name.localeCompare(b.name); });          // the select screen shows them A to Z

// Per-character quirks. Nick plays everything at double speed.
var CHARACTER_SPEED = { nick: 2 };
var CHARACTER_TAGLINE = { nick: 'HYPER MODE: 2X GAME SPEED!' };

// Order follows the brief + addenda. `clue` is filled in as each level is designed.
var LEVELS = [
  { id: 'retail',     name: 'RETAIL',                  blurb: 'THE HIGH STREET',        clue: 'MAGIC WAND' },
  { id: 'marketing',  name: 'MARKETING & FUNDRAISING', blurb: 'THE SANTA DASH',         clue: "PHILANTHROPIST'S NUMBER" },
  { id: 'research',   name: 'RESEARCH',                blurb: 'THE CONFIDENCE INTERVAL LAB', clue: 'CURE FOR HEART DISEASE' },
  { id: 'health',     name: 'HEALTH',                blurb: 'THE HOSPITAL CORRIDOR',  clue: 'FINAL STRATEGY' },
  { id: 'people',     name: 'PEOPLE (POD)',            blurb: 'THE HR PORTAL',          clue: 'HOLIDAY APPROVED' },
  { id: 'technology', name: 'TECHNOLOGY',              blurb: 'THE PHISHING LURE',      clue: 'A WORKING LAPTOP' },
  { id: 'finance',    name: 'FINANCE, RISK & LEGAL',   blurb: 'THE BASEMENT ARCHIVE',   clue: 'HIGH-LEVEL PLAN SIGN-OFF' },
  { id: 'boardroom',  name: 'THE EXECUTIVE GROUP',     blurb: 'THE MEETING NEVER ENDS', clue: null }
];

var LEVEL_DEFS = {};       // filled by src/levels/*.js: how each level is built

var State = {
  score: 0,
  charIndex: 0,
  levelIndex: 0,
  clues: {},               // levelId -> true once that level's clue is collected
  // the hero is remembered by id (not list position), so re-ordering the roster never changes who you were
  load: function () {
    this.charIndex = Math.max(0, CHARACTERS.findIndex(function (c) { return c.id === 'keith'; }));       // Keith by default
    try {
      var id = localStorage.getItem('xb.charid'), i = CHARACTERS.findIndex(function (c) { return c.id === id; });
      if (i >= 0) this.charIndex = i;
    } catch (e) { /* storage blocked: fine */ }
  },
  setChar: function (i) {
    this.charIndex = i;
    try { localStorage.setItem('xb.charid', CHARACTERS[i].id); } catch (e) { /* ignore */ }
  },
  char: function () { return CHARACTERS[this.charIndex]; },
  speed: function () { return CHARACTER_SPEED[this.char().id] || 1; },          // whole-game speed multiplier for this hero
  level: function () { return LEVELS[this.levelIndex]; },
  clueCount: function () { return Object.keys(this.clues).length; },
  clueTotal: function () { return LEVELS.length - 1; }   // every level except the final one yields a clue
};
State.load();
