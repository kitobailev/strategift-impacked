// Levels 4-6 art: hospital corridor, HR office, tech floor; staff, spam filters, the dashboard, the execs. All code-drawn.
function makeOfficeTextures(scene) {
  var P = G.PAL;
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  var OUT = function (ctx, w, h) { Px.outline(ctx, w, h, P.outline); };

  // ---- interiors: a wall with see-through windows (so the parallax shows) + a floor -------------------
  function interior(id, c) {
    Px.canvas(scene, 'wall_' + id, 96, 142, function (ctx, w, h) {
      var i;
      R(ctx, c.wall, 0, 0, w, h);
      for (i = 14; i < 98; i += 12) R(ctx, 'rgba(0,0,0,0.07)', 0, i, w, 1);
      for (i = 0; i < w; i += 12) R(ctx, 'rgba(0,0,0,0.05)', i, 14, 1, 84);
      R(ctx, c.ceil, 0, 0, w, 12); R(ctx, c.light, 14, 8, 68, 3); R(ctx, 'rgba(0,0,0,0.2)', 0, 12, w, 2);
      R(ctx, c.wain, 0, 98, w, 44); R(ctx, c.wainHi, 0, 98, w, 3); R(ctx, c.wainLo, 0, 138, w, 4);
      for (i = 4; i < w; i += 16) R(ctx, 'rgba(255,255,255,0.10)', i, 102, 2, 34);
      R(ctx, c.frame, 26, 20, 44, 56); R(ctx, 'rgba(0,0,0,0.25)', 26, 20, 44, 2);
      ctx.clearRect(29, 23, 38, 50);
      R(ctx, c.frame, 46, 23, 3, 50); R(ctx, c.frame, 29, 46, 38, 3); R(ctx, c.frame, 24, 74, 48, 4);
    });
    Px.canvas(scene, 'ground_' + id, 64, G.H - G.HORIZON, function (ctx, w, h) {
      var x, y, row, r = Px.rng(id.length * 31);
      R(ctx, c.skirt, 0, 0, w, 5); R(ctx, c.skirtHi, 0, 5, w, 2); R(ctx, 'rgba(0,0,0,0.3)', 0, 7, w, 1);
      for (y = 8, row = 0; y < h; y += 14, row++) for (x = 0; x < w; x += 16) {
        R(ctx, ((x / 16 + row) & 1) === 0 ? c.floorA : c.floorB, x, y, 16, 14);
        if (!c.carpet) { R(ctx, 'rgba(255,255,255,0.28)', x, y, 16, 1); R(ctx, 'rgba(0,0,0,0.14)', x, y + 13, 16, 1); }
      }
      if (c.carpet) for (var i = 0; i < 90; i++) R(ctx, r() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)', Math.floor(r() * w), 8 + Math.floor(r() * (h - 8)), 2, 1);
      if (c.stripe) { R(ctx, c.stripe, 0, 44, w, 3); R(ctx, 'rgba(255,255,255,0.35)', 0, 44, w, 1); }
      for (y = h - 16; y < h; y++) for (x = 0; x < w; x++) if (((x + y) & 1) === 0) R(ctx, 'rgba(10,20,30,0.10)', x, y, 1, 1);
    });
  }
  interior('hosp', { wall: '#dff0e8', ceil: '#8aa4a0', light: '#f4fff0', wain: '#3aa87a', wainHi: '#58c898', wainLo: '#237a56', frame: '#eef6f0',
                     floorA: '#d8e4dc', floorB: '#c4d4ca', skirt: '#5a7a6e', skirtHi: '#7a9a8e', stripe: '#2f9e6b' });
  interior('hr',   { wall: '#e8e0d0', ceil: '#7a746a', light: '#fffbe8', wain: '#5a6aa8', wainHi: '#7a8ac8', wainLo: '#3a4a88', frame: '#f4efe4',
                     floorA: '#6a7288', floorB: '#626a80', skirt: '#2a3048', skirtHi: '#3a4260', carpet: true });
  interior('tech', { wall: '#2a3040', ceil: '#14182a', light: '#46d9ff', wain: '#1a2030', wainHi: '#2a3448', wainLo: '#0e1220', frame: '#3a4560',
                     floorA: '#2c3446', floorB: '#262e3e', skirt: '#0e1220', skirtHi: '#1a2236', stripe: '#46d9ff' });
  makeOfficeTextures.interior = interior;                      // the archive (level 7) builds its basement with the same generator

  // wide pads for the technology puzzle (long labels)
  [['i', '#2f9e5b', '#1f6e3f'], ['c', '#2a6fd8', '#1a3a8a'], ['g', '#e08a2a', '#a85c14']].forEach(function (m) {
    Px.canvas(scene, 'matw_' + m[0], 132, 18, function (ctx, w, h) {
      R(ctx, m[2], 0, 0, w, h); R(ctx, m[1], 2, 2, w - 4, h - 4);
      for (var x = 2; x < w - 2; x += 4) R(ctx, 'rgba(255,255,255,0.14)', x, 2, 2, h - 4);
      R(ctx, '#ffffff', 0, 0, w, 1); R(ctx, '#ffffff', 0, h - 1, w, 1);
    });
  });

  // ---- hospital props ---------------------------------------------------------------------------
  Px.canvas(scene, 'ward_door', 44, 70, function (ctx, w, h) {
    R(ctx, '#e8f0ee', 0, 0, w, h); R(ctx, '#9ab4ac', 3, 3, 38, 67); R(ctx, '#c8dcd4', 5, 5, 34, 65);
    R(ctx, '#8ec8e8', 12, 10, 20, 20); R(ctx, 'rgba(255,255,255,0.3)', 14, 12, 4, 16); R(ctx, '#7a9a90', 5, 38, 34, 2);
    R(ctx, '#9aa4b0', 33, 44, 4, 8); R(ctx, '#e8323a', 18, 54, 8, 8); R(ctx, '#ffffff', 21, 55, 2, 6); R(ctx, '#ffffff', 19, 57, 6, 2);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'gurney', 48, 24, function (ctx, w, h) {
    R(ctx, '#c8d4dc', 4, 5, 40, 8); R(ctx, '#f4f8fa', 5, 4, 38, 4); R(ctx, '#8ec8e8', 28, 3, 14, 4); R(ctx, '#7a8590', 6, 13, 36, 2);
    R(ctx, '#5a6672', 8, 15, 2, 7); R(ctx, '#5a6672', 38, 15, 2, 7); R(ctx, '#1a1020', 6, 21, 6, 3); R(ctx, '#1a1020', 36, 21, 6, 3);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'wheelchair', 30, 28, function (ctx, w, h) {
    R(ctx, '#3a4a5a', 6, 4, 3, 14); R(ctx, '#3a4a5a', 6, 14, 16, 3); R(ctx, '#6a7a8a', 9, 8, 10, 6);
    Px.disc(ctx, 11, 20, 7, '#4a5a6a', '#2a3a4a'); R(ctx, '#9aa4b0', 10, 19, 2, 2); R(ctx, '#2a3a4a', 20, 21, 6, 5);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'ivstand', 16, 52, function (ctx, w, h) {
    R(ctx, '#9aa4b0', 7, 4, 2, 44); R(ctx, '#7a8590', 2, 48, 12, 3); R(ctx, '#9aa4b0', 2, 4, 12, 2);
    R(ctx, '#cfe8f4', 3, 6, 4, 12); R(ctx, '#46d9ff', 3, 11, 4, 7); R(ctx, '#e8323a', 9, 6, 4, 10);
    OUT(ctx, w, h);
  });

  // ---- HR office props --------------------------------------------------------------------------
  Px.canvas(scene, 'hrdesk', 68, 38, function (ctx, w, h) {
    R(ctx, '#9a7a5a', 0, 18, w, 5); R(ctx, '#b89870', 0, 18, w, 1); R(ctx, '#6a4a32', 2, 23, w - 4, 15);
    R(ctx, '#2a2e3a', 14, 4, 22, 14); R(ctx, '#46a0d8', 16, 6, 18, 10); R(ctx, '#9aa0b0', 22, 17, 6, 2);
    R(ctx, '#f4f4f4', 44, 11, 14, 7); R(ctx, '#9aa0b0', 46, 13, 10, 1); R(ctx, '#f2e030', 40, 8, 6, 6);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'cabinet', 28, 40, function (ctx, w, h) {
    R(ctx, '#9aa4b4', 1, 1, 26, 38); R(ctx, '#7a8494', 20, 1, 7, 38);
    for (var y = 3; y < 36; y += 12) { R(ctx, '#6a7484', 3, y, 22, 10); R(ctx, '#c8d0e0', 11, y + 4, 6, 2); }
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'portal', 112, 88, function (ctx, w, h) {                 // the self-service portal kiosk
    R(ctx, '#3a3d52', 6, 0, 100, 66); R(ctx, '#5a5f78', 6, 0, 100, 3); R(ctx, '#1a1e2e', 11, 6, 90, 54);
    R(ctx, '#e8323a', 12, 62, 8, 2); R(ctx, '#f2c230', 24, 62, 8, 2);
    R(ctx, '#5a5f78', 46, 66, 20, 10); R(ctx, '#3a3d52', 30, 76, 52, 8); R(ctx, '#7a8098', 30, 76, 52, 2);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'plant', 22, 34, function (ctx, w, h) {
    R(ctx, '#8a4a2a', 5, 22, 12, 11); R(ctx, '#a85c34', 4, 21, 14, 3);
    R(ctx, '#2f9e5b', 3, 6, 6, 16); R(ctx, '#1f7a3f', 9, 2, 6, 20); R(ctx, '#2fa856', 13, 8, 6, 14);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'noticeboard', 132, 52, function (ctx, w, h) {            // cork-and-sticky-note board
    R(ctx, '#7a5232', 0, 0, w, h); R(ctx, '#fff6a8', 3, 3, w - 6, h - 6); R(ctx, 'rgba(0,0,0,0.12)', 3, h - 7, w - 6, 4);
    R(ctx, '#e8323a', w / 2 - 2, 1, 4, 5);
    OUT(ctx, w, h);
  });

  // ---- tech floor props -------------------------------------------------------------------------
  Px.canvas(scene, 'rack', 38, 74, function (ctx, w, h) {
    R(ctx, '#1a1e2c', 1, 1, 36, 72); R(ctx, '#2a3042', 3, 3, 32, 68);
    for (var y = 6; y < 66; y += 10) {
      R(ctx, '#3a4258', 4, y, 30, 8);
      R(ctx, '#7dff7a', 6, y + 3, 2, 2); R(ctx, (y / 10) % 2 ? '#ffb02e' : '#46d9ff', 10, y + 3, 2, 2); R(ctx, '#0e1220', 16, y + 2, 16, 4);
    }
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'techdesk', 68, 40, function (ctx, w, h) {
    R(ctx, '#4a5068', 0, 20, w, 5); R(ctx, '#6a7088', 0, 20, w, 1); R(ctx, '#2e3346', 2, 25, w - 4, 15);
    R(ctx, '#1a1e2c', 8, 4, 24, 16); R(ctx, '#46d9ff', 10, 6, 20, 12); R(ctx, '#1a1e2c', 34, 4, 24, 16); R(ctx, '#7dff7a', 36, 6, 20, 12);
    R(ctx, '#0e1220', 12, 9, 12, 1); R(ctx, '#0e1220', 12, 12, 8, 1); R(ctx, '#0e1220', 38, 9, 14, 1); R(ctx, '#0e1220', 38, 12, 9, 1);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'servercab', 30, 28, function (ctx, w, h) {              // short crate-like server box (jumpable)
    R(ctx, '#3a4258', 1, 1, 28, 26); R(ctx, '#2a3042', 20, 1, 9, 26); R(ctx, '#7dff7a', 5, 6, 2, 2); R(ctx, '#46d9ff', 9, 6, 2, 2); R(ctx, '#0e1220', 5, 12, 14, 3); R(ctx, '#0e1220', 5, 18, 14, 3);
    OUT(ctx, w, h);
  });

  // ---- staff (frames: idle walk0 walk1 windup swing hurt ko) ----------------------------------------
  function cargo(ctx, type, mode, by) {
    var r = function (c, x, y, w, h) { R(ctx, c, x, y, w, h); };
    if (mode === 'hold') {
      if (type === 'pen')    { r('#3a3d52', 24, 32 + by, 8, 10); r('#8ec8e8', 25, 33 + by, 6, 8); r('#e8323a', 30, 26 + by, 2, 12); r('#1a1020', 30, 38 + by, 2, 1); }
      if (type === 'folder') { r('#3a6fd8', 24, 27 + by, 11, 15); r('#f4f4f4', 25, 29 + by, 9, 12); r('#2a4a98', 24, 27 + by, 11, 2); }
      if (type === 'remote') { r('#1a1a2a', 25, 30 + by, 3, 8); r('#e8323a', 26, 31 + by, 1, 1); }
      if (type === 'button') { r('#9aa0b8', 24, 34 + by, 10, 7); r('#e8323a', 25, 31 + by, 8, 4); r('#ffffff', 27, 32 + by, 2, 1); }
      if (type === 'phone')  { r('#1a1a2a', 25, 29 + by, 4, 8); r('#46d9ff', 26, 30 + by, 2, 5); }
    } else if (mode === 'up') {
      if (type === 'pen')    { r('#e8323a', 15, 0, 3, 13); r('#1a1020', 15, 12, 3, 1); r('#3a3d52', 20, 3, 8, 9); }
      if (type === 'folder') { r('#3a6fd8', 8, 0, 18, 12); r('#f4f4f4', 10, 2, 14, 9); }
      if (type === 'remote') { r('#1a1a2a', 16, 1, 3, 10); r('#e8323a', 17, 2, 1, 1); r('#46d9ff', 13, 0, 9, 1); }
      if (type === 'button') { r('#9aa0b8', 9, 6, 18, 7); r('#e8323a', 11, 1, 14, 6); r('#ffffff', 16, 3, 4, 1); }
      if (type === 'phone')  { r('#1a1a2a', 15, 1, 5, 11); r('#46d9ff', 16, 2, 3, 8); }
    } else {
      if (type === 'pen')    { r('#e8323a', 26, 36, 16, 3); r('#1a1020', 41, 36, 2, 3); }
      if (type === 'folder') { r('#3a6fd8', 27, 31, 13, 16); r('#f4f4f4', 28, 33, 11, 12); }
      if (type === 'remote') { r('#1a1a2a', 28, 34, 8, 3); r('#46d9ff', 36, 33, 6, 5); r('#ffffff', 40, 34, 3, 3); }
      if (type === 'button') { r('#9aa0b8', 27, 36, 14, 10); r('#e8323a', 28, 32, 12, 5); }
      if (type === 'phone')  { r('#1a1a2a', 28, 32, 5, 10); r('#46d9ff', 29, 33, 3, 8); }
    }
  }
  function drawStaff(ctx, o, C) {
    var by = o.bob || 0, bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 };
    if (o.ko) {
      R(ctx, C.pants, 24, 44, 12, 6); R(ctx, '#1a1020', 36, 44, 6, 6);
      R(ctx, C.top, 8, 42, 18, 9); R(ctx, C.topD, 8, 48, 18, 3);
      R(ctx, C.skin, 2, 42, 9, 9); R(ctx, C.hair, 2, 40, 9, 3); R(ctx, '#1a1020', 5, 46, 3, 1); R(ctx, '#1a1020', 6, 45, 1, 3);
      return;
    }
    R(ctx, C.pants, 14 + bk.dx, 40, 4, 8 - bk.up); R(ctx, '#1a1020', 13 + bk.dx, 48 - bk.up, 6, 4);
    R(ctx, C.pants, 19 + fr.dx, 40, 4, 8 - fr.up); R(ctx, '#1a1020', 19 + fr.dx, 48 - fr.up, 6, 4);
    R(ctx, C.top, 11, 26 + by, 14, 16 - by); R(ctx, C.topD, 21, 26 + by, 4, 16 - by);
    R(ctx, C.shirt, 16, 26 + by, 4, 8);
    if (C.tie) { if (C.fem) R(ctx, C.tie, 14, 26 + by, 8, 2); else R(ctx, C.tie, 17, 27 + by, 2, 9); }              // a scarf for her, a tie for him
    if (C.fem) { R(ctx, C.top, 10, 38, 17, 6); R(ctx, C.topD, 22, 38, 5, 6); R(ctx, C.topD, 10, 43, 17, 1); }        // skirt
    if (C.lanyard) { R(ctx, '#2f9e5b', 15, 26 + by, 1, 9); R(ctx, '#2f9e5b', 20, 26 + by, 1, 9); R(ctx, '#f4f4f4', 16, 34 + by, 4, 5); }
    R(ctx, C.skin, 14, 16 + by, 9, 10); R(ctx, C.skinD, 21, 16 + by, 2, 10);
    R(ctx, C.hair, 13, 13 + by, 11, 4); R(ctx, C.hair, 13, 16 + by, 2, C.longHair ? 9 : 5);
    if (C.fem) { R(ctx, C.hair, 22, 16 + by, 2, 7); R(ctx, C.hair, 12, 14 + by, 1, 8); }                            // hair framing her face
    if (C.beard) R(ctx, C.hair, 16, 24 + by, 7, 3);
    if (o.hurt) { R(ctx, P.dark, 18, 20 + by, 3, 1); R(ctx, P.dark, 19, 23 + by, 2, 2); }
    else {
      if (C.glasses) { R(ctx, '#1a1020', 16, 19 + by, 3, 3); R(ctx, '#1a1020', 20, 19 + by, 3, 3); R(ctx, '#8ec8e8', 17, 20 + by, 1, 1); R(ctx, '#8ec8e8', 21, 20 + by, 1, 1); R(ctx, '#1a1020', 19, 20 + by, 1, 1); }
      else { R(ctx, '#1a1020', 17, 20 + by, 2, 2); R(ctx, '#1a1020', 21, 20 + by, 2, 2); R(ctx, '#e8323a', 16, 18 + by, 3, 1); R(ctx, '#e8323a', 21, 18 + by, 3, 1); }
      R(ctx, C.fem ? '#d8282f' : P.dark, 19, 24 + by, 3, 1);
    }
    if (o.arms === 'hold') { R(ctx, C.top, 20, 29 + by, 5, 4); R(ctx, C.skin, 23, 32 + by, 3, 2); cargo(ctx, C.cargo, 'hold', by); }
    else if (o.arms === 'up') { R(ctx, C.top, 11, 13, 3, 14); R(ctx, C.top, 22, 13, 3, 14); R(ctx, C.skin, 11, 11, 3, 3); R(ctx, C.skin, 22, 11, 3, 3); cargo(ctx, C.cargo, 'up', 0); }
    else if (o.arms === 'slam') { R(ctx, C.top, 22, 31, 6, 4); R(ctx, C.skin, 26, 34, 3, 3); cargo(ctx, C.cargo, 'slam', 0); }
    else { R(ctx, C.top, 7, 28, 6, 3); R(ctx, C.top, 24, 28, 6, 3); R(ctx, C.skin, 5, 27, 3, 4); R(ctx, C.skin, 29, 27, 3, 4); }
  }
  var L = function (dx, up) { return { dx: dx, up: up }; };
  var SF = {
    idle: { arms: 'hold' }, walk0: { arms: 'hold', bk: L(-2, 0), fr: L(2, 2) }, walk1: { arms: 'hold', bk: L(2, 2), fr: L(-2, 0) },
    windup: { arms: 'up', bob: 1 }, swing: { arms: 'slam', fr: L(3, 0), bk: L(-3, 0) }, hurt: { arms: 'none', bob: 1, hurt: true }, ko: { ko: true }
  };
  var STAFF = {
    co_:  { top: '#2a2f4a', topD: '#1a1f38', pants: '#1a1f38', shirt: '#f4f4f4', tie: '#e8323a', skin: P.skin, skinD: P.skinD, hair: '#2a1c12', glasses: true, cargo: 'pen' },          // consultant
    hr_:  { top: '#8a4fd0', topD: '#5e32a0', pants: '#3a3d52', shirt: '#f4f4f4', tie: null, skin: '#c98a5a', skinD: '#9c6540', hair: '#140c0a', glasses: true, cargo: 'folder', lanyard: true, longHair: true },   // HR adviser
    // the Executive Group: eight people, four women (W) and four men (M)
    exc_: { top: '#2a3f6a', topD: '#1a2a4a', pants: '#1a2a4a', shirt: '#f4f4f4', tie: '#f2c230', skin: '#f2b88c', skinD: '#c98a62', hair: '#c8c8d0', glasses: true, cargo: 'remote', fem: true, longHair: true },  // W: the Chair
    exg_: { top: '#14284a', topD: '#0a1a38', pants: '#0e1a38', shirt: '#f4f4f4', tie: '#d8282f', skin: '#e8b090', skinD: '#c08868', hair: '#a8a8b4', cargo: 'button', beard: true },                            // M: the CEO
    exh_: { top: '#1f6a5a', topD: '#144a3e', pants: '#144a3e', shirt: '#f4f4f4', tie: '#f2c230', skin: '#c98a5a', skinD: '#9c6540', hair: '#a02a2a', glasses: true, cargo: 'phone', fem: true, longHair: true },     // W: the CTO
    exi_: { top: '#5a3a22', topD: '#3a2414', pants: '#3a2414', shirt: '#f4f4f4', tie: '#46d9ff', skin: '#8a5a3a', skinD: '#64402a', hair: '#140c0a', glasses: true, cargo: 'remote' },                           // M: the CMO
    exj_: { top: '#6a2a7a', topD: '#4a1a58', pants: '#4a1a58', shirt: '#f4f4f4', tie: '#ffffff', skin: '#f2b88c', skinD: '#c98a62', hair: '#e8d08a', cargo: 'remote', fem: true, longHair: true },              // W: the CHRO
    exk_: { top: '#2a2a2e', topD: '#1a1a1e', pants: '#1a1a1e', shirt: '#f4f4f4', tie: '#8a1a1a', skin: '#d89c70', skinD: '#b07848', hair: '#3a2a1a', glasses: true, cargo: 'button' },                         // M: General Counsel
    exf_: { top: '#3a2a5a', topD: '#241a40', pants: '#241a40', shirt: '#f4f4f4', tie: '#2f9e5b', skin: P.skin, skinD: P.skinD, hair: '#5a3a22', cargo: 'button' },                  // M: the CFO
    exo_: { top: '#5a1a2a', topD: '#3a0e1a', pants: '#3a0e1a', shirt: '#f4f4f4', tie: '#46d9ff', skin: '#8a5a3a', skinD: '#64402a', hair: '#140c0a', cargo: 'phone', longHair: true, fem: true }  // W: the COO
  };
  Object.keys(STAFF).forEach(function (pre) {
    Object.keys(SF).forEach(function (name) {
      Px.canvas(scene, pre + name, 44, 52, function (ctx, w, h) { drawStaff(ctx, SF[name], STAFF[pre]); OUT(ctx, w, h); });
    });
  });

  // ---- spam filters: angry funnels with a SPAM stamp -------------------------------------------------
  function drawFilter(ctx, o) {
    var by = o.bob || 0, bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 }, i;
    if (o.ko) {
      R(ctx, '#8a98a8', 8, 38, 20, 12); R(ctx, '#b8c4d0', 6, 36, 4, 16); R(ctx, '#6a7888', 24, 40, 12, 6); R(ctx, '#1a1020', 14, 42, 3, 1); R(ctx, '#1a1020', 15, 41, 1, 3);
      R(ctx, '#f4f4f4', 30, 36, 10, 7); R(ctx, '#e8323a', 33, 38, 4, 3);
      return;
    }
    R(ctx, '#4a5666', 15 + bk.dx, 42, 3, 6 - bk.up); R(ctx, '#1a1020', 13 + bk.dx, 48 - bk.up, 6, 4);
    R(ctx, '#4a5666', 21 + fr.dx, 42, 3, 6 - fr.up); R(ctx, '#1a1020', 20 + fr.dx, 48 - fr.up, 6, 4);
    R(ctx, '#6a7888', 15, 34 + by, 9, 9);                                              // spout
    for (i = 0; i < 20; i++) {                                                          // funnel body
      var hw = Math.floor(14 - i * 0.55);
      R(ctx, '#8a98a8', 19 - hw, 14 + by + i, hw * 2 + 1, 1);
      R(ctx, '#6a7888', 19 + Math.floor(hw * 0.35), 14 + by + i, hw - Math.floor(hw * 0.35) + 1, 1);
    }
    R(ctx, '#c8d4e0', 4, 12 + by, 31, 3); R(ctx, '#e8eef4', 4, 12 + by, 31, 1);        // rim
    if (o.hurt) { R(ctx, P.dark, 13, 19 + by, 5, 1); R(ctx, P.dark, 21, 19 + by, 5, 1); R(ctx, P.dark, 15, 26 + by, 9, 1); }
    else {
      R(ctx, '#ffffff', 12, 18 + by, 6, 5); R(ctx, '#ffffff', 21, 18 + by, 6, 5); R(ctx, '#e8323a', 15, 20 + by, 3, 3); R(ctx, '#e8323a', 21, 20 + by, 3, 3);
      R(ctx, '#1a1020', 11, 16 + by, 6, 2); R(ctx, '#1a1020', 22, 16 + by, 6, 2);
      R(ctx, '#1a1020', 14, 26 + by, 11, 4); R(ctx, '#ffffff', 15, 26 + by, 2, 2); R(ctx, '#ffffff', 19, 26 + by, 2, 2); R(ctx, '#ffffff', 22, 26 + by, 2, 2);
    }
    if (o.arms === 'hold') { R(ctx, '#6a7888', 31, 26 + by, 5, 3); R(ctx, '#f4f4f4', 33, 28 + by, 9, 7); R(ctx, '#e8323a', 36, 30 + by, 3, 3); }   // an envelope
    else if (o.arms === 'up') { R(ctx, '#6a7888', 5, 14, 3, 12); R(ctx, '#6a7888', 31, 14, 3, 12); R(ctx, '#e8323a', 8, 0, 24, 10); R(ctx, '#ffffff', 11, 3, 18, 2); R(ctx, '#ffffff', 11, 6, 12, 2); }
    else if (o.arms === 'slam') { R(ctx, '#6a7888', 30, 28, 8, 4); R(ctx, '#e8323a', 36, 28, 8, 12); R(ctx, '#ffffff', 37, 31, 6, 2); R(ctx, '#ffffff', 37, 35, 4, 2); }
    else { R(ctx, '#6a7888', 3, 26, 6, 3); R(ctx, '#6a7888', 30, 26, 6, 3); }
  }
  var FF = { idle: { arms: 'hold' }, walk0: { arms: 'hold', bk: L(-2, 0), fr: L(2, 2) }, walk1: { arms: 'hold', bk: L(2, 2), fr: L(-2, 0) },
             windup: { arms: 'up', bob: 1 }, swing: { arms: 'slam' }, hurt: { arms: 'none', bob: 1, hurt: true }, ko: { ko: true } };
  Object.keys(FF).forEach(function (name) {
    Px.canvas(scene, 'sf_' + name, 46, 52, function (ctx, w, h) { drawFilter(ctx, FF[name]); OUT(ctx, w, h); });
  });

  // ---- pop-ups (Pod): self-service portal reminders that have grown legs. "YOUR PASSWORD HAS EXPIRED" -------------
  function drawPopup(ctx, o) {
    var by = o.bob || 0, bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 };
    if (o.ko) {                                                                         // closed: a flattened window
      R(ctx, '#c8d0e0', 4, 40, 34, 11); R(ctx, '#3a6fd8', 4, 40, 34, 3); R(ctx, '#f4f8ff', 6, 44, 30, 6);
      R(ctx, '#e8323a', 33, 40, 4, 3); R(ctx, '#1a1020', 14, 46, 3, 1); R(ctx, '#1a1020', 15, 45, 1, 3); R(ctx, '#1a1020', 24, 46, 3, 1); R(ctx, '#1a1020', 25, 45, 1, 3);
      return;
    }
    R(ctx, '#4a5470', 14 + bk.dx, 40, 3, 8 - bk.up); R(ctx, '#1a1020', 12 + bk.dx, 48 - bk.up, 6, 4);   // little legs
    R(ctx, '#4a5470', 21 + fr.dx, 40, 3, 8 - fr.up); R(ctx, '#1a1020', 20 + fr.dx, 48 - fr.up, 6, 4);
    R(ctx, '#c8d0e0', 4, 12 + by, 31, 29); R(ctx, '#9aa4b8', 30, 12 + by, 5, 29);                         // the window
    R(ctx, '#3a6fd8', 4, 12 + by, 31, 5); R(ctx, '#6a9af0', 4, 12 + by, 31, 1);                           // title bar
    R(ctx, '#e8323a', 29, 13 + by, 5, 3); R(ctx, '#ffffff', 30, 14 + by, 3, 1);                           // the X you can never click
    R(ctx, '#f4f8ff', 6, 18 + by, 27, 15);
    R(ctx, '#f2c230', 8, 20 + by, 5, 5); R(ctx, '#1a1020', 10, 21 + by, 1, 2); R(ctx, '#1a1020', 10, 24 + by, 1, 1);   // warning sign
    if (o.hurt) { R(ctx, P.dark, 16, 23 + by, 4, 1); R(ctx, P.dark, 23, 23 + by, 4, 1); R(ctx, P.dark, 18, 28 + by, 7, 1); }
    else {
      R(ctx, '#1a1020', 17, 22 + by, 3, 3); R(ctx, '#1a1020', 24, 22 + by, 3, 3); R(ctx, '#1a1020', 16, 20 + by, 4, 1); R(ctx, '#1a1020', 24, 20 + by, 4, 1);
      R(ctx, '#1a1020', 18, 29 + by, 8, 1); R(ctx, '#1a1020', 17, 30 + by, 1, 1); R(ctx, '#1a1020', 26, 30 + by, 1, 1);   // a frown
    }
    R(ctx, '#3a6fd8', 11, 35 + by, 17, 4); R(ctx, '#ffffff', 17, 36 + by, 5, 2);                         // the OK button
    if (o.arms === 'hold') { R(ctx, '#4a5470', 35, 26 + by, 4, 2); R(ctx, '#4a5470', 1, 26 + by, 4, 2); }
    else if (o.arms === 'up') { R(ctx, '#4a5470', 2, 2, 2, 12); R(ctx, '#4a5470', 35, 2, 2, 12); R(ctx, '#f2c230', 0, 0, 39, 6); R(ctx, '#1a1020', 4, 2, 31, 2); }   // waving a big notification
    else if (o.arms === 'slam') { R(ctx, '#4a5470', 35, 28, 5, 2); R(ctx, '#f2c230', 38, 20, 6, 18); R(ctx, '#1a1020', 40, 23, 2, 10); }
    else { R(ctx, '#4a5470', 0, 28, 4, 2); R(ctx, '#4a5470', 35, 28, 4, 2); }
  }
  Object.keys(FF).forEach(function (name) {
    Px.canvas(scene, 'pu_' + name, 44, 52, function (ctx, w, h) { drawPopup(ctx, FF[name]); OUT(ctx, w, h); });
  });

  // ---- the dashboard (mini-boss) ---------------------------------------------------------------------
  Px.canvas(scene, 'dash_body', 76, 92, function (ctx, w, h) {
    R(ctx, '#2a3040', 4, 4, 68, 56); R(ctx, '#4a5470', 4, 4, 68, 3); R(ctx, '#1a1e2c', 66, 4, 6, 56); R(ctx, '#1a1e2c', 4, 54, 68, 6);
    R(ctx, '#5a6480', 34, 60, 8, 8); R(ctx, '#3a4258', 20, 66, 36, 8); R(ctx, '#5a6480', 20, 66, 36, 2);
    R(ctx, '#2a3040', 22, 74, 6, 12); R(ctx, '#2a3040', 48, 74, 6, 12); R(ctx, '#1a1020', 19, 86, 12, 5); R(ctx, '#1a1020', 45, 86, 12, 5);
    R(ctx, '#e8323a', 60, 56, 3, 2);
    Px.outline(ctx, w, h, P.outline);
  });
  Px.canvas(scene, 'dash_scr0', 56, 40, function (ctx, w, h) {                       // "loading..."
    R(ctx, '#10162a', 0, 0, w, h); R(ctx, '#2a3a5a', 8, 30, 40, 4); R(ctx, '#46d9ff', 8, 30, 38, 4);
  });
  Px.canvas(scene, 'dash_scr1', 56, 40, function (ctx, w, h) {                       // loaded: charts, and cross
    R(ctx, '#f4f8ff', 0, 0, w, h); R(ctx, '#3a6fd8', 0, 0, w, 5);
    [[4, 14], [11, 22], [18, 10], [25, 26], [32, 18]].forEach(function (b, i) { R(ctx, ['#e8323a', '#2f9e5b', '#f2c230', '#3a6fd8', '#8a4fd0'][i], b[0], 38 - b[1], 5, b[1]); });
    R(ctx, '#1a1020', 40, 20, 4, 4); R(ctx, '#1a1020', 48, 20, 4, 4); R(ctx, '#1a1020', 40, 17, 6, 1); R(ctx, '#1a1020', 46, 18, 6, 1); R(ctx, '#1a1020', 41, 30, 10, 3);
  });
  Px.canvas(scene, 'dash_scr2', 56, 40, function (ctx, w, h) {                       // error!
    R(ctx, '#2a4ad8', 0, 0, w, h); R(ctx, '#ffffff', 4, 6, 3, 3); R(ctx, '#ffffff', 4, 6, 2, 12);
    for (var i = 0; i < 6; i++) { R(ctx, '#ffffff', 12 + i * 6, 12, 4, 2); R(ctx, '#ffffff', 12 + i * 6, 18, 3, 2); }
    R(ctx, '#ffffff', 12, 26, 30, 2); R(ctx, '#ffffff', 12, 31, 22, 2);
  });
  Px.canvas(scene, 'spin', 18, 18, function (ctx, w, h) {
    for (var a = 0; a < 56; a++) {
      var t = a / 56 * Math.PI * 2 * 0.75;
      R(ctx, 'rgba(70,217,255,' + (0.25 + 0.75 * a / 56) + ')', Math.round(9 + Math.cos(t) * 7), Math.round(9 + Math.sin(t) * 7), 2, 2);
    }
  });

  // ---- projectiles -------------------------------------------------------------------------------------
  Px.canvas(scene, 'popup', 22, 18, function (ctx, w, h) {
    R(ctx, '#f4f8ff', 0, 0, w, h); R(ctx, '#3a6fd8', 0, 0, w, 5); R(ctx, '#e8323a', 16, 1, 5, 3); R(ctx, '#ffffff', 17, 2, 3, 1);
    R(ctx, '#f2c230', 3, 8, 6, 6); R(ctx, '#1a1020', 5, 9, 2, 3); R(ctx, '#1a1020', 5, 13, 2, 1); R(ctx, '#9aa0b0', 11, 9, 8, 1); R(ctx, '#9aa0b0', 11, 12, 6, 1);
    Px.outline(ctx, w, h, P.outline);
  });
  Px.canvas(scene, 'slide', 24, 18, function (ctx, w, h) {
    R(ctx, '#ffffff', 0, 0, w, h); R(ctx, '#2f9e5b', 0, 0, w, 5); R(ctx, '#1a1020', 3, 8, 3, 2); R(ctx, '#1a1020', 8, 8, 12, 2); R(ctx, '#1a1020', 3, 12, 3, 2); R(ctx, '#1a1020', 8, 12, 9, 2);
    Px.outline(ctx, w, h, P.outline);
  });

  // ---- clue icons ----------------------------------------------------------------------------------------
  Px.canvas(scene, 'doc', 20, 24, function (ctx, w, h) {                       // the finished strategy
    R(ctx, '#f4f4f8', 1, 1, 18, 22); R(ctx, '#3a6fd8', 1, 1, 18, 5); R(ctx, '#9aa0b0', 3, 9, 14, 1); R(ctx, '#9aa0b0', 3, 12, 14, 1); R(ctx, '#9aa0b0', 3, 15, 9, 1);
    R(ctx, '#2f9e5b', 11, 16, 6, 6); R(ctx, '#ffffff', 12, 19, 2, 1); R(ctx, '#ffffff', 13, 20, 2, 1); R(ctx, '#ffffff', 14, 18, 1, 2);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'holiday', 22, 22, function (ctx, w, h) {                   // holiday approved
    R(ctx, '#f4f4f8', 1, 1, 20, 20); R(ctx, '#46d9ff', 1, 1, 20, 7); R(ctx, '#f2c230', 14, 2, 4, 4);
    R(ctx, '#2f9e5b', 4, 4, 2, 4); R(ctx, '#2fa856', 3, 3, 5, 2); R(ctx, '#8a5a3a', 5, 6, 1, 3);
    R(ctx, '#2f9e5b', 5, 12, 12, 7); R(ctx, '#ffffff', 7, 15, 2, 2); R(ctx, '#ffffff', 9, 16, 2, 2); R(ctx, '#ffffff', 11, 14, 2, 3);
    OUT(ctx, w, h);
  });
  Px.canvas(scene, 'laptop', 28, 22, function (ctx, w, h) {                    // Technology: a laptop that actually works
    R(ctx, '#2a2e3a', 4, 1, 20, 14); R(ctx, '#46d9ff', 6, 3, 16, 10); R(ctx, '#bff4ff', 6, 3, 16, 2);
    R(ctx, '#2f9e5b', 12, 9, 2, 2); R(ctx, '#2f9e5b', 14, 7, 2, 2); R(ctx, '#2f9e5b', 16, 5, 2, 2); R(ctx, '#2f9e5b', 10, 8, 2, 2);                // a green tick: it works!
    R(ctx, '#c8d0e0', 1, 15, 26, 5); R(ctx, '#e8eef6', 1, 15, 26, 1); R(ctx, '#7a809c', 3, 17, 22, 1); R(ctx, '#7a809c', 11, 19, 6, 1);
    OUT(ctx, w, h);
  });
}
