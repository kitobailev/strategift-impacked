// Level 3: Finance, Risk and Legal. A dim basement archive. A locked budget cabinet needs the right reconciliation code.
// The code is built from figures found in the ledgers: collect four ledger entries and match each to its budget line
// (A Stationery, B Travel, C Training, D Software). Each correct match reveals that entry's figure. The code is the
// figures in line order A, B, C, D. Enemies: risk registers that multiply when you get close, and legal clauses that
// drift across the floor as fine print.
var FIN_LINES = [
  { k: 'A', name: 'STATIONERY', items: ['PENS & PAPER', 'TONER CARTRIDGES', 'LEVER-ARCH FILES'] },
  { k: 'B', name: 'TRAVEL',     items: ['TRAIN TO LEEDS', 'TAXI TO AIRPORT', 'HOTEL IN YORK'] },
  { k: 'C', name: 'TRAINING',   items: ['AWAY-DAY COURSE', 'EXCEL MASTERCLASS', 'FIRST-AID REFRESH'] },
  { k: 'D', name: 'SOFTWARE',   items: ['LICENCE RENEWAL', 'CLOUD SUBSCRIPTION', 'ANTIVIRUS PACK'] }
];
var FIN_DESK_X = 3130, FIN_CAB_X = 3610;

LEVEL_DEFS.finance = {
  worldW: 3950,
  wall: 'wall_arch',
  ground: 'ground_arch',
  clueName: 'HIGH-LEVEL PLAN SIGN-OFF',
  doors: [
    { x: 1440, label: 'THE VAULT',     theme: { wall: 'wall_hosp', ground: 'ground_hosp' } },
    { x: 2520, label: 'RECORDS STORE', theme: { wall: 'wall_hr', ground: 'ground_hr' } }
  ],

  build: function (s) {
    var F = s.fin = { stack: [], slots: [], pads: [], filled: [false, false, false, false], digits: [], reconciled: false, opened: false, code: '', cab: null, clauseT: [], hint: null }, i;

    // random entries and figures each run: one ledger entry per budget line, each with its own figure
    var figs = LevelKit.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    var entries = FIN_LINES.map(function (ln, k) {
      var item = ln.items[Math.floor(Math.random() * ln.items.length)];
      return { n: item + ' - FIGURE ' + figs[k], line: k, fig: figs[k] };
    });
    F.digits = figs; F.stack.max = 4;                 // you can carry all four entries to the desk

    // the archive: shelves of ledgers, filing cabinets and ledger stacks to hop over
    for (i = 120; i < 3000; i += 240) s.add.image(i, G.LANE_TOP + 6, 'shelf').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 6);
    [[600, 160], [900, 196], [1350, 176], [1700, 164], [1730, 196], [2150, 186], [2450, 168], [2800, 192]].forEach(function (c, n) {
      if (n % 3 === 1) s.addBox(c[0], c[1], 's', null, { tex: 'cabinet', w: 26, h: 38 });
      else s.addBox(c[0], c[1], 's', null, { tex: 'ledgers', w: 26, h: 17 });
    });

    // the clues: how to reconcile, written on the walls
    LevelKit.board(s, 330,  130, ['HOW TO RECONCILE', 'MATCH EACH ENTRY', 'TO ITS BUDGET LINE'], 'ledgerboard');
    LevelKit.board(s, 1120, 130, ['THE CODE IS THE', 'FIGURES IN LINE', 'ORDER: A B C D'], 'ledgerboard');
    LevelKit.board(s, 1980, 130, ['ONE ENTRY', 'FOR EACH LINE', 'A, B, C AND D'], 'ledgerboard');

    // the four ledger entries, strewn between the fights
    [[700, 178], [1450, 192], [2250, 170], [2900, 190]].forEach(function (c, k) {
      s.pickups.push(new CardPickup(s, c[0], c[1], entries[[2, 0, 3, 1][k]], F.stack));       // found in no particular order
    });

    // the reconciliation desk: four budget lines (A B / C D)
    var cx = FIN_DESK_X;
    LevelKit.board(s, cx, 130, ['RECONCILIATION', 'PLACE ENTRIES ON', 'THE RIGHT LINE'], 'ledgerboard');
    var pos = [[cx - 68, 172], [cx + 68, 172], [cx - 68, 196], [cx + 68, 196]], tex = ['matw_i', 'matw_c', 'matw_g', 'matw_i'];
    FIN_LINES.forEach(function (ln, k) {
      var m = LevelKit.mat(s, pos[k][0], pos[k][1], tex[k], ln.k + ': ' + ln.name); m.line = k; m.kind = 'slot'; F.slots.push(m);
    });

    // the locked cabinet with three candidate codes (same four figures, different orders)
    F.code = figs.join(' ');
    var wrong1 = [figs[1], figs[0], figs[2], figs[3]].join(' '), wrong2 = figs.slice().reverse().join(' ');
    var cand = LevelKit.shuffle([{ t: F.code, ok: true }, { t: wrong1, ok: false }, { t: wrong2, ok: false }]);
    F.cab = s.add.image(FIN_CAB_X, G.LANE_TOP + 4, 'budgetcab').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
    s.add.text(FIN_CAB_X, 66, 'BUDGET CABINET', { fontFamily: G.FONT, fontSize: '8px', color: '#f2c230', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setDepth(-60);
    [166, 185, 204].forEach(function (y, n) {
      var m = LevelKit.mat(s, FIN_CAB_X, y, 'matw_' + ['c', 'g', 'i'][n], 'CODE ' + cand[n].t); m.kind = 'code'; m.ok = cand[n].ok; F.pads.push(m);
    });

    // dim lighting
    s.add.image(0, 0, 'vignette').setOrigin(0).setScrollFactor(0).setDepth(1900);
    F.hint = s.add.text(G.W / 2, 126, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);

    s.addWeapon(360, 186, 'calculator'); s.addWeapon(1000, 176, 'ledger'); s.addWeapon(1700, 188, 'calculator'); s.addWeapon(2300, 182, 'ledger'); s.addWeapon(3000, 174, 'calculator');
    [800, 1600, 2400, 3300].forEach(function (px) { s.addPickup(px, 190); });

    // fine print drifts across the floor from time to time
    [520, 900, 1300, 1650, 2050, 2400, 2750, 3150].forEach(function (x, k) { F.clauseT.push({ x: x, done: false, y: 160 + (k * 23) % 44, dir: k % 2 ? 1 : -1 }); });
  },

  hudText: function (s) { return 'MATCHED ' + s.fin.filled.filter(Boolean).length + '/4'; },

  matUnder: function (s) { return LevelKit.under(s, s.fin.slots.concat(s.fin.pads)); },

  hud: function (s, g) {
    var F = s.fin, m = this.matUnder(s);
    s.cardPanel(g, F.stack, 'LEDGER ENTRY');
    var txt = '';
    if (m && m.kind === 'slot' && F.stack.length && !F.filled[m.line]) txt = 'ATTACK TO PLACE ON LINE ' + FIN_LINES[m.line].k + ' (' + FIN_LINES[m.line].name + ')';
    if (m && m.kind === 'code' && !F.opened) txt = 'ATTACK TO TRY THIS CODE';
    F.hint.setText(txt).setVisible(!!txt && Math.floor(s.clock * 3) % 3 !== 0);
    F.slots.concat(F.pads).forEach(function (mt) { mt.img.setAlpha(m === mt ? 0.75 + 0.25 * Math.sin(s.clock * 10) : 1); });
  },

  // Attack on a line = place the top ledger entry there. Attack on a code pad = try that code on the cabinet.
  onAttack: function (s) {
    var F = s.fin, m = this.matUnder(s);
    if (!m) return false;
    if (m.kind === 'slot') {
      if (!F.stack.length || F.filled[m.line]) return false;                       // nothing to place: just attack
      var card = F.stack[0];
      if (card.line === m.line) {
        F.stack.shift(); F.filled[m.line] = true; Sfx.pickup(); s.addScore(500);
        m.label.setText(FIN_LINES[m.line].k + ': ' + FIN_LINES[m.line].name + ' ' + card.fig).setColor('#ffe24a');
        s.burst(m.x, m.y - 6, 14, ['#46d97a', '#ffffff', '#ffe24a']); s.popText(s.player.x, s.player.y - 56, 'FIGURE ' + card.fig + ' LOGGED!');
        if (F.filled.every(Boolean)) {
          F.reconciled = true; Sfx.start(); s.addScore(1000);
          LevelKit.say(s, 'f', FIN_DESK_X, 118, 'RECONCILED! THE CODE IS THE FIGURES IN ORDER A, B, C, D.', 3600);
        }
      } else {
        F.stack.push(F.stack.shift()); Sfx.nope(); s.cameras.main.shake(100, 0.004);
        LevelKit.say(s, 'f', FIN_DESK_X, 118, 'AUDIT QUERY! THAT ENTRY BELONGS ON A DIFFERENT LINE.', 3000);
        s.spawn({ type: 'reg', side: Math.random() < 0.5 ? 'L' : 'R', taunt: false }, 'W' + Math.random());
      }
      return true;
    }
    // code pad
    if (F.opened) { Sfx.nope(); return true; }
    if (!F.reconciled) { Sfx.nope(); LevelKit.say(s, 'f', FIN_CAB_X, 112, 'RECONCILE THE FIGURES FIRST!', 2400); return true; }
    if (m.ok) {
      F.opened = true; Sfx.start(); s.addScore(1500); F.cab.setTexture('budgetcab_open'); s.cameras.main.flash(250, 255, 235, 150);
      s.pickups.push(new ClueItem(s, FIN_CAB_X + 80, 190, { tex: 'plan', name: 'HIGH-LEVEL PLAN SIGN-OFF', onCollect: function (sc) { sc.time.delayedCall(900, function () { sc.completeLevel(); }); } }));
    } else {
      Sfx.nope(); s.cameras.main.shake(140, 0.005);
      LevelKit.say(s, 'f', FIN_CAB_X, 112, 'ACCESS DENIED! FIGURES IN LINE ORDER: A, B, C, D.', 3000);
      s.spawn({ type: 'reg', side: 'L', y: 180, taunt: false }, 'W' + Math.random());
    }
    return true;
  },

  update: function (s) {
    var F = s.fin, p = s.player, cam = s.cameras.main;
    F.clauseT.forEach(function (c) {
      if (c.done || p.x < c.x) return;
      c.done = true;
      s.foes.push(new Clause(s, c.dir < 0 ? cam.scrollX + G.W + 60 : cam.scrollX - 60, c.y, c.dir));
    });
  },

  encounters: (function () {
    var Q = function (side, y) { return { type: 'reg', side: side, y: y }; };
    return [
      { id: 'F1', x: 430,  waves: [[Q('R', 176)], [Q('R', 160), Q('L', 192)]] },
      { id: 'F2', x: 1180, waves: [[Q('L', 170), Q('R', 190)], [Q('R', 160), Q('R', 185), Q('L', 175)]] },
      { id: 'F3', x: 1900, waves: [[Q('R', 165), Q('R', 190)], [Q('L', 178), Q('R', 170), Q('R', 195)]] },
      { id: 'F4', x: 2620, waves: [[Q('R', 170), Q('L', 190), Q('R', 180)], [Q('L', 165), Q('R', 188)]] }
    ];
  })()
};
