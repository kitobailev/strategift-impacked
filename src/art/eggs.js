// Easter eggs: little in-jokes dotted around the levels. Not part of the story; they're just there to be spotted.
//   Pod (People):     a glossy advert on the wall for Workday, "the Ferrari of people systems".
//   Technology:       a wall screen where the AI strategy bot is in full flow.
//   Research:         an MRI scanner with a patient in it. Count the feet.
function makeEggTextures(scene) {
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  var OUT = function (ctx, w, h) { Px.outline(ctx, w, h, G.PAL.outline); };

  // a car-advert poster: dark gloss, speed lines, a little red sports car
  Px.canvas(scene, 'egg_ad', 150, 82, function (ctx, w, h) {
    R(ctx, '#9aa4b0', 0, 0, w, h); R(ctx, '#10121e', 2, 2, w - 4, h - 4);
    R(ctx, '#1c2036', 2, 2, w - 4, 20); R(ctx, '#d8282f', 2, 22, w - 4, 2);
    R(ctx, '#2a2f48', 2, 62, w - 4, 1);                                                   // the showroom floor
    [[18, 50, 22], [12, 54, 28], [20, 58, 20]].forEach(function (l) { R(ctx, '#c8d0ff', l[0], l[1], l[2], 1); });
    R(ctx, '#d8282f', 46, 50, 62, 8); R(ctx, '#d8282f', 102, 53, 8, 5);                  // body, nose
    R(ctx, '#ff6a6a', 46, 50, 62, 1);
    R(ctx, '#d8282f', 62, 45, 28, 5); R(ctx, '#46586a', 65, 46, 10, 4); R(ctx, '#46586a', 77, 46, 10, 4);   // cabin + windows
    R(ctx, '#ffe24a', 106, 54, 3, 2);                                                     // headlight
    [58, 96].forEach(function (x) { Px.disc(ctx, x, 59, 4, '#1a1020', '#1a1020'); R(ctx, '#9aa4b0', x - 1, 58, 2, 2); });
  });

  // a rooftop billboard: a very pleased-looking person and some cash
  Px.canvas(scene, 'egg_vinted', 154, 62, function (ctx, w, h) {
    R(ctx, '#5a6070', 30, 50, 4, 12); R(ctx, '#5a6070', 120, 50, 4, 12); R(ctx, '#7a8090', 30, 50, 1, 12); R(ctx, '#7a8090', 120, 50, 1, 12);   // legs
    R(ctx, '#1a1020', 0, 0, w, 52); R(ctx, '#f4f8ff', 2, 2, w - 4, 48); R(ctx, '#0aa6ae', 2, 2, 48, 48);
    Px.disc(ctx, 26, 27, 14, '#f2b88c', '#d89c70');                                        // face
    R(ctx, '#6a3a22', 12, 11, 28, 7); R(ctx, '#6a3a22', 12, 15, 4, 8); R(ctx, '#6a3a22', 36, 15, 4, 6);   // hair
    R(ctx, '#1a1020', 19, 23, 3, 2); R(ctx, '#1a1020', 30, 23, 3, 2);                    // happy eyes
    R(ctx, '#1a1020', 18, 22, 1, 1); R(ctx, '#1a1020', 22, 22, 1, 1); R(ctx, '#1a1020', 29, 22, 1, 1); R(ctx, '#1a1020', 33, 22, 1, 1);
    R(ctx, '#ff8a8a', 15, 28, 4, 2); R(ctx, '#ff8a8a', 34, 28, 4, 2);                    // rosy cheeks
    R(ctx, '#1a1020', 17, 30, 19, 8); R(ctx, '#ffffff', 18, 31, 17, 5);                  // an enormous grin
    for (var x = 20; x < 35; x += 3) R(ctx, '#c8ccd8', x, 31, 1, 5);
    R(ctx, '#e8323a', 20, 36, 13, 1);
    [[40, 34, '#4aa85a'], [43, 31, '#5ac86a'], [46, 28, '#4aa85a']].forEach(function (n) { R(ctx, '#1a1020', n[0] - 1, n[1] - 1, 9, 14); R(ctx, n[2], n[0], n[1], 7, 12); R(ctx, '#d8f8d8', n[0] + 2, n[1] + 4, 3, 3); });   // fanned-out notes
    Px.outline(ctx, w, h, G.PAL.outline);
  });

  // a wall screen running the AI strategy bot
  Px.canvas(scene, 'egg_ai', 176, 88, function (ctx, w, h) {
    R(ctx, '#1a1020', 0, 0, w, h); R(ctx, '#0e1a2a', 3, 3, w - 6, h - 6);
    R(ctx, '#3a6fd8', 3, 3, w - 6, 12);
    R(ctx, '#ff6ac8', 42, 73, 92, 11); R(ctx, '#ffa8e0', 42, 73, 92, 1);                  // the REGENERATE button
    [[112, 63], [118, 59], [116, 66]].forEach(function (p) {                             // sparkles, obviously
      R(ctx, '#ffe24a', p[0], p[1] - 2, 1, 5); R(ctx, '#ffe24a', p[0] - 2, p[1], 5, 1);
    });
  });

  // MRI scanner, side on: the gantry, the bed sliding out, a blanket, and three socked feet poking out the end
  Px.canvas(scene, 'egg_mri', 122, 68, function (ctx, w, h) {
    R(ctx, '#d4d8e2', 64, 2, 56, 64); R(ctx, '#b4bac8', 110, 2, 10, 64); R(ctx, '#eef0f6', 64, 2, 56, 2);   // gantry
    Px.disc(ctx, 88, 32, 17, '#3a4252', '#2a303c'); Px.disc(ctx, 88, 32, 12, '#1a1e28', '#1a1e28');        // the bore
    R(ctx, '#46d9ff', 70, 58, 8, 3);                                                                    // status light
    R(ctx, '#c4cad6', 4, 40, 80, 6); R(ctx, '#e8ecf2', 4, 40, 80, 1);                                   // the bed
    R(ctx, '#8a909e', 28, 46, 14, 20); R(ctx, '#6a707e', 22, 64, 26, 3);                                // pedestal
    R(ctx, '#6a9ad8', 26, 33, 58, 7); R(ctx, '#8ab4ec', 26, 33, 58, 1);                                 // blanket
    [['#d8282f', '#ffffff'], ['#2f9e5b', '#ffffff'], ['#f2c230', '#d8282f']].forEach(function (c, i) { // three Christmas socks
      var x = 8 + i * 6;
      R(ctx, c[0], x, 24, 5, 16); R(ctx, c[1], x, 27, 5, 2); R(ctx, c[1], x, 33, 5, 2);
      R(ctx, c[0], x - 1, 22, 6, 3);
    });
    R(ctx, '#e8d0b0', 14, 34, 14, 5);                                                                   // ankles under the blanket edge
    OUT(ctx, w, h);
  });

  // the scan on the lightbox: a skeleton with one leg too many
  Px.canvas(scene, 'egg_scan', 46, 60, function (ctx, w, h) {
    R(ctx, '#7a8a94', 0, 0, w, h); R(ctx, '#0c1424', 2, 2, w - 4, h - 4);
    var B = '#cfe8ff';
    Px.disc(ctx, 23, 9, 4, B, B); R(ctx, '#0c1424', 21, 8, 1, 1); R(ctx, '#0c1424', 25, 8, 1, 1);    // skull
    R(ctx, B, 22, 14, 2, 18);                                                                         // spine
    for (var y = 16; y < 27; y += 3) R(ctx, B, 17, y, 12, 1);                                         // ribs
    R(ctx, B, 13, 16, 4, 1); R(ctx, B, 12, 16, 1, 13); R(ctx, B, 29, 16, 4, 1); R(ctx, B, 33, 16, 1, 13);   // arms
    R(ctx, B, 16, 32, 14, 3);                                                                         // pelvis
    R(ctx, B, 16, 35, 2, 19); R(ctx, B, 22, 35, 2, 19); R(ctx, B, 28, 35, 2, 19);                     // legs: one, two... three
    R(ctx, B, 14, 54, 4, 1); R(ctx, B, 20, 54, 4, 1); R(ctx, B, 26, 54, 4, 1);
    R(ctx, '#ff6a6a', 19, 37, 8, 1); R(ctx, '#ff6a6a', 19, 37, 1, 4); R(ctx, '#ff6a6a', 26, 37, 1, 4); R(ctx, '#ff6a6a', 19, 41, 8, 1);   // someone's circled it
  });
}

var Eggs = {
  txt: function (s, x, y, str, size, col) {
    return s.add.text(x, y, str, { fontFamily: G.FONT, fontSize: size || '8px', color: col || '#ffffff' }).setOrigin(0.5).setDepth(-74);
  },

  // Pod: the Workday advert on the office wall
  workday: function (s, x) {
    s.add.image(x, 132, 'egg_ad').setOrigin(0.5, 1).setDepth(-75);
    this.txt(s, x, 62, 'WORKDAY', '16px', '#ffffff');
    this.txt(s, x, 79, 'THE FERRARI OF', '8px', '#ffe24a');
    this.txt(s, x, 89, 'PEOPLE SYSTEMS', '8px', '#ffe24a');
    this.txt(s, x, 122, '0-60 IN 45 CLICKS', '8px', '#c8d0ff');
  },

  // Retail: a billboard on the roofs. base = the roof line
  vinted: function (s, x, base) {
    s.add.image(x, base, 'egg_vinted').setOrigin(0.5, 1).setDepth(-46);
    var t = base - 62;
    s.add.text(x + 26, t + 14, 'VINTED', { fontFamily: G.FONT, fontSize: '16px', color: '#0aa6ae' }).setOrigin(0.5).setDepth(-45.9);
    s.add.text(x + 26, t + 28, 'MADE ME', { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020' }).setOrigin(0.5).setDepth(-45.9);
    s.add.text(x + 26, t + 41, 'MINTED', { fontFamily: G.FONT, fontSize: '16px', color: '#c8a020' }).setOrigin(0.5).setDepth(-45.9);
  },

  // Technology: the AI strategy bot, mid-answer
  aiSlop: function (s, x) {
    s.add.image(x, 134, 'egg_ai').setOrigin(0.5, 1).setDepth(-75);
    this.txt(s, x, 55, 'AI STRATEGY BOT', '8px', '#ffffff');
    ["CERTAINLY! HERE'S A", "STRATEGY THAT ISN'T", "JUST BOLD - IT'S A", "JOURNEY. LET'S DELVE", 'IN!'].forEach(function (ln, i) {
      Eggs.txt(s, x, 69 + i * 10, ln, '8px', '#c8f0ff');
    });
    this.txt(s, x, 125, 'REGENERATE', '8px', '#1a1020');
  },

  // Research: the MRI scanner (floor prop) and its scan on the wall. A passing glance gets a double take.
  mri: function (s, x) {
    s.add.image(x, G.LANE_TOP + 4, 'egg_mri').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
    this.txt(s, x + 27, 80, 'MRI', '8px', '#46d9ff');
    s.add.image(x + 100, 128, 'egg_scan').setOrigin(0.5, 1).setDepth(-75);
    s._eggs.push({ x: x, msg: '...IS THAT THREE FEET?' });
  },

  // one-off double takes as the player walks past
  update: function (s) {
    var p = s.player;
    (s._eggs || []).forEach(function (e) {
      if (!e.seen && Math.abs(p.x - e.x) < 50 && !s.area) { e.seen = true; s.popText(p.x, p.y - 62, e.msg); }
    });
  }
};
