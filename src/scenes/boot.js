class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    makeHeroTextures(this);
    makeWorldTextures(this);
    makeRetailTextures(this);
    makeWeaponTextures(this);
    makeMarathonTextures(this);
    makeLabTextures(this);
    makeOfficeTextures(this);
    makeArchiveTextures(this, makeOfficeTextures.interior);
    makeBoardroomTextures(this, makeOfficeTextures.interior);
    makeRoomTextures(this);
    makeEggTextures(this);
    this.scene.start('Title');
  }
}
