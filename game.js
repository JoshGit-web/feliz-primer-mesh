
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
