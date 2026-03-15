/* =====================================================
   Space Runner — Phaser 3 Infinite Runner
   ===================================================== */

// ── Constants ──────────────────────────────────────────
const W = 800;
const H = 450;
const FLOOR_Y = H - 60;
const GRAVITY = 860;
const JUMP_VEL = -760;
const BASE_SPEED = 240;
const SPEED_INC = 3;
const OBSTACLE_MIN_GAP = 2400;
const OBSTACLE_MIN_GAP_FLOOR = 1100;
const ENEMY_SPAWN_MIN = 4000;   // ms
const ENEMY_SPAWN_MAX = 8000;
const BULLET_SPEED = 320;
const INVINCIBLE_DURATION = 2200; // ms after respawn
const MAX_LIVES = 3;

// ── Colour Palette ─────────────────────────────────────
const C = {
  bg0: 0x020210,
  floor: 0x1a1a5e,
  floorLine: 0x2a2a8e,
  accent: 0x00d4ff,
  accentDim: 0x005566,
  red: 0xff3333,
  orange: 0xff8800,
  white: 0xffffff,
  yellow: 0xffee00,
  astro: 0xc8e0ff,
  helmetVisor: 0x00cfff,
  suitTrim: 0xff6600,
};

// ══════════════════════════════════════════════════════
//  BootScene — create all textures procedurally
// ══════════════════════════════════════════════════════
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    this._makeStarLayers();
    this._makeFloor();
    this._makeAstronaut();
    this._makeObstacles();
    this._makeParticle();
    this._makeEnemy();
    this._makeBullet();
    this.scene.start('Menu');
  }

  _makeStarLayers() {
    const g0 = this.make.graphics({ x: 0, y: 0, add: false });
    g0.fillStyle(0xffffff, 1);
    for (let i = 0; i < 120; i++) {
      const x = Phaser.Math.Between(0, 799);
      const y = Phaser.Math.Between(0, 449);
      const r = Math.random() < 0.2 ? 1.5 : 1;
      g0.fillRect(x, y, r, r);
    }
    g0.generateTexture('stars0', 800, 450);
    g0.destroy();

    const g1 = this.make.graphics({ x: 0, y: 0, add: false });
    g1.fillStyle(0xffffff, 1);
    for (let i = 0; i < 60; i++) {
      const x = Phaser.Math.Between(0, 799);
      const y = Phaser.Math.Between(0, 350);
      g1.fillRect(x, y, 2, 2);
    }
    g1.fillStyle(C.accent, 1);
    g1.fillRect(200, 80, 2, 2);
    g1.fillStyle(0xffaa33, 1);
    g1.fillRect(600, 150, 2, 2);
    g1.generateTexture('stars1', 800, 450);
    g1.destroy();
  }

  _makeFloor() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(C.floor, 1);
    g.fillRect(0, 0, 800, 60);
    g.fillStyle(C.floorLine, 1);
    g.fillRect(0, 0, 800, 3);
    g.fillStyle(C.accentDim, 1);
    for (let x = 0; x < 800; x += 80) g.fillRect(x, 8, 2, 52);
    g.fillStyle(C.accent, 0.6);
    for (let x = 40; x < 800; x += 80) {
      g.fillRect(x - 1, 4, 3, 3);
      g.fillRect(x - 1, 55, 3, 3);
    }
    g.generateTexture('floor', 800, 60);
    g.destroy();
  }

  _makeAstronaut() {
    const FW = 32, FH = 48;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    const drawAstro = (fx, fy, legPhase, jumping, dead) => {
      const x = fx * FW, y = fy * FH;
      g.fillStyle(C.astro, 1);
      g.fillRect(x + 8, y + 14, 16, 18);
      g.fillStyle(C.astro, 1);
      g.fillRect(x + 7, y + 4, 18, 15);
      g.fillStyle(C.helmetVisor, 0.9);
      g.fillRect(x + 10, y + 7, 12, 8);
      g.fillStyle(0xffffff, 0.5);
      g.fillRect(x + 11, y + 8, 4, 3);
      g.fillStyle(C.suitTrim, 1);
      g.fillRect(x + 8, y + 28, 16, 3);
      g.fillStyle(0x888899, 1);
      g.fillRect(x + 22, y + 14, 5, 12);
      g.fillStyle(C.accent, 0.8);
      g.fillRect(x + 23, y + 17, 3, 3);
      g.fillStyle(C.astro, 1);
      if (jumping) {
        g.fillRect(x + 2, y + 12, 6, 8);
        g.fillRect(x + 24, y + 12, 6, 8);
      } else if (dead) {
        g.fillRect(x + 1, y + 20, 7, 6);
        g.fillRect(x + 24, y + 16, 7, 6);
      } else {
        const armOff = legPhase % 2 === 0 ? 2 : 0;
        g.fillRect(x + 2, y + 16 + armOff, 6, 8);
        g.fillRect(x + 24, y + 14 + (2 - armOff), 6, 8);
      }
      g.fillStyle(C.astro, 1);
      if (jumping) {
        g.fillRect(x + 9, y + 32, 6, 8);
        g.fillRect(x + 17, y + 32, 6, 8);
      } else if (dead) {
        g.fillRect(x + 7, y + 32, 7, 12);
        g.fillRect(x + 18, y + 34, 7, 10);
      } else {
        const p = legPhase;
        const l1 = [0, 4, 8, 4][p % 4];
        const l2 = [8, 4, 0, 4][p % 4];
        g.fillRect(x + 9, y + 32, 6, 8 + (l1 * 0.5 | 0));
        g.fillRect(x + 17, y + 32, 6, 8 + (l2 * 0.5 | 0));
        g.fillStyle(0x555566, 1);
        g.fillRect(x + 8, y + 38 + (l1 * 0.5 | 0), 8, 5);
        g.fillRect(x + 16, y + 38 + (l2 * 0.5 | 0), 8, 5);
      }
      if (dead) {
        g.fillStyle(C.red, 1);
        g.fillRect(x + 10, y + 8, 3, 3);
        g.fillRect(x + 19, y + 8, 3, 3);
        g.fillStyle(C.orange, 1);
        g.fillRect(x + 14, y + 2, 4, 4);
        g.fillRect(x + 6, y + 6, 3, 3);
        g.fillRect(x + 23, y + 5, 3, 3);
      }
    };

    g.fillStyle(0x000000, 0);
    g.fillRect(0, 0, FW * 4, FH * 3);
    for (let i = 0; i < 4; i++) drawAstro(i, 0, i, false, false);
    drawAstro(0, 1, 0, true, false);
    drawAstro(0, 2, 0, false, true);
    g.generateTexture('astronaut', FW * 4, FH * 3);
    g.destroy();

    const t = this.textures.get('astronaut');
    t.add('run0', 0, 0,      0,      32, 48);
    t.add('run1', 0, 32,     0,      32, 48);
    t.add('run2', 0, 64,     0,      32, 48);
    t.add('run3', 0, 96,     0,      32, 48);
    t.add('jump', 0, 0,      48,     32, 48);
    t.add('dead', 0, 0,      96,     32, 48);
  }

  _makeObstacles() {
    // Tall pillar
    {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x1e1e6a, 1);
      g.fillRect(0, 0, 28, 80);
      g.fillStyle(C.floorLine, 1);
      g.fillRect(0, 0, 28, 3);
      g.fillRect(0, 0, 3, 80);
      g.fillRect(25, 0, 3, 80);
      g.fillStyle(C.red, 1);
      g.fillRect(4, 10, 20, 6);
      g.fillRect(4, 30, 20, 6);
      g.generateTexture('obs_tall', 28, 80);
      g.destroy();
    }
    // Low crate
    {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x4a3010, 1);
      g.fillRect(0, 0, 40, 34);
      g.fillStyle(0x6a4818, 1);
      g.fillRect(2, 2, 36, 30);
      g.fillStyle(0x8a6020, 1);
      g.fillRect(0, 0, 40, 3);
      g.fillRect(0, 0, 3, 34);
      g.fillRect(37, 0, 3, 34);
      g.fillStyle(0xffdd88, 0.5);
      g.fillRect(12, 0, 16, 34);
      g.fillRect(0, 14, 40, 6);
      g.generateTexture('obs_crate', 40, 34);
      g.destroy();
    }
    // Energy pylon — floor-mounted, beam shoots upward (32×60)
    {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      // Heavy base at bottom
      g.fillStyle(0x333355, 1);
      g.fillRect(0, 48, 32, 12);
      // Warning stripes on base
      g.fillStyle(0xffcc00, 1);
      g.fillRect(2, 48, 8, 12);
      g.fillRect(22, 48, 8, 12);
      g.fillStyle(0x1a1a44, 1);
      g.fillRect(2, 51, 8, 6);
      g.fillRect(22, 51, 8, 6);
      // Slim metal shaft
      g.fillStyle(0x555577, 1);
      g.fillRect(13, 10, 6, 38);
      // Glowing energy beam (thin, inside shaft)
      g.fillStyle(0xff0066, 0.35);
      g.fillRect(11, 8, 10, 40);
      g.fillStyle(0xff0066, 1);
      g.fillRect(14, 8, 4, 40);
      g.fillStyle(0xff88cc, 1);
      g.fillRect(15, 8, 2, 40);
      // Crystal tip at top
      g.fillStyle(0xff0066, 1);
      g.fillRect(12, 2, 8, 8);
      g.fillStyle(0xffffff, 1);
      g.fillRect(14, 0, 4, 4);
      g.generateTexture('obs_laser', 32, 60);
      g.destroy();
    }
    // Double crates
    {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x4a3010, 1);
      g.fillRect(0, 34, 40, 34);
      g.fillStyle(0x6a4818, 1);
      g.fillRect(2, 36, 36, 30);
      g.fillStyle(0x8a6020, 1);
      g.fillRect(0, 34, 40, 3);
      g.fillRect(0, 34, 3, 34);
      g.fillRect(37, 34, 3, 34);
      g.fillStyle(0xffdd88, 0.5);
      g.fillRect(12, 34, 16, 34);
      g.fillRect(0, 48, 40, 6);
      g.fillStyle(0x553818, 1);
      g.fillRect(4, 4, 32, 30);
      g.fillStyle(0x7a5820, 1);
      g.fillRect(6, 6, 28, 26);
      g.fillStyle(0x9a7030, 1);
      g.fillRect(4, 4, 32, 3);
      g.fillRect(4, 4, 3, 30);
      g.fillRect(33, 4, 3, 30);
      g.fillStyle(0xffdd88, 0.4);
      g.fillRect(16, 4, 12, 30);
      g.fillRect(4, 16, 32, 6);
      g.generateTexture('obs_double', 40, 68);
      g.destroy();
    }
  }

  _makeParticle() {
    let g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture('particle', 4, 4);
    g.destroy();

    g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(C.accent, 1);
    g.fillRect(0, 0, 6, 6);
    g.generateTexture('particle_blue', 6, 6);
    g.destroy();

    g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(C.orange, 1);
    g.fillRect(0, 0, 8, 8);
    g.generateTexture('particle_fire', 8, 8);
    g.destroy();
  }

  _makeEnemy() {
    // 48×32 alien spaceship, flies from right
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // Main hull
    g.fillStyle(0x7700bb, 1);
    g.fillRect(6, 10, 36, 14);
    // Cockpit dome
    g.fillStyle(0xaa00ee, 1);
    g.fillRect(14, 4, 18, 12);
    // Visor (red)
    g.fillStyle(0xff2200, 0.9);
    g.fillRect(16, 6, 14, 7);
    // Visor shine
    g.fillStyle(0xff8866, 0.6);
    g.fillRect(17, 7, 5, 3);
    // Wings
    g.fillStyle(0x550088, 1);
    g.fillRect(0, 14, 10, 8);
    g.fillRect(38, 14, 10, 8);
    // Wing tips (bright)
    g.fillStyle(0xdd00ff, 1);
    g.fillRect(0, 14, 3, 8);
    g.fillRect(45, 14, 3, 8);
    // Engine glow left/right
    g.fillStyle(0xff6600, 1);
    g.fillRect(8, 24, 8, 5);
    g.fillRect(32, 24, 8, 5);
    g.fillStyle(0xffee00, 0.7);
    g.fillRect(10, 25, 4, 3);
    g.fillRect(34, 25, 4, 3);
    // Gun barrel (left side, faces left when moving)
    g.fillStyle(0xcccccc, 1);
    g.fillRect(0, 16, 8, 4);
    g.generateTexture('enemy', 48, 32);
    g.destroy();
  }

  _makeBullet() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // Glowing projectile
    g.fillStyle(0xff4400, 0.4);
    g.fillRect(0, 0, 14, 7);
    g.fillStyle(0xff4400, 1);
    g.fillRect(2, 1, 10, 5);
    g.fillStyle(0xffcc00, 1);
    g.fillRect(8, 2, 4, 3);
    g.generateTexture('bullet', 14, 7);
    g.destroy();
  }
}

// ══════════════════════════════════════════════════════
//  MenuScene
// ══════════════════════════════════════════════════════
class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.add.image(0, 0, 'stars0').setOrigin(0, 0).setAlpha(0.6);
    this.add.image(0, 0, 'stars1').setOrigin(0, 0);

    this.add.text(cx, cy - 130, '[ SPACE RUNNER ]', {
      fontSize: '36px', fontFamily: 'Courier New',
      color: '#00d4ff', stroke: '#003344', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(cx, cy - 90, 'Infinite Space Runner', {
      fontSize: '18px', fontFamily: 'Courier New', color: '#aaccff',
    }).setOrigin(0.5);

    const best = localStorage.getItem('spaceRunnerBest') || 0;
    this.add.text(cx, cy - 50, `BEST SCORE: ${best}`, {
      fontSize: '20px', fontFamily: 'Courier New', color: '#ffee00',
    }).setOrigin(0.5);

    const instrStyle = { fontSize: '15px', fontFamily: 'Courier New', color: '#88aacc' };
    this.add.text(cx, cy + 5,  '[ SPACE / ↑ ] Jump  —  Double Jump available', instrStyle).setOrigin(0.5);
    this.add.text(cx, cy + 28, '[ Mobile: Tap screen or the JUMP button ]',     instrStyle).setOrigin(0.5);
    this.add.text(cx, cy + 51, '[ Stomp enemies from above to score +50 pts ]', instrStyle).setOrigin(0.5);
    this.add.text(cx, cy + 74, '[ 3 lives — respawn on hit, survive! ]',        instrStyle).setOrigin(0.5);

    const btn = this.add.text(cx, cy + 130, '▶  START GAME', {
      fontSize: '26px', fontFamily: 'Courier New',
      color: '#ffffff', backgroundColor: '#003366',
      padding: { x: 24, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.tweens.add({ targets: btn, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });

    const start = () => this.scene.start('Game');
    btn.on('pointerdown', start);
    this.input.keyboard.on('keydown-SPACE', start);
    this.input.keyboard.on('keydown-UP', start);
    this.input.on('pointerdown', start);

    this.add.text(4, this.scale.height - 16, 'v2.0', {
      fontSize: '11px', fontFamily: 'Courier New', color: '#334455',
    });
  }
}

// ══════════════════════════════════════════════════════
//  GameScene
// ══════════════════════════════════════════════════════
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  // ── create ─────────────────────────────────────────
  create() {
    this.GW = this.scale.width;
    this.GH = this.scale.height;
    this.floorY = this.GH - 60;

    // Game state
    this._speed      = BASE_SPEED;
    this._score      = 0;
    this._elapsed    = 0;
    this._lives      = MAX_LIVES;

    // Player state
    this._alive      = true;   // false = mid-death animation
    this._dying      = false;  // true = playing explosion, not yet respawned
    this._invincible = false;
    this._invincibleEnd = 0;
    this._jumpsLeft  = 2;
    this._onGround   = false;

    // Object arrays
    this._obstacles = [];
    this._enemies   = [];
    this._bullets   = [];

    // Timers
    this._obstacleTimer = 0;
    this._enemyTimer    = Phaser.Math.Between(ENEMY_SPAWN_MIN, ENEMY_SPAWN_MAX);

    this._createBackground();
    this._createFloor();
    this._createAnims();
    this._createAstronaut();
    this._createParticles();
    this._createUI();
    this._setupInput();
    this._setupJumpButton();
  }

  // ── Animations (created once) ───────────────────────
  _createAnims() {
    if (!this.anims.exists('run')) {
      this.anims.create({
        key: 'run',
        frames: [
          { key: 'astronaut', frame: 'run0' },
          { key: 'astronaut', frame: 'run1' },
          { key: 'astronaut', frame: 'run2' },
          { key: 'astronaut', frame: 'run3' },
        ],
        frameRate: 10, repeat: -1,
      });
    }
    if (!this.anims.exists('jump_anim')) {
      this.anims.create({
        key: 'jump_anim',
        frames: [{ key: 'astronaut', frame: 'jump' }],
        frameRate: 1, repeat: -1,
      });
    }
    if (!this.anims.exists('dead_anim')) {
      this.anims.create({
        key: 'dead_anim',
        frames: [{ key: 'astronaut', frame: 'dead' }],
        frameRate: 1, repeat: -1,
      });
    }
  }

  // ── Background ─────────────────────────────────────
  _createBackground() {
    this._bg0a = this.add.image(0,   0, 'stars0').setOrigin(0, 0).setAlpha(0.5);
    this._bg0b = this.add.image(800, 0, 'stars0').setOrigin(0, 0).setAlpha(0.5);
    this._bg1a = this.add.image(0,   0, 'stars1').setOrigin(0, 0);
    this._bg1b = this.add.image(800, 0, 'stars1').setOrigin(0, 0);
  }

  // ── Floor ──────────────────────────────────────────
  _createFloor() {
    this._floor0 = this.add.image(0,   this.floorY, 'floor').setOrigin(0, 0);
    this._floor1 = this.add.image(800, this.floorY, 'floor').setOrigin(0, 0);

    // Solid static floor body — top edge sits exactly at floorY
    // center = floorY + 5, height = 10  →  top = floorY, bottom = floorY+10
    this._floorStatic = this.physics.add.staticImage(
      this.GW / 2, this.floorY + 5, null
    );
    this._floorStatic.setVisible(false);
    this._floorStatic.setSize(this.GW * 8, 10);
    this._floorStatic.refreshBody();
  }

  // ── Astronaut ──────────────────────────────────────
  _createAstronaut() {
    // Spawn at floorY+2 so body bottom (player.y-2) touches floor top (floorY)
    // Body math: display size 64×96, origin(0.5,1)
    //   body.y   = player.y - 96 + offset.y*2
    //   body.bot = body.y + height*2 = player.y - 96 + offset.y*2 + height*2
    //   Want body.bot = player.y - 2 → offset.y*2 + height*2 = 94 → with height=40: offset.y=7
    //   Want body centered: offset.x = 7 (gives ±18 px from center)
    this._player = this.physics.add.sprite(
      120, this.floorY + 2, 'astronaut', 'run0'
    );
    this._player.setOrigin(0.5, 1);
    this._player.setScale(2);
    this._player.body.setGravityY(GRAVITY);
    this._player.body.setMaxVelocityY(600);
    this._player.setCollideWorldBounds(false); // we guard with a clamp instead
    this._player.body.setSize(18, 40);  // body = 36×80 world px after ×2 scale
    this._player.body.setOffset(7, 7);  // body bottom = player.y - 2

    // Collider with floor resets jump count
    this.physics.add.collider(this._player, this._floorStatic, () => {
      if (!this._dying) this._land();
    });

    this._player.play('run');
  }

  // ── Particles ──────────────────────────────────────
  _createParticles() {
    this._dustEmitter = this.add.particles(0, 0, 'particle', {
      speed: { min: 20, max: 70 },
      angle: { min: 160, max: 200 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.6, end: 0 },
      lifespan: 300,
      quantity: 0,
      tint: [0x8888cc, 0xaaaadd, 0xccccff],
    });

    this._explodeEmitter = this.add.particles(0, 0, 'particle_fire', {
      speed: { min: 80, max: 300 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.5, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 600,
      quantity: 0,
      tint: [C.orange, C.red, C.yellow, 0xffffff],
    });

    this._explodeEmitter2 = this.add.particles(0, 0, 'particle_blue', {
      speed: { min: 60, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 800,
      quantity: 0,
      tint: [C.accent, 0xffffff, 0x88eeff],
    });
  }

  // ── UI ─────────────────────────────────────────────
  _createUI() {
    const base = { fontFamily: 'Courier New', stroke: '#000022', strokeThickness: 4 };

    this._heartsTxt = this.add.text(16, 14, '', {
      ...base, fontSize: '22px', color: '#ff4444',
    }).setDepth(10);

    this._scoreTxt = this.add.text(16, 42, 'SCORE: 0', {
      ...base, fontSize: '18px', color: '#00d4ff',
    }).setDepth(10);

    const best = localStorage.getItem('spaceRunnerBest') || 0;
    this._bestTxt = this.add.text(this.GW - 16, 14, `BEST: ${best}`, {
      ...base, fontSize: '18px', color: '#00d4ff',
    }).setOrigin(1, 0).setDepth(10);

    this._speedTxt = this.add.text(this.GW / 2, 14, 'SPD x1.0', {
      fontSize: '15px', fontFamily: 'Courier New', color: '#aaccff',
      stroke: '#000022', strokeThickness: 3,
    }).setOrigin(0.5, 0).setDepth(10);

    this._updateHeartsUI();
  }

  _updateHeartsUI() {
    const full  = '♥ '.repeat(this._lives);
    const empty = '♡ '.repeat(MAX_LIVES - this._lives);
    this._heartsTxt.setText(full + empty);
  }

  // ── Input ──────────────────────────────────────────
  _setupInput() {
    this._cursors   = this.input.keyboard.createCursorKeys();
    this._spaceKey  = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this._jumpCooldown = 0;
    this.input.on('pointerdown', () => this._doJump());
  }

  _setupJumpButton() {
    const btn = document.getElementById('jump-btn');
    if (!btn) return;
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); this._doJump(); }, { passive: false });
    btn.addEventListener('mousedown',  (e) => { e.preventDefault(); this._doJump(); });
  }

  // ── Jump ───────────────────────────────────────────
  _doJump() {
    // Block during death animation or game-over wait
    if (this._dying) return;
    const now = this.time.now;
    if (now - this._jumpCooldown < 50) return;
    this._jumpCooldown = now;

    if (this._jumpsLeft > 0) {
      this._player.setAlpha(1); // make sure visible during invincibility flash
      this._player.body.setVelocityY(JUMP_VEL);
      this._jumpsLeft--;
      this._player.play('jump_anim');
      this._dustEmitter.setPosition(this._player.x, this._player.y);
      this._dustEmitter.explode(6);
    }
  }

  // Called by floor collider when player touches ground
  _land() {
    // Only reset when actually coming from above (not sliding along floor)
    if (this._player.body.velocity.y >= -10) {
      this._jumpsLeft = 2;
      this._onGround  = true;
      if (this._player.anims.currentAnim &&
          this._player.anims.currentAnim.key !== 'run') {
        this._player.play('run');
      }
    }
  }

  // ── Obstacles ──────────────────────────────────────
  _spawnObstacle() {
    const x = this.GW + 80;
    let pool;
    if (this._score < 200)      pool = ['crate', 'crate', 'tall'];
    else if (this._score < 600) pool = ['crate', 'tall', 'tall', 'double', 'laser'];
    else                         pool = ['crate', 'tall', 'double', 'laser'];

    const type = pool[Phaser.Math.Between(0, pool.length - 1)];
    let obs;

    switch (type) {
      case 'tall':
        obs = this.physics.add.staticImage(x, this.floorY, 'obs_tall');
        obs.setOrigin(0.5, 1);
        obs.body.setSize(18, 74);   // narrow — easy to clip past
        obs.body.setOffset(5, 3);
        break;
      case 'crate':
        obs = this.physics.add.staticImage(x, this.floorY, 'obs_crate');
        obs.setOrigin(0.5, 1);
        obs.body.setSize(32, 28);   // slightly smaller than texture
        obs.body.setOffset(4, 3);
        break;
      case 'laser':
        // Energy pylon sits on floor, beam shoots upward — player jumps over it
        obs = this.physics.add.staticImage(x, this.floorY, 'obs_laser');
        obs.setOrigin(0.5, 1);
        obs.body.setSize(14, 54);   // narrow beam hitbox
        obs.body.setOffset(9, 3);
        this.tweens.add({ targets: obs, alpha: 0.65, duration: 280, yoyo: true, repeat: -1 });
        break;
      case 'double':
        obs = this.physics.add.staticImage(x, this.floorY, 'obs_double');
        obs.setOrigin(0.5, 1);
        obs.body.setSize(32, 62);   // slightly smaller than texture
        obs.body.setOffset(4, 3);
        break;
    }

    obs.refreshBody();
    this._obstacles.push(obs);

    this.physics.add.overlap(this._player, obs, () => {
      this._takeDamage();
    });
  }

  // ── Enemies ────────────────────────────────────────
  _spawnEnemy() {
    const x = this.GW + 60;
    // Random height: from mid-air down to just above floor (allow stomp)
    const minY = 80;
    const maxY = this.floorY - 80;
    const y    = Phaser.Math.Between(minY, maxY);

    const enemy = this.physics.add.image(x, y, 'enemy');
    enemy.setScale(2);
    enemy.body.setAllowGravity(false);
    enemy.body.setImmovable(true);
    // Tight hitbox
    enemy.body.setSize(36, 22);
    enemy.body.setOffset(6, 4);

    // Bob up/down gently
    this.tweens.add({
      targets: enemy,
      y: y + 18,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Schedule periodic shooting
    enemy._fireTimer = Phaser.Math.Between(1200, 2800);
    enemy._fireElapsed = 0;
    enemy._alive = true;

    this._enemies.push(enemy);

    // Stomp detection: player falls onto enemy top
    this.physics.add.overlap(this._player, enemy, () => {
      if (!enemy._alive) return;
      // Stomp = player moving downward AND player's bottom is near enemy top
      const playerBottom = this._player.y; // origin is bottom
      const enemyTop = enemy.y - (enemy.displayHeight / 2);
      if (this._player.body.velocity.y > 60 && playerBottom <= enemyTop + 20) {
        this._stompEnemy(enemy);
      } else {
        this._takeDamage();
      }
    });
  }

  _stompEnemy(enemy) {
    if (!enemy._alive) return;
    enemy._alive = false;

    // Bounce player up
    this._player.body.setVelocityY(JUMP_VEL * 0.7);
    this._jumpsLeft = 1; // allow one more jump after stomp

    // Score bonus
    this._score += 50;

    // Explosion at enemy position
    const ex = enemy.x, ey = enemy.y;
    this._explodeEmitter.setPosition(ex, ey);
    this._explodeEmitter.explode(20);
    this._explodeEmitter2.setPosition(ex, ey);
    this._explodeEmitter2.explode(12);

    // Flash score popup
    const popup = this.add.text(ex, ey - 20, '+50', {
      fontSize: '20px', fontFamily: 'Courier New',
      color: '#ffee00', stroke: '#443300', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({
      targets: popup, y: ey - 60, alpha: 0,
      duration: 800, onComplete: () => popup.destroy(),
    });

    // Remove enemy
    const idx = this._enemies.indexOf(enemy);
    if (idx !== -1) this._enemies.splice(idx, 1);
    enemy.destroy();
  }

  _fireEnemyBullet(enemy) {
    if (!enemy._alive) return;
    const bx = enemy.x - (enemy.displayWidth / 2) - 4;
    const by = enemy.y + 4;
    const bullet = this.physics.add.image(bx, by, 'bullet');
    bullet.body.setAllowGravity(false);
    bullet.body.setVelocityX(-BULLET_SPEED);
    bullet.body.setSize(12, 5);
    this._bullets.push(bullet);

    this.physics.add.overlap(this._player, bullet, () => {
      if (!bullet.active) return;
      bullet.destroy();
      const i = this._bullets.indexOf(bullet);
      if (i !== -1) this._bullets.splice(i, 1);
      this._takeDamage();
    });
  }

  // ── Damage / Respawn ───────────────────────────────
  _takeDamage() {
    if (this._dying || this._invincible) return;

    this._lives--;
    this._updateHeartsUI();
    this._dying = true;

    // Explosion
    const px = this._player.x, py = this._player.y - 40;
    this._explodeEmitter.setPosition(px, py);
    this._explodeEmitter.explode(30);
    this._explodeEmitter2.setPosition(px, py);
    this._explodeEmitter2.explode(20);
    this.cameras.main.shake(300, 0.012);

    // Play dead animation in-place — player stays on the ground
    this._player.play('dead_anim');
    this._player.body.setVelocityX(0);
    this._player.body.setVelocityY(0);
    // Gravity stays enabled; floor collider keeps player grounded

    this.time.delayedCall(500, () => {
      this._player.setAlpha(0);

      if (this._lives <= 0) {
        // Save best score
        const best = parseInt(localStorage.getItem('spaceRunnerBest') || '0', 10);
        if (this._score > best) localStorage.setItem('spaceRunnerBest', this._score);
        this.time.delayedCall(600, () => {
          this.scene.start('GameOver', { score: this._score });
        });
      } else {
        this.time.delayedCall(300, () => this._respawn());
      }
    });
  }

  _respawn() {
    // floorY+2 → body bottom = (floorY+2)-2 = floorY = floor top
    const spawnY = this.floorY + 2;
    this._player.setPosition(120, spawnY);
    this._player.setAlpha(1);
    this._player.body.reset(120, spawnY);
    this._player.body.setVelocity(0, 0);
    // gravity was never disabled, no need to restore
    this._player.play('run');

    this._jumpsLeft = 2;
    this._onGround  = true;
    this._dying     = false;

    // Grant invincibility
    this._invincible    = true;
    this._invincibleEnd = this.time.now + INVINCIBLE_DURATION;

    // Clear any obstacles/enemies/bullets that are on screen near the player
    for (let i = this._obstacles.length - 1; i >= 0; i--) {
      const o = this._obstacles[i];
      if (o.x < this.GW + 50) {
        o.destroy();
        this._obstacles.splice(i, 1);
      }
    }
    for (let i = this._enemies.length - 1; i >= 0; i--) {
      const e = this._enemies[i];
      if (e.x < this.GW + 50) {
        e.destroy();
        this._enemies.splice(i, 1);
      }
    }
    for (let i = this._bullets.length - 1; i >= 0; i--) {
      this._bullets[i].destroy();
    }
    this._bullets = [];

    // Reset timers so no immediate obstacle spawns
    this._obstacleTimer = -(OBSTACLE_MIN_GAP * 0.6);
    this._enemyTimer    = Phaser.Math.Between(ENEMY_SPAWN_MIN, ENEMY_SPAWN_MAX);
  }

  // ── Update ─────────────────────────────────────────
  update(time, delta) {
    // Allow background scroll even when dying
    const dt = delta / 1000;

    if (!this._dying) {
      this._elapsed += dt;
      this._speed = BASE_SPEED + this._elapsed * SPEED_INC;

      // Score
      this._score = Math.floor(this._elapsed * 10 + (this._speed - BASE_SPEED) * 0.4);
      this._scoreTxt.setText(`SCORE: ${this._score}`);
      const best = parseInt(localStorage.getItem('spaceRunnerBest') || '0', 10);
      this._bestTxt.setText(`BEST: ${Math.max(best, this._score)}`);
      this._speedTxt.setText(`SPD x${(this._speed / BASE_SPEED).toFixed(1)}`);

      // Keyboard jump
      if (Phaser.Input.Keyboard.JustDown(this._cursors.up) ||
          Phaser.Input.Keyboard.JustDown(this._spaceKey)) {
        this._doJump();
      }

      // Invincibility flash
      if (this._invincible) {
        if (time >= this._invincibleEnd) {
          this._invincible = false;
          this._player.setAlpha(1);
        } else {
          // Flash at 8 Hz
          this._player.setAlpha(Math.sin(time / 60) > 0 ? 1 : 0.25);
        }
      }

      // Ground tracking (for anim transition)
      this._onGround = this._player.body.blocked.down;
      if (this._onGround &&
          this._player.anims.currentAnim &&
          this._player.anims.currentAnim.key === 'jump_anim') {
        this._player.play('run');
        this._jumpsLeft = 2;
      }

      // Dust on floor
      if (this._onGround) {
        this._dustEmitter.setPosition(this._player.x - 14, this._player.y);
        this._dustEmitter.explode(1);
      }
    }

    // ── Hard floor clamp (bulletproof fallback) ──
    // Player can NEVER fall below the floor regardless of physics state
    const floorRestY = this.floorY + 2; // where player.y sits when grounded
    if (this._player.y > floorRestY + 4) {
      this._player.setY(floorRestY);
      this._player.body.setVelocityY(0);
      if (!this._dying) {
        this._jumpsLeft = 2;
        if (this._player.anims.currentAnim &&
            this._player.anims.currentAnim.key === 'jump_anim') {
          this._player.play('run');
        }
      }
    }

    // ── Scroll backgrounds ──
    const s0 = this._speed * 0.08 * dt;
    const s1 = this._speed * 0.25 * dt;
    const sf = this._speed * dt;

    this._bg0a.x -= s0; this._bg0b.x -= s0;
    this._bg1a.x -= s1; this._bg1b.x -= s1;
    this._floor0.x -= sf; this._floor1.x -= sf;

    if (this._bg0a.x <= -800) this._bg0a.x = this._bg0b.x + 800;
    if (this._bg0b.x <= -800) this._bg0b.x = this._bg0a.x + 800;
    if (this._bg1a.x <= -800) this._bg1a.x = this._bg1b.x + 800;
    if (this._bg1b.x <= -800) this._bg1b.x = this._bg1a.x + 800;
    if (this._floor0.x <= -800) this._floor0.x = this._floor1.x + 800;
    if (this._floor1.x <= -800) this._floor1.x = this._floor0.x + 800;

    if (this._dying) return; // don't move obstacles/enemies during death animation

    // ── Move + cull obstacles ──
    for (let i = this._obstacles.length - 1; i >= 0; i--) {
      const obs = this._obstacles[i];
      obs.x -= this._speed * dt;
      obs.body.reset(obs.x, obs.y);
      if (obs.x < -120) { obs.destroy(); this._obstacles.splice(i, 1); }
    }

    // ── Spawn obstacles ──
    this._obstacleTimer += delta;
    const gap = Math.max(OBSTACLE_MIN_GAP_FLOOR, OBSTACLE_MIN_GAP - this._elapsed * 6);
    if (this._obstacleTimer >= gap) {
      this._obstacleTimer = 0;
      this._spawnObstacle();
    }

    // ── Move enemies + fire bullets ──
    for (let i = this._enemies.length - 1; i >= 0; i--) {
      const e = this._enemies[i];
      if (!e._alive) continue;

      e.x -= this._speed * 0.65 * dt;
      e.body.reset(e.x, e.y);

      // Fire timer
      e._fireElapsed += delta;
      if (e._fireElapsed >= e._fireTimer) {
        e._fireElapsed = 0;
        e._fireTimer = Phaser.Math.Between(1800, 3200);
        this._fireEnemyBullet(e);
      }

      if (e.x < -80) { e.destroy(); this._enemies.splice(i, 1); }
    }

    // ── Spawn enemies ──
    this._enemyTimer -= delta;
    if (this._enemyTimer <= 0) {
      this._enemyTimer = Phaser.Math.Between(ENEMY_SPAWN_MIN, ENEMY_SPAWN_MAX);
      this._spawnEnemy();
    }

    // ── Move + cull bullets ──
    for (let i = this._bullets.length - 1; i >= 0; i--) {
      const b = this._bullets[i];
      if (!b.active) { this._bullets.splice(i, 1); continue; }
      if (b.x < -20) { b.destroy(); this._bullets.splice(i, 1); }
    }
  }
}

// ══════════════════════════════════════════════════════
//  GameOverScene
// ══════════════════════════════════════════════════════
class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }
  init(data) { this._score = data.score || 0; }

  create() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.add.image(0, 0, 'stars0').setOrigin(0, 0).setAlpha(0.5);
    this.add.image(0, 0, 'stars1').setOrigin(0, 0);

    const panel = this.add.graphics();
    panel.fillStyle(0x000033, 0.88);
    panel.fillRoundedRect(cx - 220, cy - 160, 440, 320, 16);
    panel.lineStyle(2, C.accent, 0.8);
    panel.strokeRoundedRect(cx - 220, cy - 160, 440, 320, 16);

    this.add.text(cx, cy - 125, '[ GAME OVER ]', {
      fontSize: '34px', fontFamily: 'Courier New',
      color: '#ff3333', stroke: '#220000', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(cx, cy - 60, 'YOUR SCORE', {
      fontSize: '18px', fontFamily: 'Courier New', color: '#aaccff',
    }).setOrigin(0.5);

    this.add.text(cx, cy - 20, `${this._score}`, {
      fontSize: '52px', fontFamily: 'Courier New',
      color: '#ffee00', stroke: '#443300', strokeThickness: 6,
    }).setOrigin(0.5);

    const best = parseInt(localStorage.getItem('spaceRunnerBest') || '0', 10);
    const newRecord = this._score >= best && this._score > 0;
    this.add.text(cx, cy + 45, newRecord ? `★ NEW RECORD: ${this._score} ★` : `BEST: ${best}`, {
      fontSize: '20px', fontFamily: 'Courier New',
      color: newRecord ? '#ffee00' : '#88aacc',
    }).setOrigin(0.5);

    const retryBtn = this.add.text(cx - 90, cy + 108, '[ PLAY AGAIN ]', {
      fontSize: '20px', fontFamily: 'Courier New',
      color: '#ffffff', backgroundColor: '#003366',
      padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    retryBtn.on('pointerover', () => retryBtn.setColor('#00d4ff'));
    retryBtn.on('pointerout',  () => retryBtn.setColor('#ffffff'));
    retryBtn.on('pointerdown', () => this.scene.start('Game'));

    const menuBtn = this.add.text(cx + 90, cy + 108, '[ MENU ]', {
      fontSize: '20px', fontFamily: 'Courier New',
      color: '#aaccff', backgroundColor: '#001133',
      padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    menuBtn.on('pointerover', () => menuBtn.setColor('#00d4ff'));
    menuBtn.on('pointerout',  () => menuBtn.setColor('#aaccff'));
    menuBtn.on('pointerdown', () => this.scene.start('Menu'));

    this.input.keyboard.on('keydown-SPACE', () => this.scene.start('Game'));
    this.input.keyboard.on('keydown-ENTER', () => this.scene.start('Game'));

    if (newRecord) {
      const star = this.add.text(cx, cy - 138, '★ NEW RECORD ★', {
        fontSize: '15px', fontFamily: 'Courier New', color: '#ffee00',
      }).setOrigin(0.5);
      this.tweens.add({ targets: star, alpha: 0, duration: 500, yoyo: true, repeat: -1 });
    }
  }
}

// ══════════════════════════════════════════════════════
//  Bootstrap
// ══════════════════════════════════════════════════════
(function () {
  const config = {
    type: Phaser.AUTO,
    backgroundColor: '#020210',
    parent: 'game-container',
    physics: {
      default: 'arcade',
      arcade: { gravity: { y: 0 }, debug: false },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 800,
      height: 450,
    },
    scene: [BootScene, MenuScene, GameScene, GameOverScene],
    render: { pixelArt: true, antialias: false },
  };

  new Phaser.Game(config);
  document.body.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
})();
