(function () {
  function start() {
    var game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      width: G.W, height: G.H,
      backgroundColor: '#000000',
      pixelArt: true, roundPixels: true, antialias: false,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      input: { activePointers: 4 },
      scene: [BootScene, TitleScene, SelectScene, LevelScene]
    });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.__game = game;
  }
  // wait (briefly) for the pixel font so title text renders in it first time
  var wait = (document.fonts && document.fonts.load)
    ? Promise.race([document.fonts.load('16px "Press Start 2P"'), new Promise(function (r) { setTimeout(r, 2500); })])
    : Promise.resolve();
  wait.then(start, start);
})();
