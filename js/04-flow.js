'use strict';

  /* =========================================================
     GAME FLOW
     ========================================================= */
  function showToast(text, ms = 1800) {
    el.toast.textContent = text;
    el.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-on'), ms);
  }
  function hideToast() { clearTimeout(toastTimer); el.toast.classList.remove('is-on'); }

  const HEART_SVG = '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-4.7-8-10.2A4.6 4.6 0 0 1 12 7.8a4.6 4.6 0 0 1 8 3C20 16.3 12 21 12 21Z" fill="currentColor"/></svg>';
  function buildHearts() { el.lives.innerHTML = Array.from({ length: CONFIG.maxLives }, () => HEART_SVG).join(''); }
  function updateHearts(animateLost = -1) {
    const hearts = el.lives.querySelectorAll('.heart');
    hearts.forEach((h, i) => {
      h.classList.toggle('is-lost', i >= game.lives);
      h.classList.remove('is-hit');
      if (i === animateLost) { void h.getBoundingClientRect(); h.classList.add('is-hit'); }
    });
    el.lives.setAttribute('aria-label', `${Math.max(0, game.lives)} nyawa tersisa`);
  }

  function updateBestDisplays() {
    el.bestHud.textContent = fmt(best);
    el.bestMenu.textContent = fmt(best);
    el.finalBest.textContent = fmt(best);
  }

  function popCombo() {
    el.combo.style.animation = 'none';
    void el.combo.offsetWidth;
    el.combo.style.animation = '';
  }

  function updateHud(force = false, comboPop = false) {
    const pct = clamp(game.hunger / CONFIG.mealTime, 0, 1);
    el.hungerFill.style.width = `${(pct * 100).toFixed(2)}%`;
    const secs = Math.max(0, Math.ceil(game.hunger));
    if (force || secs !== game.shownSecond) {
      if (!force && secs < game.shownSecond && secs <= 10 && secs > 0 && mode === 'playing') audio.tick();
      game.shownSecond = secs;
      el.hungerTime.textContent = secs;
    }
    el.hunger.classList.toggle('is-low', game.hunger <= 10 && mode === 'playing');
    el.score.textContent = fmt(game.score);
    const showCombo = game.combo >= 2;
    el.combo.hidden = !showCombo;
    if (showCombo) {
      el.combo.textContent = `x${game.combo}`;
      if (comboPop) popCombo();
    }
  }

  function resetInputs() {
    input.keys.clear();
    input.pads.up = input.pads.down = input.pads.left = input.pads.right = false;
    input.pointer.active = false; input.pointer.id = null;
    input.dashKey = false; input.dashPointer = false;
    for (const btn of padBtns) btn.classList.remove('is-active');
    el.dashBtn.classList.remove('is-active', 'is-cooling');
  }

  function startGame() {
    session++;
    mode = 'playing';
    gameStartedAt = performance.now();
    resetInputs();
    hideToast();
    el.menu.hidden = true;
    el.pauseOverlay.hidden = true;
    el.overOverlay.hidden = true;
    el.hud.hidden = false;
    el.controls.hidden = false;
    el.app.classList.add('is-playing');
    el.overOverlay.hidden = true;

    game = blankGame();
    game.fishTimer = rand(0.8, 1.3);
    game.crabTimer = rand(1.2, 2.2);
    game.hazardTimer = rand(1.4, 2.2);
    game.goldenTimer = rand(6, 10);

    player.x = W * 0.5;
    player.y = lerp(bounds.top, floorY, 0.5);
    player.vx = 0; player.vy = 0; player.angle = 0; player.size = 1;
    player.dash = 0; player.dashCooldown = 0; player.invuln = 0; player.chomp = 0;
    player.swim = 0; player.trailTimer = 0; player.mouthOpen = 0.28;
    state.shake = 0;
    fish = []; crabs = []; hazards = []; particles = [];

    for (let i = 0; i < CONFIG.targetFish; i++) spawnFish(false, true);
    for (let i = 0; i < CONFIG.targetCrabs; i++) spawnCrab(true);
    for (let i = 0; i < CONFIG.hazardsStart; i++) spawnHazard(true);

    updateBestDisplays();
    updateHearts();
    updateHud(true);
    audio.ensure();
    audio.startAmbient();
    audio.setAmbient(0.55);
    audio.start();
    showToast('Makan ikan atau kepiting sebelum 60 detik habis!', 2600);
  }

  function showOverOverlay() {
    if (mode !== 'over') return;
    el.overOverlay.hidden = false;
  }

  function endGame(reason) {
    if (mode !== 'playing') return;
    mode = 'over';
    resetInputs();
    el.app.classList.remove('is-playing');
    const starved = reason === 'starve';
    const isNewBest = game.score > best;
    if (isNewBest) { best = game.score; writeStore('firtuzam-best', best); }
    updateBestDisplays();

    el.overKicker.textContent = starved ? 'WAKTU MAKAN HABIS' : 'DITERKAM RINTANGAN';
    el.overTitle.textContent = starved ? 'KELAPARAN' : 'NYAWA HABIS';
    el.overTitle.className = 'is-danger';
    el.overReason.textContent = starved
      ? 'Hiu kamu tidak makan selama 60 detik. Berganti mangsa harus lebih cepat!'
      : 'Hiu kamu menabrak rintangan terlalu sering. Baca pola gerak ranjau dan ubur-ubur!';
    el.finalScore.textContent = fmt(game.score);
    el.newRecord.hidden = !(isNewBest && game.score > 0);
    el.finalEaten.textContent = fmt(game.eaten);
    el.finalCombo.textContent = `x${game.bestCombo}`;
    el.finalTime.textContent = `${Math.floor(game.elapsed)} dtk`;
    el.finalBest.textContent = fmt(best);

    updateHearts();
    updateHud(true);
    audio.setAmbient(0.22);
    audio.over(starved);
    state.shake = Math.max(state.shake, starved ? 3 : 8);
    const mySession = session;
    setTimeout(() => { if (mySession === session && mode === 'over') showOverOverlay(); }, 420);
  }

  function goMenu() {
    session++;
    mode = 'menu';
    resetInputs();
    hideToast();
    el.overOverlay.hidden = true;
    el.pauseOverlay.hidden = true;
    el.hud.hidden = true;
    el.controls.hidden = true;
    el.menu.hidden = false;
    el.app.classList.remove('is-playing');
    fish = []; crabs = []; hazards = []; particles = [];
    game = blankGame();
    state.shake = 0;
    audio.setAmbient(0.05);
    updateBestDisplays();
  }

  function pauseGame() {
    if (mode !== 'playing') return;
    mode = 'paused';
    resetInputs();
    el.pauseOverlay.hidden = false;
    audio.setAmbient(0.18);
  }

  function resumeGame() {
    if (mode !== 'paused') return;
    mode = 'playing';
    el.pauseOverlay.hidden = true;
    resetInputs();
    audio.setAmbient(0.55);
  }

  function togglePause() {
    if (mode === 'playing') pauseGame();
    else if (mode === 'paused') resumeGame();
  }

  function toggleMute() {
    muted = !muted;
    writeStore('firtuzam-muted', muted ? '1' : '0');
    audio.setMuted(muted);
    updateSoundButton();
  }
  function updateSoundButton() {
    el.soundBtn.classList.toggle('is-muted', muted);
    el.soundBtn.setAttribute('aria-label', muted ? 'Nyalakan suara' : 'Matikan suara');
  }
