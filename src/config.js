// Global game constants. Classic scripts + one namespace so the game also runs from file:// (no server needed).
var G = {
  W: 384, H: 216,                 // internal 16:9 resolution, scaled up with nearest-neighbour
  TITLE_TOP: 'STRATEGIFT',        // pun on "Strategy and Impact" (gift / packed)
  TITLE_BOT: '& IMPACKED',
  SUBTITLE: "A STRATEGY CHRISTMAS BEAT-'EM-UP",
  FONT: '"Press Start 2P", monospace',

  DEV_SKIP: true,                 // level-skip shortcut (press N, or >> twice on touch). Set false for the party build.
  HORIZON: 132,                   // y where the street starts
  LANE_TOP: 150,                  // belt-scroller walkable band (depth lanes)
  LANE_BOT: 206,
  WORLD_W: 2400,                  // test level length

  PAL: {
    outline: '#1a1020', dark: '#1a1020', white: '#f4f4f4',
    skin: '#f2b88c', skinD: '#c98a62', hair: '#5a3a22',
    red: '#d8282f', redD: '#8f1724',
    shirt: '#2f9e5b', shirtD: '#1f6e3f',
    pants: '#2a3f8f', pantsD: '#1c2a63',
    boot: '#5a3320', belt: '#222034', gold: '#f2c230',
    scarf: '#e8323a', scarfD: '#9b1c2a'
  }
};
