'use strict';

  /* =========================================================
     RENDER
     ========================================================= */
  function render() {
    if (!W || !H) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, W, H);
    else { ctx.fillStyle = '#062f3e'; ctx.fillRect(0, 0, W, H); }

    drawRays(clock);

    const sh = state.shake;
    const sx = sh > 0.1 ? rand(-1, 1) * sh : 0;
    const sy = sh > 0.1 ? rand(-1, 1) * sh : 0;

    ctx.save();
    ctx.translate(sx, sy);
    drawAmbientLife(clock);
    for (const c of crabs) drawCrab(c);
    for (const f of fish) drawFish(f);
    for (const h of hazards) drawHazard(h);
    drawParticles(false);
    if (mode !== 'menu') drawPlayer(clock);
    drawParticles(true);
    ctx.restore();

    if (mode === 'playing' && game.hunger <= 10) drawHungerVignette();
  }

  /* =========================================================
     INPUT
     ========================================================= */
  function updateControlVisuals() {
    const on = mode === 'playing' || mode === 'paused';
    if (!on) return;
    for (const btn of padBtns) {
      const d = btn.dataset.dir;
      btn.classList.toggle('is-active', !!(input.pads[d] || DIR_KEYS[d].some((k) => input.keys.has(k))));
    }
    el.dashBtn.classList.toggle('is-active', (input.dashKey || input.dashPointer) && player.dash > 0);
    el.dashBtn.classList.toggle('is-cooling', player.dashCooldown > 0 && mode === 'playing');
  }

  for (const btn of padBtns) {
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (mode !== 'playing') return;
      input.pads[dir] = true;
      try { btn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    });
    const release = () => { input.pads[dir] = false; };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  el.dashBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (mode !== 'playing') return;
    input.dashPointer = true;
    triggerDash();
    try { el.dashBtn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });
  const dashRelease = () => { input.dashPointer = false; };
  el.dashBtn.addEventListener('pointerup', dashRelease);
  el.dashBtn.addEventListener('pointercancel', dashRelease);
  el.dashBtn.addEventListener('lostpointercapture', dashRelease);
  el.dashBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  // Drag / point on the playfield to steer
  el.canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    // Ignore the tail of the click/tap that just dismissed a menu or modal.
    if (performance.now() - gameStartedAt < 320) return;
    e.preventDefault();
    const rect = el.canvas.getBoundingClientRect();
    input.pointer.active = true; input.pointer.id = e.pointerId;
    input.pointer.x = e.clientX - rect.left; input.pointer.y = e.clientY - rect.top;
    try { el.canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });
  el.canvas.addEventListener('pointermove', (e) => {
    if (!input.pointer.active || e.pointerId !== input.pointer.id) return;
    const rect = el.canvas.getBoundingClientRect();
    input.pointer.x = e.clientX - rect.left; input.pointer.y = e.clientY - rect.top;
  });
  const pointerEnd = (e) => {
    if (e.pointerId === input.pointer.id) { input.pointer.active = false; input.pointer.id = null; }
  };
  el.canvas.addEventListener('pointerup', pointerEnd);
  el.canvas.addEventListener('pointercancel', pointerEnd);
  el.canvas.addEventListener('lostpointercapture', pointerEnd);
  el.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    const dir = KEY_DIRS[e.code];
    if (dir) {
      if (mode === 'playing' || mode === 'paused') {
        e.preventDefault();
        input.keys.add(e.code);
      }
      return;
    }
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (mode === 'playing') {
        e.preventDefault();
        input.dashKey = true;
        if (!e.repeat) triggerDash();
      }
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (mode === 'playing' || mode === 'paused') { e.preventDefault(); togglePause(); }
      return;
    }
    if (e.code === 'KeyM') { toggleMute(); return; }
    if (e.code === 'Enter') {
      if (mode === 'menu') { e.preventDefault(); startGame(); }
      else if (mode === 'over' && !el.overOverlay.hidden) { e.preventDefault(); startGame(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (KEY_DIRS[e.code]) input.keys.delete(e.code);
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.dashKey = false;
  });
  window.addEventListener('blur', () => {
    if (mode === 'playing') pauseGame();
    else resetInputs();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'playing') pauseGame();
  });

  /* ---------------- Buttons ---------------- */
  el.startBtn.addEventListener('click', () => { el.startBtn.blur(); startGame(); });
  el.againBtn.addEventListener('click', () => { el.againBtn.blur(); startGame(); });
  el.menuBtn.addEventListener('click', () => { el.menuBtn.blur(); goMenu(); });
  el.pauseBtn.addEventListener('click', () => { el.pauseBtn.blur(); togglePause(); });
  el.resumeBtn.addEventListener('click', () => { el.resumeBtn.blur(); resumeGame(); });
  el.pauseRestartBtn.addEventListener('click', () => { el.pauseRestartBtn.blur(); startGame(); });
  el.soundBtn.addEventListener('click', () => { toggleMute(); });

  /* =========================================================
     RESIZE / LOOP / BOOT
     ========================================================= */
  function resize() {
    const rect = el.app.getBoundingClientRect();
    W = Math.max(1, rect.width || window.innerWidth || 1);
    H = Math.max(1, rect.height || window.innerHeight || 1);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    el.canvas.width = Math.max(1, Math.round(W * DPR));
    el.canvas.height = Math.max(1, Math.round(H * DPR));
    computeBounds();
    buildBackdrop();
    initAmbient();

    const pl = playerLeft(), pr = playerRight();
    player.x = clamp(player.x || W * 0.5, pl, Math.max(pl, pr));
    player.y = clamp(player.y || lerp(bounds.top, floorY, 0.5), playerTop(), Math.max(playerTop(), playerBottom()));
    for (const f of fish) {
      f.x = clamp(f.x, 30, Math.max(30, W - 30));
      f.y = clamp(f.y, fishMinY(), Math.max(fishMinY(), fishMaxY()));
    }
    for (const c of crabs) c.x = clamp(c.x, crabMinX(), Math.max(crabMinX(), crabMaxX()));
    for (const h of hazards) {
      h.x = clamp(h.x, 48, Math.max(48, W - 48));
      h.y = clamp(h.y, bounds.top + 34, Math.max(bounds.top + 34, floorY - 40));
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    clock += dt;

    updateAmbient(dt);

    if (flashTimer > 0) {
      flashTimer -= dt;
      if (flashTimer <= 0.45) el.flash.classList.remove('is-on');
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 42);

    if (mode === 'playing') {
      updateGame(dt);
      updateControlVisuals();
    } else if (mode === 'over') {
      updateParticles(dt);
      updateControlVisuals();
    } else if (mode === 'paused') {
      updateControlVisuals();
    }

    if (mode !== 'menu') render();
  }

  function boot() {
    buildHearts();
    updateBestDisplays();
    updateSoundButton();
    resize();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) {
      let raf = 0;
      new ResizeObserver(() => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(resize);
      }).observe(el.app);
    }
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  /* ---------------- Debug helpers (only with ?debug in the URL) ---------------- */
  if (location.search.includes('debug') || location.hash.includes('debug')) {
    window.__firtuzamDebug = {
      snapshot() {
        return {
          mode, W, H, floorY, bounds: { ...bounds }, score: game.score, lives: game.lives,
          hunger: game.hunger, elapsed: game.elapsed, eaten: game.eaten, combo: game.combo,
          comboTimer: game.comboTimer, bestCombo: game.bestCombo, best,
          fish: fish.map((f) => ({ x: f.x, y: f.y, type: f.type, age: f.age, r: f.r * f.size, speed: f.speed, fleeing: f.fleeing })),
          crabs: crabs.map((c) => ({ x: c.x, y: c.y, age: c.age, r: c.r * c.size })),
          hazards: hazards.map((h) => ({ x: h.x, y: h.y, type: h.type, age: h.age, r: h.r, hitCooldown: h.hitCooldown })),
          player: { x: player.x, y: player.y, vx: player.vx, vy: player.vy, angle: player.angle, dash: player.dash, cooldown: player.dashCooldown, size: player.size, invuln: player.invuln },
          input: { keys: Array.from(input.keys), pads: { ...input.pads }, pointer: { ...input.pointer }, dashKey: input.dashKey, dashPointer: input.dashPointer },
          particles: particles.length,
          overlays: { menu: el.menu.hidden, pause: el.pauseOverlay.hidden, over: el.overOverlay.hidden, hud: el.hud.hidden, controls: el.controls.hidden },
        };
      },
      setHunger(v) { game.hunger = clamp(Number(v), 0, CONFIG.mealTime); },
      teleport(x, y) {
        if (mode !== 'playing') return;
        player.x = clamp(Number(x), playerLeft(), playerRight());
        player.y = clamp(Number(y), playerTop(), playerBottom());
        player.vx = 0; player.vy = 0;
      },
      clearHazards() { hazards = []; game.hazardTimer = 99; },
      hurt() {
        if (mode !== 'playing') return;
        game.lives = Math.max(0, game.lives - 1);
        player.invuln = 1.75; updateHearts(game.lives); updateHud(true);
        if (game.lives <= 0) endGame('hazard');
      },
    };
  }

  boot();
