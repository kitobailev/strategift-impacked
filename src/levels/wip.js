// Placeholder for levels that haven't been designed yet: a short snowy street with training snowmen.
LEVEL_DEFS._wip = {
  worldW: 2400,
  build: function (s) {
    var r = Px.rng(11), x;
    for (x = 220; x < s.worldW; x += 300) s.add.image(x, G.LANE_TOP - 4, 'lamp').setOrigin(0.5, 1).setDepth(G.LANE_TOP - 4);
    for (var gx = 120; gx < s.worldW - 100; gx += 190 + Math.floor(r() * 120)) {
      var gy = G.LANE_TOP - 2 + Math.floor(r() * 6);
      s.add.image(gx, gy, r() > 0.5 ? 'gift_r' : 'gift_g').setOrigin(0.5, 1).setDepth(gy);
    }
    s.add.text(s.worldW - 60, G.LANE_TOP - 18, 'END OF\nTHE STREET', {
      fontFamily: G.FONT, fontSize: '8px', color: '#ffe9a8', align: 'center', stroke: '#1a1020', strokeThickness: 3
    }).setOrigin(0.5, 1).setDepth(G.LANE_TOP);
    s.add.text(150, G.LANE_TOP - 30, 'UNDER CONSTRUCTION', {
      fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3
    }).setOrigin(0, 1).setDepth(G.LANE_TOP);
    [[420, 170], [700, 192], [960, 162], [1250, 185], [1500, 168], [1700, 196], [2000, 175]].forEach(function (p) { s.foes.push(new Dummy(s, p[0], p[1])); });
  },
  encounters: []
};
