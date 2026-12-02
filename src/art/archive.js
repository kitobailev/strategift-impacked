// Level 7 (Finance, Risk and Legal) art: a dim basement archive, the locked budget cabinet, risk registers, fine print.
function makeArchiveTextures(scene, interior) {
  var P = G.PAL;
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  var OUT = function (ctx, w, h) { Px.outline(ctx, w, h, P.outline); };

  interior('arch', { wall: '#4a3f35', ceil: '#1e1812', light: '#d8c890', wain: '#2e2620', wainHi: '#4a3e34', wainLo: '#1a1410', frame: '#5a4a38',
                     floorA: '#4e4a44', floorB: '#444039', skirt: '#1e1812', skirtHi: '#3a3028' });

  // a vignette to make the basement dim (drawn over the world, under the HUD)
  Px.canvas(scene, 'vignette', G.W, G.H, function (ctx, w, h) {
    var g = ctx.createRadialGradient(w * 0.5, h * 0.62, h * 0.30, w * 0.5, h * 0.62, w * 0.62);
    g.addColorStop(0, 'rgba(8,6,4,0)'); g.addColorStop(0.55, 'rgba(8,6,4,0.35)'); g.addColorStop(1, 'rgba(8,6,4,0.78)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  // ---- props ---------------------------------------------------------------------------------------
  Px.canvas(scene, 'shelf', 76, 80, function (ctx, w, h) {                    // shelves of dusty ledgers
    R(ctx, '#3a2a1a', 0, 0, w, h); R(ctx, '#2a1c10', 3, 3, w - 6, h - 6);
    var cols = ['#5a2a2a', '#2a4a3a', '#3a3a6a', '#6a4a2a', '#4a2a4a', '#6a6a4a'], r = Px.rng(8);
    for (var row = 0; row < 3; row++) {
      var y = 5 + row * 25, x = 5;
      while (x < w - 8) { var bw = 4 + Math.floor(r() * 4), bh = 16 + Math.floor(r() * 6); R(ctx, cols[Math.floor(r() * cols.length)], x, y + 22 - bh, bw, bh); R(ctx, 'rgba(255,255,255,0.12)', x, y + 22 - bh, 1, bh); x += bw + 1; }
      R(ctx, '#5a4028', 3, y + 22, w - 6, 3); R(ctx, 'rgba(200,190,170,0.18)', 3, y + 22, w - 6, 1);     // dust on the shelf
    }
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'ledgers', 28, 24, function (ctx, w, h) {                  // a stack of ledgers (jumpable)
    R(ctx, '#5a2a2a', 1, 14, 26, 9); R(ctx, '#f4ead0', 24, 15, 3, 7); R(ctx, '#2a4a3a', 3, 7, 22, 8); R(ctx, '#f4ead0', 22, 8, 3, 6); R(ctx, '#3a3a6a', 5, 1, 18, 7); R(ctx, '#f2c230', 8, 3, 8, 1);
    R(ctx, 'rgba(255,255,255,0.18)', 1, 14, 26, 1);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'ledgerboard', 132, 52, function (ctx, w, h) {
    R(ctx, '#5a4028', 0, 0, w, h); R(ctx, '#ecdcae', 3, 3, w - 6, h - 6); for (var y = 8; y < h - 4; y += 6) R(ctx, 'rgba(60,110,70,0.22)', 3, y, w - 6, 1);
    R(ctx, '#d8282f', 18, 3, 1, h - 6);
    OUT(ctx, w, h);
  });
  function cabinet(key, open) {
    Px.canvas(scene, key, 68, 74, function (ctx, w, h) {                       // the locked budget cabinet
      R(ctx, '#4a5568', 2, 2, 64, 70); R(ctx, '#6a7588', 2, 2, 64, 4); R(ctx, '#2e3748', 54, 2, 12, 70);
      if (!open) {
        R(ctx, '#3a4558', 6, 8, 26, 62); R(ctx, '#3a4558', 36, 8, 26, 62); R(ctx, '#1a2030', 33, 8, 2, 62);
        R(ctx, '#f2c230', 28, 36, 12, 12); R(ctx, '#c8a020', 28, 36, 12, 3); R(ctx, '#1a1020', 33, 41, 2, 4); R(ctx, '#f2c230', 30, 28, 8, 8); R(ctx, '#4a5568', 32, 30, 4, 6);   // padlock
        R(ctx, '#1a2030', 10, 14, 18, 12); R(ctx, '#46d9ff', 12, 16, 14, 8); R(ctx, '#0a2a4a', 14, 18, 10, 1); R(ctx, '#0a2a4a', 14, 21, 7, 1);
      } else {
        R(ctx, '#fff6a8', 8, 8, 52, 62); R(ctx, '#ffe24a', 12, 12, 44, 54);
        R(ctx, '#2f9e5b', 20, 24, 28, 22); R(ctx, '#ffffff', 28, 30, 4, 10); R(ctx, '#ffffff', 26, 33, 8, 2); R(ctx, '#ffffff', 36, 30, 5, 2);
        R(ctx, '#3a4558', 0, 6, 8, 64); R(ctx, '#3a4558', 60, 6, 8, 64);
      }
      R(ctx, '#e8323a', 4, 70, 60, 3);
      OUT(ctx, w, h);
    });
  }
  cabinet('budgetcab', false); cabinet('budgetcab_open', true);

  Px.canvas(scene, 'plan', 24, 28, function (ctx, w, h) {                    // Finance: the high-level plan, signed off
    R(ctx, '#f4f4f8', 1, 1, 22, 26); R(ctx, '#2f6a4a', 1, 1, 22, 5); R(ctx, '#ffffff', 3, 3, 8, 1);
    R(ctx, '#9aa0b0', 3, 9, 18, 1); R(ctx, '#9aa0b0', 3, 12, 18, 1); R(ctx, '#9aa0b0', 3, 15, 12, 1);
    R(ctx, '#1a1020', 4, 21, 2, 1); R(ctx, '#1a1020', 6, 20, 2, 1); R(ctx, '#1a1020', 8, 22, 2, 1); R(ctx, '#1a1020', 10, 20, 3, 1); R(ctx, '#1a1020', 13, 22, 2, 1);   // a signature
    Px.disc(ctx, 18, 21, 5, '#e8323a', '#8f1724'); R(ctx, '#ffffff', 16, 21, 2, 1); R(ctx, '#ffffff', 17, 22, 2, 1); R(ctx, '#ffffff', 19, 20, 2, 1);                // red approved seal
    OUT(ctx, w, h);
  });

  // ---- legal clause: a strip of fine print lying on the floor -------------------------------------------
  Px.canvas(scene, 'clause', 72, 22, function (ctx, w, h) {
    R(ctx, '#d8d0b8', 0, 2, w, 18); R(ctx, '#b0a888', 0, 18, w, 2); R(ctx, 'rgba(255,255,255,0.25)', 0, 2, w, 1);
    var r = Px.rng(13);
    for (var y = 5; y < 18; y += 3) { var x = 3; while (x < w - 6) { var wl = 2 + Math.floor(r() * 7); R(ctx, '#3a3428', x, y, wl, 1); x += wl + 2; } }
    R(ctx, '#d8282f', 3, 3, 3, 3); R(ctx, '#d8282f', 62, 12, 3, 3);                                                                              // asterisks*
    OUT(ctx, w, h);
  });

  // ---- risk registers: walking ledgers with a red/amber/green grid ---------------------------------------------
  function drawRegister(ctx, o) {
    var by = o.bob || 0, bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 }, c = '#5a2a2a', cd = '#3a1a1a', pg = '#f4ead0';
    if (o.ko) {
      R(ctx, c, 4, 38, 34, 12); R(ctx, cd, 4, 38, 5, 12); R(ctx, pg, 36, 40, 4, 8);
      R(ctx, '#e8323a', 14, 41, 5, 5); R(ctx, '#f2c230', 21, 41, 5, 5); R(ctx, '#2f9e5b', 28, 41, 5, 5);
      R(ctx, '#1a1020', 10, 43, 3, 1); R(ctx, '#1a1020', 11, 42, 1, 3);
      return;
    }
    R(ctx, cd, 14 + bk.dx, 42, 3, 6 - bk.up); R(ctx, '#1a1020', 12 + bk.dx, 48 - bk.up, 6, 4);
    R(ctx, cd, 25 + fr.dx, 42, 3, 6 - fr.up); R(ctx, '#1a1020', 24 + fr.dx, 48 - fr.up, 6, 4);
    R(ctx, c, 8, 12 + by, 26, 31 - by); R(ctx, cd, 8, 12 + by, 4, 31 - by); R(ctx, pg, 34, 14 + by, 2, 27 - by); R(ctx, '#7a3a3a', 12, 14 + by, 20, 11);
    if (o.hurt) { R(ctx, '#1a1020', 14, 17 + by, 5, 1); R(ctx, '#1a1020', 24, 17 + by, 5, 1); R(ctx, '#1a1020', 17, 22 + by, 9, 1); }
    else {
      R(ctx, '#ffffff', 14, 16 + by, 5, 4); R(ctx, '#ffffff', 24, 16 + by, 5, 4); R(ctx, '#e8323a', 16, 17 + by, 2, 3); R(ctx, '#e8323a', 24, 17 + by, 2, 3);
      R(ctx, '#1a1020', 13, 14 + by, 7, 2); R(ctx, '#1a1020', 23, 14 + by, 7, 2);
      R(ctx, '#1a1020', 16, 21 + by, 11, 3); R(ctx, '#ffffff', 17, 21 + by, 2, 2); R(ctx, '#ffffff', 21, 21 + by, 2, 2); R(ctx, '#ffffff', 25, 21 + by, 1, 2);
    }
    var rag = [['#e8323a', '#f2c230', '#2f9e5b'], ['#f2c230', '#e8323a', '#2f9e5b']];
    for (var rr = 0; rr < 2; rr++) for (var cc = 0; cc < 3; cc++) R(ctx, rag[rr][cc], 14 + cc * 7, 27 + by + rr * 7, 5, 5);
    if (o.arms === 'hold')      { R(ctx, c, 4, 28 + by, 5, 3); R(ctx, '#f2b88c', 2, 28 + by, 3, 3); R(ctx, c, 34, 28 + by, 5, 3); R(ctx, '#f2b88c', 38, 28 + by, 3, 3); }
    else if (o.arms === 'up')   { R(ctx, c, 5, 6, 3, 10); R(ctx, '#f2b88c', 5, 4, 3, 3); R(ctx, c, 35, 6, 3, 10); R(ctx, '#f2b88c', 35, 4, 3, 3); R(ctx, pg, 12, 0, 18, 4); R(ctx, '#e8323a', 14, 1, 6, 1); }
    else if (o.arms === 'slam') { R(ctx, c, 34, 30, 8, 4); R(ctx, pg, 40, 24, 6, 14); R(ctx, '#1a1020', 41, 27, 4, 1); R(ctx, '#1a1020', 41, 31, 4, 1); R(ctx, '#1a1020', 41, 35, 3, 1); }
  }
  var L = function (dx, up) { return { dx: dx, up: up }; };
  var RF = { idle: { arms: 'hold' }, walk0: { arms: 'hold', bk: L(-2, 0), fr: L(2, 2) }, walk1: { arms: 'hold', bk: L(2, 2), fr: L(-2, 0) },
             windup: { arms: 'up', bob: 1 }, swing: { arms: 'slam' }, hurt: { arms: 'hold', bob: 1, hurt: true }, ko: { ko: true } };
  Object.keys(RF).forEach(function (name) {
    Px.canvas(scene, 'rr_' + name, 48, 52, function (ctx, w, h) { drawRegister(ctx, RF[name]); OUT(ctx, w, h); });
  });
}
