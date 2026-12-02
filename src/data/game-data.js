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
// Everyone's actual Christmas lunch order: [starter, main, dessert]. Shown as a menu card on the hero select screen.
var SOUP = 'BUTTERNUT SQUASH & SPICED PUMPKIN SOUP', GOATS = 'GLAZED GOATS CHEESE', TURKEY = 'HAND-CARVED TURKEY BREAST',
    ROAST = 'ROOT VEGETABLE, CRANBERRY & NUT ROAST', TORTE = 'DARK CHOCOLATE TORTE', CRUMBLE = 'BRAMLEY APPLE, PLUM & CRANBERRY CRUMBLE';
var LUNCH = {
  peter:   ['PRAWN COCKTAIL', 'PORCHETTA', TORTE],
  nick:    [GOATS, TURKEY, 'CHRISTMAS PUDDING'],
  deepa:   [SOUP, ROAST, TORTE],
  heather: [GOATS, ROAST, TORTE],
  kay:     [SOUP, TURKEY, 'SICILIAN LEMON TART'],
  anita:   [SOUP, TURKEY, CRUMBLE],
  andrew:  [SOUP, TURKEY, CRUMBLE],
  keith:   [SOUP, TURKEY, CRUMBLE],
  helen:   [SOUP, ROAST, CRUMBLE],
  jane:    [GOATS, TURKEY, CRUMBLE]
};
CHARACTERS.sort(function (a, b) { return a.name.localeCompare(b.name); });          // the select screen shows them A to Z

// Per-character quirks. Nick plays everything at double speed.
var CHARACTER_SPEED = { nick: 2 };
var CHARACTER_TAGLINE = { nick: 'HYPER MODE: 2X GAME SPEED!' };

// Play order (Keith, Dec 2026): the enablers first (people, kit, money), then the income, then the mission, then the Exec.
// A strategy needs every directorate's section; each level's clue is that directorate's contribution.
var LEVELS = [   // `intro` is the story card shown when the level starts (Keith's own text: keep it verbatim)
  { id: 'people',     name: 'PEOPLE (POD)',            blurb: 'THE HR PORTAL',          clue: 'HOLIDAY APPROVED',
    intro: "It's nearly Christmas, and there's still annual leave to book. Get your holiday request through the self-service portal, and don't let the HR advisers slow you down." },
  { id: 'technology', name: 'TECHNOLOGY',              blurb: 'THE PHISHING LURE',      clue: 'A WORKING LAPTOP',
    intro: "The tech directorate takes cybersecurity very seriously, so it's your job to test it. Build the most convincing phishing email you can, and see whether the spam filters are fooled." },
  { id: 'finance',    name: 'FINANCE, RISK & LEGAL',   blurb: 'THE BASEMENT ARCHIVE',   clue: 'HIGH-LEVEL PLAN SIGN-OFF',
    intro: "Down in the archive, the bean counters want every figure checked before the high-level plan can be signed off. Find the right reconciliation code to open the budget cabinet, and don't let the clauses slow you down." },
  { id: 'marketing',  name: 'MARKETING & FUNDRAISING', blurb: 'THE SANTA DASH',         clue: "PHILANTHROPIST'S NUMBER",
    intro: "You've signed up to run the marathon this year, but the route is busy and the fundraising doesn't stop at the finish line." },
  { id: 'retail',     name: 'RETAIL',                  blurb: 'THE HIGH STREET',        clue: 'MAGIC WAND',
    intro: 'Times are tough on the high street, but Christmas could give us a welcome lift. Reach the end of the road, dodging delivery drivers and flat-pack boxes along the way.' },
  { id: 'health',     name: 'HEALTH',                blurb: 'THE HOSPITAL CORRIDOR',  clue: 'FINAL STRATEGY',
    intro: 'The health strategy is being written at speed, and it has to be right. Watch out for endless requests for rewrites, and see if you can get the final version finished.' },
  { id: 'research',   name: 'RESEARCH',                blurb: 'THE CONFIDENCE INTERVAL LAB', clue: 'CURE FOR HEART DISEASE',
    intro: "Science never stops, and the labs are busy. Keep an eye out for researchers chasing funding, and make sure you don't get caught in their questions." },
  { id: 'boardroom',  name: 'THE EXECUTIVE GROUP',     blurb: 'THE MEETING NEVER ENDS', clue: null,
    intro: 'Your paper is on the agenda, but so is every other item, and the meeting shows no sign of ending. Get your paper approved and make it through to the close.' }
];

// Boss intros for the two levels whose finale is a puzzle with a boss-like figure (see def.cards in levels/lab.js and health.js)
var BOSS_INTROS = {
  research: { title: 'BOSS', sub: 'THE CHIEF SCIENTIST',
    text: 'The Chief Scientist will only release the cure once you\'ve answered every question correctly, so think carefully before you speak.' },
  health: { title: 'BOSS', sub: 'THE CHIEF CONSULTANT',
    text: 'The Chief Consultant insists on one more rewrite before the strategy can be signed off, so you\'ll need to finish the final version before the red pen gets to it.' }
};

// ---- Story layer --------------------------------------------------------------------------------------------
// Written for a room that already knows the place: in-jokes, not facts. Keith's own level intros live in LEVELS[].intro.
var PROLOGUE = {
  title: 'PROLOGUE', sub: 'ONE LAST JOB BEFORE CHRISTMAS',
  text: "It's the last week before the break. The strategy is nearly done: every directorate just owes you their section, " +
        'and the Executive Group signs it off on Friday. Your Christmas leave starts the minute they do. First, you have ' +
        'to book it. How hard can it be?'
};
// The running gag: a message from the Chief Exec before each level (2-8), paid off in the finale.
var EXEC_PINGS = {
  technology: "My laptop's died again. Could someone print the strategy? In colour.",
  finance:    "Finance say the numbers are 'directionally fine'. Is that good?",
  marketing:  "Loving the progress! Quick one: could the whole strategy fit on one page?",
  retail:     "Saw the 40-slide version. Loved it. Still thinking one page.",
  health:     "Can we make it pop a bit more? Maybe put a heart on it.",
  research:   "Are you around over Christmas? Joking! Unless you are?",
  boardroom:  "See you in the meeting. Bring the one-pager!"
};
// Where each directorate is with its section of the strategy: shown on the level's intro card (green)
var SECTION_NOTES = {
  people:     "THEIR SECTION: mid values refresh. So far it's three words and a stock photo of a handshake.",
  technology: "THEIR SECTION: the roadmap's in a file nobody can open, because nobody has a working laptop.",
  finance:    "THEIR SECTION: 'the budget IS the strategy'. They'll sign off a high-level plan, if it's high enough.",
  marketing:  'THEIR SECTION: too busy running to write any OKRs. Objective: more money. Key result: more money.',
  retail:     'THEIR SECTION: peak trading. The OKRs are on the back of a till roll, somewhere under a sofa.',
  health:     "THEIR SECTION: the only directorate actually writing theirs, so it's on its seventh rewrite.",
  research:   "THEIR SECTION: the 'why' for page one. They'd commit to a sentence, but they need more data.",
  boardroom:  'THE WHOLE THING: seven sections, one meeting, zero one-pagers.'
};
// the strategy's contents page, shown after each level: what each directorate's section is called
var SECTION_TITLES = { people: 'OUR PEOPLE', technology: 'DIGITAL & DATA', finance: 'MONEY & RISK', marketing: 'FUNDRAISING',
                       retail: 'RETAIL', health: 'HEALTH', research: 'THE WHY (PAGE 1)' };
// per level: `howto` (one-line goal, yellow, on the intro card), `fact` (the debrief on the LEVEL CLEAR screen), `ko` (game-over line)
var LEVEL_STORY = {
  retail:     { howto: 'FIND THE MAGIC WAND TO OPEN THE BARRIER',
                fact: 'The wand fixes everything. Retail have already asked if it can shift a three-piece suite by Saturday.',
                ko: 'THE HIGH STREET WINS' },
  marketing:  { howto: 'GRAB A SPONSOR CARD, STAND ON THE RIGHT\nDONOR MAT AT EACH SPONSOR POINT, ATTACK',
                fact: "26.2 miles, £8,000 and a philanthropist's number. Comms want the finish-line photo for the newsletter. Please don't let them.",
                ko: 'YOU HIT THE WALL' },
  research:   { howto: 'READ THE 3 LAB NOTES, THEN STAND ON\nTHE RIGHT ANSWER PAD',
                fact: "Page one finally has its why. The Chief Scientist says the cure is very promising, but needs 'further research'.",
                ko: 'PEER REVIEW WAS BRUTAL' },
  health:     { howto: 'PUT WHY, WHAT AND HOW IN THE RIGHT SLOTS',
                fact: 'Why, then what, then how. The strategy is final. Final final. FINAL_v7_USE_THIS_ONE. Apart from page one.',
                ko: 'SENT BACK FOR ANOTHER REWRITE' },
  people:     { howto: 'FOLLOW THE STICKY NOTES TO BOOK YOUR LEAVE',
                fact: "Leave approved! Provisionally. Now it's just six sections and one Exec meeting between you and the sofa.",
                ko: 'LEAVE REQUEST DECLINED' },
  technology: { howto: 'PICK THE SENDER, SUBJECT, REASON AND LINK\nAT THE FOUR STATIONS',
                fact: 'A laptop that actually works. Meanwhile, half the Executive Group clicked your phishing link. Mandatory training for all.',
                ko: 'YOU CLICKED THE LINK' },
  finance:    { howto: 'MATCH 4 LEDGER ENTRIES TO LINES A-D,\nTHEN PICK THE CABINET CODE',
                fact: 'Signed off! Finance would like to stress that this is a high-level plan, not a promise. Nothing is a promise.',
                ko: 'LOST IN THE SMALL PRINT' },
  boardroom:  { howto: 'STAND ON THE RIGHT ANSWER PAD, ATTACK.\nDON\'T LET THE AGENDA REACH 20',
                fact: '', ko: 'THE MEETING RAN OVER' }
};

// background tune per level (src/audio/sfx.js SONGS); boss fights switch to 'boss'
var LEVEL_MUSIC = ['jingle', 'deck', 'wish', 'jingle', 'deck', 'wish', 'deck', 'jingle'];

var LEVEL_ORDER_KEY = LEVELS.map(function (l) { return l.id; }).join(',');   // saves remember the order they were made in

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
  clueCount: function () { return LEVELS.slice(0, -1).filter(function (l) { return this.clues[l.id]; }, this).length; },
  clueTotal: function () { return LEVELS.length - 1; },  // every level except the final one yields a clue

  // ---- the run is saved at the start of every level, so a locked phone or closed tab doesn't lose it -------------
  saveRun: function () {
    try { localStorage.setItem('xb.run', JSON.stringify({ order: LEVEL_ORDER_KEY, level: this.levelIndex, clues: this.clues, score: this.score, char: this.char().id })); } catch (e) { /* ignore */ }
  },
  savedRun: function () {
    try {
      var r = JSON.parse(localStorage.getItem('xb.run') || 'null');
      return r && r.order === LEVEL_ORDER_KEY && r.level > 0 && r.level < LEVELS.length ? r : null;    // not from level 1, nor from an old level order
    } catch (e) { return null; }
  },
  clearRun: function () { try { localStorage.removeItem('xb.run'); } catch (e) { /* ignore */ } },
  resumeRun: function (r) {
    var i = CHARACTERS.findIndex(function (c) { return c.id === r.char; });
    if (i >= 0) this.charIndex = i;
    this.levelIndex = r.level; this.clues = r.clues || {}; this.score = r.score || 0;
    this.prologueSeen = true; this.pinged = null;
  },

  // reduce-motion option: no screen shake (remembered)
  calm: (function () { try { return localStorage.getItem('xb.calm') === '1'; } catch (e) { return false; } })(),
  setCalm: function (on) { this.calm = on; try { localStorage.setItem('xb.calm', on ? '1' : '0'); } catch (e) { /* ignore */ } }
};
State.load();
