// Level 4: Marketing & Fundraising. The Santa Dash: a full 26.2-mile marathon (one marker per mile).
// Fundraising, kept simple: the crowd chips in at every mile, and at each of three sponsor points you hand over the
// one sponsor card you're carrying by standing on the right donor-type mat and pressing attack. You can't pass a
// sponsor point until its card is in. Cross the line at 26.2, then beat the photographer, who drops the clue.
var MONEY = function (n) { return '£' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
var DONOR = { i: 'INDIVIDUAL', c: 'COMPANY', g: 'LOCAL GROUP' };
var DONOR_VALUE = { i: 1000, g: 1500, c: 2500 };
var SPORTS_DAY = "I THOUGHT THIS WAS FOR THE KIDS' SPORTS DAY!";

// type: i = individual, c = company, g = local group. w = the muttering if you put them on the wrong mat.
var SPONSOR_CARDS = [
  { n: 'UNCLE DAVE',               t: 'i', w: "I'M FAMILY, NOT A FIRM!" },
  { n: 'MRS OKAFOR',               t: 'i', w: "I'M A PERSON, NOT A BUDGET LINE!" },
  { n: 'JANE FROM ACCOUNTS',       t: 'i', w: "I ONLY GAVE A FIVER, NOT A PORTFOLIO!" },
  { n: 'ACME WIDGETS PLC',         t: 'c', w: "WE'RE A COMPANY! WHERE'S OUR LOGO?" },
  { n: 'BIGBANK GROUP',            t: 'c', w: SPORTS_DAY },
  { n: 'SMITH & SONS PLUMBING',    t: 'c', w: SPORTS_DAY },
  { n: 'CAMBERWICK RUNNING CLUB',  t: 'g', w: "WE'RE A LOCAL GROUP, NOT A LIMITED COMPANY!" },
  { n: 'ALLOTMENT SOCIETY',        t: 'g', w: SPORTS_DAY },
  { n: 'WI KNITTING CIRCLE',       t: 'g', w: "WE'RE NOT A COMPANY. WE'RE A CIRCLE." }
];

// one mile = 185px; mile n's marker stands at MILE_X(n). The finish is at 26.2.
var MILE_PX = 185, MILE0 = 15;
var MILE_X = function (m) { return Math.round(MILE0 + m * MILE_PX); };
var MAR_FINISH = MILE_X(26.2);                       // 4862
var MILE_CHEER = 100, FINISH_CHEER = 400;           // 26 x £100 + £400 at the line + the three cards = £8,000
var MARATHON_TARGET = 8000;
var SPONSOR_POINTS = [
  { x: 1500, kind: 'water', label: 'WATER STATION' },
  { x: 2800, kind: 'cheer', label: 'CHEER ZONE' },
  { x: 4100, kind: 'water', label: 'LAST WATER' }
];
// roadside banners at the famous bits of a marathon
var MILE_BANNERS = { 13.1: 'HALFWAY!', 20: 'MILE 20: THE WALL!', 25: 'NEARLY THERE!' };
// homemade placards waved by the crowd, halfway between mile markers (clear of the sponsor points, doors and banners)
var CROWD_SIGNS = [
  [MILE_X(1.5),  ['SUPPORT US!', 'THE OTHER', 'CHARITIES ARE', 'RUBBISH']],
  [MILE_X(3.5),  ['GIFT AID IT!']],
  [MILE_X(6.5), ['I DONATED £2.', "YOU'RE WELCOME"]],
  [MILE_X(9.5), ['TAP HERE FOR', 'CONTACTLESS']],
  [MILE_X(11.5), ["SMILE! YOU'RE", 'IN THE ANNUAL', 'REPORT']],
  [MILE_X(16.5), ['FREE TOTE BAG', 'AT MILE 27']],
  [MILE_X(18.5), ['THIS IS NOT A', 'DIRECT DEBIT', '(IT IS)']],
  [MILE_X(23.5), ['WORST', 'PARADE', 'EVER']]
];

LEVEL_DEFS.marketing = {
  worldW: 5300,
  ground: 'ground_road',
  clueName: "PHILANTHROPIST'S NUMBER",
  bossClue: { tex: 'phonenum', name: "PHILANTHROPIST'S NUMBER" },     // a philanthropist in the crowd saw it all, and hands over their number
  doors: [
    { x: 1000, label: 'FIRST-AID TENT', theme: { wall: 'wall_hosp', ground: 'ground_hosp' } },
    { x: 3300, label: 'KIT TENT',       theme: { wall: 'wall_hr', ground: 'ground_hr' } }
  ],

  build: function (s) {
    var W = s.worldW, i, rng = Math.random;
    var stack = []; stack.max = 1;                       // one card at a time: no juggling
    s.mar = { funds: 0, target: MARATHON_TARGET, stack: stack, points: [], timeline: [], hint: 0, mile: 0, finished: false, bubble: null };

    // the route: bunting, cheering crowd behind barriers, lamp posts, a marker for every mile
    s.crowd = s.add.tileSprite(0, G.LANE_TOP - 8, W, 32, 'crowdA').setOrigin(0, 1).setDepth(-47);
    s.add.tileSprite(0, G.LANE_TOP - 2, W, 16, 'barrier').setOrigin(0, 1).setDepth(-46);
    s.add.tileSprite(0, 62, W, 16, 'bunting').setOrigin(0, 0).setDepth(-44);
    for (i = 0; i * 256 < W; i++) s.add.image(i * 256 + 40, G.LANE_TOP - 4, 'lamp').setOrigin(0.5, 1).setDepth(G.LANE_TOP - 4);
    var my = G.LANE_TOP + 2;
    for (i = 1; i <= 26; i++) {
      s.add.image(MILE_X(i), my, 'milepost').setOrigin(0.5, 1).setDepth(my);
      s.add.text(MILE_X(i), my - 36, 'MILE ' + i, { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff' }).setOrigin(0.5).setDepth(my + 1);
    }
    CROWD_SIGNS.forEach(function (c, k) {
      var bob = (k % 2) * 4;                                                   // not all held at the same height
      s.add.rectangle(c[0], 96 + bob, 2, 26 - bob, 0x8a5a3a).setOrigin(0.5, 0).setDepth(-45.5);
      s.add.text(c[0], 104 + bob, c[1], { fontFamily: G.FONT, fontSize: '8px', color: k % 3 === 1 ? '#d8282f' : '#1a1020', backgroundColor: '#fffbe8',
        padding: { x: 3, y: 3 }, align: 'center', lineSpacing: 1 }).setOrigin(0.5, 1).setDepth(-43.5);
    });
    Object.keys(MILE_BANNERS).forEach(function (m) {
      s.add.text(MILE_X(+m), 92, MILE_BANNERS[m], { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', backgroundColor: '#8f1724', padding: { x: 4, y: 3 } })
        .setOrigin(0.5).setDepth(-43);
    });

    // the finish line at 26.2 miles
    s.add.image(MAR_FINISH, 214, 'finish_arch').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 0.5);
    s.add.text(MAR_FINISH, 18 + 94, 'FINISH', { fontFamily: G.FONT, fontSize: '16px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 4 }).setOrigin(0.5).setDepth(G.LANE_TOP + 0.6);
    s.add.text(MAR_FINISH, 18 + 112, '26.2', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setDepth(G.LANE_TOP + 0.6);

    // one card of each donor type, in a random order, one before each sponsor point
    var pick = ['i', 'c', 'g'].sort(function () { return rng() - 0.5; }).map(function (t) {
      var pool = SPONSOR_CARDS.filter(function (c) { return c.t === t; }), c = pool[Math.floor(rng() * pool.length)];
      return { n: c.n, t: c.t, w: c.w, v: DONOR_VALUE[c.t] };
    });

    // sponsor points: scenery + three donor-type mats (lanes shuffled per point)
    SPONSOR_POINTS.forEach(function (sp, idx) {
      var order = ['i', 'c', 'g'].sort(function () { return rng() - 0.5; }), mats = [], ys = [160, 181, 202];
      s.add.image(sp.x - 60, G.LANE_TOP + 4, sp.kind === 'water' ? 'station' : 'cheer').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
      s.add.text(sp.x - 60, G.LANE_TOP - (sp.kind === 'water' ? 18 : 28), 'SPONSOR POINT', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 })
        .setOrigin(0.5).setDepth(G.LANE_TOP + 5);
      order.forEach(function (t, k) {
        var mat = s.add.image(sp.x, ys[k], 'mat_' + t).setDepth(-49), lbl = s.add.text(sp.x, ys[k], DONOR[t], { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 2 })
          .setOrigin(0.5).setDepth(-48);
        mats.push({ x: sp.x, y: ys[k], type: t, img: mat, label: lbl });
      });
      var npc = s.add.image(sp.x + 76, 194, 'npc_idle').setOrigin(0.5, 1).setFlipX(true).setDepth(194);
      var card = new CardPickup(s, sp.x - 260, 181, pick[idx], stack);
      s.pickups.push(card);
      s.mar.points.push({ x: sp.x, mats: mats, npc: npc, paid: false, idx: idx, nx: sp.x + 76, ny: 194, card: pick[idx], pickup: card });
    });

    [1150, 2300, 3500, 4450].forEach(function (px) { s.addPickup(px, 190); });
    s.addWeapon(700, 190, 'megaphone'); s.addWeapon(1950, 176, 'spreadsheet'); s.addWeapon(2950, 188, 'laser');
    s.addWeapon(3600, 170, 'scroll'); s.addWeapon(4300, 190, 'megaphone');

    // hazards: a few marshals at the roadside; pace-setters and stitches are triggered as you pass
    [900, 2250, 3650].forEach(function (mx2) { s.foes.push(new Marshal(s, mx2, 204)); });
    [[450, 178], [1150, 165], [1850, 190], [2150, 172], [2500, 160], [3150, 185], [3450, 168], [3900, 194], [4400, 178], [4650, 165]]
      .forEach(function (e, k) { s.mar.timeline.push({ x: e[0] - 150, kind: 'pace', y: e[1], alt: k % 2 }); });
    [[750, 170], [1750, 190], [2700, 165], [3750, 185], [4550, 175]]
      .forEach(function (e) { s.mar.timeline.push({ x: e[0] - 120, kind: 'stitch', y: e[1] }); });

    // card panel + hints
    s.mar.cardTxt = s.add.text(168, 39, '', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020', wordWrap: { width: 186 }, lineSpacing: 2 }).setScrollFactor(0).setDepth(2002);
    s.mar.hintTxt = s.add.text(G.W / 2, 126, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3, align: 'center', wordWrap: { width: 330 } })
      .setOrigin(0.5).setScrollFactor(0).setDepth(2002);
  },

  hudText: function (s) {
    var mi = Math.max(0, Math.min(26.2, (s.player.x - MILE0) / MILE_PX));
    return 'MILE ' + mi.toFixed(1) + '  ' + MONEY(s.mar.funds);
  },

  // card panel, target bar, what-to-do hints
  hud: function (s, g) {
    var m = s.mar, stack = m.stack, f = Math.min(1, m.funds / m.target);
    g.fillStyle(0x1a1020).fillRect(8, 42, 112, 5).fillStyle(0x234a30).fillRect(9, 43, 110, 3).fillStyle(m.funds >= m.target ? 0xffe24a : 0x46d97a).fillRect(9, 43, Math.round(110 * f), 3);
    if (stack.length) {
      g.fillStyle(0x1a1020).fillRect(160, 30, 210, 46).fillStyle(0xf4ead0).fillRect(162, 32, 206, 42).fillStyle(0x2f9e5b).fillRect(162, 32, 206, 4);
      m.cardTxt.setText('SPONSOR CARD: ' + stack[0].n + '\nWHICH MAT ARE THEY?').setVisible(true);
    } else m.cardTxt.setVisible(false);
    var near = this.matUnder(s), pt = this.nextPoint(s), msg = '';
    if (near && stack.length) msg = 'PRESS ATTACK TO HAND OVER THE CARD';
    else if (pt && stack.length && Math.abs(s.player.x - pt.x) < 160) msg = 'STAND ON THE RIGHT DONOR MAT';
    m.hintTxt.setText(msg).setVisible(!!msg && Math.floor(s.clock * 3) % 3 !== 0);
    m.points.forEach(function (p2) {
      p2.mats.forEach(function (mt) { mt.img.setAlpha(near && near.mat === mt && stack.length ? 0.75 + 0.25 * Math.sin(s.clock * 10) : 1); });
    });
  },

  nextPoint: function (s) { return s.mar.points.find(function (p) { return !p.paid; }) || null; },

  matUnder: function (s) {
    var p = s.player, pts = s.mar.points;
    for (var i = 0; i < pts.length; i++) {
      if (pts[i].paid) continue;
      for (var j = 0; j < pts[i].mats.length; j++) {
        var m = pts[i].mats[j];
        if (Math.abs(p.x - m.x) < 46 && Math.abs(p.y - m.y) < 10) return { point: pts[i], mat: m };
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
    s.time.delayedCall(grump ? 2600 : 1600, function () { if (m.bubble === b) { b.destroy(); m.bubble = null; pt.npc.setTexture('npc_idle'); } });
  },

  // Attack on a mat: hand over the card. Right type = money and the way on opens. Wrong = the sponsor mutters; try another mat.
  onAttack: function (s) {
    var m = s.mar, hit = this.matUnder(s);
    if (!hit || !m.stack.length) return false;
    var card = m.stack[0], pt = hit.point;
    if (card.t === hit.mat.type) {
      m.stack.shift(); m.funds += card.v; pt.paid = true;
      s.popText(s.player.x, s.player.y - 56, '+' + MONEY(card.v) + '!');
      s.burst(s.player.x, s.player.y - 24, 18, ['#f2c230', '#ffe24a', '#ffffff']);
      s.addScore(500); Sfx.pickup(); this.say(s, pt, 'THANK YOU! NOW RUN!', false);
      pt.mats.forEach(function (mt) { mt.img.setAlpha(0.35); mt.label.setAlpha(0.35); });
    } else {
      s.cameras.main.shake(100, 0.003); Sfx.nope();
      this.say(s, pt, card.w + '\n(TRY ANOTHER MAT)', true);
    }
    return true;
  },

  update: function (s, dt) {
    var m = s.mar, p = s.player, cam = s.cameras.main, i;

    var f = Math.floor(s.clock * 3) % 2 ? 'crowdB' : 'crowdA';     // crowd wave
    if (s.crowd.texture.key !== f) s.crowd.setTexture(f);

    // every mile passed, the crowd chips in
    while (m.mile < 26 && p.x >= MILE_X(m.mile + 1)) {
      m.mile++; m.funds += MILE_CHEER;
      s.popText(p.x, p.y - 62, 'MILE ' + m.mile + '! +' + MONEY(MILE_CHEER));
    }
    if (!m.finished && p.x >= MAR_FINISH) {
      m.finished = true; m.funds += FINISH_CHEER;
      s.popText(p.x, p.y - 70, '26.2 MILES! +' + MONEY(FINISH_CHEER)); Sfx.start();
      s.burst(p.x, p.y - 40, 24, ['#f2c230', '#ffe24a', '#ffffff', '#e8323a']);
    }

    // sponsor points: if you somehow missed the card, a supporter runs it over; and you can't pass until it's handed in
    for (i = 0; i < m.points.length; i++) {
      var pt = m.points[i];
      if (pt.paid) continue;
      if (!m.stack.length && !pt.pickup.removed && p.x > pt.x - 90) {
        pt.pickup.removed = true; pt.pickup.sprite.destroy(); pt.pickup.shadow.destroy(); pt.pickup.glint.destroy();
        m.stack.push(pt.card); Sfx.pickup(); s.popText(p.x, p.y - 56, 'A SUPPORTER HANDS YOU A CARD!');
      }
      if (p.x > pt.x + 70) {
        p.x = pt.x + 70;
        if (s.clock > m.hint) { m.hint = s.clock + 2.5; Sfx.nope(); s.popText(p.x, p.y - 62, 'HAND IN YOUR SPONSOR CARD FIRST!'); }
      }
      break;                                         // only the next unpaid point matters
    }

    // hazards triggered as you pass
    m.timeline.forEach(function (e) {
      if (e.done || p.x < e.x) return;
      e.done = true;
      if (e.kind === 'pace') s.foes.push(new PaceSetter(s, cam.scrollX - 50, e.y, e.alt));
      else s.foes.push(new Stitch(s, cam.scrollX + G.W + 20, e.y));
    });
  },

  encounters: [
    {
      id: 'BOSS', x: 4920, lockAt: 4900, boss: true, name: 'PHOTOGRAPHER',
      onStart: function (s) { s.popText(5000, 140, 'NO FINISH PHOTO WITHOUT A FIGHT!'); },
      waves: [[{ type: 'photographer', x: 5150, y: 182 }]]
    }
  ]
};
