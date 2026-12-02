// Little helpers shared by the puzzle levels.
var LevelKit = {
  // a wall board with up to three lines of text; returns { img, texts }
  board: function (s, x, base, lines, tex, colours) {
    var img = s.add.image(x, base, tex || 'whiteboard').setOrigin(0.5, 1).setDepth(-75), texts = [], offs = [-40, -27, -15];
    lines.forEach(function (ln, i) {
      texts.push(s.add.text(x, base + offs[i], ln, { fontFamily: G.FONT, fontSize: '8px', color: (colours && colours[i]) || (i === 0 ? '#d8282f' : '#1a1020') }).setOrigin(0.5).setDepth(-74));
    });
    return { img: img, texts: texts, x: x };
  },

  // one speech bubble per key at a time; fades after ms
  say: function (s, key, x, y, text, ms, w) {
    s._bub = s._bub || {};
    if (s._bub[key]) s._bub[key].destroy();
    var b = s.add.text(Math.round(x), Math.round(y), text, { fontFamily: G.FONT, fontSize: '8px', color: '#1a1020', backgroundColor: '#ffffff', padding: { x: 3, y: 2 }, wordWrap: { width: w || 150 }, align: 'center' })
      .setOrigin(0.5, 1).setDepth(3000);
    s._bub[key] = b;
    s.time.delayedCall(ms || 2600, function () { if (s._bub[key] === b) { b.destroy(); s._bub[key] = null; } });
    return b;
  },

  // a mat the player stands on and presses A over
  mat: function (s, x, y, tex, label) {
    var img = s.add.image(x, y, tex).setDepth(-49);
    var txt = s.add.text(x, y, label, { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 2 }).setOrigin(0.5).setDepth(-48);
    return { x: x, y: y, img: img, label: txt, w: img.width };
  },

  under: function (s, mats) {
    var p = s.player;
    for (var i = 0; i < mats.length; i++) if (Math.abs(p.x - mats[i].x) < mats[i].w / 2 && Math.abs(p.y - mats[i].y) < 9) return mats[i];
    return null;
  },

  shuffle: function (a) { return a.slice().sort(function () { return Math.random() - 0.5; }); },

  // keep the player behind x until cond() is true; nag every few seconds
  gate: function (s, x, cond, msg) {
    var p = s.player;
    if (cond() || p.x <= x) return;
    p.x = x;
    if (s.clock > (s.gateHint || 0)) { s.gateHint = s.clock + 3; s.popText(p.x - 10, p.y - 62, msg); Sfx.nope(); }
  }
};
