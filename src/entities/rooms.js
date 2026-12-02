// Doors and side rooms: breaks a level up so it isn't one continuous space.
// A level def can list `doors: [{ x, label, existing?, theme?, weapon?, ay? }]`. Push UP while standing at a door (near the
// back of the street) to fade into a small side room with its own look and some loot, and push UP at its exit door to return.
// The street outside is paused while you're in a room. Doors don't work during a fight.
function makeRoomTextures(scene) {
  var R = function (ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  Px.canvas(scene, 'room_door', 46, 70, function (ctx, w, h) {                      // a proper wooden door
    R(ctx, '#e8e0d0', 0, 0, w, h); R(ctx, '#5a3a22', 3, 3, w - 6, h - 3); R(ctx, '#7a5232', 5, 5, w - 10, h - 5);
    R(ctx, '#6a4428', 8, 9, 13, 22); R(ctx, '#6a4428', 25, 9, 13, 22); R(ctx, '#6a4428', 8, 36, 13, 28); R(ctx, '#6a4428', 25, 36, 13, 28);
    R(ctx, '#8a6240', 8, 9, 13, 2); R(ctx, '#8a6240', 25, 9, 13, 2); R(ctx, '#8a6240', 8, 36, 13, 2); R(ctx, '#8a6240', 25, 36, 13, 2);
    R(ctx, '#f2c230', 36, 38, 3, 6); R(ctx, '#c8a020', 36, 43, 3, 2);                                          // brass handle
    R(ctx, '#1f7a3f', 17, 14, 12, 12); R(ctx, '#e8323a', 20, 20, 3, 3); R(ctx, '#e8323a', 25, 17, 3, 3);   // a Christmas wreath
    Px.outline(ctx, w, h, G.PAL.outline);
  });
  Px.canvas(scene, 'door_arrow', 14, 12, function (ctx, w, h) {
    for (var i = 0; i < 6; i++) R(ctx, '#ffffff', 6 - i, 1 + i, 2 + i * 2, 1);
    R(ctx, '#ffffff', 5, 7, 4, 4);
    Px.outline(ctx, w, h, G.PAL.outline);
  });
}

// a present lying about in a side room: +points
class GiftPickup {
  constructor(scene, x, y) {
    this.s = scene; this.x = x; this.y = y; this.t = Math.random() * 3; this.removed = false;
    this.shadow = scene.add.image(x, y, 'shadow').setDepth(-40).setScale(0.7);
    this.sprite = scene.add.image(x, y - 2, Math.random() < 0.5 ? 'gift_r' : 'gift_g').setOrigin(0.5, 1).setDepth(y);
  }
  update(dt) {
    var p = this.s.player; this.t += dt;
    this.sprite.y = Math.round(this.y - 2 - Math.abs(Math.sin(this.t * 3)) * 3);
    if (!p.dead && Math.abs(p.x - this.x) < 20 && Math.abs(p.y - this.y) < 20) {
      this.s.addScore(400); Sfx.pickup(); this.s.popText(this.x, this.y - 28, 'PRESENT! +400');
      this.s.burst(this.x, this.y - 10, 12, ['#ffe24a', '#e8323a', '#ffffff']);
      this.removed = true; this.sprite.destroy(); this.shadow.destroy();
    }
  }
}

var ROOM_WEAPONS = ['spreadsheet', 'scroll', 'stapler', 'calculator', 'keyboard'];

var RoomKit = {
  // called once when a level starts: create the rooms and the doors leading in and out
  build: function (s) {
    var def = s.def, x0 = s.worldW + 120;
    s.rooms = []; s.doors = [];
    s.doorHint = s.add.text(G.W / 2, 116, '', { fontFamily: G.FONT, fontSize: '8px', color: '#ffe24a', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(2002);
    (def.doors || []).forEach(function (d, i) {
      var room = { x0: x0, x1: x0 + G.W, exitX: x0 + 44, theme: d.theme || def.roomTheme || { wall: 'wall_arch', ground: 'ground_arch' }, label: d.label || 'STORE ROOM', returnX: d.x };
      x0 += G.W + 120; s.rooms.push(room);

      // the door in the street
      if (!d.existing) {
        var img = s.add.image(d.x, 148, 'room_door').setOrigin(0.5, 1).setDepth(d.depth || 148);
        if (d.tint) img.setTint(d.tint);
        s.add.text(d.x, 148 - 76, d.label || 'STORE ROOM', { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setDepth(d.depth || 148);
      }
      s.doors.push({ x: d.x, room: room, inRoom: false, label: room.label, arrow: s.add.image(d.x, d.ay || 66, 'door_arrow').setDepth(2000).setVisible(false), ay: d.ay || 66 });

      // the room itself: exit door, title, shelves, presents, a weapon and a pie
      s.add.image(room.exitX, 148, 'room_door').setOrigin(0.5, 1).setDepth(148);
      s.add.text(room.exitX, 148 - 76, 'EXIT', { fontFamily: G.FONT, fontSize: '8px', color: '#ffffff', stroke: '#1a1020', strokeThickness: 3 }).setOrigin(0.5).setDepth(148);
      s.add.text(room.x0 + G.W / 2, 44, room.label, { fontFamily: G.FONT, fontSize: '16px', color: '#ffe9a8', stroke: '#1a1020', strokeThickness: 4 }).setOrigin(0.5).setDepth(-60);
      s.doors.push({ x: room.exitX, room: room, inRoom: true, label: 'BACK OUTSIDE', arrow: s.add.image(room.exitX, 66, 'door_arrow').setDepth(2000).setVisible(false), ay: 66 });
      s.add.image(room.x0 + 170, G.LANE_TOP + 6, 'shelf').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 6);
      s.add.image(room.x0 + 290, G.LANE_TOP + 6, 'shelf').setOrigin(0.5, 1).setDepth(G.LANE_TOP + 6);
      [[100, 180], [210, 198], [300, 178]].forEach(function (g) { s.pickups.push(new GiftPickup(s, room.x0 + g[0], g[1])); });
      s.addWeapon(room.x0 + 250, 190, d.weapon || ROOM_WEAPONS[(i * 2 + Math.floor(Math.random() * 3)) % ROOM_WEAPONS.length]);
      s.addPickup(room.x0 + 336, 190);
    });
  },

  update: function (s, dt, raw) {
    if (!s.doors || !s.doors.length) return;
    var p = s.player, inRoom = !!s.area, calm = !s.locked && !s.enc && !s.over && !s.doorBusy && !s.inputLocked && !p.dead;
    s.doorCool = Math.max(0, s.doorCool - dt);
    var nearDoor = null;
    s.doors.forEach(function (d) {
      var active = d.inRoom ? (inRoom && s.area.room === d.room) : !inRoom;
      var far = Math.abs(p.x - d.x);
      d.arrow.setVisible(active && calm && far < 130).setPosition(d.x, Math.round(d.ay + Math.sin(s.clock * 6) * 2));
      if (active && calm && far < 26 && p.y <= G.LANE_TOP + 9) nearDoor = d;        // up against the back wall, at the door
    });
    s.doorHint.setText(nearDoor ? 'PUSH UP TO ENTER: ' + nearDoor.label : '').setVisible(!!nearDoor && Math.floor(s.clock * 3) % 3 !== 0);
    if (nearDoor) s.doorHint.setText((nearDoor.inRoom ? 'PUSH UP TO LEAVE' : 'PUSH UP TO ENTER: ' + nearDoor.label));
    // hold UP for a moment (so brushing past a door with the stick tilted never takes you in by accident)
    if (nearDoor && raw && raw.my < 0 && s.doorCool <= 0 && (p.state === 'idle' || p.state === 'walk')) {
      s.doorHold = (s.doorHold || 0) + dt;
      if (s.doorHold >= 0.22) { s.doorHold = 0; RoomKit.go(s, nearDoor); }
    } else s.doorHold = 0;
  },

  // fade out, swap rooms, fade in
  go: function (s, d) {
    var cam = s.cameras.main, p = s.player, leaving = d.inRoom, wasLocked = s.inputLocked;
    s.doorBusy = true; s.inputLocked = true; Sfx.land();
    cam.fadeOut(160, 0, 0, 0);
    s.time.delayedCall(200, function () {
      p.vz = 0; p.z = 0; p.vx = 0; p.setState('idle');
      if (leaving) {
        s.area = null; s.backdrop.setTheme(null);
        cam.setBounds(0, 0, s.worldW, G.H);
        p.x = d.room.returnX; p.y = G.LANE_TOP + 10;
        cam.setScroll(Phaser.Math.Clamp(p.x - 142, 0, s.worldW - G.W), 0);
      } else {
        s.area = { x0: d.room.x0, x1: d.room.x1, room: d.room }; s.backdrop.setTheme(d.room.theme);
        cam.setBounds(d.room.x0, 0, G.W, G.H);
        p.x = d.room.exitX; p.y = G.LANE_TOP + 10;
        cam.setScroll(d.room.x0, 0);
      }
      p.prevX = p.x; p.draw(); cam.fadeIn(160, 0, 0, 0);
      s.time.delayedCall(200, function () { s.inputLocked = wasLocked; s.doorBusy = false; s.doorCool = 0.5; });
    });
  }
};
