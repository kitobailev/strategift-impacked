// Level 7: Research. A lab of clipboard-wielding scientists who keep asking for the confidence interval.
// Puzzle (clue-led, fair): three LAB NOTES on the walls give the formula, the mean and the standard error.
// Work out the 95% confidence interval (mean +/- 2 x SE) and stand on the matching answer pad at the ethics committee.
// Numbers are randomised each run. Reward: the statistical significance badge.
LEVEL_DEFS.research = {
  worldW: 3840,
  wall: 'wall_lab',
  ground: 'ground_lab',
  clueName: 'CURE FOR HEART DISEASE',
  // the Chief Scientist's boss card appears as you reach the ethics committee at the end of the lab
  cards: [{ x: 3110, title: BOSS_INTROS.research.title, sub: BOSS_INTROS.research.sub, text: BOSS_INTROS.research.text }],
  doors: [
    { x: 1352, label: 'SAMPLE STORE', theme: { wall: 'wall_arch', ground: 'ground_arch' } },
    { x: 2212, label: 'COLD ROOM',    theme: { wall: 'wall_tech', ground: 'ground_tech' } }
  ],

  build: function (s) {
    var mean = [50, 60, 80, 120][Math.floor(Math.random() * 4)], se = [3, 4, 5][Math.floor(Math.random() * 3)], i;
    var L = s.lab = {
      mean: mean, se: se, lo: mean - 2 * se, hi: mean + 2 * se, boards: [], pads: [], tries: 0, solved: false, bubble: null, chair: null, notes: 0
    };

    // lab notes: the clues, fully visible on screen
    [
      { x: 700,  lines: ['NOTE 1 OF 3', 'THE 95% CI IS', 'MEAN +/- 2xSE'] },
      { x: 1620, lines: ['NOTE 2 OF 3', 'THE AVERAGE', '(MEAN) = ' + mean] },
      { x: 2560, lines: ['NOTE 3 OF 3', 'STANDARD ERROR', '(SE) = ' + se] }
    ].forEach(function (b) {
      var img = s.add.image(b.x, 130, 'whiteboard').setOrigin(0.5, 1).setDepth(-75);
      var head = s.add.text(b.x, 90, b.lines[0], { fontFamily: G.FONT, fontSize: '8px', color: '#d8282f' }).setOrigin(0.5).setDepth(-74);
      s.add.text(b.x, 103, b.lines[1], { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020' }).setOrigin(0.5).setDepth(-74);
      s.add.text(b.x, 115, b.lines[2], { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020' }).setOrigin(0.5).setDepth(-74);
      L.boards.push({ x: b.x, img: img, head: head, read: false });
    });

    // benches, microscopes and fridges along the back wall
    var types = ['bench1', 'bench2', 'fridge', 'bench1', 'bench2'], k = 0;
    for (i = 170; i < 3300; i += 215) {
      if (L.boards.some(function (b) { return Math.abs(b.x - i) < 110; }) || Math.abs(i - 1110) < 120) continue;
      var key = types[k++ % types.length];
      s.add.image(i, G.LANE_TOP + 4, key).setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
    }
    Eggs.mri(s, 1060);                                                       // the MRI suite
    // crates to jump
    s.addBox(520, 176, 's'); [162, 182, 202].forEach(function (y) { s.addBox(1350, y, 's'); }); s.addBox(2100, 172, 't'); s.addBox(2330, 194, 's'); s.addBox(3000, 168, 's'); s.addBox(3020, 196, 's');

    // the ethics committee: desk, chair, and three answer pads
    var cx = 3560;
    s.add.image(cx, G.LANE_TOP + 4, 'desk').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
    s.add.image(cx, 108, 'whiteboard').setOrigin(0.5, 1).setDepth(-75);
    s.add.text(cx, 68, 'ETHICS COMMITTEE', { fontFamily: G.FONT, fontSize: '8px', color: '#d8282f' }).setOrigin(0.5).setDepth(-74);
    s.add.text(cx, 82, 'WHAT IS THE', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020' }).setOrigin(0.5).setDepth(-74);
    s.add.text(cx, 94, '95% CI?', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020' }).setOrigin(0.5).setDepth(-74);
    var answers = [
      { lo: L.lo, hi: L.hi, kind: 'ok' },
      { lo: mean - se, hi: mean + se, kind: 'one' },        // a trap: only one SE either side (a 68% interval)
      { lo: mean - 4 * se, hi: mean + 4 * se, kind: 'wide' } // a trap: so wide it's useless
    ].sort(function () { return Math.random() - 0.5; });
    var ys = [166, 185, 204], skins = ['i', 'c', 'g'];
    answers.forEach(function (a, n) {
      var img = s.add.image(cx, ys[n], 'mat_' + skins[n]).setDepth(-49);
      var lbl = s.add.text(cx, ys[n], a.lo + ' TO ' + a.hi, { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 2 }).setOrigin(0.5).setDepth(-48);
      L.pads.push({ x: cx, y: ys[n], a: a, img: img, label: lbl });
    });
    s.add.image(cx - 118, 192, 'npc_idle').setOrigin(0.5, 1).setDepth(192);
    L.chair = s.add.image(cx + 118, 192, 'npc_idle').setOrigin(0.5, 1).setFlipX(true).setDepth(192);
    L.hint = s.add.text(G.W / 2, 124, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);

    // weapons are rather on-theme in a laboratory
    s.addWeapon(320, 182, 'laser'); s.addWeapon(900, 190, 'spreadsheet'); s.addWeapon(1800, 178, 'scroll'); s.addWeapon(2300, 160, 'laser'); s.addWeapon(3080, 184, 'megaphone');
    [1000, 2000, 3150].forEach(function (px) { s.addPickup(px, 190); });
  },

  hudText: function (s) { return 'LAB NOTES ' + s.lab.notes + '/3'; },

  padUnder: function (s) {
    var p = s.player, pads = s.lab.pads;
    for (var i = 0; i < pads.length; i++) if (Math.abs(p.x - pads[i].x) < 46 && Math.abs(p.y - pads[i].y) < 9) return pads[i];
    return null;
  },

  hud: function (s) {
    var L = s.lab, pad = L.solved ? null : this.padUnder(s);
    L.hint.setText(pad ? 'ATTACK TO ANSWER: ' + pad.a.lo + ' TO ' + pad.a.hi : '').setVisible(!!pad && Math.floor(s.clock * 3) % 3 !== 0);
    L.pads.forEach(function (pd) { pd.img.setAlpha(pad === pd ? 0.75 + 0.25 * Math.sin(s.clock * 10) : 1); });
  },

  say: function (s, text, grump) {
    var L = s.lab;
    if (L.bubble) { L.bubble.destroy(); L.bubble = null; }
    L.chair.setTexture(grump ? 'npc_grump' : 'npc_idle');
    L.bubble = s.add.text(L.chair.x - 20, L.chair.y - 50, text, { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020', backgroundColor: '#ffffff', padding: { x: 3, y: 2 }, wordWrap: { width: 150 }, align: 'center' })
      .setOrigin(0.5, 1).setDepth(3000);
    var b = L.bubble;
    s.time.delayedCall(3000, function () { if (L.bubble === b) { b.destroy(); L.bubble = null; L.chair.setTexture('npc_idle'); } });
  },

  // the Chief Scientist is beaten: now she'll hear your answer at the ethics committee
  onBossDown: function (s) {
    s.lab.bossDown = true;
    this.say(s, 'THE COMMITTEE WILL SEE YOU NOW. WHAT IS THE 95% CI?', false);
  },

  // Attack on an answer pad: commit to a confidence interval
  onAttack: function (s) {
    var L = s.lab, pad = L.solved ? null : this.padUnder(s);
    if (!pad) return false;
    if (L.notes < 3) { this.say(s, 'READ ALL THREE LAB NOTES FIRST!', true); Sfx.nope(); return true; }
    if (pad.a.kind === 'ok') {
      L.solved = true; s.addScore(1500); Sfx.start();
      this.say(s, 'STATISTICALLY SIGNIFICANT! THE CURE IS YOURS.', false);
      s.burst(pad.x, pad.y - 10, 30, ['#46d97a', '#ffffff', '#ffe24a']);
      L.pads.forEach(function (pd) { pd.img.setAlpha(pd === pad ? 1 : 0.35); });
      s.pickups.push(new ClueItem(s, 3420, 190, { tex: 'cure', name: 'CURE FOR HEART DISEASE', onCollect: function (sc) { sc.time.delayedCall(900, function () { sc.completeLevel(); }); } }));
    } else {
      L.tries++; Sfx.nope(); s.cameras.main.shake(120, 0.004);
      var msg = pad.a.kind === 'one' ? "THAT'S ONLY ONE SE EITHER SIDE! A 68% INTERVAL!" : "FAR TOO WIDE! THAT TELLS US NOTHING!";
      if (L.tries >= 2) msg += ' CHECK THE LAB NOTES.';
      this.say(s, 'P-HACKED! ' + msg, true);
      s.spawn({ type: 'sci', side: 'L', y: 180, taunt: false }, 'W' + L.tries); s.spawn({ type: 'sci', side: 'R', y: 170, taunt: false }, 'W' + L.tries);
    }
    return true;
  },

  update: function (s) {
    var L = s.lab, p = s.player;
    L.boards.forEach(function (b) {
      if (!b.read && Math.abs(p.x - b.x) < 80) {
        b.read = true; L.notes++; b.head.setColor('#2f9e5b'); Sfx.pickup();
        s.popText(b.x, 70, 'NOTE READ!');
      }
    });
  },

  encounters: [
    { id: 'R1', x: 430,  waves: [[{ type: 'sci', side: 'R', y: 176 }], [{ type: 'sci', side: 'R', y: 160 }, { type: 'sci', side: 'R', y: 192 }]] },
    { id: 'R2', x: 1180, waves: [[{ type: 'sci', side: 'R', y: 170 }, { type: 'sci', side: 'L', y: 190 }], [{ type: 'sci', side: 'R', y: 160 }, { type: 'sci', side: 'R', y: 185 }, { type: 'sci', side: 'L', y: 175 }]] },
    { id: 'R3', x: 2000, waves: [[{ type: 'senior', side: 'R', y: 178 }], [{ type: 'sci', side: 'R', y: 165 }, { type: 'sci', side: 'L', y: 190 }]] },
    { id: 'BOSS', x: 3120, lockAt: 3100, boss: true, name: 'CHIEF SCIENTIST',
      waves: [[{ make: makeChiefScientist, x: 3440, y: 182 }]] },
    { id: 'R4', x: 2880, waves: [[{ type: 'sci', side: 'R', y: 165 }, { type: 'senior', side: 'R', y: 190 }], [{ type: 'sci', side: 'L', y: 175 }, { type: 'sci', side: 'R', y: 180 }]] }
  ]
};
