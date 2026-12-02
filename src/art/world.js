// Parallax backdrop + props, all generated in code (original art, no external assets).
function makeWorldTextures(scene) {
  var W = G.W, H0 = G.HORIZON, TAU = Math.PI * 2;

  // ---- sky: dithered colour bands, stars, moon -------------------------------------------------
  Px.canvas(scene, 'sky', W, H0 + 12, function (ctx, w, h) {
    var cols = ['#0a0e2a', '#0f1438', '#151a46', '#1c2054', '#262663', '#352b72', '#4a3280',
                '#663a8a', '#88458f', '#aa5391', '#c8668f', '#e0818a', '#f09e86'];
    var bh = Math.ceil(h / cols.length), x, y, i;
    for (i = 0; i < cols.length; i++) Px.rect(ctx, cols[i], 0, i * bh, w, bh);
    for (i = 0; i < cols.length - 1; i++) {                       // checkerboard dither on band edges
      var by = (i + 1) * bh;
      for (y = by - 4; y < by; y++) for (x = 0; x < w; x++) {
        var k = y - (by - 4), on = k >= 2 ? ((x + y) & 1) === 0 : (k === 1 && x % 2 === 0 && y % 2 === 0);
        if (on) Px.rect(ctx, cols[i + 1], x, y, 1, 1);
      }
    }
    var r = Px.rng(7);
    for (i = 0; i < 70; i++) {
      var sx = Math.floor(r() * w), sy = Math.floor(r() * 80);
      Px.rect(ctx, r() > 0.8 ? '#ffe9a8' : '#cfd6ff', sx, sy, 1, 1);
      if (r() > 0.9) { Px.rect(ctx, '#ffffff', sx - 1, sy, 3, 1); Px.rect(ctx, '#ffffff', sx, sy - 1, 1, 3); }
    }
    var mx = 306, my = 38, mr = 15;
    for (y = -mr - 4; y <= mr + 4; y++) for (x = -mr - 4; x <= mr + 4; x++) {
      var d = Math.sqrt(x * x + y * y);
      if (d <= mr) Px.rect(ctx, (x + y > 6 ? '#d9d2a8' : '#f4efd0'), mx + x, my + y, 1, 1);
      else if (d <= mr + 4 && ((x + y) & 1) === 0) Px.rect(ctx, '#8d7fb8', mx + x, my + y, 1, 1);
    }
    Px.rect(ctx, '#cfc79a', mx - 5, my - 4, 4, 3); Px.rect(ctx, '#cfc79a', mx + 3, my + 4, 5, 4);
  });

  // ---- far mountains (periodic so they tile) ---------------------------------------------------
  Px.canvas(scene, 'far', W, 90, function (ctx, w, h) {
    for (var x = 0; x < w; x++) {
      var t = x / w * TAU, hh = Math.floor(42 + 14 * Math.sin(t * 2) + 9 * Math.sin(t * 5 + 1) + 5 * Math.sin(t * 11 + 2));
      Px.rect(ctx, '#2b2a5e', x, h - hh, 1, hh);
      Px.rect(ctx, '#232150', x, h - hh + Math.floor(hh * 0.55), 1, hh);
      if (hh > 52) Px.rect(ctx, '#c9c7e6', x, h - hh, 1, 3 + (hh - 52 > 6 ? 2 : 0));
    }
  });

  // ---- mid: lit city skyline -------------------------------------------------------------------
  Px.canvas(scene, 'mid', W, 80, function (ctx, w, h) {
    var r = Px.rng(21), x = 0;
    while (x < w) {
      var bw = Math.min(w - x, 18 + Math.floor(r() * 18)), bh = 26 + Math.floor(r() * 44);
      Px.rect(ctx, '#1c1a40', x, h - bh, bw, bh);
      Px.rect(ctx, '#15133a', x + bw - 3, h - bh, 3, bh);
      Px.rect(ctx, '#eef2fb', x, h - bh - 2, bw, 2);                         // snow on roof
      if (r() > 0.6) Px.rect(ctx, '#15133a', x + 3, h - bh - 6, 4, 4);       // chimney
      for (var wy = h - bh + 5; wy < h - 5; wy += 7) for (var wx = x + 3; wx < x + bw - 5; wx += 6) {
        var lit = r();
        Px.rect(ctx, lit > 0.62 ? (lit > 0.86 ? '#ff9a4a' : '#ffd35a') : '#2a2760', wx, wy, 3, 4);
      }
      x += bw;
    }
  });

  // ---- near: snowy pines with fairy lights -----------------------------------------------------
  Px.canvas(scene, 'near', W, 72, function (ctx, w, h) {
    var r = Px.rng(5), lights = ['#ff4a4a', '#ffd35a', '#5ac8ff', '#7dff7a'];
    for (var px = 20; px < w; px += 46 + Math.floor(r() * 22)) {
      var tiers = 4, top = h - 14 - tiers * 12 - 4;
      Px.rect(ctx, '#4a2a1a', px - 2, h - 10, 5, 10);
      for (var t = 0; t < tiers; t++) {
        var ty = top + t * 12, half = 5 + t * 5;
        for (var row = 0; row < 14; row++) {
          var hw = Math.floor(half * (row + 1) / 14);
          Px.rect(ctx, '#14503c', px - hw, ty + row, hw * 2 + 1, 1);
          Px.rect(ctx, '#0e3a2c', px + Math.floor(hw * 0.3), ty + row, Math.max(0, hw - Math.floor(hw * 0.3)) + 1, 1);
          if (row < 4) Px.rect(ctx, '#eef4fb', px - hw, ty + row, Math.max(1, hw), 1);
        }
        for (var l = 0; l < 3; l++) Px.rect(ctx, lights[Math.floor(r() * 4)], px - half + 3 + Math.floor(r() * (half * 2 - 5)), ty + 5 + Math.floor(r() * 8), 1, 1);
      }
    }
  });

  // ---- ground: snowy pavement tile (64 wide, tiles seamlessly) ---------------------------------
  Px.canvas(scene, 'ground', 64, H0 ? (G.H - H0) : 84, function (ctx, w, h) {
    var r = Px.rng(99), x, y;
    Px.rect(ctx, '#eef4fb', 0, 0, w, 7);                                  // snow bank
    Px.rect(ctx, '#c4d2e6', 0, 7, w, 2);
    Px.rect(ctx, '#8a8fa8', 0, 9, w, 4);                                  // kerb
    Px.rect(ctx, '#6a6e88', 0, 13, w, 1);
    Px.rect(ctx, '#3a3d52', 0, 14, w, h - 14);                            // road
    for (y = 14; y < h; y += 9) {                                          // cobble courses
      Px.rect(ctx, '#2e3044', 0, y, w, 1);
      for (x = ((y / 9) & 1) * 8; x < w; x += 16) Px.rect(ctx, '#2e3044', x, y, 1, 9);
    }
    for (var i = 0; i < 26; i++) {                                         // snow patches & grit
      var sx = Math.floor(r() * w), sy = 16 + Math.floor(r() * (h - 18));
      Px.rect(ctx, r() > 0.5 ? '#dfe8f4' : '#4a4e68', sx, sy, 1 + Math.floor(r() * 3), 1);
    }
    for (y = h - 14; y < h; y++) for (x = 0; x < w; x++) if (((x + y) & 1) === 0 && y > h - 8) Px.rect(ctx, '#2a2c3e', x, y, 1, 1);
  });

  // ---- sprites / props -------------------------------------------------------------------------
  Px.canvas(scene, 'shadow', 26, 8, function (ctx, w, h) {
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var dx = (x - w / 2 + 0.5) / (w / 2), dy = (y - h / 2 + 0.5) / (h / 2);
      if (dx * dx + dy * dy <= 1) Px.rect(ctx, 'rgba(8,6,20,0.5)', x, y, 1, 1);
    }
  });

  Px.canvas(scene, 'px', 2, 2, function (ctx) { Px.rect(ctx, '#ffffff', 0, 0, 2, 2); });

  Px.canvas(scene, 'spark', 16, 16, function (ctx) {
    var c = '#fff6a8', c2 = '#ffb62e', i;
    for (i = 1; i < 15; i++) { Px.rect(ctx, c, i, 7, 1, 2); Px.rect(ctx, c, 7, i, 2, 1); }
    for (i = 3; i < 13; i++) { Px.rect(ctx, c2, i, i, 1, 1); Px.rect(ctx, c2, 15 - i, i, 1, 1); }
    Px.rect(ctx, '#ffffff', 6, 6, 4, 4);
  });

  Px.canvas(scene, 'snowman', 28, 38, function (ctx, w, h) {
    Px.disc(ctx, 14, 27, 11, '#f4f8ff', '#b8c8e4');
    Px.disc(ctx, 14, 16, 8, '#f4f8ff', '#b8c8e4');
    Px.disc(ctx, 14, 8, 6, '#f4f8ff', '#b8c8e4');
    Px.rect(ctx, '#e8323a', 8, 12, 13, 3); Px.rect(ctx, '#9b1c2a', 19, 15, 3, 6);   // scarf
    Px.rect(ctx, '#1a1020', 10, 0, 9, 2); Px.rect(ctx, '#1a1020', 12, 0, 5, 1);
    Px.rect(ctx, '#1a1020', 11, 6, 2, 2); Px.rect(ctx, '#1a1020', 16, 6, 2, 2);     // eyes
    Px.rect(ctx, '#ff8a1e', 14, 9, 6, 2);                                           // carrot
    Px.rect(ctx, '#1a1020', 13, 18, 2, 2); Px.rect(ctx, '#1a1020', 13, 23, 2, 2); Px.rect(ctx, '#1a1020', 13, 28, 2, 2);
    Px.rect(ctx, '#5a3320', 1, 14, 6, 1); Px.rect(ctx, '#5a3320', 21, 15, 6, 1);    // stick arms
    Px.outline(ctx, w, h, G.PAL.outline);
  });

  function gift(key, box, boxD, rib) {
    Px.canvas(scene, key, 18, 17, function (ctx, w, h) {
      Px.rect(ctx, box, 1, 6, 16, 10); Px.rect(ctx, boxD, 12, 6, 5, 10);
      Px.rect(ctx, box, 0, 4, 18, 4); Px.rect(ctx, boxD, 12, 4, 6, 4);
      Px.rect(ctx, rib, 7, 4, 3, 12);
      Px.rect(ctx, rib, 4, 1, 4, 4); Px.rect(ctx, rib, 10, 1, 4, 4); Px.rect(ctx, '#ffffff', 8, 2, 2, 2);
      Px.outline(ctx, w, h, G.PAL.outline);
    });
  }
  gift('gift_r', '#d8282f', '#8f1724', '#f2c230');
  gift('gift_g', '#2f9e5b', '#1f6e3f', '#e8323a');

  Px.canvas(scene, 'lamp', 20, 64, function (ctx, w, h) {
    Px.rect(ctx, '#2a2a3c', 9, 10, 3, 54); Px.rect(ctx, '#1a1a28', 11, 10, 1, 54);
    Px.rect(ctx, '#2a2a3c', 6, 58, 9, 6);
    Px.rect(ctx, '#2a2a3c', 6, 3, 9, 2); Px.rect(ctx, '#2a2a3c', 7, 1, 7, 2);
    Px.rect(ctx, '#ffe27a', 7, 5, 7, 6); Px.rect(ctx, '#fff6c8', 9, 6, 3, 3);
    Px.rect(ctx, '#eef4fb', 6, 0, 9, 2);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
}

// Adds the parallax stack to a scene; call update(camX) every frame.
function addBackdrop(scene, opts) {
  var H0 = G.HORIZON, W = G.W;
  var mk = function (y, h, key, d) { return scene.add.tileSprite(0, y, W, h, key).setOrigin(0, 0).setScrollFactor(0).setDepth(d); };
  scene.add.image(0, 0, 'sky').setOrigin(0, 0).setScrollFactor(0).setDepth(-100);
  var far = mk(H0 - 82, 90, 'far', -95), mid = mk(H0 - 76, 80, 'mid', -90), near = mk(H0 - 66, 72, 'near', -85);
  var ground = mk(H0, G.H - H0, (opts && opts.ground) || 'ground', -50);
  var wall = opts && opts.wall ? mk(0, H0 + 10, opts.wall, -80) : null;       // interior wall; its windows reveal the parallax behind
  var baseGround = (opts && opts.ground) || 'ground', baseWall = (opts && opts.wall) || null;
  return {
    // swap the floor and wall (used by side rooms); setTheme(null) restores the level's own look
    setTheme: function (t) {
      ground.setTexture((t && t.ground) || baseGround);
      var w = (t && t.wall) || baseWall;
      if (w) { if (!wall) wall = mk(0, H0 + 10, w, -80); wall.setTexture(w).setVisible(true); } else if (wall) wall.setVisible(false);
    },
    update: function (x) {
      if (wall) wall.tilePositionX = Math.floor(x);
      far.tilePositionX = Math.floor(x * 0.05);
      mid.tilePositionX = Math.floor(x * 0.15);
      near.tilePositionX = Math.floor(x * 0.35);
      ground.tilePositionX = Math.floor(x);
    }
  };
}
