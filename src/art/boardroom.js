// Level 8 art: the boardroom. A long table, an agenda board, and "Any Other Business" items.
function makeBoardroomTextures(scene, interior) {
  var P = G.PAL;
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  var OUT = function (ctx, w, h) { Px.outline(ctx, w, h, P.outline); };

  interior('board', { wall: '#46342c', ceil: '#1a120e', light: '#ffe9a8', wain: '#2e1c12', wainHi: '#52382a', wainLo: '#160e08', frame: '#c8a040',
                      floorA: '#6a2a3a', floorB: '#5e2434', skirt: '#1a120e', skirtHi: '#3a2a1e', carpet: true });

  // the table that stretches the whole width of the screen
  Px.canvas(scene, 'boardtable', G.W, 48, function (ctx, w, h) {
    var x;
    R(ctx, '#2a1a10', 0, 24, w, 24); R(ctx, '#1a0e08', 0, 36, w, 12);                       // underside / shadow
    R(ctx, '#7a4e30', 0, 6, w, 18); R(ctx, '#a07044', 0, 6, w, 3); R(ctx, '#5a3a22', 0, 20, w, 4);   // polished top + front edge
    for (x = 0; x < w; x += 40) R(ctx, 'rgba(255,255,255,0.10)', x + 6, 10, 18, 2);          // reflections
    for (x = 20; x < w; x += 88) {                                                          // papers, jugs, name plates, laptops
      R(ctx, '#f4f4f8', x, 4, 14, 8); R(ctx, '#9aa0b0', x + 2, 6, 10, 1); R(ctx, '#9aa0b0', x + 2, 8, 7, 1);
      R(ctx, '#8ec8e8', x + 30, 0, 7, 12); R(ctx, '#ffffff', x + 31, 1, 2, 7); R(ctx, '#f2c230', x + 52, 8, 12, 4); R(ctx, '#1a1020', x + 54, 9, 8, 1);
    }
    R(ctx, '#3a2414', 0, 44, w, 4);
    for (x = 8; x < w; x += 64) R(ctx, '#2a1a10', x, 24, 6, 20);                              // legs
    R(ctx, '#1a1020', 0, 47, w, 1);
  });

  // agenda board: white board with a frame; text is added by the level
  Px.canvas(scene, 'agendaboard', 158, 66, function (ctx, w, h) {
    R(ctx, '#c8a040', 0, 0, w, h); R(ctx, '#fafaff', 3, 3, w - 6, h - 6); R(ctx, '#d8282f', 3, 3, w - 6, 11); R(ctx, '#ffffff', 5, 5, 3, 7);
    OUT(ctx, w, h);
  });

  // wide answer pads for the objections (long labels), in three colours
  [['i', '#2f9e5b', '#1f6e3f'], ['c', '#2a6fd8', '#1a3a8a'], ['g', '#e08a2a', '#a85c14']].forEach(function (m) {
    Px.canvas(scene, 'matb_' + m[0], 164, 18, function (ctx, w, h) {
      R(ctx, m[2], 0, 0, w, h); R(ctx, m[1], 2, 2, w - 4, h - 4);
      for (var x = 2; x < w - 2; x += 4) R(ctx, 'rgba(255,255,255,0.14)', x, 2, 2, h - 4);
      R(ctx, '#ffffff', 0, 0, w, 1); R(ctx, '#ffffff', 0, h - 1, w, 1);
    });
  });

  // the PRESENT mat (gold)
  Px.canvas(scene, 'mat_present', 92, 18, function (ctx, w, h) {
    R(ctx, '#a07a10', 0, 0, w, h); R(ctx, '#f2c230', 2, 2, w - 4, h - 4);
    for (var x = 2; x < w - 2; x += 4) R(ctx, 'rgba(255,255,255,0.22)', x, 2, 2, h - 4);
    R(ctx, '#ffffff', 0, 0, w, 1); R(ctx, '#ffffff', 0, h - 1, w, 1);
  });

  // ---- the paper: a clean strategy paper, used as the clue icon -----------------------------------------
  Px.canvas(scene, 'paper', 22, 26, function (ctx, w, h) {
    R(ctx, '#f4f4f8', 1, 1, 20, 24); R(ctx, '#3a6fd8', 1, 1, 20, 6); R(ctx, '#ffffff', 3, 3, 8, 2);
    R(ctx, '#9aa0b0', 3, 10, 16, 1); R(ctx, '#9aa0b0', 3, 13, 16, 1); R(ctx, '#9aa0b0', 3, 16, 11, 1);
    R(ctx, '#2f9e5b', 12, 17, 8, 6); R(ctx, '#ffffff', 14, 20, 2, 1); R(ctx, '#ffffff', 15, 21, 3, 1);
    OUT(ctx, w, h);
  });

  // ---- "any other business": an agenda item that has come to life -----------------------------------------------------
  function drawAob(ctx, o) {
    var by = o.bob || 0, bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 }, paper = '#f4ead0', shade = '#d8cdb0';
    if (o.ko) {
      R(ctx, paper, 4, 38, 34, 12); R(ctx, '#d8282f', 4, 38, 6, 12); R(ctx, '#9a8a60', 14, 42, 14, 1); R(ctx, '#9a8a60', 14, 45, 10, 1);
      R(ctx, '#1a1020', 12, 41, 3, 1); R(ctx, '#1a1020', 13, 40, 1, 3); R(ctx, '#1a1020', 20, 41, 3, 1); R(ctx, '#1a1020', 21, 40, 1, 3);
      return;
    }
    R(ctx, '#3a3d52', 15 + bk.dx, 42, 3, 6 - bk.up); R(ctx, '#1a1020', 13 + bk.dx, 48 - bk.up, 6, 4);
    R(ctx, '#3a3d52', 26 + fr.dx, 42, 3, 6 - fr.up); R(ctx, '#1a1020', 25 + fr.dx, 48 - fr.up, 6, 4);
    R(ctx, paper, 9, 10 + by, 26, 33 - by); R(ctx, shade, 31, 10 + by, 4, 33 - by); R(ctx, '#d8282f', 9, 10 + by, 26, 8);
    // "AOB" in white
    R(ctx, '#fff', 12, 12 + by, 1, 4); R(ctx, '#fff', 15, 12 + by, 1, 4); R(ctx, '#fff', 12, 12 + by, 4, 1); R(ctx, '#fff', 12, 14 + by, 4, 1);
    R(ctx, '#fff', 18, 12 + by, 1, 4); R(ctx, '#fff', 21, 12 + by, 1, 4); R(ctx, '#fff', 18, 12 + by, 4, 1); R(ctx, '#fff', 18, 15 + by, 4, 1);
    R(ctx, '#fff', 24, 12 + by, 1, 4); R(ctx, '#fff', 24, 12 + by, 3, 1); R(ctx, '#fff', 24, 14 + by, 3, 1); R(ctx, '#fff', 24, 15 + by, 3, 1); R(ctx, '#fff', 27, 13 + by, 1, 1); R(ctx, '#fff', 27, 15 + by, 1, 1);
    if (o.hurt) { R(ctx, '#1a1020', 14, 22 + by, 5, 1); R(ctx, '#1a1020', 22, 22 + by, 5, 1); R(ctx, '#1a1020', 17, 28 + by, 9, 1); }
    else {
      R(ctx, '#ffffff', 13, 20 + by, 6, 5); R(ctx, '#ffffff', 23, 20 + by, 6, 5); R(ctx, '#e8323a', 16, 21 + by, 3, 3); R(ctx, '#e8323a', 23, 21 + by, 3, 3);
      R(ctx, '#1a1020', 12, 18 + by, 7, 2); R(ctx, '#1a1020', 23, 18 + by, 7, 2);
      R(ctx, '#1a1020', 16, 28 + by, 11, 3); R(ctx, '#ffffff', 17, 28 + by, 2, 2); R(ctx, '#ffffff', 21, 28 + by, 2, 2);
    }
    R(ctx, '#9a8a60', 13, 34 + by, 18, 1); R(ctx, '#9a8a60', 13, 37 + by, 14, 1); R(ctx, '#9aa0b8', 29, 7 + by, 3, 7);       // text lines + paperclip
    if (o.arms === 'hold')      { R(ctx, '#3a3d52', 5, 27 + by, 5, 2); R(ctx, '#3a3d52', 34, 27 + by, 5, 2); }
    else if (o.arms === 'up')   { R(ctx, '#3a3d52', 6, 8, 2, 14); R(ctx, '#3a3d52', 36, 8, 2, 14); R(ctx, '#ffffff', 11, 0, 22, 9); R(ctx, '#d8282f', 20, 2, 3, 4); R(ctx, '#d8282f', 20, 7, 3, 1); R(ctx, '#d8282f', 25, 2, 6, 1); }
    else if (o.arms === 'slam') { R(ctx, '#3a3d52', 34, 30, 8, 2); R(ctx, '#d8282f', 41, 24, 4, 14); R(ctx, '#ffffff', 42, 27, 2, 2); R(ctx, '#ffffff', 42, 31, 2, 2); }
  }
  var L = function (dx, up) { return { dx: dx, up: up }; };
  var AF = { idle: { arms: 'hold' }, walk0: { arms: 'hold', bk: L(-2, 0), fr: L(2, 2) }, walk1: { arms: 'hold', bk: L(2, 2), fr: L(-2, 0) },
             windup: { arms: 'up', bob: 1 }, swing: { arms: 'slam' }, hurt: { arms: 'hold', bob: 1, hurt: true }, ko: { ko: true } };
  Object.keys(AF).forEach(function (name) {
    Px.canvas(scene, 'aob_' + name, 48, 52, function (ctx, w, h) { drawAob(ctx, AF[name]); OUT(ctx, w, h); });
  });

  // the "any other business?" question bubble that rolls at you
  Px.canvas(scene, 'aobq', 26, 20, function (ctx, w, h) {
    R(ctx, '#ffffff', 1, 1, 24, 14); R(ctx, '#ffffff', 5, 15, 5, 4); R(ctx, '#ffffff', 4, 14, 4, 2);
    R(ctx, '#d8282f', 5, 4, 3, 3); R(ctx, '#d8282f', 8, 3, 4, 2); R(ctx, '#d8282f', 11, 4, 3, 5); R(ctx, '#d8282f', 9, 8, 3, 2); R(ctx, '#d8282f', 9, 11, 3, 2);
    R(ctx, '#1a1020', 16, 5, 6, 1); R(ctx, '#1a1020', 16, 8, 6, 1); R(ctx, '#1a1020', 16, 11, 4, 1);
    OUT(ctx, w, h);
  });
}
