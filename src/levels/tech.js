// Level 2: Technology. You're the information-security tester writing a phishing email to catch someone out (a training
// exercise!). Four stations around the office each hold an intel board and three options: sender, subject, reason to click,
// link. The intel board tells you what's believable here. Wrong picks are flagged by the spam filters (who attack).
// Boss: the Executive Group, hard to fool because they've just done their awareness training. Each wrong pick makes them
// a little tougher.
var TECH_GATE = 3600, TECH_LOCK = 3866, EXEC_COUNT = 8;
var TECH_STATIONS = [
  { x: 760,  step: 'STEP 1: SENDER',  field: 'FROM', intel: ['INTEL 1 OF 4', 'STAFF TRUST', 'HR PAYROLL TEAM'],
    opts: [['HOT SINGLES', 0], ['HR PAYROLL TEAM', 1], ['???@MAIL.XYZ', 0]] },
  { x: 1560, step: 'STEP 2: SUBJECT', field: 'SUBJ', intel: ['INTEL 2 OF 4', 'PAY RUN IS', 'THIS WEEK!'],
    opts: [['YOU WON!!!', 0], ['XMAS PAY CHECK', 1], ['RE: RE: FWD: HI', 0]] },
  { x: 2360, step: 'STEP 3: REASON',  field: 'WHY',  intel: ['INTEL 3 OF 4', 'STAFF FEAR', 'PAY DELAYS'],
    opts: [['FREE CRUISE', 0], ['AVOID PAY DELAY', 1], ['47 VIRUSES!!!', 0]] },
  { x: 3160, step: 'STEP 4: LINK',    field: 'LINK', intel: ['INTEL 4 OF 4', 'REAL SITE IS', 'CHARITYHQ.ORG'],
    opts: [['FREE-CRUISE.XYZ', 0], ['192.168.0.1', 0], ['CHARITYHQ-PAY', 1]] }
];

LEVEL_DEFS.technology = {
  worldW: 4250,
  wall: 'wall_tech',
  ground: 'ground_tech',
  clueName: 'A WORKING LAPTOP',
  doors: [
    { x: 1075, label: 'SERVER CUPBOARD', theme: { wall: 'wall_hr', ground: 'ground_hr' } },
    { x: 2060, label: 'COFFEE POINT',    theme: { wall: 'wall_hosp', ground: 'ground_hosp' } }
  ],
  bossClue: { tex: 'laptop', name: 'A WORKING LAPTOP' },

  build: function (s) {
    var i, T = s.tech = { stations: [], wrong: 0, execs: [], draft: {}, email: null, hint: null, door: null, doorTxt: null, sent: false };

    // the open-plan floor: racks and dual-monitor desks along the back wall, server boxes to hop over
    var types = ['rack', 'techdesk', 'rack', 'techdesk', 'techdesk'], k = 0;
    for (i = 150; i < 3500; i += 205) {
      if (TECH_STATIONS.some(function (st) { return Math.abs(st.x - i) < 115; }) || Math.abs(i - 2760) < 110) continue;
      var key = types[k++ % types.length];
      s.add.image(i, G.LANE_TOP + 4, key).setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
    }
    Eggs.aiSlop(s, 2760);                                                    // the AI strategy bot's screen
    [[430, 176], [1120, 196], [1190, 160], [1950, 186], [2750, 164], [2780, 194], [3400, 178]].forEach(function (c) { s.addBox(c[0], c[1], 's', null, { tex: 'servercab', w: 28, h: 18 }); });

    // four stations: intel board on the wall, three pads on the floor
    TECH_STATIONS.forEach(function (st, n) {
      LevelKit.board(s, st.x, 130, [st.step, st.intel[1], st.intel[2]]);
      var opts = LevelKit.shuffle(st.opts), ys = [166, 185, 204], pads = [];
      opts.forEach(function (o, j) {
        var m = LevelKit.mat(s, st.x, ys[j], 'matw_' + ['i', 'c', 'g'][j], o[0]); m.ok = !!o[1]; m.station = n; m.text = o[0]; pads.push(m);
      });
      T.stations.push({ def: st, pads: pads, done: false });
    });

    // the executive suite door, locked until your lure is complete
    T.door = s.add.image(TECH_GATE + 70, 146, 'ward_door').setOrigin(0.5, 1).setDepth(-58).setTint(0x8888ff);
    T.doorTxt = s.add.text(TECH_GATE + 70, 72, 'EXECUTIVE', { fontFamily: G.FONT, fontSize: '8px', color: '#46d9ff' }).setOrigin(0.5).setDepth(-57);

    // the email you're drafting, top right
    T.email = s.add.text(166, 36, '', { fontFamily: G.FONT, fontSize: '8px', color: '#0e1220', lineSpacing: 2 }).setScrollFactor(0).setDepth(2002);
    T.hint = s.add.text(G.W / 2, 126, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);

    s.addWeapon(330, 184, 'keyboard'); s.addWeapon(1000, 176, 'laser'); s.addWeapon(1800, 190, 'keyboard'); s.addWeapon(2500, 172, 'spreadsheet'); s.addWeapon(3300, 186, 'stapler');
    [1250, 2150, 3000, 3450].forEach(function (px) { s.addPickup(px, 190); });
  },

  hudText: function (s) { return 'LURE ' + s.tech.stations.filter(function (x) { return x.done; }).length + '/4'; },

  allPads: function (s) { var a = []; s.tech.stations.forEach(function (st) { a = a.concat(st.pads); }); return a; },

  padUnder: function (s) { return LevelKit.under(s, this.allPads(s)); },

  hud: function (s, g) {
    var T = s.tech, pad = this.padUnder(s), lines = ['DRAFT PHISHING EMAIL'];
    T.stations.forEach(function (st) { lines.push(st.def.field + ': ' + (st.done ? st.chosen : '...')); });
    var fight = !!(s.enc && s.enc.id === 'EX')                           // clear the draft panel off the screen during the boss fight
      || Math.abs(s.player.x - 2800) < 110;                               // ...and while walking past the AI bot's screen, so it can be read
    if (!fight) g.fillStyle(0x1a1020).fillRect(160, 30, 200, 58).fillStyle(0xdfe8f4).fillRect(162, 32, 196, 54).fillStyle(0x3a6fd8).fillRect(162, 32, 196, 11);
    T.email.setText(lines.join('\n')).setPosition(166, 33).setColor('#0e1220').setVisible(!fight);
    T.hint.setText(pad && !pad.station.done ? 'ATTACK TO PICK: ' + pad.text : '').setVisible(!!pad && !T.stations[pad.station].done && Math.floor(s.clock * 3) % 3 !== 0);
    this.allPads(s).forEach(function (pd) { pd.img.setAlpha(pad === pd && !T.stations[pd.station].done ? 0.75 + 0.25 * Math.sin(s.clock * 10) : (T.stations[pd.station].done && !pd.chosen ? 0.35 : 1)); });
  },

  // Attack on a pad: commit to that option. Wrong = FLAGGED AS SPAM and the filters come for you.
  onAttack: function (s) {
    var T = s.tech, pad = this.padUnder(s);
    if (!pad) return false;
    var st = T.stations[pad.station];
    if (st.done) { Sfx.nope(); return true; }
    if (pad.ok) {
      st.done = true; st.chosen = pad.text; pad.chosen = true; Sfx.pickup(); s.addScore(800);
      s.burst(pad.x, pad.y - 8, 18, ['#46d9ff', '#ffffff', '#7dff7a']);
      s.popText(s.player.x, s.player.y - 56, 'PIECE ADDED!');
      if (T.stations.every(function (q) { return q.done; })) {
        T.sent = true; Sfx.start(); s.addScore(1500);
        s.popText(s.player.x, s.player.y - 72, 'LURE READY - GO FIND THE EXECS!');
        s.tweens.add({ targets: [T.door, T.doorTxt], alpha: 0, duration: 800 });
      }
    } else {
      T.wrong++; Sfx.nope(); s.cameras.main.shake(140, 0.005);
      s.popText(s.player.x, s.player.y - 56, 'FLAGGED AS SPAM!');
      LevelKit.say(s, 't', pad.x, 116, 'THE INTEL BOARD SAYS WHAT STAFF WOULD BELIEVE. THAT PICK LOOKS FAKE!', 3200);
      s.spawn({ type: 'filter', side: 'L', y: 178, taunt: false }, 'W' + Math.random());
      s.spawn({ type: 'filter', side: 'R', y: 188, taunt: false }, 'W' + Math.random());
    }
    return true;
  },

  update: function (s) {
    var T = s.tech;
    LevelKit.gate(s, TECH_GATE - 10, function () { return T.sent; }, 'FINISH THE LURE FIRST!');
    // the Executive Group (eight of them) share one health bar; when all eight are down, the boss is beaten
    if (T.group && !T.group.alive && !s.bossDone && T.execs.length === EXEC_COUNT) s.bossDefeated();
  },

  // one member of the group. Every wrong pick in the lure makes each of them a little tougher.
  mkExec: function (Cls, tex, name, taunt) {
    return function (s, x, y, enc) {
      var T = s.tech;
      if (T.execHp === undefined) T.execHp = 3 + Math.min(2, T.wrong);     // level 2 now, so they go down quicker
      var e = new Cls(s, x, y, { enc: enc, hp: T.execHp, tex: tex, name: name, taunt: taunt }); e.maxHp = T.execHp; T.execs.push(e);
      if (!T.group) {
        T.group = {
          name: 'EXECUTIVE GROUP',
          // members not yet through the door count as full health, so the bar starts full and only shrinks
          get alive() { return T.execs.length < EXEC_COUNT || T.execs.some(function (q) { return q.alive; }); },
          get hp() { return (EXEC_COUNT - T.execs.length) * T.execHp + T.execs.reduce(function (a, q) { return a + Math.max(0, q.hp); }, 0); },
          get maxHp() { return EXEC_COUNT * T.execHp; }
        };
        s.boss = T.group;
      }
      return e;
    };
  },

  encounters: (function () {
    var F = function (side, y, hp) { return { type: 'filter', side: side, y: y, hp: hp }; };
    var EX = function (Cls, tex, name, taunt, dx, y) {            // a spawn spec for one executive, dx = offset into the locked screen
      return { make: function (s, x, yy, e) { return LEVEL_DEFS.technology.mkExec(Cls, tex, name, taunt)(s, x, yy, e); }, x: TECH_LOCK + dx, y: y };
    };
    var def = {};
    def.list = [
      { id: 'T1', x: 420,  waves: [[F('R', 176), F('R', 192)], [F('L', 170), F('R', 160), F('R', 190)]] },
      { id: 'T2', x: 1180, waves: [[F('L', 170), F('R', 190)], [F('R', 160), F('R', 185), F('L', 175)]] },
      { id: 'T3', x: 1980, waves: [[F('R', 165), F('R', 190)], [F('L', 178), F('R', 170), F('R', 195, 4)]] },
      { id: 'T4', x: 2780, waves: [[F('R', 170), F('L', 190), F('R', 180, 4)], [F('L', 165), F('R', 188), F('R', 172, 4)]] },
      {
        id: 'EX', x: TECH_LOCK + 24, lockAt: TECH_LOCK, boss: true, name: 'EXECUTIVE GROUP',
        cond: function (s) { return s.tech.sent; },
        onStart: function (s) { s.popText(TECH_LOCK + 190, 120, 'THEY JUST DID THEIR AWARENESS TRAINING...'); },
        // eight execs (four women, four men) arrive in two waves of four
        waves: [
          [EX(ExecChair, 'exc_', 'THE CHAIR',  'HAVE YOU DONE THE TRAINING?',      350, 176),
           EX(ExecCfo,   'exf_', 'THE CFO',    "I'M REPORTING THIS TO IT!",        60,  184),
           EX(ExecCoo,   'exo_', 'THE COO',    'DID YOU HOVER OVER THE LINK?',     320, 160),
           EX(ExecCfo,   'exg_', 'THE CEO',    'THIS LOOKS LIKE PHISHING TO ME.',  40,  166)],
          [EX(ExecCoo,   'exh_', 'THE CTO',    'THAT DOMAIN IS NOT OURS!',         340, 190),
           EX(ExecChair, 'exi_', 'THE CMO',    'CHECK THE SENDER ADDRESS!',        330, 166),
           EX(ExecChair, 'exj_', 'THE CHRO',   'I WROTE THAT TRAINING MYSELF!',    70,  176),
           EX(ExecCfo,   'exk_', 'THE GC',     'THIS IS A DISCIPLINARY MATTER.',   50,  194)]
        ]
      }
    ];
    return def.list;
  })()
};
