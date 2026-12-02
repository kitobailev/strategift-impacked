// Level 3 (Research) art + the clue icons used by levels 1-3. All drawn in code.
function makeLabTextures(scene) {
  var P = G.PAL;
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  var OUT = function (ctx, w, h) { Px.outline(ctx, w, h, P.outline); };

  // ---- clue icons -------------------------------------------------------------------------------
  Px.canvas(scene, 'wand', 26, 26, function (ctx, w, h) {                     // Retail: the magic wand that solves all our challenges
    var i;
    for (i = 0; i < 15; i++) { R(ctx, i < 8 ? '#1a1020' : '#f4f4f4', 3 + i, 21 - i, 3, 3); R(ctx, '#7a809c', 4 + i, 22 - i, 1, 1); }   // black and white shaft
    R(ctx, '#ffe24a', 19, 1, 3, 9); R(ctx, '#ffe24a', 16, 4, 9, 3); R(ctx, '#ffe24a', 17, 2, 7, 7); R(ctx, '#ffffff', 20, 4, 1, 3);      // gold star
    R(ctx, '#ffffff', 3, 4, 1, 1); R(ctx, '#ffffff', 2, 5, 3, 1); R(ctx, '#ffffff', 3, 6, 1, 1);                                          // sparkles
    R(ctx, '#46d9ff', 22, 15, 1, 1); R(ctx, '#46d9ff', 21, 16, 3, 1); R(ctx, '#46d9ff', 22, 17, 1, 1);
    R(ctx, '#ff9ac8', 7, 11, 1, 1); R(ctx, '#ff9ac8', 6, 12, 3, 1); R(ctx, '#ff9ac8', 7, 13, 1, 1);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'phonenum', 22, 28, function (ctx, w, h) {                 // Marketing: the wealthy philanthropist's phone number
    R(ctx, '#2a2e3a', 2, 1, 18, 26); R(ctx, '#4a5068', 2, 1, 18, 2); R(ctx, '#8ec8e8', 4, 5, 14, 15); R(ctx, '#1a1020', 5, 7, 12, 3);
    R(ctx, '#ffffff', 6, 8, 1, 1); R(ctx, '#ffffff', 8, 8, 1, 1); R(ctx, '#ffffff', 10, 8, 1, 1); R(ctx, '#ffffff', 12, 8, 1, 1); R(ctx, '#ffffff', 14, 8, 1, 1);   // digits
    R(ctx, '#3a6fd8', 5, 12, 4, 3); R(ctx, '#3a6fd8', 9, 12, 4, 3); R(ctx, '#3a6fd8', 13, 12, 4, 3); R(ctx, '#3a6fd8', 5, 16, 4, 3); R(ctx, '#3a6fd8', 9, 16, 4, 3); R(ctx, '#3a6fd8', 13, 16, 4, 3);
    R(ctx, '#c8d0e0', 8, 22, 6, 3);
    Px.disc(ctx, 17, 24, 4, '#ffe24a', '#c8a020'); R(ctx, '#7a5a10', 16, 22, 1, 4); R(ctx, '#7a5a10', 15, 23, 3, 1);                                         // a gold coin
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'cure', 22, 28, function (ctx, w, h) {                     // Research: the cure for heart disease
    R(ctx, '#a85c34', 8, 0, 6, 3); R(ctx, '#d8e8f2', 8, 3, 6, 6); R(ctx, '#d8e8f2', 3, 9, 16, 17); R(ctx, '#b8d0e0', 16, 9, 3, 17);
    R(ctx, '#e8323a', 4, 14, 14, 11); R(ctx, '#ff8a8a', 5, 14, 12, 1);                                                                                     // red elixir
    R(ctx, '#ffffff', 7, 17, 3, 2); R(ctx, '#ffffff', 12, 17, 3, 2); R(ctx, '#ffffff', 6, 18, 10, 3); R(ctx, '#ffffff', 8, 21, 6, 1); R(ctx, '#ffffff', 10, 22, 2, 1);   // a heart
    R(ctx, '#ffe24a', 1, 3, 1, 1); R(ctx, '#ffe24a', 0, 4, 3, 1); R(ctx, '#ffe24a', 1, 5, 1, 1);
    OUT(ctx, w, h);
  });

  // ---- lab interior -----------------------------------------------------------------------------
  Px.canvas(scene, 'wall_lab', 96, 142, function (ctx, w, h) {                // wall with real see-through windows
    R(ctx, '#d6e6e8', 0, 0, w, h);
    for (var y = 14; y < 98; y += 12) R(ctx, 'rgba(0,0,0,0.07)', 0, y, w, 1);
    for (var x = 0; x < w; x += 12) R(ctx, 'rgba(0,0,0,0.05)', x, 14, 1, 84);
    R(ctx, '#7a8a94', 0, 0, w, 12); R(ctx, '#fffbe8', 14, 8, 68, 3); R(ctx, '#b8c4cc', 0, 12, w, 2);        // ceiling + strip light
    R(ctx, '#2f8a8a', 0, 98, w, 44); R(ctx, '#3aa0a0', 0, 98, w, 3); R(ctx, '#1f6a6a', 0, 138, w, 4);       // teal wainscot
    for (var i = 4; i < w; i += 16) R(ctx, 'rgba(255,255,255,0.12)', i, 102, 2, 34);
    R(ctx, '#e8eef0', 26, 20, 44, 56); R(ctx, '#8a98a0', 26, 20, 44, 2);                                      // window frame
    ctx.clearRect(29, 23, 38, 50);                                                                            // the glass: transparent
    R(ctx, '#e8eef0', 46, 23, 3, 50); R(ctx, '#e8eef0', 29, 46, 38, 3); R(ctx, '#c4d0d6', 24, 74, 48, 4);
  });

  Px.canvas(scene, 'ground_lab', 64, G.H - G.HORIZON, function (ctx, w, h) {
    R(ctx, '#3a5a5e', 0, 0, w, 5); R(ctx, '#5a8084', 0, 5, w, 2); R(ctx, '#2a4044', 0, 7, w, 1);              // skirting
    for (var y = 8, row = 0; y < h; y += 14, row++) for (var x = 0; x < w; x += 16) {
      var on = ((x / 16 + row) & 1) === 0;
      R(ctx, on ? '#dfe6ea' : '#c2ccd2', x, y, 16, 14);
      R(ctx, 'rgba(255,255,255,0.35)', x, y, 16, 1); R(ctx, 'rgba(0,0,0,0.12)', x, y + 13, 16, 1);
    }
    for (var yy = h - 16; yy < h; yy++) for (var xx = 0; xx < w; xx++) if (((xx + yy) & 1) === 0) R(ctx, 'rgba(20,40,50,0.10)', xx, yy, 1, 1);
  });

  Px.canvas(scene, 'bench1', 64, 36, function (ctx, w, h) {                   // bench with beakers
    R(ctx, '#9aa4b0', 0, 14, w, 5); R(ctx, '#c8d2dc', 0, 14, w, 1);
    R(ctx, '#5a6a78', 2, 19, w - 4, 16); R(ctx, '#46586a', 4, 22, 26, 11); R(ctx, '#46586a', 34, 22, 26, 11); R(ctx, '#c8d0e0', 15, 26, 4, 2); R(ctx, '#c8d0e0', 45, 26, 4, 2);
    R(ctx, '#7dff7a', 8, 5, 6, 9); R(ctx, '#e8e8f0', 8, 3, 6, 2); R(ctx, '#ff6ac8', 20, 8, 5, 6); R(ctx, '#46d9ff', 30, 2, 7, 12); R(ctx, '#e8e8f0', 31, 0, 5, 2);
    R(ctx, '#f2c230', 46, 6, 8, 8); R(ctx, '#e8e8f0', 47, 4, 6, 2);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'bench2', 64, 40, function (ctx, w, h) {                   // bench with microscope
    R(ctx, '#9aa4b0', 0, 18, w, 5); R(ctx, '#c8d2dc', 0, 18, w, 1);
    R(ctx, '#5a6a78', 2, 23, w - 4, 16);
    R(ctx, '#e8e8f0', 10, 14, 14, 4); R(ctx, '#e8e8f0', 14, 4, 4, 11); R(ctx, '#e8e8f0', 12, 2, 10, 4); R(ctx, '#1a1020', 11, 0, 4, 3);
    R(ctx, '#e8e8f0', 40, 8, 16, 10); R(ctx, '#e8323a', 42, 10, 4, 3); R(ctx, '#46d9ff', 48, 10, 6, 5); R(ctx, '#1a1020', 40, 14, 16, 1);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'fridge', 26, 56, function (ctx, w, h) {
    R(ctx, '#e8eef0', 1, 1, 24, 54); R(ctx, '#c4d0d6', 20, 1, 5, 54); R(ctx, '#9aa4b0', 1, 22, 24, 2);
    R(ctx, '#46586a', 17, 8, 2, 10); R(ctx, '#46586a', 17, 30, 2, 12); R(ctx, '#46d9ff', 4, 5, 8, 5); R(ctx, '#ff6ac8', 5, 28, 6, 4);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'whiteboard', 132, 52, function (ctx, w, h) {
    R(ctx, '#7a8a94', 0, 0, w, h); R(ctx, '#fafaff', 3, 3, w - 6, h - 9); R(ctx, '#c4d0d6', 3, h - 5, w - 6, 3);
    R(ctx, '#e8323a', 12, h - 6, 10, 2); R(ctx, '#3a6fd8', 30, h - 6, 10, 2);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'desk', 132, 40, function (ctx, w, h) {                    // ethics committee desk
    R(ctx, '#5a3a22', 0, 10, w, 30); R(ctx, '#7a5232', 0, 8, w, 5); R(ctx, '#3a2414', 4, 16, w - 8, 22);
    R(ctx, '#f4f4f4', 12, 2, 18, 8); R(ctx, '#f4f4f4', 40, 3, 14, 7); R(ctx, '#9aa0b0', 14, 4, 12, 1); R(ctx, '#9aa0b0', 14, 6, 9, 1);
    R(ctx, '#f2c230', 84, 4, 20, 5); R(ctx, '#1a1020', 86, 5, 16, 1);
    OUT(ctx, w, h);
  });

  // ---- scientists (same frame names as the delivery men, so they share the DeliveryMan AI) ----------
  function drawSci(ctx, o, C) {
    var by = o.bob || 0, bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 };
    var board = '#8a5a3a', paper = '#f8f8fc', line = '#9aa0b0';
    function clip(x, y, wd, ht) {
      R(ctx, board, x, y, wd, ht); R(ctx, paper, x + 1, y + 2, wd - 2, ht - 3);
      for (var yy = y + 4; yy < y + ht - 2; yy += 3) R(ctx, line, x + 2, yy, wd - 5, 1);
      R(ctx, '#c8d0e0', x + Math.floor(wd / 2) - 2, y - 1, 4, 3);
    }
    if (o.ko) {
      R(ctx, C.pants, 24, 44, 12, 6); R(ctx, '#1a1020', 36, 44, 6, 6);
      R(ctx, C.coat, 8, 42, 18, 9); R(ctx, C.coatD, 8, 48, 18, 3);
      R(ctx, C.skin, 2, 42, 9, 9); R(ctx, C.hair, 2, 40, 9, 3); R(ctx, '#1a1020', 5, 46, 3, 1); R(ctx, '#1a1020', 6, 45, 1, 3);
      R(ctx, board, 28, 38, 10, 8); R(ctx, paper, 29, 39, 8, 6);
      return;
    }
    R(ctx, C.pants, 14 + bk.dx, 40, 4, 8 - bk.up); R(ctx, '#1a1020', 13 + bk.dx, 48 - bk.up, 6, 4);
    R(ctx, C.pants, 19 + fr.dx, 40, 4, 8 - fr.up); R(ctx, '#1a1020', 19 + fr.dx, 48 - fr.up, 6, 4);
    R(ctx, C.coat, 11, 26 + by, 14, 17 - by); R(ctx, C.coatD, 21, 26 + by, 4, 17 - by); R(ctx, C.coatD, 17, 34 + by, 1, 9);      // lab coat
    R(ctx, '#2f8a8a', 15, 27 + by, 6, 4);                                                                                         // shirt
    if (C.bow) R(ctx, '#e8323a', 16, 27 + by, 4, 2);
    R(ctx, C.skin, 14, 16 + by, 9, 10); R(ctx, C.skinD, 21, 16 + by, 2, 10);
    R(ctx, C.hair, 13, 13 + by, 11, 4); R(ctx, C.hair, 13, 16 + by, 2, 5);
    if (o.hurt) { R(ctx, P.dark, 18, 20 + by, 3, 1); R(ctx, P.dark, 19, 23 + by, 2, 2); }
    else { R(ctx, '#1a1020', 16, 19 + by, 3, 3); R(ctx, '#1a1020', 20, 19 + by, 3, 3); R(ctx, '#8ec8e8', 17, 20 + by, 1, 1); R(ctx, '#8ec8e8', 21, 20 + by, 1, 1); R(ctx, '#1a1020', 19, 20 + by, 1, 1); R(ctx, P.dark, 19, 24 + by, 3, 1); }
    if (o.arms === 'hold') { R(ctx, C.coat, 20, 30 + by, 5, 4); R(ctx, C.skin, 23, 33 + by, 3, 2); clip(24, 27 + by, 11, 15); }
    else if (o.arms === 'up') { R(ctx, C.coat, 11, 13, 3, 14); R(ctx, C.coat, 22, 13, 3, 14); R(ctx, C.skin, 11, 11, 3, 3); R(ctx, C.skin, 22, 11, 3, 3); clip(8, 0, 18, 12); }
    else if (o.arms === 'slam') { R(ctx, C.coat, 22, 31, 6, 4); R(ctx, C.skin, 26, 34, 3, 3); clip(27, 31, 13, 16); }
    else { R(ctx, C.coat, 7, 28, 6, 3); R(ctx, C.coat, 24, 28, 6, 3); R(ctx, C.skin, 5, 27, 3, 4); R(ctx, C.skin, 29, 27, 3, 4); }
  }
  var L = function (dx, up) { return { dx: dx, up: up }; };
  var SF = {
    idle: { arms: 'hold' }, walk0: { arms: 'hold', bk: L(-2, 0), fr: L(2, 2) }, walk1: { arms: 'hold', bk: L(2, 2), fr: L(-2, 0) },
    windup: { arms: 'up', bob: 1 }, swing: { arms: 'slam', fr: L(3, 0), bk: L(-3, 0) }, hurt: { arms: 'none', bob: 1, hurt: true }, ko: { ko: true }
  };
  var SC = {
    sc_: { coat: '#f4f4f8', coatD: '#c8ccd8', pants: '#3a4a6a', skin: P.skin, skinD: P.skinD, hair: '#5a3a22' },
    ss_: { coat: '#e8e0d0', coatD: '#b8b0a0', pants: '#2a2a3a', skin: '#e8b090', skinD: '#c08868', hair: '#d0d0d8', bow: true }
  };
  Object.keys(SC).forEach(function (pre) {
    Object.keys(SF).forEach(function (name) {
      Px.canvas(scene, pre + name, 44, 52, function (ctx, w, h) { drawSci(ctx, SF[name], SC[pre]); OUT(ctx, w, h); });
    });
  });
}
