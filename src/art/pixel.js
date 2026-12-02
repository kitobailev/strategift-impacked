// Helpers for drawing original pixel art into canvas textures at runtime.
var Px = {
  rng: function (seed) {              // mulberry32 - deterministic, so art is identical every run
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  canvas: function (scene, key, w, h, draw) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    draw(ctx, w, h);
    scene.textures.addCanvas(key, c);
  },

  rect: function (ctx, col, x, y, w, h) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); },

  // 1px dark outline around every opaque shape: the classic arcade sprite look.
  outline: function (ctx, w, h, col) {
    var a = ctx.getImageData(0, 0, w, h).data, out = [], x, y, i;
    function op(px, py) { return px >= 0 && py >= 0 && px < w && py < h && a[(py * w + px) * 4 + 3] > 0; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (!op(x, y) && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) out.push(x, y);
    }
    ctx.fillStyle = col;
    for (i = 0; i < out.length; i += 2) ctx.fillRect(out[i], out[i + 1], 1, 1);
  },

  // pixel-perfect filled disc with a light/shade split
  disc: function (ctx, cx, cy, r, light, shade) {
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r + r * 0.4) {
        ctx.fillStyle = (x * 0.6 + y * 0.7 > r * 0.45) ? shade : light;
        ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
      }
    }
  }
};
