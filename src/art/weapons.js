// Collectable weapons: strategy-team stationery as weapons of mass distraction.
// type 'melee' swings and hits everything in reach; 'beam' fires a ray down your lane. fx 'blast' adds sound-wave rings.
var WEAPONS = {
  spreadsheet: { name: 'SPREADSHEET',     tex: 'w_sheet',  uses: 10, dmg: 2, reach: 36, kb: 70,  dur: 0.30, start: 0.05, end: 0.17, type: 'melee' },
  scroll:      { name: 'STRATEGY SCROLL', tex: 'w_scroll', uses: 12, dmg: 2, reach: 48, kb: 90,  dur: 0.38, start: 0.08, end: 0.22, type: 'melee' },
  megaphone:   { name: 'MEGAPHONE',       tex: 'w_mega',   uses: 8,  dmg: 1, reach: 52, kb: 190, dur: 0.40, start: 0.08, end: 0.20, type: 'melee', fx: 'blast' },
  laser:       { name: 'LASER POINTER',   tex: 'w_laser',  uses: 14, dmg: 1, reach: 0,  kb: 30,  dur: 0.24, start: 0.04, end: 0.04, type: 'beam' },
  bedpan:      { name: 'BEDPAN',          tex: 'w_bedpan', uses: 9,  dmg: 2, reach: 34, kb: 100, dur: 0.30, start: 0.05, end: 0.17, type: 'melee' },
  stapler:     { name: 'STAPLER',         tex: 'w_stapler', uses: 12, dmg: 2, reach: 30, kb: 60,  dur: 0.26, start: 0.04, end: 0.14, type: 'melee' },
  keyboard:    { name: 'KEYBOARD',        tex: 'w_keyboard', uses: 10, dmg: 2, reach: 42, kb: 110, dur: 0.32, start: 0.06, end: 0.20, type: 'melee' },
  calculator:  { name: 'CALCULATOR',      tex: 'w_calc',   uses: 12, dmg: 2, reach: 30, kb: 70,  dur: 0.26, start: 0.04, end: 0.15, type: 'melee' },
  ledger:      { name: 'HEAVY LEDGER',    tex: 'w_ledger', uses: 8,  dmg: 3, reach: 34, kb: 150, dur: 0.44, start: 0.12, end: 0.26, type: 'melee' }
};

function makeWeaponTextures(scene) {
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  Px.canvas(scene, 'w_sheet', 24, 20, function (ctx, w, h) {          // a very large spreadsheet
    R(ctx, '#f4f4f4', 5, 0, 19, 20); R(ctx, '#2f9e5b', 5, 0, 19, 4);
    for (var x = 10; x < 24; x += 5) R(ctx, '#9aa0b0', x, 4, 1, 16);
    for (var y = 8; y < 20; y += 4) R(ctx, '#9aa0b0', 5, y, 19, 1);
    R(ctx, '#ffe9a8', 11, 9, 4, 3); R(ctx, '#e8323a', 16, 13, 4, 3); R(ctx, '#46d9ff', 7, 5, 3, 3);
    R(ctx, '#f2b88c', 0, 8, 6, 5);                                    // gripping hand
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_scroll', 38, 10, function (ctx, w, h) {         // rolled-up strategy document
    R(ctx, '#f4ead0', 3, 1, 32, 8); R(ctx, '#d8c8a0', 3, 6, 32, 3); R(ctx, '#fff', 4, 2, 30, 1);
    R(ctx, '#d8c8a0', 0, 2, 4, 6); R(ctx, '#d8c8a0', 34, 2, 4, 6); R(ctx, '#e8323a', 16, 0, 4, 10);
    R(ctx, '#f2b88c', 0, 3, 5, 4);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_mega', 28, 18, function (ctx, w, h) {          // megaphone
    for (var x = 4; x < 26; x++) {
      var half = 2 + Math.floor((x - 4) * 0.36);
      R(ctx, x % 8 < 4 ? '#e8323a' : '#f4f4f4', x, 7 - half, 1, half * 2 + 1);
    }
    R(ctx, '#2a2a3a', 0, 6, 5, 3); R(ctx, '#2a2a3a', 8, 12, 4, 6); R(ctx, '#f2b88c', 7, 14, 6, 4);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_laser', 18, 7, function (ctx, w, h) {           // laser pointer
    R(ctx, '#2a2a3a', 1, 2, 12, 3); R(ctx, '#9aa0b8', 1, 2, 12, 1); R(ctx, '#e8323a', 13, 2, 3, 3); R(ctx, '#ff9a9a', 15, 3, 1, 1);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_bedpan', 24, 16, function (ctx, w, h) {         // hospital-grade bedpan
    R(ctx, '#c8d0d8', 5, 3, 17, 10); R(ctx, '#e8eef2', 5, 3, 17, 3); R(ctx, '#9aa4b0', 5, 10, 17, 3); R(ctx, '#9aa4b0', 20, 5, 4, 5);
    R(ctx, '#7a8590', 8, 7, 8, 2); R(ctx, '#f2b88c', 0, 6, 6, 5);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_stapler', 26, 14, function (ctx, w, h) {        // industrial stapler
    R(ctx, '#d8282f', 5, 6, 20, 6); R(ctx, '#ff6a6a', 5, 6, 20, 2); R(ctx, '#2a2a3a', 5, 12, 20, 2); R(ctx, '#9aa0b8', 9, 3, 15, 4); R(ctx, '#c8d0e0', 9, 3, 15, 1);
    R(ctx, '#f2b88c', 0, 6, 6, 5);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_keyboard', 38, 14, function (ctx, w, h) {       // a whole keyboard
    R(ctx, '#2a2e3a', 5, 3, 32, 10); R(ctx, '#3a4050', 5, 3, 32, 2);
    for (var kx = 7; kx < 35; kx += 3) { R(ctx, '#c8d0e0', kx, 6, 2, 2); R(ctx, '#c8d0e0', kx, 9, 2, 2); }
    R(ctx, '#c8d0e0', 12, 12, 14, 1); R(ctx, '#46d9ff', 33, 4, 2, 1);
    R(ctx, '#f2b88c', 0, 6, 6, 5);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_calc', 22, 18, function (ctx, w, h) {           // calculator
    R(ctx, '#2a2e3a', 5, 1, 16, 16); R(ctx, '#8ec8e8', 7, 3, 12, 4); R(ctx, '#2f4a3a', 8, 4, 10, 2);
    for (var cy = 9; cy < 16; cy += 3) for (var cx = 7; cx < 20; cx += 4) R(ctx, cx === 19 ? '#e8323a' : '#c8d0e0', cx, cy, 3, 2);
    R(ctx, '#f2b88c', 0, 8, 6, 5);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'w_ledger', 28, 22, function (ctx, w, h) {         // a very heavy ledger
    R(ctx, '#5a2a2a', 6, 1, 21, 20); R(ctx, '#3a1a1a', 6, 1, 4, 20); R(ctx, '#f4ead0', 25, 3, 2, 16); R(ctx, '#f2c230', 12, 6, 10, 2); R(ctx, '#f2c230', 12, 10, 8, 1);
    R(ctx, '#f2b88c', 0, 8, 7, 6);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'ring', 26, 12, function (ctx, w, h) {             // sound-wave / target ring
    for (var a = 0; a < 64; a++) {
      var t = a / 64 * Math.PI * 2;
      R(ctx, '#ffffff', Math.round(13 + Math.cos(t) * 12), Math.round(6 + Math.sin(t) * 5), 1, 1);
    }
  });
}
