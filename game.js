
(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const $ = id => document.getElementById(id);

  const chapters = [
    {
      name: "ÓRBITA CERO · EL ENCUENTRO",
      sky: "#111d2a",
      ground: "#283a3c",
      accent: "#91a99a",
      fragment: "No parecíamos destinados a llevarnos bien."
    },
    {
      name: "NEBULOSA DE ECOS · LAS CONVERSACIONES",
      sky: "#17202e",
      ground: "#354044",
      accent: "#c49b70",
      fragment: "Siempre encontrábamos algo más que decir."
    },
    {
      name: "PLANETA DE LAS COSTUMBRES · LA CERCANÍA",
      sky: "#15252b",
      ground: "#30413b",
      accent: "#8eaa8e",
      fragment: "Sin darnos cuenta, empezamos a buscarnos."
    },
    {
      name: "ESTACIÓN 06.11 · LA DECISIÓN",
      sky: "#1a202b",
      ground: "#3c3b3a",
      accent: "#d1a36c",
      fragment: "Esta vez fui yo quien quiso quedarse."
    },
    {
      name: "EL MISMO CIELO · LA TRANSMISIÓN",
      sky: "#101a2a",
      ground: "#263b3b",
      accent: "#d7b77d",
      fragment: "Dos lugares distintos. Un mismo cielo."
    }
  ];

  const state = {
    started: false,
    chapter: 0,
    fragments: [],
    camera: 0,
    messageOpen: false,
    player: {
      x: 90,
      y: 390,
      w: 25,
      h: 39,
      vx: 0,
      facing: 1
    },
    keys: {},
    touch: {
      left: false,
      right: false,
      interact: false
    },
    worldWidth: 1900,
    audio: null,
    soundOn: false,
    lastInteract: false
  };

  const objects = [
    {
      x: 480,
      text: "Registro 01: aquella noche, cuando todos se habían ido, la conversación apenas comenzaba."
    },
    {
      x: 850,
      text: "Registro 02: teníamos opiniones distintas. Aun así, siempre aparecía otro tema."
    },
    {
      x: 1190,
      text: "Registro 03: alrededor del tercer día, hablar dejó de ser casualidad y se volvió costumbre."
    },
    {
      x: 1510,
      text: "Registro 04: hubo una confesión, dudas y tiempo para ordenar lo que sentíamos. Después llegó aquel 6 de noviembre."
    },
    {
      x: 1770,
      text: "La última señal está cerca. Reúne los cuatro registros para completar la transmisión."
    }
  ];

  function drawCharacter(x, y, facing, isToto = false) {
    ctx.save();

    if (facing < 0) {
      ctx.translate(x * 2 + 25, 0);
      ctx.scale(-1, 1);
    }

    // Cabello
    ctx.fillStyle = isToto ? "#6b4c38" : "#202329";
    ctx.fillRect(x + 5, y, 16, 7);
    ctx.fillRect(x + 3, y + 5, 19, 4);

    // Rostro
    ctx.fillStyle = isToto ? "#b88c68" : "#c49a79";
    ctx.fillRect(x + 5, y + 8, 16, 12);

    // Ojos
    ctx.fillStyle = "#172027";
    ctx.fillRect(x + 16, y + 12, 2, 2);

    // Gafas del protagonista
    if (!isToto) {
      ctx.strokeStyle = "#d7d7ce";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 8, y + 11, 6, 5);
      ctx.strokeRect(x + 15, y + 11, 6, 5);
    }

    // Ropa
    ctx.fillStyle = isToto ? "#668b83" : "#252d35";
    ctx.fillRect(x + 4, y + 21, 18, 11);

    // Piernas
    ctx.fillStyle = "#252d35";
    ctx.fillRect(x + 5, y + 32, 6, 7);
    ctx.fillRect(x + 16, y + 32, 6, 7);

    // Calzado
    ctx.fillStyle = isToto ? "#597b61" : "#d8d9d1";
    ctx.fillRect(x + 4, y + 37, 8, 3);
    ctx.fillRect(x + 15, y + 37, 8, 3);

    ctx.restore();
  }

  function drawBackground() {
    const chapter = chapters[state.chapter];

    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, chapter.sky);
    gradient.addColorStop(1, "#0d151e");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Estrellas
    for (let i = 0; i < 95; i++) {
      const sx = ((i * 137 + 41) % 2100 - state.camera * 0.18) % W;
      const sy = (i * 71 + 19) % 330;

      ctx.fillStyle = i % 7 === 0
        ? chapter.accent
        : "#b8c3b5";

      ctx.globalAlpha = 0.25 + ((i * 13) % 60) / 100;

      ctx.fillRect(
        (sx + W) % W,
        sy,
        i % 9 === 0 ? 3 : 2,
        i % 9 === 0 ? 3 : 2
      );
    }

    ctx.globalAlpha = 1;

    // Planeta lejano
    ctx.fillStyle = "#26343a";
    ctx.beginPath();
    ctx.arc(760 - state.camera * 0.12, 130, 82, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#34454a";
    ctx.beginPath();
    ctx.arc(760 - state.camera * 0.12, 112, 74, 0, Math.PI * 2);
    ctx.fill();

    // Siluetas
    ctx.fillStyle = "#1c2c34";

    for (let i = 0; i < 8; i++) {
      const x = ((i * 190 - state.camera * 0.32) % 1500 + 1500) % 1500;

      ctx.fillRect(x, 330 - (i % 3) * 24, 75, 110);
      ctx.fillRect(x + 20, 300 - (i % 3) * 24, 35, 30);
    }
  }

  function drawWorld() {
    const chapter = chapters[state.chapter];

    drawBackground();

    // Suelo
    ctx.fillStyle = chapter.ground;
    ctx.fillRect(0, 430, W, 110);

    ctx.fillStyle = "#60766a";
    ctx.fillRect(0, 430, W, 4);

    for (let x = -((state.camera * 0.8) % 48); x < W; x += 48) {
      ctx.fillStyle = "#1b2b30";
      ctx.fillRect(x, 456, 25, 3);

      ctx.fillStyle = "#52635a";
      ctx.fillRect(x + 8, 480, 5, 3);
    }

    // Señales
    objects.forEach((object, i) => {
      const x = object.x - state.camera;
      if (x < -50 || x > W + 50) return;

      const found = state.fragments.includes(i);

      ctx.save();
      ctx.globalAlpha = found ? 0.25 : 1;
      ctx.shadowColor = chapter.accent;
      ctx.shadowBlur = 22;
      ctx.fillStyle = chapter.accent;

      ctx.beginPath();
      ctx.arc(x, 388, i === 4 ? 15 : 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "#e8dfc8";
      ctx.fillRect(x - 2, 365, 4, 46);

      ctx.restore();

      if (Math.abs(state.player.x + 12 - object.x) < 100 && !found) {
        ctx.fillStyle = "#e8dfc8";
        ctx.font = "11px monospace";
        ctx.textAlign = "center";
        ctx.fillText("E / ACCIÓN", x, 350);
      }
    });

    // Personaje
    drawCharacter(
      state.player.x - state.camera,
      state.player.y,
      state.player.facing
    );

    // Toto aparece al final
    if (state.fragments.length >= 4) {
      drawCharacter(790, 390, -1, true);
    }

    ctx.fillStyle = "#d6a66b";
    ctx.font = "11px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`SECTOR 0${state.chapter + 1}`, 28, 34);
  }

  function showMessage(text) {
    state.messageOpen = true;
    $("message-text").textContent = text;
    $("message").classList.remove("hidden");
  }

  function closeMessage() {
    state.messageOpen = false;
    $("message").classList.add("hidden");
  }

  function interact() {
    if (!state.started || state.messageOpen) return;

    const player = state.player;

    const nearest = objects
      .map((object, index) => ({
        ...object,
        index,
        distance: Math.abs(player.x + 12 - object.x)
      }))
      .filter(object => object.distance < 75)
      .sort((a, b) => a.distance - b.distance)[0];

    if (!nearest) return;

    if (nearest.index === 4) {
      if (state.fragments.length < 4) {
        showMessage(
          "La estación todavía no puede descifrar la señal. Busca los registros que faltan."
        );
      } else {
        state.fragments.push(4);
        $("fragment-count").textContent = "5";
        $("location-label").textContent = chapters[4].name;
        $("ending").classList.remove("hidden");
        state.messageOpen = true;
      }

      return;
    }

    if (!state.fragments.includes(nearest.index)) {
      state.fragments.push(nearest.index);

      $("fragment-count").textContent =
        String(state.fragments.length);

      showMessage(
        nearest.text +
        "\n\nFRAGMENTO RECUPERADO: " +
        chapters[nearest.index].fragment
      );
    } else {
      showMessage(
        "Este registro ya forma parte de tu memoria. Sigue explorando."
      );
    }
  }

  function update() {
    if (!state.started || state.messageOpen) return;

    const player = state.player;

    const left =
      state.keys.ArrowLeft ||
      state.keys.a ||
      state.touch.left;

    const right =
      state.keys.ArrowRight ||
      state.keys.d ||
      state.touch.right;

    player.vx = left ? -3.1 : right ? 3.1 : 0;

    if (player.vx !== 0) {
      player.facing = player.vx > 0 ? 1 : -1;
    }

    player.x = Math.max(
      18,
      Math.min(state.worldWidth - 40, player.x + player.vx)
    );

    player.y = 390;

    state.camera = Math.max(
      0,
      Math.min(state.worldWidth - W, player.x - W * 0.35)
    );

    const action =
      state.keys.e ||
      state.keys.Enter ||
      state.touch.interact;

    if (action && !state.lastInteract) {
      interact();
    }

    state.lastInteract = !!action;
  }

  function startGame() {
    state.started = true;
    $("intro").classList.add("hidden");

    showMessage(
      "La primera coordenada está activa. Avanza hacia la derecha y acércate a las señales luminosas para recuperar los registros."
    );
  }

  // Sonido ambiental original generado electrónicamente
  function startAmbient() {
    if (state.audio) {
      state.audio.ctx.resume();
      return;
    }

    const AudioContext =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AudioContext) return;

    const audioCtx = new AudioContext();

    const master = audioCtx.createGain();
    master.gain.value = 0.035;
    master.connect(audioCtx.destination);

    [55, 82.41, 110].forEach((frequency, i) => {
      const oscillator = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      oscillator.type = i === 1 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;

      gain.gain.value = i === 0 ? 0.5 : 0.22;

      oscillator.connect(gain);
      gain.connect(master);

      oscillator.start();
    });

    state.audio = {
      ctx: audioCtx,
      master
    };
  }

  $("start-button").addEventListener("click", startGame);

  $("message-close").addEventListener("click", closeMessage);

  $("restart-button").addEventListener("click", () => {
    location.reload();
  });

  $("sound-button").addEventListener("click", async () => {
    if (!state.soundOn) {
      startAmbient();

      if (state.audio) {
        await state.audio.ctx.resume();
      }

      state.soundOn = true;
      $("sound-button").textContent = "♫ Sonido: activado";
    } else {
      if (state.audio) {
        await state.audio.ctx.suspend();
      }

      state.soundOn = false;
      $("sound-button").textContent = "♫ Sonido: apagado";
    }
  });

  // Teclado
  window.addEventListener("keydown", event => {
    if (
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "]
      .includes(event.key)
    ) {
      event.preventDefault();
    }

    state.keys[event.key] = true;

    if (event.key.toLowerCase() === "e") {
      state.keys.e = true;
    }
  });

  window.addEventListener("keyup", event => {
    state.keys[event.key] = false;
    state.keys[event.key.toLowerCase()] = false;
  });

  // Controles táctiles
  document.querySelectorAll("[data-control]").forEach(button => {
    const control = button.dataset.control;

    const down = event => {
      event.preventDefault();
      state.touch[control] = true;
    };

    const up = event => {
      event.preventDefault();
      state.touch[control] = false;
    };

    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointerleave", up);
    button.addEventListener("pointercancel", up);
  });

  $("location-label").textContent = chapters[0].name;

  function loop() {
    update();
    drawWorld();
    requestAnimationFrame(loop);
  }

  loop();
})();
