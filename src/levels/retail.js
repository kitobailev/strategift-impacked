// Level 5: Retail. A scrolling high street of (a lot of) shops. No puzzle: jump flat-pack boxes, shove door-blockers,
// then beat the rogue Christmas tree in the car park.
var SHOP_NAMES = {
  furn:   ['SETTEE UP', 'FLATPACKS', 'CHAIR-ITY', 'BED HEADS', 'LOUNGERS', 'DESK-TOP'],
  elec:   ['WATTS UP', 'OHM SWEET', 'VOLT FACE', 'PLUG PLAY', 'BYTE SIZE', 'AMP-LIFY'],
  char:   ['NEARLY NEW', 'PRE-LOVED', 'GIFT-A-LOT', 'HEART+SOLE', '2ND CHANCE', 'SWAP SHOP'],
  online: ['CLICK&GO', 'WWW SHOP', 'ADD2CART', 'ONLINE', 'BUY NOW', 'FREE P&P']
};

LEVEL_DEFS.retail = {
  worldW: 3648,
  clueName: 'MAGIC WAND',
  // push up at these shop doors to nip into the stockroom
  doors: [
    { x: 9 * SHOP_SPACING + 50,  existing: true, ay: 94, label: 'STOCKROOM',  theme: { wall: 'wall_arch', ground: 'ground_arch' } },
    { x: 20 * SHOP_SPACING + 50, existing: true, ay: 94, label: 'BACK OFFICE', theme: { wall: 'wall_hr', ground: 'ground_hr' } }
  ],
  hudText: function (s) { return 'SHOPS ' + String(Math.floor(700 * Phaser.Math.Clamp(s.player.x / 3264, 0, 1))).padStart(3, '0') + '/700'; },

  build: function (s) {
    var types = ['furn', 'char', 'elec', 'char', 'furn', 'online', 'elec', 'char'], i, x;
    var BASE = 142, arenaX = 3264, shops = Math.floor(arenaX / SHOP_SPACING);

    // the high street: shops with a gap between each so the parallax shows through
    for (i = 0; i < shops; i++) {
      if (i === 12 || i === 13) continue;                                   // a gap in the parade: the billboard goes here
      var t = types[i % types.length], v = (i >> 3) & 1, fx = i * SHOP_SPACING + 8, names = SHOP_NAMES[t];
      s.add.image(fx, BASE, 'shop_' + t + v).setOrigin(0, 1).setDepth(-45);
      s.add.text(fx + SHOP_W / 2, BASE - SHOP_H + 14, i === 4 ? 'SOFAS' : names[(i * 5 + (i >> 2)) % names.length], {
        fontFamily: G.FONT, fontSize: '8px', color: t === 'online' ? '#46d9ff' : '#ffe9a8'
      }).setOrigin(0.5).setDepth(-44);
    }
    // Sofa So Good: too good a name for the little sign plate, so it gets one on the roof
    var sofa = 4 * SHOP_SPACING + 8 + SHOP_W / 2;
    s.add.text(sofa, BASE - SHOP_H + 1, 'SOFA SO GOOD', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', backgroundColor: '#8f1724', padding: { x: 4, y: 3 } })
      .setOrigin(0.5, 1).setDepth(-44);
    Eggs.vinted(s, 12 * SHOP_SPACING + 8 + 88, BASE);
    s.add.image(arenaX, BASE + 2, 'shop_car').setOrigin(0, 1).setDepth(-45);
    s.add.text(arenaX + 192, BASE - 72, 'CAR PARK', { fontFamily: G.FONT, fontSize: '16px', color: '#1a1020' }).setOrigin(0.5).setDepth(-44);
    s.carFull = s.add.text(arenaX + 192, BASE - 40, 'FULL', { fontFamily: G.FONT, fontSize: '8px', color: '#ff4a4a' }).setOrigin(0.5).setDepth(-44);

    for (x = 160; x < arenaX; x += 288) if (Math.abs(x - 1256) > 90) s.add.image(x, G.LANE_TOP - 4, 'lamp').setOrigin(0.5, 1).setDepth(G.LANE_TOP - 4);

    // flat-pack boxes: hop over them (or wedge yourself against a wall of them and learn about jumping)
    s.addBox(330, 178, 's');
    [158, 176, 194].forEach(function (y) { s.addBox(760, y, 's'); });
    s.addBox(1260, 170, 't'); s.addBox(1290, 196, 's');
    [160, 178, 196].forEach(function (y, k) { s.addBox(1960, y, k === 1 ? 't' : 's'); });
    s.addBox(2620, 164, 's'); s.addBox(2620, 188, 's');
    [158, 176, 194].forEach(function (y) { s.addBox(2900, y, 's'); });

    [1180, 1900, 2750].forEach(function (px) { s.addPickup(px, 188); });

    // sales figures make a fine weapon
    s.addWeapon(430, 190, 'spreadsheet'); s.addWeapon(1650, 184, 'spreadsheet'); s.addWeapon(2900, 180, 'scroll'); s.addWeapon(3330, 166, 'spreadsheet');

    // door-blockers: they stand in a doorway (door centre = shop x + 50) until you shove them out of it
    // (both doors of a pair must be on screen when the fight locks, or the fight can never be finished)
    s.spawn({ type: 'blocker', x: 15 * SHOP_SPACING + 50, y: 158 }, 'E3');
    s.spawn({ type: 'blocker', x: 16 * SHOP_SPACING + 50, y: 158 }, 'E3');
    s.spawn({ type: 'blocker', x: 23 * SHOP_SPACING + 50, y: 158 }, 'E4');
    s.spawn({ type: 'blocker', x: 24 * SHOP_SPACING + 50, y: 158 }, 'E4');

    // the clue: a magic wand that will solve all our challenges, lying on the street. The car park barrier needs its magic to lift.
    s.clueItem = new ClueItem(s, 2960, 180, { tex: 'wand', name: 'MAGIC WAND' });
    s.pickups.push(s.clueItem);
  },

  update: function (s) {
    var p = s.player;
    if (!State.clues.retail && p.x > 3230) {                          // car park barrier
      p.x = 3230;
      if (s.clock > (s.gateHint || 0)) { s.gateHint = s.clock + 3; s.popText(p.x - 10, p.y - 62, 'THE BARRIER NEEDS MAGIC!'); Sfx.nope(); }
    }
  },

  encounters: [
    { id: 'E1', x: 520, waves: [[{ type: 'walker', side: 'R', y: 176 }], [{ type: 'walker', side: 'R', y: 160 }, { type: 'walker', side: 'R', y: 192 }]] },
    { id: 'E2', x: 1050, waves: [[{ type: 'walker', side: 'R', y: 170 }, { type: 'walker', side: 'L', y: 190 }],
                                  [{ type: 'walker', side: 'R', y: 160 }, { type: 'walker', side: 'R', y: 185 }, { type: 'walker', side: 'L', y: 175 }]] },
    { id: 'E3', x: 1400, waves: [[{ type: 'walker', side: 'R', y: 185 }]] },                         // plus the two door-blockers
    { id: 'E4', x: 2250, waves: [[{ type: 'walker', side: 'R', y: 170 }, { type: 'walker', side: 'R', y: 190 }],
                                  [{ type: 'walker', side: 'L', y: 165 }, { type: 'walker', side: 'R', y: 185 }]] },
    { id: 'BOSS', x: 3295, lockAt: 3264, boss: true, name: 'ROGUE TREE', cond: function () { return !!State.clues.retail; }, waves: [[{ type: 'boss', x: 3264 + G.W + 30, y: 178 }]] }
  ]
};
