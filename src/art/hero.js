// Original hero sprite: a Santa-hatted brawler. Drawn pose-by-pose in code, then auto-outlined.
// Canvas is 40x40, pivot (16,40) so the sprite can be flipped around the body centre.
function drawHero(ctx, o, P) {
  var by = o.bob || 0, R = function (c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  var bk = o.bk || { dx: 0, up: 0 }, fr = o.fr || { dx: 0, up: 0 };

  // back arm
  if (o.arm === 'up')         { R(P.shirtD, 9, 12 + by, 3, 8); R(P.skin, 9, 10 + by, 3, 3); }
  else if (o.arm === 'flail') { R(P.shirtD, 7, 17 + by, 4, 3); R(P.skin, 5, 16 + by, 3, 3); }
  else                        { R(P.shirtD, 9, 19 + by, 3, 8); R(P.skin, 9, 27 + by, 3, 2); }
  if (P.hairStyle === 'long') R(P.hair, 10, 9 + by, 3, 13);       // hair hanging behind the shoulder
  R(P.scarfD, 8, 19 + by, 3, 7);                                  // scarf tail

  // back leg
  R(P.pantsD, 12 + bk.dx, 28, 4, 8 - bk.up);
  R(P.boot, 12 + bk.dx, 36 - bk.up, 5, 4);

  // torso, belt, scarf
  R(P.shirt, 11, 18 + by, 10, 10 - by);
  R(P.shirtD, 19, 18 + by, 2, 10 - by);
  R(P.belt, 11, 26, 10, 2); R(P.gold, 15, 26, 2, 2);
  R(P.scarf, 10, 17 + by, 12, 3); R(P.white, 13, 17 + by, 2, 3); R(P.white, 18, 17 + by, 2, 3);

  // front leg (or kick)
  if (o.kick) {
    R(P.pants, 20, 26, 8, 4);
    R(P.boot, 28, 25, 5, 6);
    R(P.pantsD, 16, 28, 4, 3);
  } else {
    R(P.pants, 17 + fr.dx, 28, 4, 8 - fr.up);
    R(P.boot, 17 + fr.dx, 36 - fr.up, 6, 4);
  }

  // head
  R(P.skin, 12, 8 + by, 9, 9);
  R(P.skinD, 19, 8 + by, 2, 9);
  if (P.hairStyle !== 'bald') R(P.hair, 12, 10 + by, 2, P.hairStyle === 'long' ? 7 : 5);
  R(P.skinD, 21, 13 + by, 1, 2);                                  // nose
  if (o.hurt) { R(P.dark, 16, 12 + by, 3, 1); R(P.dark, 17, 14 + by, 2, 2); }
  else        { R(P.dark, 17, 12 + by, 2, 2); R(P.dark, 17, 15 + by, 2, 1); }

  // santa hat
  R(P.red, 11, 3 + by, 10, 6); R(P.redD, 17, 3 + by, 4, 6);
  R(P.red, 7, 5 + by, 5, 3); R(P.redD, 7, 7 + by, 5, 1);
  R(P.white, 4, 6 + by, 4, 4);
  R(P.white, 11, 8 + by, 11, 2);

  // front arm
  if (o.arm === 'punch')      { R(P.shirt, 21, 20 + by, 6, 3); R(P.skin, 27, 19 + by, 5, 5); }
  else if (o.arm === 'upper') { R(P.shirt, 20, 17 + by, 3, 5); R(P.skin, 21, 10 + by, 5, 6); }
  else if (o.arm === 'up')    { R(P.shirt, 20, 12 + by, 3, 8); R(P.skin, 20, 10 + by, 3, 3); }
  else if (o.arm === 'flail') { R(P.shirt, 21, 17 + by, 4, 3); R(P.skin, 25, 16 + by, 3, 3); }
  else                        { R(P.shirt, 20, 19 + by, 3, 8); R(P.skin, 20, 27 + by, 3, 2); }
}

function makeHeroTextures(scene) {
  var L = function (dx, up) { return { dx: dx, up: up }; };
  var F = {
    idle0: { bob: 0 },
    idle1: { bob: 1 },
    walk0: { bk: L(-2, 0), fr: L(2, 2) },
    walk1: { bk: L(0, 0),  fr: L(0, 0) },
    walk2: { bk: L(2, 2),  fr: L(-2, 0) },
    jump:  { bk: L(-2, 3), fr: L(3, 4), arm: 'up' },
    punch: { arm: 'punch', bk: L(-3, 0), fr: L(2, 0) },
    upper: { arm: 'upper', bob: 1, bk: L(-3, 0), fr: L(3, 0) },
    kick:  { kick: true, bk: L(-2, 0), arm: 'up' },
    jkick: { kick: true, bk: L(-3, 4), arm: 'up' },
    hurt:  { hurt: true, bob: 1, bk: L(-2, 0), fr: L(2, 0), arm: 'flail' }
  };
  CHARACTERS.forEach(function (c) {
    var P = Object.assign({}, G.PAL, c.pal, c.hat, { hairStyle: c.hair });
    Object.keys(F).forEach(function (name) {
      Px.canvas(scene, 'hero_' + c.id + '_' + name, 40, 40, function (ctx, w, h) {
        drawHero(ctx, F[name], P);
        Px.outline(ctx, w, h, G.PAL.outline);
      });
    });
  });
}
