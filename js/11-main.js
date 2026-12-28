'use strict';

  /* =========================================================
     INIT / INPUT / EVENT WIRING
     ========================================================= */
  function resize() {
    const rect = el.app.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    el.canvas.width = Math.round(W * DPR);
    el.canvas.height = Math.round(H * DPR);
    el.canvas.style.width = `${W}px`;
    el.canvas.style.height = `${H}px`;
    computeBounds();
    buildBackdrop();
    initAmbient();
    if (mode === 'menu') {
      player.x = W * 0.5; player.y = lerp(bounds.top, floorY, 0.5); player.angle = 0;
    } else {
      player.x = clamp(player.x, playerLeft(), playerRight());
      player.y = clamp(player.y, playerTop(), playerBottom());
    }
  }

  function setPointer(e) {
    const rect = el.canvas.getBoundingClientRect();
    input.pointer.x = e.clientX - rect.left;
    input.pointer.y = e.clientY - rect.top;
  }

  function updateDashButton() {
    if (mode !== 'playing' || player.dashCooldown <= 0) {
      el.dashBtn.classList.remove('is-cooling');
      el.dashBtn.style.setProperty('--cool', '0');
      return;
    }
    el.dashBtn.classList.add('is-cooling');
    el.dashBtn.style.setProperty('--cool', String(clamp(player.dashCooldown / CONFIG.dashCooldown, 0, 1)));
  }

  // Keyboard
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (mode === 'playing' || mode === 'paused') { e.preventDefault(); togglePause(); }
      return;
    }
    if (e.code === 'KeyM') { toggleMute(); return; }
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (mode === 'playing') { e.preventDefault(); if (!e.repeat) triggerDash(); }
      return;
    }
    if (e.code === 'Enter') {
      if (mode === 'menu') { e.preventDefault(); startGame(); }
      else if (mode === 'paused') { e.preventDefault(); resumeGame(); }
      else if (mode === 'over' && !el.overOverlay.hidden) { e.preventDefault(); startGame(); }
      return;
    }
    if (KEY_DIRS[e.code]) { input.keys.add(e.code); if (mode === 'playing') e.preventDefault(); }
  });

  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });

  function cancelInputs() {
    input.keys.clear();
    input.pads.up = input.pads.down = input.pads.left = input.pads.right = false;
    input.dashKey = false; input.dashPointer = false;
    input.pointer.active = false; input.pointer.id = null;
    for (const btn of padBtns) btn.classList.remove('is-active');
    el.dashBtn.classList.remove('is-active');
  }

  window.addEventListener('blur', () => {
    cancelInputs();
    if (mode === 'playing') pauseGame();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'playing') pauseGame();
  });

  // Buttons
  el.startBtn.addEventListener('click', startGame);
  el.againBtn.addEventListener('click', startGame);
  el.menuBtn.addEventListener('click', goMenu);
  el.resumeBtn.addEventListener('click', resumeGame);
  el.pauseRestartBtn.addEventListener('click', startGame);
  el.pauseBtn.addEventListener('click', togglePause);
  el.soundBtn.addEventListener('click', toggleMute);

  // On-screen D-pad
  for (const btn of padBtns) {
    const dir = btn.dataset.dir;
    const press = (e) => {
      e.preventDefault();
      if (mode !== 'playing') return;
      input.pads[dir] = true;
      btn.classList.add('is-active');
      try { btn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    };
    const release = () => { input.pads[dir] = false; btn.classList.remove('is-active'); };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  el.dashBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (mode !== 'playing') return;
    el.dashBtn.classList.add('is-active');
    input.dashPointer = true;
    triggerDash();
    try { el.dashBtn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });
  const releaseDash = () => { input.dashPointer = false; el.dashBtn.classList.remove('is-active'); };
  el.dashBtn.addEventListener('pointerup', releaseDash);
  el.dashBtn.addEventListener('pointercancel', releaseDash);
  el.dashBtn.addEventListener('lostpointercapture', releaseDash);
  el.dashBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  // Drag anywhere on the water to steer toward the pointer (mouse or touch)
  el.canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    if (performance.now() - gameStartedAt < 320) return;
    e.preventDefault();
    input.pointer.active = true; input.pointer.id = e.pointerId;
    setPointer(e);
    try { el.canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });
  el.canvas.addEventListener('pointermove', (e) => {
    if (!input.pointer.active || e.pointerId !== input.pointer.id) return;
    setPointer(e);
  });
  const releasePointer = (e) => {
    if (e.pointerId !== input.pointer.id) return;
    input.pointer.active = false; input.pointer.id = null;
  };
  el.canvas.addEventListener('pointerup', releasePointer);
  el.canvas.addEventListener('pointercancel', releasePointer);
  el.canvas.addEventListener('lostpointercapture', releasePointer);
  el.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(el.app);

  /* =========================================================
     LOOP
     ========================================================= */
  let frames = 0;

  function update(dt) {
    clock += dt;
    frames++;
    if (mode === 'playing') updateGame(dt);
    else if (mode === 'paused' || mode === 'over') updateParticles(dt);
    if (mode !== 'paused') updateAmbient(dt);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 46);
    if (flashTimer > 0) {
      flashTimer -= dt;
      if (flashTimer <= 0) el.flash.classList.remove('is-on');
    }
    updateDashButton();
  }

  function frame(now) {
    const dt = clamp((now - lastFrame) / 1000, 0, 0.033);
    lastFrame = now;
    update(dt);
    drawScene(clock);
    requestAnimationFrame(frame);
  }

  function boot() {
    resize();
    updateSoundButton();
    buildHearts();
    updateBestDisplays();
    updateHud(true);
    window.__firtuzamDebug = {
      snapshot() {
        return {
          mode, W, H, floorY,
          bounds: { ...bounds },
          score: game.score, lives: game.lives, hunger: game.hunger, elapsed: game.elapsed,
          eaten: game.eaten, combo: game.combo, bestCombo: game.bestCombo, best,
          fish: fish.length, crabs: crabs.length, hazards: hazards.length, particles: particles.length,
          player: { x: player.x, y: player.y, angle: player.angle, dash: player.dash, dashCooldown: player.dashCooldown, invuln: player.invuln },
          input: { pads: { ...input.pads }, pointerActive: input.pointer.active, keys: Array.from(input.keys) },
          overlays: { menuHidden: el.menu.hidden, pauseHidden: el.pauseOverlay.hidden, overHidden: el.overOverlay.hidden },
        };
      },
      setHunger(v) { game.hunger = v; updateHud(true); },
      teleport(x, y) { player.x = x; player.y = y; player.vx = 0; player.vy = 0; },
      clearHazards() { hazards.length = 0; },
      hurt() { if (hazards.length) hitHazard(hazards[0], 0); },
    };
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  boot();
