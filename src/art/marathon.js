// Level 2 (Marketing & Fundraising) art: the Santa Dash marathon route. All drawn in code.
function makeMarathonTextures(scene) {
  var P = G.PAL;
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  var OUT = function (ctx, w, h) { Px.outline(ctx, w, h, P.outline); };

  // ---- road ---------------------------------------------------------------------------------
  Px.canvas(scene, 'ground_road', 64, G.H - G.HORIZON, function (ctx, w, h) {
    var r = Px.rng(41), x, y, i;
    R(ctx, '#eef4fb', 0, 0, w, 7); R(ctx, '#c4d2e6', 0, 7, w, 2);
    R(ctx, '#8a8fa8', 0, 9, w, 4); R(ctx, '#6a6e88', 0, 13, w, 1);
    R(ctx, '#4e5166', 0, 14, w, h - 14);
    for (i = 0; i < 40; i++) R(ctx, r() > 0.5 ? '#5a5e74' : '#42455a', Math.floor(r() * w), 15 + Math.floor(r() * (h - 16)), 1 + Math.floor(r() * 3), 1);
    R(ctx, '#3a8ae8', 0, 38, w, 3); R(ctx, '#6aaaf8', 0, 38, w, 1);                    // the painted route line
    for (x = 0; x < w; x += 16) R(ctx, '#e8e8f0', x, 70, 9, 2);                         // dashed lane marking
    for (i = 0; i < 14; i++) R(ctx, '#dfe8f4', Math.floor(r() * w), 16 + Math.floor(r() * (h - 18)), 2, 1);
  });

  // ---- crowd barriers, spectators, bunting ---------------------------------------------------
  Px.canvas(scene, 'barrier', 32, 16, function (ctx, w, h) {
    R(ctx, '#9aa0b8', 0, 2, w, 2); R(ctx, '#9aa0b8', 0, 11, w, 2);
    for (var x = 2; x < w; x += 8) R(ctx, '#c8d0e0', x, 2, 2, 14);
    R(ctx, '#e8323a', 8, 5, 16, 5); R(ctx, '#ffffff', 10, 6, 2, 3); R(ctx, '#ffffff', 14, 6, 2, 3); R(ctx, '#ffffff', 18, 6, 2, 3);   // sponsor board
    R(ctx, '#1a1020', 0, 15, w, 1);
  });

  function spectator(ctx, x, y, coat, hat, up, skin) {
    R(ctx, coat, x, y + 10, 12, 20); R(ctx, '#00000033', x + 9, y + 10, 3, 20);
    R(ctx, skin, x + 2, y + 1, 8, 9); R(ctx, '#1a1020', x + 7, y + 4, 1, 2);
    R(ctx, hat, x + 1, y - 3, 10, 5); R(ctx, '#ffffff', x + 9, y - 5, 3, 3); R(ctx, '#ffffff', x + 1, y, 10, 2);
    if (up) { R(ctx, coat, x - 2, y + 3, 3, 9); R(ctx, skin, x - 2, y + 1, 3, 3); R(ctx, coat, x + 11, y + 3, 3, 9); R(ctx, skin, x + 11, y + 1, 3, 3); }
    else { R(ctx, coat, x - 1, y + 12, 3, 9); R(ctx, coat, x + 10, y + 12, 3, 9); }
  }
  var COATS = ['#e8323a', '#3a6fd8', '#2f9e5b', '#f2c230', '#8a4fd0', '#e0609a'], SKINS = ['#f2b88c', '#c98a5a', '#8a5a3a', '#e8b090'];
  ['A', 'B'].forEach(function (f) {
    Px.canvas(scene, 'crowd' + f, 64, 32, function (ctx, w, h) {
      for (var i = 0; i < 4; i++) {
        var up = (i + (f === 'A' ? 0 : 1)) % 2 === 0;
        spectator(ctx, 2 + i * 16, 4 + (up ? 0 : 1), COATS[(i * 2 + 1) % COATS.length], i % 2 ? '#d8282f' : '#2f9e5b', up, SKINS[i % SKINS.length]);
      }
      Px.outline(ctx, w, h, P.outline);
    });
  });

  Px.canvas(scene, 'bunting', 32, 16, function (ctx, w, h) {
    var cols = ['#e8323a', '#f2c230', '#2f9e5b', '#3a6fd8'];
    R(ctx, '#c8d0e0', 0, 0, w, 1);
    for (var i = 0; i < 4; i++) { var x = i * 8 + 1; for (var r = 0; r < 7; r++) R(ctx, cols[i], x + Math.floor(r / 2), 1 + r, 6 - Math.floor(r / 2) * 2, 1); }
  });

  // ---- route furniture --------------------------------------------------------------------------
  Px.canvas(scene, 'milepost', 64, 44, function (ctx, w, h) {
    R(ctx, '#7a7f98', 30, 14, 4, 30); R(ctx, '#5a5f78', 32, 14, 2, 30);
    R(ctx, '#f4f4f4', 1, 0, 62, 16); R(ctx, '#2a6fd8', 2, 1, 60, 14); R(ctx, '#ffffff', 2, 1, 60, 1);
    R(ctx, '#eef4fb', 0, 0, 64, 2);
    Px.outline(ctx, w, h, P.outline);
  });

  Px.canvas(scene, 'finish_arch', 240, 120, function (ctx, w, h) {
    R(ctx, '#e8e8f0', 0, 30, 10, 90); R(ctx, '#e8e8f0', 230, 30, 10, 90); R(ctx, '#9aa0b8', 7, 30, 3, 90); R(ctx, '#9aa0b8', 233, 30, 3, 90);
    R(ctx, '#1a1020', 0, 0, w, 36); R(ctx, '#e8323a', 2, 2, w - 4, 32);
    for (var x = 2; x < w - 2; x += 8) { R(ctx, '#ffffff', x, 2, 4, 4); R(ctx, '#1a1020', x + 4, 2, 4, 4); R(ctx, '#1a1020', x, 6, 4, 4); R(ctx, '#ffffff', x + 4, 6, 4, 4); }
    R(ctx, '#f2c230', 2, 30, w - 4, 4);
    Px.outline(ctx, w, h, P.outline);
  });

  Px.canvas(scene, 'station', 72, 40, function (ctx, w, h) {                  // water station
    R(ctx, '#2a6fd8', 4, 0, 64, 14); R(ctx, '#ffffff', 4, 0, 64, 2); R(ctx, '#1a3a8a', 4, 12, 64, 2);
    R(ctx, '#9aa0b8', 6, 14, 3, 26); R(ctx, '#9aa0b8', 63, 14, 3, 26);
    R(ctx, '#f4f4f4', 2, 22, 68, 18); R(ctx, '#2a6fd8', 2, 36, 68, 4); R(ctx, '#c8d0e0', 2, 22, 68, 2);
    for (var x = 8; x < 62; x += 7) { R(ctx, '#8ec8e8', x, 17, 4, 5); R(ctx, '#ffffff', x, 17, 4, 1); }
    Px.outline(ctx, w, h, P.outline);
  });

  Px.canvas(scene, 'cheer', 64, 40, function (ctx, w, h) {                    // cheering crowd's banner stand
    R(ctx, '#9aa0b8', 6, 8, 3, 32); R(ctx, '#9aa0b8', 55, 8, 3, 32);
    R(ctx, '#e8323a', 2, 0, 60, 16); R(ctx, '#f2c230', 2, 0, 60, 2); R(ctx, '#f2c230', 2, 14, 60, 2);
    Px.outline(ctx, w, h, P.outline);
  });

  [['i', '#2f9e5b', '#1f6e3f'], ['c', '#2a6fd8', '#1a3a8a'], ['g', '#e08a2a', '#a85c14']].forEach(function (m) {
    Px.canvas(scene, 'mat_' + m[0], 92, 18, function (ctx, w, h) {
      R(ctx, m[2], 0, 0, w, h); R(ctx, m[1], 2, 2, w - 4, h - 4);
      for (var x = 2; x < w - 2; x += 4) { R(ctx, 'rgba(255,255,255,0.14)', x, 2, 2, h - 4); }
      R(ctx, '#ffffff', 0, 0, w, 1); R(ctx, '#ffffff', 0, h - 1, w, 1);
    });
  });

  Px.canvas(scene, 'card', 20, 15, function (ctx, w, h) {
    R(ctx, '#f4ead0', 1, 1, 18, 13); R(ctx, '#2f9e5b', 1, 1, 18, 3); R(ctx, '#9a8a60', 3, 7, 10, 1); R(ctx, '#9a8a60', 3, 10, 7, 1); R(ctx, '#f2c230', 14, 8, 3, 4);
    Px.outline(ctx, w, h, P.outline);
  });

  Px.canvas(scene, 'cone', 12, 14, function (ctx, w, h) {
    R(ctx, '#ff7a1e', 3, 1, 6, 11); R(ctx, '#ff7a1e', 1, 9, 10, 3); R(ctx, '#ffffff', 3, 4, 6, 2); R(ctx, '#ffffff', 2, 8, 8, 2); R(ctx, '#3a3d52', 0, 12, 12, 2);
    Px.outline(ctx, w, h, P.outline);
  });

  // ---- runners (pace-setters) -------------------------------------------------------------------
  function drawRunner(ctx, o, C) {
    var by = o.bob || 0;
    if (o.ko) {
      R(ctx, C.short, 22, 38, 8, 6); R(ctx, C.skin, 30, 40, 7, 4); R(ctx, C.shoe, 36, 38, 5, 6);
      R(ctx, C.top, 10, 36, 13, 9); R(ctx, '#fff', 14, 37, 5, 5); R(ctx, C.skin, 2, 36, 9, 9); R(ctx, C.band, 2, 38, 9, 2); R(ctx, '#1a1020', 5, 42, 3, 1);
      return;
    }
    var bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 };
    R(ctx, C.skinD, 12 + bk.dx, 31, 4, 11 - bk.up); R(ctx, C.shoe, 11 + bk.dx, 42 - bk.up, 6, 3);
    R(ctx, C.skin, 17 + fr.dx, 31, 4, 11 - fr.up); R(ctx, C.shoe, 17 + fr.dx, 42 - fr.up, 7, 3);
    R(ctx, C.skinD, 6 + (o.armB || 0), 20 + by, 3, 7);                           // back arm swing
    R(ctx, C.top, 10, 17 + by, 12, 13); R(ctx, '#ffffff', 13, 20 + by, 6, 6); R(ctx, '#1a1020', 15, 22 + by, 2, 2);   // singlet + bib
    R(ctx, C.short, 10, 29 + by, 12, 5);
    R(ctx, C.skin, 12, 8 + by, 9, 9); R(ctx, C.skinD, 19, 8 + by, 2, 9); R(ctx, C.band, 12, 10 + by, 9, 2); R(ctx, '#1a1020', 18, 13 + by, 2, 2);
    R(ctx, C.hair, 11, 7 + by, 11, 3);
    R(ctx, C.skin, 22 - (o.armF || 0) / 2, 19 + by, 3, 6); R(ctx, C.skin, 24 - (o.armF || 0), 16 + by, 3, 4);
  }
  var RF = {
    run0: { bk: { dx: -3, up: 0 }, fr: { dx: 3, up: 3 }, armB: 2, armF: 2 },
    run1: { bk: { dx: 0, up: 0 }, fr: { dx: 0, up: 0 }, bob: 1 },
    run2: { bk: { dx: 3, up: 3 }, fr: { dx: -3, up: 0 }, armB: -2, armF: -1 },
    ko:   { ko: true }
  };
  var RC = {
    pr_: { top: '#e8323a', short: '#1a1020', skin: P.skin, skinD: P.skinD, band: '#ffffff', hair: '#5a3a22', shoe: '#f4f4f4' },
    pq_: { top: '#2f9e5b', short: '#f2c230', skin: '#c98a5a', skinD: '#9c6540', band: '#e8323a', hair: '#140c0a', shoe: '#2a2a3a' }
  };
  Object.keys(RC).forEach(function (pre) {
    Object.keys(RF).forEach(function (name) {
      Px.canvas(scene, pre + name, 44, 46, function (ctx, w, h) { drawRunner(ctx, RF[name], RC[pre]); OUT(ctx, w, h); });
    });
  });

  // ---- stitch: an angry cross-stitch with a needle ----------------------------------------------
  [0, 1].forEach(function (f) {
    Px.canvas(scene, 'stitch' + f, 26, 24, function (ctx, w, h) {
      for (var i = 0; i < 14; i++) { R(ctx, '#c8283a', 3 + i, 3 + i, 3, 3); R(ctx, '#c8283a', 3 + i, 16 - i, 3, 3); }
      R(ctx, '#9b1c2a', 9, 9, 7, 7);
      R(ctx, '#ffffff', 9, 10, 3, 3); R(ctx, '#ffffff', 13, 10, 3, 3); R(ctx, '#1a1020', 10, 11, 2, 2); R(ctx, '#1a1020', 14, 11, 2, 2);
      R(ctx, '#1a1020', 9, 8, 3, 1); R(ctx, '#1a1020', 13, 8, 3, 1);
      R(ctx, '#1a1020', 10, 14, 5, 1);
      var nx = f ? 15 : 13;                                                         // needle jabs
      R(ctx, '#cfd6e8', nx, 17, 9, 2); R(ctx, '#ffffff', nx + 8, 17, 2, 2); R(ctx, '#1a1020', nx, 17, 2, 1);
      R(ctx, '#e8323a', 1, 20, 6, 1); R(ctx, '#e8323a', 3, 21, 4, 1); R(ctx, '#e8323a', 5, 19, 3, 1);
      Px.outline(ctx, w, h, P.outline);
    });
  });

  // ---- marshal ------------------------------------------------------------------------------------
  function drawMarshal(ctx, o) {
    if (o.ko) {
      R(ctx, '#2a2a3a', 20, 44, 14, 6); R(ctx, '#f2e030', 8, 42, 14, 9); R(ctx, '#ffffff', 12, 42, 2, 9);
      R(ctx, P.skin, 2, 42, 9, 9); R(ctx, '#2a2a3a', 2, 40, 9, 3); R(ctx, '#1a1020', 4, 46, 3, 1);
      R(ctx, '#ff7a1e', 32, 40, 6, 8);
      return;
    }
    var by = o.bob || 0;
    R(ctx, '#2a2a3a', 14, 38, 4, 10); R(ctx, '#2a2a3a', 19, 38, 4, 10); R(ctx, '#1a1020', 13, 46, 6, 3); R(ctx, '#1a1020', 19, 46, 6, 3);
    R(ctx, '#f2e030', 12, 24 + by, 12, 15 - by); R(ctx, '#c8b820', 21, 24 + by, 3, 15 - by);
    R(ctx, '#ffffff', 12, 29 + by, 12, 2); R(ctx, '#ffffff', 12, 34 + by, 12, 2);
    R(ctx, P.skin, 14, 14 + by, 9, 10); R(ctx, P.skinD, 21, 14 + by, 2, 10);
    if (o.hurt) { R(ctx, P.dark, 18, 18 + by, 3, 1); R(ctx, P.dark, 19, 21 + by, 2, 2); } else { R(ctx, P.dark, 19, 18 + by, 2, 2); R(ctx, '#7a4a30', 17, 21 + by, 6, 2); }
    R(ctx, '#2a2a3a', 13, 10 + by, 11, 5); R(ctx, '#e8323a', 17, 8 + by, 3, 3);                                      // beanie + bobble
    if (o.arm === 'throw') { R(ctx, '#f2e030', 22, 12 + by, 3, 14); R(ctx, P.skin, 22, 9 + by, 3, 4); R(ctx, '#ff7a1e', 21, 0, 6, 9); }
    else if (o.arm === 'point') { R(ctx, '#f2e030', 22, 26 + by, 9, 3); R(ctx, P.skin, 31, 25 + by, 3, 4); }
    else { R(ctx, '#f2e030', 9, 26 + by, 3, 9); R(ctx, P.skin, 9, 35 + by, 3, 3); R(ctx, '#ff7a1e', 6, 36 + by, 6, 8); }
  }
  var MF = { idle: { arm: 'hold' }, point: { arm: 'point' }, throw: { arm: 'throw' }, hurt: { arm: 'hold', hurt: true, bob: 1 }, ko: { ko: true } };
  Object.keys(MF).forEach(function (name) {
    Px.canvas(scene, 'mar_' + name, 40, 52, function (ctx, w, h) { drawMarshal(ctx, MF[name]); OUT(ctx, w, h); });
  });

  // ---- sponsor NPC ---------------------------------------------------------------------------------
  [false, true].forEach(function (grump) {
    Px.canvas(scene, grump ? 'npc_grump' : 'npc_idle', 28, 44, function (ctx, w, h) {
      R(ctx, '#3a3d52', 8, 32, 4, 10); R(ctx, '#3a3d52', 14, 32, 4, 10); R(ctx, '#5a3320', 7, 41, 6, 3); R(ctx, '#5a3320', 14, 41, 6, 3);
      R(ctx, '#7a5a8a', 6, 18, 14, 16); R(ctx, '#5a3a6a', 16, 18, 4, 16); R(ctx, '#e8323a', 6, 17, 14, 3);
      R(ctx, grump ? '#e07a6a' : P.skin, 8, 8, 10, 10);
      R(ctx, '#5a4a3a', 7, 5, 12, 5); R(ctx, '#5a4a3a', 14, 8, 7, 2);                 // flat cap
      if (grump) { R(ctx, P.dark, 9, 11, 3, 1); R(ctx, P.dark, 14, 12, 3, 1); R(ctx, P.dark, 10, 15, 6, 1); R(ctx, P.dark, 10, 16, 1, 1); R(ctx, P.dark, 15, 16, 1, 1); R(ctx, P.dark, 4, 22, 2, 1); }
      else { R(ctx, P.dark, 10, 11, 2, 2); R(ctx, P.dark, 14, 11, 2, 2); R(ctx, P.dark, 10, 15, 6, 1); R(ctx, P.dark, 9, 14, 1, 1); R(ctx, P.dark, 16, 14, 1, 1); }
      if (grump) { R(ctx, '#7a5a8a', 3, 20, 4, 3); R(ctx, '#7a5a8a', 19, 20, 4, 3); R(ctx, P.skin, 1, 20, 3, 3); R(ctx, P.skin, 23, 20, 3, 3); }
      else { R(ctx, '#7a5a8a', 20, 12, 3, 9); R(ctx, P.skin, 20, 9, 3, 4); R(ctx, '#7a5a8a', 4, 20, 3, 10); }
      Px.outline(ctx, w, h, P.outline);
    });
  });

  // ---- finish-line photographer (boss) -----------------------------------------------------------
  function drawPhoto(ctx, o) {
    if (o.ko) {
      R(ctx, '#2a2a3a', 24, 46, 14, 6); R(ctx, '#2a2a3a', 10, 44, 16, 8); R(ctx, '#6a6a4a', 12, 44, 8, 8);
      R(ctx, P.skin, 2, 44, 9, 8); R(ctx, '#d8282f', 2, 41, 10, 4); R(ctx, '#1a1020', 5, 48, 3, 1);
      R(ctx, '#1a1020', 36, 40, 8, 8); R(ctx, '#9aa0b8', 38, 42, 4, 4);
      return;
    }
    var by = o.bob || 0;
    R(ctx, '#2a2a3a', 14, 38, 5, 10); R(ctx, '#2a2a3a', 21, 38, 5, 10); R(ctx, '#1a1020', 13, 47, 7, 4); R(ctx, '#1a1020', 21, 47, 7, 4);
    R(ctx, '#2a2a3a', 12, 22 + by, 15, 17 - by); R(ctx, '#5a5a3a', 12, 24 + by, 15, 11); R(ctx, '#3a3a2a', 14, 27 + by, 4, 4); R(ctx, '#3a3a2a', 21, 27 + by, 4, 4);
    R(ctx, P.skin, 14, 12 + by, 10, 10); R(ctx, P.skinD, 22, 12 + by, 2, 10);
    R(ctx, '#d8282f', 12, 8 + by, 14, 5); R(ctx, '#8f1724', 20, 8 + by, 6, 5); R(ctx, '#d8282f', 16, 6 + by, 4, 3);       // beret
    if (o.hurt) { R(ctx, P.dark, 19, 16 + by, 3, 1); R(ctx, P.dark, 20, 19 + by, 2, 2); } else { R(ctx, P.dark, 20, 16 + by, 2, 2); R(ctx, '#4a3020', 17, 19 + by, 6, 2); }
    if (o.cam === 'aim') {                                                       // camera up at the face, huge lens forward
      R(ctx, '#1a1020', 17, 12 + by, 24, 12); R(ctx, '#3a3d52', 19, 13 + by, 18, 10);
      R(ctx, '#46d9ff', 36, 14 + by, 5, 8); R(ctx, '#ffffff', 37, 15 + by, 2, 2);
      R(ctx, '#2a2a3a', 24, 22 + by, 4, 6); R(ctx, P.skin, 24, 26 + by, 4, 3);
    } else if (o.cam === 'flash') {
      R(ctx, '#1a1020', 17, 12 + by, 24, 12); R(ctx, '#ffffff', 36, 11 + by, 7, 14); R(ctx, '#fff6a8', 30, 6 + by, 12, 4); R(ctx, '#ffffff', 33, 9 + by, 3, 3);
    } else if (o.cam === 'swing') {
      R(ctx, '#9aa0b8', 24, 10 + by, 3, 26); R(ctx, '#9aa0b8', 27, 34 + by, 14, 3); R(ctx, '#1a1020', 38, 30 + by, 5, 10); R(ctx, '#2a2a3a', 22, 22 + by, 4, 6);
    } else {
      R(ctx, '#2a2a3a', 9, 24 + by, 4, 10); R(ctx, P.skin, 9, 34 + by, 4, 3);
      R(ctx, '#1a1020', 22, 28 + by, 14, 10); R(ctx, '#3a3d52', 24, 29 + by, 8, 8); R(ctx, '#46d9ff', 33, 30 + by, 4, 6);   // camera at hip
    }
  }
  var PF = { idle: { cam: 'hip' }, aim: { cam: 'aim' }, flash: { cam: 'flash' }, swing: { cam: 'swing' }, hurt: { cam: 'hip', hurt: true, bob: 1 }, ko: { ko: true } };
  Object.keys(PF).forEach(function (name) {
    Px.canvas(scene, 'ph_' + name, 48, 54, function (ctx, w, h) { drawPhoto(ctx, PF[name]); OUT(ctx, w, h); });
  });
}
