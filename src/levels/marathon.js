// Level 2: Marketing & Fundraising. The Santa Dash: a long marathon route with mile markers.
// Puzzle: collect sponsor cards and hand each to the right donor-type mat at a sponsor point (stand on the mat, press attack).
// Reach the fundraising target to get past the finish line, then beat the photographer.
var MONEY = function (n) { return '£' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
var DONOR = { i: 'INDIVIDUAL', c: 'COMPANY', g: 'LOCAL GROUP' };
var SPORTS_DAY = "I THOUGHT THIS WAS FOR THE KIDS' SPORTS DAY!";

// type: i = individual, c = company, g = local group. v = what a correct match raises. w = the muttering if you get it wrong.
var SPONSOR_CARDS = [
  { n: 'UNCLE DAVE',               t: 'i', v: 300,  w: "I'M FAMILY, NOT A FIRM!" },
  { n: 'ACME WIDGETS PLC',         t: 'c', v: 1500, w: "WE'RE A COMPANY! WHERE'S OUR LOGO?" },
  { n: 'CAMBERWICK RUNNING CLUB',  t: 'g', v: 600,  w: "WE'RE A LOCAL GROUP, NOT A LIMITED COMPANY!" },
  { n: 'MRS OKAFOR',               t: 'i', v: 300,  w: "I'M A PERSON, NOT A BUDGET LINE!" },
  { n: 'ALLOTMENT SOCIETY',        t: 'g', v: 600,  w: SPORTS_DAY },
  { n: 'BIGBANK GROUP',            t: 'c', v: 1500, w: SPORTS_DAY },
  { n: 'JANE FROM ACCOUNTS',       t: 'i', v: 300,  w: "I ONLY GAVE A FIVER, NOT A PORTFOLIO!" },
  { n: 'WI KNITTING CIRCLE',       t: 'g', v: 600,  w: "WE'RE NOT A COMPANY. WE'RE A CIRCLE." },
  { n: 'SMITH & SONS PLUMBING',    t: 'c', v: 1500, w: SPORTS_DAY }
];

var SPONSOR_POINTS = [
  { x: 950,  kind: 'water', label: 'WATER STATION' },
  { x: 1850, kind: 'cheer', label: 'CHEER ZONE' },
  { x: 2800, kind: 'water', label: 'WATER STATION' },
  { x: 3700, kind: 'cheer', label: 'CHEER ZONE' },
  { x: 4550, kind: 'water', label: 'LAST WATER' }
];

var MARATHON_GATE = 5000, MARATHON_TARGET = 8000, PASSIVE_BONUS = 400;

LEVEL_DEFS.marketing = {
  worldW: 5472,
  ground: 'ground_road',
  clueName: "PHILANTHROPIST'S NUMBER",
  doors: [
    { x: 1190, label: 'FIRST-AID TENT', theme: { wall: 'wall_hosp', ground: 'ground_hosp' } },
    { x: 3235, label: 'KIT TENT',       theme: { wall: 'wall_hr', ground: 'ground_hr' } }
  ],

  build: function (s) {
    var W = s.worldW, i, rng = Px.rng(77);
    s.mar = { funds: 0, target: MARATHON_TARGET, stack: [], points: [], timeline: [], hint: 0, targetHit: false, bubble: null };

    // the route: bunting, cheering crowd behind barriers, lamp posts, mile markers
    s.crowd = s.add.tileSprite(0, G.LANE_TOP - 8, W, 32, 'crowdA').setOrigin(0, 1).setDepth(-47);
    s.add.tileSprite(0, G.LANE_TOP - 2, W, 16, 'barrier').setOrigin(0, 1).setDepth(-46);
    s.add.tileSprite(0, 62, W, 16, 'bunting').setOrigin(0, 0).setDepth(-44);
    for (i = 0; i * 256 < W; i++) s.add.image(i * 256 + 40, G.LANE_TOP - 4, 'lamp').setOrigin(0.5, 1).setDepth(G.LANE_TOP - 4);
    for (i = 1; i <= 14; i++) {
      var mx = 300 + (i - 1) * 345, my = G.LANE_TOP + 2;
      s.add.image(mx, my, 'milepost').setOrigin(0.5, 1).setDepth(my);
      s.add.text(mx, my - 36, 'MILE ' + i, { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff' }).setOrigin(0.5).setDepth(my + 1);
    }

    // finish line + the photographer who won't take the picture until the target's raised
    s.add.image(5040, 214, 'finish_arch').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 0.5);
    s.add.text(5040, 18 + 94, 'FINISH', { fontFamily: G.FONT, fontSize: '16px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 4 }).setOrigin(0.5).setDepth(G.LANE_TOP + 0.6);
    s.mar.gateMan = s.add.image(5075, 184, 'ph_idle').setOrigin(0.42, 1).setFlipX(true).setDepth(184);
    s.mar.gateShadow = s.add.image(5075, 184, 'shadow').setDepth(-40).setScale(1.2);

    // sponsor points: scenery + three donor-type mats (order shuffled per point so you can't just memorise lanes)
    SPONSOR_POINTS.forEach(function (sp, idx) {
      var order = ['i', 'c', 'g'].sort(function () { return rng() - 0.5; }), mats = [], ys = [160, 181, 202];
      var prop = s.add.image(sp.x - 60, G.LANE_TOP + 4, sp.kind === 'water' ? 'station' : 'cheer').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
      s.add.text(sp.x - 60, G.LANE_TOP - (sp.kind === 'water' ? 18 : 28), sp.label, { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 3 })
        .setOrigin(0.5).setDepth(G.LANE_TOP + 5);
      void prop;
      order.forEach(function (t, k) {
        var mat = s.add.image(sp.x, ys[k], 'mat_' + t).setDepth(-49), lbl = s.add.text(sp.x, ys[k], DONOR[t], { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 2 })
          .setOrigin(0.5).setDepth(-48);
        mats.push({ x: sp.x, y: ys[k], type: t, img: mat, label: lbl });
      });
      var npc = s.add.image(sp.x + 76, 194, 'npc_idle').setOrigin(0.5, 1).setFlipX(true).setDepth(194);
      s.mar.points.push({ x: sp.x, mats: mats, npc: npc, paid: false, idx: idx, nx: sp.x + 76, ny: 194 });
    });

    // sponsor cards strewn along the route, a couple before each sponsor point
    [[330, 176], [570, 194], [1280, 168], [1540, 190], [2230, 190], [2490, 165], [3170, 172], [3420, 196], [4200, 180]].forEach(function (c, k) {
      s.pickups.push(new CardPickup(s, c[0], c[1], SPONSOR_CARDS[k], s.mar.stack));
    });
    [1200, 2300, 3500, 4400].forEach(function (px) { s.addPickup(px, 190); });
    s.addWeapon(700, 190, 'megaphone'); s.addWeapon(1950, 176, 'spreadsheet'); s.addWeapon(2950, 188, 'laser');
    s.addWeapon(3560, 170, 'scroll'); s.addWeapon(4150, 190, 'megaphone');

    // hazards: marshals stand at the roadside; pace-setters and stitches are triggered as you pass
    [650, 1500, 2450, 3300, 3950, 4700].forEach(function (mx2) { s.foes.push(new Marshal(s, mx2, 204)); });
    [[500, 178], [1050, 165], [1100, 195], [1650, 172], [2250, 160], [2300, 185], [2350, 200], [2850, 175], [3450, 165], [3500, 190], [4050, 178], [4600, 170], [4650, 195]]
      .forEach(function (e, k) { s.mar.timeline.push({ x: e[0] - 150, kind: 'pace', y: e[1], alt: k % 2 }); });
    [[820, 170], [1400, 190], [2000, 165], [2600, 185], [3200, 175], [3800, 160], [4350, 195]]
      .forEach(function (e) { s.mar.timeline.push({ x: e[0] - 120, kind: 'stitch', y: e[1] }); });

    // funds readout + card panel + hints
    s.mar.cardTxt = s.add.text(172, 40, '', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020', wordWrap: { width: 176 }, lineSpacing: 2 }).setScrollFactor(0).setDepth(2002);
    s.mar.hintTxt = s.add.text(G.W / 2, 126, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);
    s.mar.cardIcon = s.add.image(164, 38, 'card').setScrollFactor(0).setDepth(2002).setOrigin(0, 0).setVisible(false);
  },

  hudText: function (s) { return 'RAISED ' + MONEY(s.mar.funds); },

  // card panel, target bar
  hud: function (s, g) {
    var m = s.mar, stack = m.stack, f = Math.min(1, m.funds / m.target);
    g.fillStyle(0x1a1020).fillRect(8, 52, 112, 5).fillStyle(0x234a30).fillRect(9, 53, 110, 3).fillStyle(m.funds >= m.target ? 0xffe24a : 0x46d97a).fillRect(9, 53, Math.round(110 * f), 3);
    if (stack.length) {
      var c = stack[0];
      g.fillStyle(0x1a1020).fillRect(160, 30, 200, 38).fillStyle(0xf4ead0).fillRect(162, 32, 196, 34).fillStyle(0x2f9e5b).fillRect(162, 32, 196, 4);
      m.cardIcon.setVisible(false);
      m.cardTxt.setText('SPONSOR CARD' + (stack.length > 1 ? '  (+' + (stack.length - 1) + ')' : '') + '\n' + c.n).setVisible(true).setPosition(168, 39);
    } else { m.cardTxt.setVisible(false); }
    var near = this.matUnder(s);
    m.hintTxt.setText(near && stack.length ? 'ATTACK TO HAND OVER: ' + stack[0].n : '').setVisible(!!near && Math.floor(s.clock * 3) % 3 !== 0);
    if (near && stack.length) m.hintTxt.setFontSize(8).setWordWrapWidth(300);
    // glow the mat you're standing on
    s.mar.points.forEach(function (pt) {
      pt.mats.forEach(function (mt) { mt.img.setAlpha(near && near.mat === mt && stack.length ? 0.75 + 0.25 * Math.sin(s.clock * 10) : 1); });
    });
  },

  matUnder: function (s) {
    var p = s.player, pts = s.mar.points;
    for (var i = 0; i < pts.length; i++) {
      for (var j = 0; j < pts[i].mats.length; j++) {
        var m = pts[i].mats[j];
        if (Math.abs(p.x - m.x) < 46 && Math.abs(p.y - m.y) < 9) return { point: pts[i], mat: m };
      }
    }
    return null;
  },

  say: function (s, pt, text, grump) {
    var m = s.mar;
    if (m.bubble) { m.bubble.destroy(); m.bubble = null; }
    pt.npc.setTexture(grump ? 'npc_grump' : 'npc_idle');
    m.bubble = s.add.text(pt.nx, pt.ny - 50, text, { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020', backgroundColor: '#ffffff', padding: { x: 3, y: 2 }, wordWrap: { width: 140 }, align: 'center' })
      .setOrigin(0.5, 1).setDepth(3000);
    var b = m.bubble;
    s.time.delayedCall(grump ? 2600 : 1400, function () { if (m.bubble === b) { b.destroy(); m.bubble = null; pt.npc.setTexture('npc_idle'); } });
  },

  // Attack on a mat: hand over the top card. Right type = money. Wrong = the sponsor mutters and the card goes to the back of your hand.
  onAttack: function (s) {
    var m = s.mar, hit = this.matUnder(s);
    if (!hit || !m.stack.length) return false;
    var card = m.stack[0], pt = hit.point;
    if (card.t === hit.mat.type) {
      m.stack.shift(); m.funds += card.v;
      s.popText(s.player.x, s.player.y - 56, '+' + MONEY(card.v) + '!');
      s.burst(s.player.x, s.player.y - 24, 18, ['#f2c230', '#ffe24a', '#ffffff']);
      s.addScore(500); Sfx.pickup(); this.say(s, pt, 'THANK YOU! GOOD LUCK!', false);
    } else {
      m.stack.push(m.stack.shift());
      s.cameras.main.shake(100, 0.003); Sfx.nope();
      this.say(s, pt, card.w, true);
    }
    return true;
  },

  update: function (s, dt) {
    var m = s.mar, p = s.player, cam = s.cameras.main, i;

    // crowd wave
    var f = Math.floor(s.clock * 3) % 2 ? 'crowdB' : 'crowdA';
    if (s.crowd.texture.key !== f) s.crowd.setTexture(f);

    // sponsor points tick the total up as you run past
    for (i = 0; i < m.points.length; i++) {
      var pt = m.points[i];
      if (!pt.paid && p.x > pt.x) {
        pt.paid = true; m.funds += PASSIVE_BONUS;
        s.popText(p.x, p.y - 62, 'THE CROWD CHEERS! +' + MONEY(PASSIVE_BONUS)); Sfx.pickup();
      }
    }

    // hazards triggered as you pass
    m.timeline.forEach(function (e) {
      if (e.done || p.x < e.x) return;
      e.done = true;
      if (e.kind === 'pace') s.foes.push(new PaceSetter(s, cam.scrollX - 50, e.y, e.alt));
      else s.foes.push(new Stitch(s, cam.scrollX + G.W + 20, e.y));
    });

    // target reached
    if (!m.targetHit && m.funds >= m.target) {
      m.targetHit = true;
      s.popText(p.x, p.y - 70, 'TARGET REACHED!'); Sfx.start();
      s.pickups.push(new ClueItem(s, Math.min(5000 - 30, p.x + 60), 184, { tex: 'phonenum', name: "PHILANTHROPIST'S NUMBER" }));   // a wealthy philanthropist hands over their number: collect it to get the photo
      if (m.gateMan) {
        var man = m.gateMan, shade = m.gateShadow;
        s.tweens.add({ targets: [man], alpha: 0, x: man.x + 200, duration: 800, onComplete: function () { man.destroy(); shade.destroy(); if (m.gateMan === man) m.gateMan = null; } });
      }
    }

    // the photographer's gate: no picture until the money's in
    if ((m.funds < m.target || !State.clues.marketing) && p.x > MARATHON_GATE) {
      p.x = MARATHON_GATE;
      if (s.clock > m.hint) {
        m.hint = s.clock + 3; Sfx.nope();
        s.popText(p.x - 20, p.y - 62, m.funds < m.target ? 'RAISE ' + MONEY(m.target - m.funds) + ' MORE!' : 'GRAB THE PHONE NUMBER!');
      }
    }
    if (m.gateMan) m.gateShadow.setAlpha(1);
  },

  encounters: [
    {
      id: 'BOSS', x: 5110, lockAt: 5088, boss: true, name: 'PHOTOGRAPHER',
      cond: function (s) { return s.mar.funds >= s.mar.target && !!State.clues.marketing; },
      onStart: function (s) { s.popText(5200, 150, 'TARGET MET - SMILE!'); },
      waves: [[{ type: 'photographer', x: 5300, y: 182 }]]
    }
  ]
};
