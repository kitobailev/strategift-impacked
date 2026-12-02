// Level 8: an "Any Other Business" agenda item that has come to life. Defeating one defers that item (agenda shrinks).
class AobItem extends DeliveryMan {
  constructor(s, x, y) {
    super(s, x, y, { enc: null, tex: 'aob_', hp: 2, alertChar: '!', score: 150, taunt: null, windT: 0.5, dmg: 7 });
  }
  die(dir) {
    super.die(dir);
    LEVEL_DEFS.boardroom.onAobDown(this.s);
  }
}
