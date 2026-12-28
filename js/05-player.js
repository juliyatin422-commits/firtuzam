'use strict';

  /* =========================================================
     PLAYER
     ========================================================= */
  function getInputVector() {
    let x = 0, y = 0;
    if (input.pads.left || DIR_KEYS.left.some((k) => input.keys.has(k))) x -= 1;
    if (input.pads.right || DIR_KEYS.right.some((k) => input.keys.has(k))) x += 1;
    if (input.pads.up || DIR_KEYS.up.some((k) => input.keys.has(k))) y -= 1;
    if (input.pads.down || DIR_KEYS.down.some((k) => input.keys.has(k))) y += 1;
    if (x !== 0 || y !== 0) {
      const l = Math.hypot(x, y);
      return { x: x / l, y: y / l, mag: 1 };
    }
    if (input.pointer.active) {
      const dx = input.pointer.x - player.x, dy = input.pointer.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 8) return { x: dx / d, y: dy / d, mag: clamp(d / 140, 0.28, 1) };
    }
    return { x: 0, y: 0, mag: 0 };
  }

  function triggerDash() {
    if (mode !== 'playing' || player.dashCooldown > 0) return;
    const v = getInputVector();
    let ang = player.angle;
    if (v.mag > 0.05) ang = Math.atan2(v.y, v.x);
    player.angle = ang;
    player.dash = CONFIG.dashTime;
    player.dashCooldown = CONFIG.dashCooldown;
    player.vx = Math.cos(ang) * playerSpeed() * 1.25;
    player.vy = Math.sin(ang) * playerSpeed() * 1.25;
    player.trailTimer = 0;
    state.shake = Math.max(state.shake, 3.2);
    audio.dash();
    const sc = modelScale();
    const bx = player.x - Math.cos(ang) * 48 * sc, by = player.y - Math.sin(ang) * 48 * sc;
    for (let i = 0; i < 7; i++) addBubble(bx + rand(-10, 10), by + rand(-12, 12), rand(-18, 18), rand(32, 72), rand(2.5, 6), rand(0.5, 1.1));
    const mx = player.x + Math.cos(ang) * 52 * sc, my = player.y + Math.sin(ang) * 52 * sc;
    particles.push({ kind: 'ring', x: mx, y: my, r: 10 * sc, vr: 210, age: 0, life: 0.3, color: '#c7ff3f', lw: 3 });
  }

  function updatePlayer(dt) {
    const p = player;
    p.dash = Math.max(0, p.dash - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.chomp = Math.max(0, p.chomp - dt);

    const v = getInputVector();
    const base = playerSpeed();
    let targetSpeed = base;
    if (p.dash > 0) {
      targetSpeed = base * 1.88;
      const k = 1 - Math.exp(-15 * dt);
      p.vx = lerp(p.vx, Math.cos(p.angle) * targetSpeed, k);
      p.vy = lerp(p.vy, Math.sin(p.angle) * targetSpeed, k);
      p.trailTimer -= dt;
      if (p.trailTimer <= 0) {
        p.trailTimer = 0.03;
        const sc = modelScale();
        addBubble(p.x - Math.cos(p.angle) * 46 * sc + rand(-10, 10), p.y - Math.sin(p.angle) * 46 * sc + rand(-10, 10), rand(-14, 14), rand(26, 64), rand(2, 5.5), rand(0.5, 1.2));
      }
    } else {
      const k = 1 - Math.exp(-8 * dt);
      p.vx = lerp(p.vx, v.x * targetSpeed * v.mag, k);
      p.vy = lerp(p.vy, v.y * targetSpeed * v.mag, k);
      if (v.mag < 0.02) { const f = Math.exp(-3 * dt); p.vx *= f; p.vy *= f; }
      const sp = Math.hypot(p.vx, p.vy);
      let ta = p.angle;
      if (v.mag > 0.03) ta = Math.atan2(v.y, v.x);
      else if (sp > 18) ta = Math.atan2(p.vy, p.vx);
      p.angle = angleLerp(p.angle, ta, 1 - Math.exp(-9 * dt));
    }

    p.x += p.vx * dt; p.y += p.vy * dt;
    const left = playerLeft(), right = playerRight(), top = playerTop(), bottom = playerBottom();
    if (p.x < left) { p.x = left; if (p.vx < 0) p.vx = 0; }
    if (p.x > right) { p.x = right; if (p.vx > 0) p.vx = 0; }
    if (p.y < top) { p.y = top; if (p.vy < 0) p.vy = 0; }
    if (p.y > bottom) { p.y = bottom; if (p.vy > 0) p.vy = 0; }

    const moving = Math.hypot(p.vx, p.vy);
    p.swim += dt * (5.5 + clamp(moving / 300, 0, 1) * 8 + (p.dash > 0 ? 4 : 0));
    const wantMouth = 0.28 + (p.dash > 0 ? 0.55 : 0) + (p.chomp > 0 ? 0.5 : 0);
    p.mouthOpen = lerp(p.mouthOpen, clamp(wantMouth, 0, 1), 1 - Math.exp(-14 * dt));
  }

  function award(base, color, x, y, type) {
    game.eaten++;
    if (game.comboTimer > 0) game.combo = Math.min(CONFIG.maxCombo, game.combo + 1);
    else game.combo = 1;
    game.comboTimer = CONFIG.comboWindow;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const pts = base * game.combo;
    game.score += pts;
    player.size = Math.min(1.2, 1 + Math.min(game.eaten, 20) * 0.011);
    player.chomp = 0.24;
    game.hunger = CONFIG.mealTime;
    state.shake = Math.max(state.shake, 4);

    addEatBurst(x, y, color, type === 'golden');
    addFloater(x, y - 10, `+${fmt(pts)}`, color, game.combo >= 2 ? `KOMBO x${game.combo}` : '');
    el.hunger.classList.remove('is-refilled'); void el.hunger.offsetWidth; el.hunger.classList.add('is-refilled');
    audio.chomp(game.combo, type);
    updateHud(true, true);
    if (game.combo === 3) showToast('KOMBO x3! Mangsa makin banyak poin.', 1700);
    if (game.combo === CONFIG.maxCombo) showToast('KOMBO MAKSIMAL x5!', 1700);
    return pts;
  }

  function eatFish(idx) {
    const f = fish[idx];
    fish.splice(idx, 1);
    const base = f.type === 'golden' ? 40 : 10;
    const pts = award(base, f.type === 'golden' ? '#ffd166' : f.palette.mid, f.x, f.y, f.type);
    if (f.type === 'golden') {
      game.goldenTimer = rand(8, 13);
      showToast(`IKAN EMAS! +${fmt(pts)} poin`, 1600);
    } else {
      game.fishTimer = Math.max(game.fishTimer, 0.15);
    }
  }

  function eatCrab(idx) {
    const c = crabs[idx];
    crabs.splice(idx, 1);
    award(25, '#ff8a5c', c.x, c.y - 8, 'crab');
    game.crabTimer = rand(1.3, 2.3);
  }

  function tryEat() {
    const p = player, sc = modelScale();
    const mx = p.x + Math.cos(p.angle) * 52 * sc, my = p.y + Math.sin(p.angle) * 52 * sc;
    const reach = (p.dash > 0 ? 34 : 27) * sc + 4;
    const bodyR = 21 * sc + 4;
    for (let i = fish.length - 1; i >= 0; i--) {
      const f = fish[i];
      if (f.age < 0.3) continue;
      const r = f.r * f.size;
      const inMouth = dist(mx, my, f.x, f.y) < reach + r * 0.72;
      const inBody = dist(p.x, p.y, f.x, f.y) < bodyR + r * 0.5;
      if (inMouth || inBody) eatFish(i);
    }
    for (let i = crabs.length - 1; i >= 0; i--) {
      const c = crabs[i];
      if (c.age < 0.3) continue;
      const r = c.r * c.size;
      const inMouth = dist(mx, my, c.x, c.y) < reach + r * 0.68;
      const inBody = dist(p.x, p.y, c.x, c.y) < bodyR + r * 0.45;
      if (inMouth || inBody) eatCrab(i);
    }
  }
