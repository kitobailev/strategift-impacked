// Level 1 (Retail) art, all drawn in code: shopfronts, delivery men, flat-pack boxes, pie, rogue tree boss.
var SHOP_W = 80, SHOP_H = 74, SHOP_SPACING = 96;

function makeRetailTextures(scene) {
  var rect = Px.rect;

  // ---------------- shopfronts -------------------------------------------------------------------
  var themes = {
    furn:   { wall: ['#8a4a3a', '#6e5a8a'], trim: '#f2e8d0', awn: ['#2f9e5b', '#f4f4f4'], inside: '#e8d8b8', door: '#2f6e4a' },
    elec:   { wall: ['#3a4a6a', '#2a5a5a'], trim: '#c8d4e8', awn: ['#2a6fd8', '#f4f4f4'], inside: '#2a3a5a', door: '#1a2a4a' },
    char:   { wall: ['#d8c8a0', '#c8a0a8'], trim: '#7a3a2a', awn: ['#e8323a', '#f4f4f4'], inside: '#f0e0c0', door: '#7a3a2a' },
    online: { wall: ['#202840', '#2a1f40'], trim: '#46d9ff', awn: null,                      inside: '#18203a', door: '#10162a' }
  };

  function drawShop(ctx, t, v, th) {
    var R = function (c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }, x, y, i;
    var frame = '#1a1020', glass = '#8ec8e8';
    R(th.wall[v], 0, 0, SHOP_W, SHOP_H);
    if (t !== 'online') {                                                    // brickwork
      for (y = 6; y < SHOP_H; y += 4) {
        R('rgba(0,0,0,0.16)', 0, y, SHOP_W, 1);
        for (x = ((y / 4) & 1) * 6; x < SHOP_W; x += 12) R('rgba(0,0,0,0.12)', x, y, 1, 4);
      }
    }
    R('#eef4fb', 0, 0, SHOP_W, 4); R('#c4d2e6', 0, 4, SHOP_W, 2);            // snow on the roof
    R(th.trim, 3, 8, 74, 12); R('#1a1020', 5, 10, 70, 8);                    // sign plate (text added by the scene)

    if (th.awn) {                                                            // striped awning
      for (i = 0; i < 10; i++) {
        var c = th.awn[i & 1];
        R(c, i * 8, 22, 8, 7); R(c, i * 8 + 1, 29, 6, 1); R(c, i * 8 + 2, 30, 4, 1);
      }
    } else {                                                                 // neon strip for the online shop
      R(th.trim, 0, 22, SHOP_W, 2);
      for (x = 0; x < SHOP_W; x += 2) R('rgba(70,217,255,0.35)', x, 24 + (x & 2) / 2, 1, 2);
    }
    var lc = ['#ff4a4a', '#ffd35a', '#5ac8ff', '#7dff7a'];                   // fairy lights
    for (x = 2, i = 0; x < SHOP_W; x += 6, i++) R(lc[i % 4], x, 32, 2, 2);

    // windows + door
    R(frame, 3, 35, 28, 33); R(glass, 4, 36, 26, 31); R(th.inside, 4, 36, 26, 31);
    R(frame, 54, 35, 24, 33); R(glass, 55, 36, 22, 31); R(th.inside, 55, 36, 22, 31);
    R('rgba(255,255,255,0.14)', 7, 37, 3, 29); R('rgba(255,255,255,0.14)', 58, 37, 3, 29);
    R('#6a6e88', 0, 68, 32, 6); R('#6a6e88', 52, 68, 28, 6);                // plinth
    R(frame, 31, 34, 22, 40); R(th.door, 32, 35, 20, 39); R(glass, 35, 38, 14, 12);
    R('#f2c230', 48, 56, 2, 3);
    R('#1f7a3f', 38, 58, 8, 8); R(th.door, 40, 60, 4, 4); R('#e8323a', 39, 57, 6, 2); // wreath

    if (t === 'furn') {
      var sc = v ? '#4a8ae8' : '#d8484f', sd = v ? '#27489a' : '#8f1724';
      R(sc, 7, 55, 20, 9); R(sd, 7, 49, 20, 7); R(sd, 5, 51, 3, 13); R(sd, 26, 51, 3, 13); R('#1a1020', 16, 56, 1, 7);
      R('#8a6a3a', 66, 52, 2, 14); R('#f2c230', 61, 42, 12, 9); R('#fff6c8', 64, 44, 6, 4);
    } else if (t === 'elec') {
      R('#1a1020', 6, 40, 11, 9); R('#46d9ff', 7, 41, 9, 7); R('#1a1020', 18, 40, 11, 9); R('#ff6ac8', 19, 41, 9, 7);
      R('#1a1020', 8, 52, 19, 13); R('#7dff7a', 9, 53, 17, 11); R('rgba(255,255,255,0.3)', 10, 54, 6, 3);
      R('#e8e8f0', 58, 46, 16, 20); R('#1a1020', 61, 54, 10, 10); R(glass, 63, 56, 6, 6); R('#e8323a', 60, 48, 3, 2);
    } else if (t === 'char') {
      R('#e8323a', 12, 52, 10, 13); R('#9b1c2a', 12, 60, 10, 5); R(P_SKIN, 15, 44, 4, 5); R('#5a3a22', 14, 43, 6, 2); R('#8a5a3a', 16, 49, 2, 4);
      R('#8a5a3a', 58, 42, 17, 24);
      var bc = ['#e8323a', '#3a6fd8', '#f2c230', '#2f9e5b'];
      for (i = 0; i < 4; i++) for (x = 0; x < 5; x++) R(bc[(i + x) % 4], 59 + x * 3, 44 + i * 6, 2, 5);
    } else {
      R('#46d9ff', 6, 40, 22, 17); R('#0a2a4a', 8, 42, 18, 2); R('#0a2a4a', 8, 46, 12, 2); R('#0a2a4a', 8, 50, 15, 2);
      R('#1a1020', 12, 58, 10, 3);
      R('#c89a5a', 58, 54, 15, 12); R('#e8d0a0', 64, 54, 2, 12); R('#c89a5a', 62, 44, 11, 10); R('#e8d0a0', 66, 44, 2, 10);
    }
  }
  var P_SKIN = G.PAL.skin;

  Object.keys(themes).forEach(function (t) {
    [0, 1].forEach(function (v) {
      Px.canvas(scene, 'shop_' + t + v, SHOP_W, SHOP_H, function (ctx) { drawShop(ctx, t, v, themes[t]); });
    });
  });

  // multi-storey car park that closes the street: the boss arena
  Px.canvas(scene, 'shop_car', 384, 84, function (ctx, w, h) {
    var R = function (c, x, y, ww, hh) { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); }, i, x;
    R('#7a7f98', 0, 0, w, h);
    R('#eef4fb', 0, 0, w, 4); R('#c4d2e6', 0, 4, w, 2);
    for (i = 0; i < 3; i++) {                                              // parking decks
      var y = 10 + i * 22;
      R('#5a5f78', 0, y + 14, w, 8); R('#9aa0b8', 0, y + 14, w, 1);
      for (x = 8; x < w; x += 24) { R('#3a3d52', x, y + 2, 16, 12); R('#ffd35a', x + 3, y + 5, 3, 3); R('#8ec8e8', x + 9, y + 6, 5, 4); }
    }
    R('#1a1020', 120, 40, 144, 44); R('#2a2c3e', 124, 44, 136, 40);        // entrance
    for (x = 124; x < 260; x += 16) R('#f2c230', x, 80, 8, 4);
    R('#1a1020', 118, 8, 148, 22); R('#e8e8f0', 120, 10, 144, 18);        // sign plate
    R('#1a1020', 150, 31, 84, 9);
  });

  // ---------------- props ------------------------------------------------------------------------
  function box(key, w, h, stacked) {
    Px.canvas(scene, key, w, h, function (ctx, ww, hh) {
      var R = function (c, x, y, bw, bh) { ctx.fillStyle = c; ctx.fillRect(x, y, bw, bh); };
      var layers = stacked ? [{ y: 0, w: ww - 4, x: 2 }, { y: 11, w: ww, x: 0 }] : [{ y: 0, w: ww, x: 0 }];
      layers.forEach(function (l, idx) {
        var lh = stacked ? (idx === 0 ? 12 : hh - 11) : hh;
        R('#c89a5a', l.x, l.y, l.w, lh); R('#dcb06e', l.x, l.y, l.w, 3); R('#a07a40', l.x + l.w - 4, l.y + 3, 4, lh - 3);
        R('#e8d0a0', l.x + Math.floor(l.w / 2) - 1, l.y, 3, lh);
        R('#f4f4f4', l.x + 3, l.y + lh - 8, 7, 5); R('#1a1020', l.x + 5, l.y + lh - 7, 1, 3); R('#1a1020', l.x + 4, l.y + lh - 6, 3, 1);
      });
      Px.outline(ctx, ww, hh, G.PAL.outline);
    });
  }
  box('box_s', 24, 18, false);
  box('box_t', 26, 26, true);

  Px.canvas(scene, 'pie', 14, 10, function (ctx, w, h) {
    var R = function (c, x, y, ww, hh) { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); };
    R('#d8a050', 1, 4, 12, 5); R('#e8c070', 2, 1, 10, 5); R('#a06a2a', 6, 2, 2, 3); R('#f4f4f4', 3, 2, 1, 1); R('#f4f4f4', 10, 3, 1, 1);
    Px.outline(ctx, w, h, G.PAL.outline);
  });

  Px.canvas(scene, 'bauble', 10, 10, function (ctx, w, h) {
    Px.disc(ctx, 5, 6, 4, '#e8323a', '#8f1724');
    Px.rect(ctx, '#f2c230', 4, 0, 3, 2); Px.rect(ctx, '#ffffff', 3, 4, 2, 2);
    Px.outline(ctx, w, h, G.PAL.outline);
  });

  // ---------------- delivery men -----------------------------------------------------------------
  function drawDM(ctx, o, P) {
    var R = function (c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    var by = o.bob || 0, bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 }, boxC = '#c89a5a', boxD = '#a07a40', tape = '#e8d0a0';
    if (o.ko) {
      R(P.pants, 22, 44, 14, 6); R('#1a1020', 36, 44, 6, 6);
      R(P.vest, 10, 42, 14, 9); R('#f4f4f4', 14, 42, 2, 9);
      R(P.skin, 2, 42, 9, 9); R(P.cap, 2, 39, 9, 4); R('#1a1020', 4, 45, 3, 1); R('#1a1020', 5, 44, 1, 3);
      R(boxC, 28, 36, 12, 8); R(tape, 33, 36, 2, 8);
      return;
    }
    // legs
    R(P.pantsD, 14 + bk.dx, 38, 4, 10 - bk.up); R('#1a1020', 13 + bk.dx, 48 - bk.up, 6, 4);
    R(P.pants, 19 + fr.dx, 38, 4, 10 - fr.up);  R('#1a1020', 19 + fr.dx, 48 - fr.up, 6, 4);
    // torso + hi-vis stripe
    R(P.vest, 12, 26 + by, 12, 13 - by); R(P.vestD, 21, 26 + by, 3, 13 - by); R('#f4f4f4', 12, 33 + by, 12, 2);
    // head, moustache, cap
    R(P.skin, 14, 17 + by, 9, 9); R(P.skinD, 21, 17 + by, 2, 9);
    if (o.hurt) { R(P.dark, 18, 21 + by, 3, 1); R(P.dark, 19, 23 + by, 2, 2); }
    else { R(P.dark, 19, 20 + by, 2, 2); R('#4a3020', 17, 23 + by, 6, 2); }
    R(P.cap, 13, 13 + by, 11, 5); R(P.cap, 22, 16 + by, 6, 2); R('#f4f4f4', 17, 14 + by, 3, 2);
    // arms + cargo
    if (o.arms === 'hold') {
      R(boxC, 22, 28 + by, 14, 12); R(boxD, 33, 28 + by, 3, 12); R(tape, 28, 28 + by, 2, 12);
      R(P.vest, 19, 29 + by, 5, 4); R(P.skin, 22, 33 + by, 3, 2);
    } else if (o.arms === 'up') {
      R(boxC, 9, 0, 18, 13); R(boxD, 24, 0, 3, 13); R(tape, 17, 0, 2, 13);
      R(P.vest, 11, 13, 3, 13); R(P.vest, 22, 13, 3, 13); R(P.skin, 11, 11, 3, 3); R(P.skin, 22, 11, 3, 3);
    } else if (o.arms === 'slam') {
      R(boxC, 26, 34, 16, 14); R(boxD, 39, 34, 3, 14); R(tape, 32, 34, 2, 14);
      R(P.vest, 22, 30, 6, 4); R(P.skin, 25, 34, 3, 3);
    } else {
      R(P.vest, 7, 27, 6, 3); R(P.vest, 24, 27, 6, 3); R(P.skin, 5, 26, 3, 4); R(P.skin, 29, 26, 3, 4);
    }
  }

  var L = function (dx, up) { return { dx: dx, up: up }; };
  var DMF = {
    idle:   { arms: 'hold' },
    walk0:  { arms: 'hold', bk: L(-2, 0), fr: L(2, 2) },
    walk1:  { arms: 'hold', bk: L(2, 2), fr: L(-2, 0) },
    windup: { arms: 'up', bob: 1 },
    swing:  { arms: 'slam', fr: L(3, 0), bk: L(-3, 0) },
    hurt:   { arms: 'none', bob: 1, hurt: true },
    ko:     { ko: true }
  };
  var DM_PAL = {
    dm_:  { vest: '#e8742a', vestD: '#a84a14', cap: '#2c3e6e', pants: '#2c3e6e', pantsD: '#1c2a63' },   // delivery man
    dmb_: { vest: '#f2c230', vestD: '#b08e18', cap: '#d8282f', pants: '#3a3d52', pantsD: '#2a2c3e' }    // doorway blocker
  };
  Object.keys(DM_PAL).forEach(function (pre) {
    var P = Object.assign({}, G.PAL, DM_PAL[pre]);
    Object.keys(DMF).forEach(function (name) {
      Px.canvas(scene, pre + name, 44, 52, function (ctx, w, h) { drawDM(ctx, DMF[name], P); Px.outline(ctx, w, h, G.PAL.outline); });
    });
  });

  // ---------------- boss: the rogue Christmas tree -----------------------------------------------
  Px.canvas(scene, 'tree', 72, 92, function (ctx, w, h) {
    var R = function (c, x, y, ww, hh) { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); }, cx = 36;
    R('#7a1f2c', 22, 78, 28, 14); R('#a82a38', 20, 76, 32, 5); R('#5a1520', 42, 80, 8, 12);        // pot
    R('#4a2a1a', 32, 68, 8, 10);                                                                   // trunk
    [{ y: 52, hh: 28, half: 31 }, { y: 30, hh: 28, half: 23 }, { y: 12, hh: 26, half: 15 }].forEach(function (t) {
      for (var row = 0; row < t.hh; row++) {
        var hw = Math.floor(t.half * (row + 1) / t.hh) + (row % 7 === 6 ? 3 : 0);      // jagged branch tips
        R('#1f7a3f', cx - hw, t.y + row, hw * 2 + 1, 1);
        R('#14502c', cx + Math.floor(hw * 0.3), t.y + row, hw - Math.floor(hw * 0.3) + 1, 1);
        if (row % 4 === 0) R('#2fa856', cx - hw, t.y + row, 2, 1);
      }
    });
    for (var gx = 0; gx < 40; gx += 2) {                                                           // tinsel garlands
      R(gx % 4 ? '#e8e8f0' : '#f2c230', 16 + gx, 64 + Math.abs(gx - 20) / 5 | 0, 2, 1);
      R(gx % 4 ? '#e8e8f0' : '#f2c230', 24 + gx / 1.6 | 0, 26, 2, 1);
    }
    var bs = [[22, 62, '#e8323a'], [48, 68, '#f2c230'], [30, 74, '#4a8ae8'], [41, 59, '#e8323a'], [14, 72, '#f2c230'], [57, 74, '#4a8ae8'], [27, 36, '#e8323a'], [47, 38, '#f2c230'], [36, 22, '#4a8ae8']];
    bs.forEach(function (b) { R(b[2], b[0], b[1], 5, 5); R('#ffffff', b[0] + 1, b[1] + 1, 1, 1); R('#f2c230', b[0] + 1, b[1] - 1, 3, 1); });
    R('#f2c230', 30, 5, 12, 4); R('#f2c230', 33, 1, 6, 12); R('#fff6a8', 35, 4, 2, 5);              // star
    R('#fff', 28, 40, 7, 6); R('#fff', 38, 40, 7, 6); R('#e8323a', 31, 42, 3, 3); R('#e8323a', 38, 42, 3, 3);   // eyes
    R('#1a1020', 27, 37, 3, 2); R('#1a1020', 30, 38, 3, 2); R('#1a1020', 33, 39, 3, 2);                         // angry brows
    R('#1a1020', 46, 37, 3, 2); R('#1a1020', 43, 38, 3, 2); R('#1a1020', 40, 39, 3, 2);
    R('#1a1020', 29, 50, 15, 7);                                                                                // mouth
    [30, 34, 38, 42].forEach(function (tx) { R('#ffffff', tx, 50, 2, 3); }); [32, 36, 40].forEach(function (tx) { R('#ffffff', tx, 54, 2, 3); });
    R('#c8a060', 8, 70, 56, 2); R('#a07a40', 34, 68, 5, 6);                                                     // rope lashing
    R('#2a2a3a', 60, 56, 10, 6); R('#9aa0b8', 62, 57, 6, 3);                                                    // a car's wing mirror, still attached
    Px.outline(ctx, w, h, G.PAL.outline);
  });

  Px.canvas(scene, 'treearm', 34, 14, function (ctx, w, h) {
    var R = function (c, x, y, ww, hh) { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); };
    R('#5a3a22', 0, 6, 30, 3);
    R('#1f7a3f', 6, 3, 6, 3); R('#1f7a3f', 6, 9, 6, 3); R('#1f7a3f', 15, 2, 7, 4); R('#1f7a3f', 15, 9, 7, 4);
    R('#2fa856', 24, 1, 9, 12); R('#14502c', 28, 5, 5, 8); R('#e8323a', 28, 4, 4, 4); R('#f2c230', 25, 9, 3, 3);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
}
