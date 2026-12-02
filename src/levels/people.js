// Level 1: People (Pod). The opening level, so the fights are light. An HR office and a clunky self-service portal for submitting a holiday request.
// Puzzle: the portal's six floor buttons must be clicked in the right order. Sticky notes around the office give the order.
// Any wrong click sends you back to the start ("PLEASE TRY AGAIN"). Mini-boss: a dashboard that won't load until you've
// used RESET PASSWORD. Stuck for a while? A colleague offers a hint ("Have you tried the other browser?").
var PORTAL_ORDER = ['reset', 'login', 'away', 'dates', 'submit'];
var PORTAL_LABEL = { reset: 'RESET PWD', login: 'LOG IN', away: 'TIME AWAY', dates: 'PICK DATES', submit: 'SUBMIT', refresh: 'REFRESH' };
var PORTAL_DONE = { reset: 'PASSWORD RESET!', login: 'LOGGED IN!', away: 'FORM: TIME AWAY', dates: 'DATES SAVED!', submit: 'SUBMITTED!' };
var PORTAL_X = 2560, ARENA_LOCK = 2366;

LEVEL_DEFS.people = {
  worldW: 2760,
  wall: 'wall_hr',
  ground: 'ground_hr',
  clueName: 'HOLIDAY APPROVED',
  doors: [
    { x: 725,  label: 'SUPPLY CUPBOARD', theme: { wall: 'wall_tech', ground: 'ground_tech' } },
    { x: 1415, label: 'COPY ROOM',       theme: { wall: 'wall_hosp', ground: 'ground_hosp' } }
  ],

  build: function (s) {
    var i, R = s.hr = { progress: 0, pwdReset: false, solved: false, last: 0, hinted: 0, mats: [], dash: null, clue: false, said: false, msg: null, title: null, step: null };

    // the office: desks, plants, filing cabinets (cabinets are too tall to jump: go round)
    var types = ['hrdesk', 'plant', 'hrdesk', 'hrdesk', 'plant'];
    for (i = 150; i < 2300; i += 230) {
      var key = types[Math.floor(i / 230) % types.length];
      s.add.image(i, G.LANE_TOP + 4, key).setOrigin(0.5, 1).setDepth(G.LANE_TOP + 4);
    }
    [[700, 158], [1180, 198], [1500, 156], [1950, 200]].forEach(function (c) { s.addBox(c[0], c[1], 's', null, { tex: 'cabinet', w: 26, h: 38 }); });
    [[900, 178], [1700, 186]].forEach(function (c) { s.addBox(c[0], c[1], 's'); });

    // the clues: sticky notes, all visible on screen
    var notes = [
      { x: 520,  lines: ['PASSWORD', 'EXPIRES EVERY', '30 DAYS!'] },
      { x: 1050, lines: ['LOG IN WITH', 'YOUR NEW', 'PASSWORD'] },
      { x: 1600, lines: ['LEAVE REQUESTS', 'LIVE UNDER', 'TIME AWAY'] },
      { x: 2130, lines: ['PICK DATES', 'BEFORE YOU', 'SUBMIT!'] }
    ];
    notes.forEach(function (n) { LevelKit.board(s, n.x, 130, n.lines, 'noticeboard', ['#a85c14', '#1a1020', '#1a1020']); });
    Eggs.workday(s, 1865);                                                    // an advert on the wall

    // the portal: a kiosk, and six floor buttons you stand on and click (shuffled each run)
    var kx = PORTAL_X;
    s.add.image(kx, 150, 'portal').setOrigin(0.5, 1).setDepth(-45);
    R.title = s.add.text(kx, 80, 'PEOPLE PORTAL v1.0', { fontFamily: G.FONT, fontSize: '8px', color: '#46d9ff' }).setOrigin(0.5).setDepth(-44);
    R.step = s.add.text(kx, 94, 'STEPS DONE: 0/5', { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff' }).setOrigin(0.5).setDepth(-44);
    R.msg = s.add.text(kx, 109, 'PLEASE LOG IN', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a' }).setOrigin(0.5).setDepth(-44);
    var keys = LevelKit.shuffle(['reset', 'login', 'away', 'dates', 'submit', 'refresh']), ys = [166, 185, 204], skins = ['mat_i', 'mat_c', 'mat_g'];
    keys.forEach(function (k, n) {
      var m = LevelKit.mat(s, kx + (n % 2 ? 48 : -48), ys[Math.floor(n / 2)], skins[Math.floor(n / 2)], PORTAL_LABEL[k]);
      m.key = k; R.mats.push(m);
    });
    s.add.image(kx - 170, 192, 'npc_idle').setOrigin(0.5, 1).setDepth(192);          // the helpful colleague
    R.npc = { x: kx - 170, y: 192 };
    R.hint = s.add.text(G.W / 2, 126, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);

    s.addWeapon(300, 176, 'stapler'); s.addWeapon(820, 190, 'scroll'); s.addWeapon(1350, 184, 'stapler'); s.addWeapon(1800, 170, 'keyboard'); s.addWeapon(2250, 186, 'stapler');
    [700, 1450, 2250].forEach(function (px) { s.addPickup(px, 190); });
  },

  hudText: function (s) { return 'FORM ' + s.hr.progress + '/5'; },

  // While the dashboard is up and loaded, attack is just ATTACK, even if you're standing on a portal button.
  // (Reset the password first to load it, beat it, then finish the form.)
  fighting: function (s) { var d = s.hr.dash; return !!(d && d.alive && d.loaded); },

  matUnder: function (s) { return this.fighting(s) ? null : LevelKit.under(s, s.hr.mats); },

  hud: function (s) {
    var R = s.hr, m = this.matUnder(s), next = (R.hinted >= 3 && !R.solved) ? PORTAL_ORDER[R.progress] : null;
    R.hint.setText(m ? 'ATTACK TO CLICK: ' + PORTAL_LABEL[m.key] : '').setVisible(!!m && Math.floor(s.clock * 3) % 3 !== 0);
    var fight = this.fighting(s);
    R.mats.forEach(function (mt) { mt.img.setAlpha(fight ? 0.45 : (m === mt ? 0.75 + 0.25 * Math.sin(s.clock * 10) : (next === mt.key ? 0.6 + 0.4 * Math.sin(s.clock * 6) : 1))); });
  },

  show: function (s, msg, col) {
    var R = s.hr; R.msg.setText(msg).setColor(col || '#ffe24a'); R.step.setText('STEPS DONE: ' + R.progress + '/5');
  },

  // Attack on a portal button
  onAttack: function (s) {
    var R = s.hr, m = this.matUnder(s);
    if (!m) return false;                                                     // (also false mid-fight, so A attacks)
    if (R.solved) { Sfx.nope(); return true; }
    var key = m.key;
    if (key === 'reset' && !R.pwdReset) {                                     // the dashboard has been waiting for this
      R.pwdReset = true;
      if (R.dash && R.dash.alive) { R.dash.load(); s.popText(PORTAL_X, 62, 'NOW FIGHT IT! FINISH THE FORM AFTER.'); }
    }
    if (key === PORTAL_ORDER[R.progress]) {
      R.progress++; R.last = s.clock; R.hinted = 0; Sfx.pickup(); s.addScore(300);
      this.show(s, PORTAL_DONE[key], '#7dff7a');
      s.burst(s.player.x, s.player.y - 24, 10, ['#7dff7a', '#ffffff']);
      if (R.progress === PORTAL_ORDER.length) {
        R.solved = true; Sfx.start(); s.addScore(1500); this.show(s, 'REQUEST SENT!', '#7dff7a');
        s.popText(PORTAL_X, 70, 'HOLIDAY REQUEST SUBMITTED!');
      }
    } else {                                                                  // wrong click: back to the start
      R.progress = 0; R.last = s.clock; R.hinted = 0; Sfx.nope(); s.cameras.main.shake(140, 0.005);
      this.show(s, 'PLEASE TRY AGAIN', '#ff6a6a');
      s.popText(s.player.x, s.player.y - 56, 'PLEASE TRY AGAIN!');
    }
    return true;
  },

  update: function (s) {
    var R = s.hr, p = s.player;
    // progressive hints when you've been stuck at the portal for a while (not while you're busy fighting the dashboard)
    if (!R.solved && ((s.enc && s.enc.id === 'PB') || (R.dash && !R.dash.alive)) && !this.fighting(s)) {
      var idle = s.clock - R.last;
      if (idle > 20 && R.hinted < 1) { R.hinted = 1; LevelKit.say(s, 'c', R.npc.x, R.npc.y - 50, 'HAVE YOU TRIED THE OTHER BROWSER?', 3500); }
      else if (idle > 40 && R.hinted < 2) { R.hinted = 2; LevelKit.say(s, 'c', R.npc.x, R.npc.y - 50, 'THE STICKY NOTES SAY IT ALL.', 3500); }
      else if (idle > 60 && R.hinted < 3) { R.hinted = 3; LevelKit.say(s, 'c', R.npc.x, R.npc.y - 50, "OK OK. I'LL MAKE THE NEXT BUTTON GLOW.", 3500); }
    }
    // the printout appears once the form is in AND the dashboard is down
    var dashDown = !R.dash || !R.dash.alive;
    if (R.solved && !R.said && !dashDown) { R.said = true; s.popText(p.x, p.y - 70, 'NOW BEAT THE DASHBOARD!'); }
    if (R.solved && dashDown && !R.clue) {
      R.clue = true;
      s.pickups.push(new ClueItem(s, PORTAL_X, 190, { tex: 'holiday', name: 'HOLIDAY APPROVED', onCollect: function (sc) { sc.time.delayedCall(900, function () { sc.completeLevel(); }); } }));
    }
  },

  encounters: (function () {
    var A = function (side, y) { return { type: 'hr', side: side, y: y }; };
    return [
      { id: 'P1', x: 400,  waves: [[A('R', 176)], [A('R', 160), A('R', 192)]] },
      { id: 'P2', x: 960,  waves: [[A('L', 170), A('R', 190)], [A('R', 175)]] },
      { id: 'P3', x: 1520, waves: [[A('R', 165), A('R', 190)], [A('L', 178), A('R', 170)]] },
      { id: 'P4', x: 2000, waves: [[A('R', 170), A('L', 190)]] },
      {
        id: 'PB', x: 2390, lockAt: ARENA_LOCK, name: 'THE DASHBOARD',
        onStart: function (s) { s.hr.last = s.clock; s.hr.hinted = 0; s.popText(PORTAL_X, 140, 'THE DASHBOARD IS LOADING...'); },
        waves: [[{ make: function (s, x, y, enc) { var d = new Dashboard(s, x, y, { enc: enc }); s.boss = d; s.hr.dash = d; if (s.hr.pwdReset) d.load(); return d; }, x: ARENA_LOCK + G.W + 20, y: 182 }]]
      }
    ];
  })()
};
