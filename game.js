const W = 960;
const H = 540;
const ZONE_WIDTH = 960;
const WORLD_WIDTH = 4800;

const story = [
  {
    title: "EL SENDERO",
    text: "Al principio ni siquiera parecíamos destinados a llevarnos bien. Éramos dos desconocidos que coincidieron en el mismo grupo. Qué curioso que algo tan pequeño terminara convirtiéndose en algo tan importante."
  },
  {
    title: "LA PLAZA",
    text: "Después llegaron las conversaciones privadas, los juegos y las preguntas. Siempre encontrábamos algo más que decir. Me encanta que, sin buscarlo demasiado, empezáramos a encontrarnos."
  },
  {
    title: "EL LAGO",
    text: "Poco a poco comenzaste a formar parte de mis días. Hablar contigo dejó de ser una casualidad y se convirtió en una de esas pequeñas cosas que esperaba con ilusión."
  },
  {
    title: "EL RELOJ",
    text: "Hubo sentimientos, dudas y tiempo para descubrir lo que queríamos. Y entonces llegó el 6 de noviembre. Un día que guardo con muchísimo cariño porque fue el comienzo de nosotros."
  },
  {
    title: "LA ÚLTIMA SEÑAL",
    text: "Si llegaste hasta aquí, encontraste todas las señales. Pero hay algo que no podía guardar en un fragmento: me hace muy feliz compartir esta historia contigo."
  }
];

const zoneNames = [
  "EL SENDERO",
  "LA PLAZA",
  "EL LAGO",
  "EL RELOJ",
  "LA CELEBRACIÓN"
];

class FestivalScene extends Phaser.Scene {
  constructor() {
    super("Festival");
    this.collected = [];
    this.player = null;
    this.toto = null;
    this.interactionReady = false;
    this.gamePaused = true;
    this.keys = { left: false, right: false };
    this.endingStarted = false;
    this.zoneDecor = [];
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, H);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, H);

    this.createBackground();
    this.createPlatforms();
    this.createPlayer();
    this.createSignals();
    this.createDecorations();
    this.createControls();
    this.createEffects();

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(280, 150);

    this.input.keyboard.on("keydown-E", () => this.interact());
    this.input.keyboard.on("keydown-SPACE", () => this.jump());

    this.physics.add.collider(this.player, this.ground);
    this.physics.add.collider(this.player, this.platforms);

    this.physics.add.overlap(
      this.player,
      this.signals,
      this.collectSignal,
      null,
      this
    );

    this.input.keyboard.on("keydown", (event) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") {
        this.keys.left = true;
      }

      if (event.code === "ArrowRight" || event.code === "KeyD") {
        this.keys.right = true;
      }
    });

    this.input.keyboard.on("keyup", (event) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") {
        this.keys.left = false;
      }

      if (event.code === "ArrowRight" || event.code === "KeyD") {
        this.keys.right = false;
      }
    });

    this.createFestivalLights();
    this.updateHUD();
  }

  createBackground() {
    const graphics = this.add.graphics();

    const skyColors = [
      0x15223a,
      0x18283c,
      0x1d3542,
      0x1b2d43,
      0x15243b
    ];

    for (let i = 0; i < 5; i++) {
      graphics.fillStyle(skyColors[i], 1);
      graphics.fillRect(i * ZONE_WIDTH, 0, ZONE_WIDTH, H);
    }

    for (let i = 0; i < 320; i++) {
      const x = Phaser.Math.Between(0, WORLD_WIDTH);
      const y = Phaser.Math.Between(25, 340);
      const size = Phaser.Math.Between(2, 4);

      const star = this.add.rectangle(
        x,
        y,
        size,
        size,
        i % 5 === 0 ? 0xd7c99f : 0xb7c9c4,
        Phaser.Math.FloatBetween(0.3, 0.9)
      );

      star.setScrollFactor(0.35);

      this.tweens.add({
        targets: star,
        alpha: 0.2,
        duration: Phaser.Math.Between(700, 2200),
        yoyo: true,
        repeat: -1
      });
    }

    // Siluetas de montañas
    for (let i = 0; i < 80; i++) {
      const x = i * 70;
      const height = Phaser.Math.Between(65, 150);

      const mountain = this.add.rectangle(
        x,
        430 - height / 2,
        75,
        height,
        0x1b3040
      );

      mountain.setScrollFactor(0.7);
    }

    // Lunas y planetas
    const planets = [
      { x: 500, y: 125, r: 55, c: 0x647c80 },
      { x: 1450, y: 115, r: 70, c: 0x718879 },
      { x: 2350, y: 110, r: 48, c: 0x8c7d72 },
      { x: 3250, y: 115, r: 62, c: 0x65758d },
      { x: 4200, y: 100, r: 75, c: 0x8b8069 }
    ];

    planets.forEach((p) => {
      const planet = this.add.circle(p.x, p.y, p.r, p.c);
      planet.setScrollFactor(0.55);

      this.add.ellipse(
        p.x,
        p.y + 15,
        p.r * 2.5,
        12,
        0xb7b69b,
        0.3
      ).setScrollFactor(0.55);
    });
  }

  createPlatforms() {
    this.ground = this.add.rectangle(
      WORLD_WIDTH / 2,
      520,
      WORLD_WIDTH,
      40,
      0x344d4b
    );

    this.physics.add.existing(this.ground, true);

    this.add.rectangle(
      WORLD_WIDTH / 2,
      498,
      WORLD_WIDTH,
      5,
      0x829b83
    );

    this.platforms = this.physics.add.staticGroup();

    for (let zone = 0; zone < 5; zone++) {
      const base = zone * ZONE_WIDTH;

      const platformData = [
        [base + 200, 405, 160, 20],
        [base + 430, 340, 150, 20],
        [base + 660, 405, 150, 20],
        [base + 790, 330, 120, 20]
      ];

      platformData.forEach(([x, y, w, h]) => {
        const platform = this.add.rectangle(
          x,
          y,
          w,
          h,
          0x526b68
        );

        this.add.rectangle(
          x,
          y - h / 2,
          w,
          6,
          0xa4b39a
        );

        this.physics.add.existing(platform, true);
        this.platforms.add(platform);
      });
    }
  }

  createPlayer() {
    this.player = this.physics.add.sprite(70, 440, null);

    this.player.setSize(25, 45);
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0);
    this.player.setMaxVelocity(230, 650);
    this.player.setDragX(1100);

    const texture = this.make.graphics({
      x: 0,
      y: 0,
      add: false
    });

    // Personaje provisional de Toto.
    texture.fillStyle(0x684c3e);
    texture.fillRect(8, 0, 20, 8);
    texture.fillRect(5, 6, 25, 7);

    texture.fillStyle(0xd1a17d);
    texture.fillRect(8, 12, 18, 13);

    texture.fillStyle(0x263548);
    texture.fillRect(11, 17, 4, 3);
    texture.fillRect(20, 17, 4, 3);

    texture.fillStyle(0x647f9c);
    texture.fillRect(5, 25, 26, 17);

    texture.fillStyle(0x34475c);
    texture.fillRect(8, 42, 7, 7);
    texture.fillRect(21, 42, 7, 7);

    texture.fillStyle(0x829b83);
    texture.fillRect(5, 48, 12, 5);
    texture.fillRect(19, 48, 12, 5);

    texture.generateTexture("toto-provisional", 36, 54);
    texture.destroy();

    this.player.setTexture("toto-provisional");
    this.player.setScale(1.25);
    this.player.body.setSize(26, 52);
    this.player.body.setOffset(5, 1);
    this.player.setDepth(10);
  }

  createSignals() {
    this.signals = this.physics.add.group({
      allowGravity: false,
      immovable: true
    });

    for (let i = 0; i < 5; i++) {
      const x = i * ZONE_WIDTH + 650;
      const y = 445;

      const signal = this.add.container(x, y);

      const glow = this.add.circle(0, 0, 28, 0xd7c99f, 0.12);
      const core = this.add.rectangle(0, 0, 14, 14, 0xd7c99f);
      const center = this.add.rectangle(0, 0, 5, 5, 0xffffff);

      signal.add([glow, core, center]);
      signal.setDepth(5);

      this.physics.add.existing(signal);
      signal.body.setAllowGravity(false);
      signal.body.setSize(40, 50);

      signal.index = i;
      signal.core = core;

      this.signals.add(signal);

      this.tweens.add({
        targets: signal,
        y: y - 12,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }
  }

  createDecorations() {
    for (let i = 0; i < 5; i++) {
      const base = i * ZONE_WIDTH;

      // Árboles y faroles
      for (let j = 0; j < 8; j++) {
        const x = base + j * 130 + 30;
        const tree = this.add.container(x, 470);

        const trunk = this.add.rectangle(0, -35, 14, 70, 0x654d3c);
        const leaves = this.add.rectangle(0, -85, 70, 80, 0x526e5b);
        const leaves2 = this.add.rectangle(-20, -70, 38, 45, 0x718b70);

        tree.add([trunk, leaves, leaves2]);
        tree.setDepth(2);

        if (j % 2 === 0) {
          const light = this.add.circle(x + 35, 380, 9, 0xd7c99f);
          light.setDepth(4);

          this.tweens.add({
            targets: light,
            alpha: 0.3,
            scale: 1.4,
            duration: 900,
            yoyo: true,
            repeat: -1
          });
        }
      }

      // Puestos de feria
      const stall = this.add.container(base + 400, 455);

      stall.add([
        this.add.rectangle(0, 0, 110, 80, 0x795d49),
        this.add.rectangle(0, -48, 130, 22, 0x829b83),
        this.add.rectangle(-35, 4, 8, 50, 0xd7c99f),
        this.add.rectangle(35, 4, 8, 50, 0xd7c99f)
      ]);

      stall.setDepth(3);

      // Banderines
      for (let k = 0; k < 7; k++) {
        const flag = this.add.rectangle(
          base + 200 + k * 30,
          180 + (k % 2) * 9,
          17,
          24,
          k % 2 === 0 ? 0x829b83 : 0xd7c99f
        );

        flag.setDepth(2);
      }

      // Puente del lago
      if (i === 2) {
        for (let k = 0; k < 8; k++) {
          this.add.rectangle(
            base + 100 + k * 30,
            470,
            26,
            12,
            0x795d49
          ).setDepth(4);
        }

        this.add.rectangle(
          base + 205,
          480,
          250,
          8,
          0xa18a6e
        ).setDepth(4);
      }

      // Torre del reloj
      if (i === 3) {
        this.add.rectangle(
          base + 490,
          345,
          150,
          250,
          0x344b55
        ).setDepth(2);

        this.add.rectangle(
          base + 490,
          260,
          110,
          12,
          0x829b83
        ).setDepth(3);

        this.add.circle(
          base + 490,
          230,
          45,
          0xd7c99f
        ).setDepth(3);

        this.add.circle(
          base + 490,
          230,
          36,
          0x344b55
        ).setDepth(4);

        this.add.rectangle(
          base + 490,
          212,
          4,
          27,
          0xd7c99f
        ).setDepth(5);

        this.add.rectangle(
          base + 500,
          230,
          22,
          4,
          0xd7c99f
        ).setDepth(5);
      }

      // Escenario final
      if (i === 4) {
        this.add.rectangle(
          base + 550,
          420,
          500,
          110,
          0x795d49
        ).setDepth(3);

        this.add.rectangle(
          base + 550,
          355,
          520,
          25,
          0x829b83
        ).setDepth(4);

        this.add.rectangle(
          base + 550,
          330,
          430,
          10,
          0xd7c99f
        ).setDepth(4);
      }
    }
  }

  createFestivalLights() {
    this.lights = [];

    for (let i = 0; i < 80; i++) {
      const light = this.add.circle(
        Phaser.Math.Between(0, WORLD_WIDTH),
        Phaser.Math.Between(180, 480),
        Phaser.Math.Between(2, 5),
        i % 3 === 0 ? 0xd7c99f : 0x829b83,
        0.65
      );

      light.setDepth(6);
      this.lights.push(light);

      this.tweens.add({
        targets: light,
        alpha: 0.15,
        duration: Phaser.Math.Between(600, 1800),
        yoyo: true,
        repeat: -1
      });
    }
  }

  createEffects() {
    this.time.addEvent({
      delay: 1300,
      loop: true,
      callback: () => {
        const x = this.cameras.main.scrollX +
          Phaser.Math.Between(0, W);

        const y = Phaser.Math.Between(120, 420);

        const particle = this.add.circle(
          x,
          y,
          3,
          0xd7c99f,
          0.8
        );

        this.tweens.add({
          targets: particle,
          y: y - 70,
          alpha: 0,
          duration: 1800,
          onComplete: () => particle.destroy()
        });
      }
    });
  }

  createControls() {
    const bind = (id, callback) => {
      const button = document.getElementById(id);

      if (!button) return;

      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        callback();
      });
    };

    bind("left", () => {
      this.keys.left = true;
    });

    bind("right", () => {
      this.keys.right = true;
    });

    bind("jump", () => this.jump());
    bind("action", () => this.interact());

    ["left", "right"].forEach((id) => {
      const button = document.getElementById(id);

      if (!button) return;

      const release = () => {
        this.keys[id] = false;
      };

      button.addEventListener("pointerup", release);
      button.addEventListener("pointerleave", release);
      button.addEventListener("pointercancel", release);
    });
  }

  jump() {
    if (this.gamePaused || !this.player.body.blocked.down) return;

    this.player.setVelocityY(-470);
  }

  collectSignal(player, signal) {
    if (this.collected.includes(signal.index)) return;

    this.collected.push(signal.index);
    signal.destroy();

    this.gamePaused = true;
    this.physics.world.pause();

    const i = this.collected.length - 1;

    showDialogue(
      story[i].title,
      story[i].text,
      i + 1
    );

    this.updateHUD();
    this.soundTone(500, 0.2);
  }

  interact() {
    if (this.gamePaused) return;

    const x = this.player.x;
    const zone = Math.min(4, Math.floor(x / ZONE_WIDTH));

    if (
      zone === 1 &&
      x % ZONE_WIDTH > 300 &&
      x % ZONE_WIDTH < 650
    ) {
      showDialogue(
        "UNA PREGUNTA",
        "¿Recuerdas cómo una conversación que parecía casual terminó convirtiéndose en algo que ambos esperábamos?",
        "PISTA"
      );

      this.gamePaused = true;
      this.physics.world.pause();
    }

    if (
      zone === 3 &&
      x % ZONE_WIDTH > 350 &&
      x % ZONE_WIDTH < 650
    ) {
      showDialogue(
        "06.11",
        "La fecha está aquí. El día en que decidimos comenzar algo que hoy estamos celebrando.",
        "COORDENADA"
      );

      this.gamePaused = true;
      this.physics.world.pause();
    }
  }

  updateHUD() {
    const progress = document.getElementById("progress");

    if (progress) {
      progress.textContent = "SEÑALES " + this.collected.length + " / 5";
    }
  }

  soundTone(freq, duration) {
    try {
      const audio = new AudioContext();
      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.frequency.value = freq;
      osc.type = "sine";

      gain.gain.setValueAtTime(0.04, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + duration
      );

      osc.connect(gain);
      gain.connect(audio.destination);

      osc.start();
      osc.stop(audio.currentTime + duration);
    } catch (e) {}
  }

  update() {
    if (this.gamePaused) return;

    if (this.keys.left) {
      this.player.setVelocityX(-210);
      this.player.setFlipX(true);
    } else if (this.keys.right) {
      this.player.setVelocityX(210);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
    }

    const zone = Math.min(
      4,
      Math.floor(this.player.x / ZONE_WIDTH)
    );

    const sector = document.getElementById("sector");

    if (sector) {
      sector.textContent = zoneNames[zone];
    }

    if (
      this.collected.length === 5 &&
      this.player.x > WORLD_WIDTH - 230
    ) {
      this.triggerEnding();
    }
  }

  triggerEnding() {
    if (this.endingStarted) return;

    this.endingStarted = true;
    this.gamePaused = true;
    this.physics.world.pause();

    // Tu personaje aparece junto a Toto.
    this.toto = this.add.rectangle(
      WORLD_WIDTH - 145,
      445,
      30,
      50,
      0x202a39
    ).setDepth(10);

    this.add.rectangle(
      WORLD_WIDTH - 145,
      420,
      30,
      20,
      0x829b83
    ).setDepth(11);

    this.cameras.main.flash(1300, 255, 226, 165);

    this.time.delayedCall(1800, () => {
      const ending = document.getElementById("ending");

      if (ending) {
        ending.classList.remove("hidden");
      }
    });

    this.soundTone(660, 0.5);
  }
}

function showDialogue(title, text, number) {
  document.getElementById("dialogue-title").textContent = title;
  document.getElementById("dialogue-text").textContent = text;
  document.getElementById("dialogue-label").textContent =
    "SEÑAL RECUPERADA · " + number;

  document.getElementById("dialogue").classList.remove("hidden");
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: W,
  height: H,
  backgroundColor: "#101a31",
  pixelArt: true,
  roundPixels: true,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 1100 },
      debug: false
    }
  },
  scene: [FestivalScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

const game = new Phaser.Game(config);

document.getElementById("start").onclick = () => {
  document.getElementById("intro").classList.add("hidden");

  const scene = game.scene.getScene("Festival");

  scene.gamePaused = false;
  scene.physics.world.resume();
};

document.getElementById("dialogue-next").onclick = () => {
  document.getElementById("dialogue").classList.add("hidden");

  const scene = game.scene.getScene("Festival");

  scene.gamePaused = false;
  scene.physics.world.resume();
};
