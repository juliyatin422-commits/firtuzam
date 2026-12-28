'use strict';

  /* =========================================================
     MOVING THINGS
     ========================================================= */
  function updateFish(dt) {
    const fMinY = fishMinY(), fMaxY = fishMaxY();
    const speedBoost = 1 + Math.min(0.28, game.elapsed * 0.0022);
    for (const f of fish) {
      f.age += dt;
      const dx = f.x - player.x, dy = f.y - player.y;
      const d = Math.hypot(dx, dy) || 1;
      const fleeRadius = f.type === 'golden' ? 178 : 155;
      f.fleeing = f.age > 0.3 && d < fleeRadius;
      f.wanderTimer -= dt;
      if (f.wanderTimer <= 0) {
        f.wanderAngle += rand(-0.85, 0.85);
        f.wanderTimer = f.type === 'golden' ? rand(0.35, 0.9) : rand(0.7, 1.9);
      }
      const desired = f.fleeing ? Math.atan2(dy, dx) : f.wanderAngle;
      const turn = f.fleeing ? 5.4 : 2.2;
      f.angle = angleLerp(f.angle, desired, 1 - Math.exp(-turn * dt));
      const sp = (f.fleeing ? f.speed * (f.type === 'golden' ? 1.42 : 1.62) : f.speed) * speedBoost;
      f.x += Math.cos(f.angle) * sp * dt;
      f.y += Math.sin(f.angle) * sp * dt;

      const minX = 30, maxX = Math.max(30, W - 30);
      if (f.x < minX) { f.x = minX; if (Math.cos(f.angle) < 0) { f.angle = Math.PI - f.angle; f.wanderAngle = Math.PI - f.wanderAngle; } }
      if (f.x > maxX) { f.x = maxX; if (Math.cos(f.angle) > 0) { f.angle = Math.PI - f.angle; f.wanderAngle = Math.PI - f.wanderAngle; } }
      if (f.y < fMinY) { f.y = fMinY; if (Math.sin(f.angle) < 0) { f.angle = -f.angle; f.wanderAngle = -f.wanderAngle; } }
      if (f.y > fMaxY) { f.y = fMaxY; if (Math.sin(f.angle) > 0) { f.angle = -f.angle; f.wanderAngle = -f.wanderAngle; } }

      if (f.type === 'golden' && f.age > 0.4 && particles.length < 180 && Math.random() < dt * 8) {
        particles.push({ kind: 'spark', x: f.x + rand(-10, 10), y: f.y + rand(-8, 8), vx: rand(-10, 10), vy: rand(-22, 2), r: rand(1, 2.6), age: 0, life: rand(0.4, 0.8), color: '#ffe08a', drag: 1.2, grav: -5 });
      }
    }
  }

  function updateCrabs(dt) {
    const minX = crabMinX(), maxX = crabMaxX();
    const speedBoost = 1 + Math.min(0.25, game.elapsed * 0.002);
    for (const c of crabs) {
      c.age += dt;
      const d = dist(c.x, floorY, player.x, player.y);
      c.alert = d < 150 && c.age > 0.3;
      c.x += c.dir * c.speed * speedBoost * (c.alert ? 1.6 : 1) * dt;
      if (c.x < minX) { c.x = minX; c.dir = 1; }
      if (c.x > maxX) { c.x = maxX; c.dir = -1; }
      c.legPhase += dt * (5 + c.speed * 0.08) * (c.alert ? 1.9 : 1);
      c.y = floorY + c.yOffset;
    }
  }

  function updateHazards(dt) {
    const hMinX = Math.max(50, bounds.left + 8), hMaxX = W - Math.max(50, bounds.left + 8);
    const hMinY = bounds.top + 40, hMaxY = floorY - 46;
    const speedBoost = 1 + Math.min(0.3, game.elapsed * 0.0024);
    for (const h of hazards) {
      h.age += dt;
      h.hitCooldown = Math.max(0, h.hitCooldown - dt);
      if (h.type === 'mine') {
        h.x += h.vx * speedBoost * dt; h.y += h.vy * speedBoost * dt;
        h.rot += (h.vx > 0 ? 1 : -1) * 0.55 * dt;
        if (h.x < hMinX) { h.x = hMinX; h.vx = Math.abs(h.vx); }
        if (h.x > hMaxX) { h.x = hMaxX; h.vx = -Math.abs(h.vx); }
        if (h.y < hMinY) { h.y = hMinY; h.vy = Math.abs(h.vy); }
        if (h.y > hMaxY) { h.y = hMaxY; h.vy = -Math.abs(h.vy); }
      } else {
        h.x += (h.vx + Math.sin(h.age * 1.3 + h.phase) * 8) * dt * speedBoost;
        h.y += h.vy * speedBoost * dt;
        if (h.x < hMinX) { h.x = hMinX; h.vx = Math.abs(h.vx); }
        if (h.x > hMaxX) { h.x = hMaxX; h.vx = -Math.abs(h.vx); }
        if (h.y < hMinY) {
          h.x = rand(hMinX, Math.max(hMinX, hMaxX));
          h.y = hMaxY + 6; h.vx = rand(-13, 13); h.vy = -rand(22, 34);
          h.age = 0.08; h.hitCooldown = Math.max(h.hitCooldown, 0.4); h.phase = rand(0, TAU);
        }
      }
    }
  }

  function removeHazardAt(idx) { hazards.splice(idx, 1); }

  function hitHazard(h, idx) {
    if (mode !== 'playing' || player.invuln > 0 || h.age < 1 || h.hitCooldown > 0) return;
    game.lives = Math.max(0, game.lives - 1);
    player.invuln = 1.75;
    player.dash = 0;
    player.chomp = 0;
    game.combo = 0; game.comboTimer = 0;

    let nx = player.x - h.x, ny = player.y - h.y;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len; ny /= len;
    player.vx = nx * 480 + rand(-50, 50);
    player.vy = ny * 480 + rand(-50, 50);
    state.shake = 16;
    audio.hit();
    flashTimer = 0.7;
    el.flash.classList.add('is-on');

    if (h.type === 'mine') {
      addExplosion(h.x, h.y);
      removeHazardAt(idx);
      game.hazardTimer = Math.min(game.hazardTimer, 1.6);
      addFloater(h.x, h.y - 26, 'BOOM!', '#ffd166', '');
    } else {
      h.hitCooldown = 2.2;
      h.vx += nx * 46; h.vy -= 14;
      particles.push({ kind: 'ring', x: h.x, y: h.y, r: 14, vr: 190, age: 0, life: 0.4, color: '#ff7b8e', lw: 4 });
      for (let i = 0; i < 10; i++) {
        const a = rand(0, TAU), sp = rand(50, 180);
        particles.push({ kind: 'spark', x: h.x, y: h.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(2, 4), age: 0, life: rand(0.3, 0.6), color: i % 2 ? '#ff8f9f' : '#e7a2ff', drag: 2.4, grav: 20 });
      }
    }

    updateHearts(game.lives);
    updateHud(true);
    if (game.lives <= 0) endGame('hazard');
  }

  function checkHazards() {
    if (player.invuln > 0) return;
    const p = player, sc = modelScale();
    const bx = p.x, by = p.y, br = 25 * sc;
    const mx = p.x + Math.cos(p.angle) * 44 * sc, my = p.y + Math.sin(p.angle) * 44 * sc, mr = 23 * sc;
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (h.age < 1 || h.hitCooldown > 0) continue;
      const hr = h.r + 2;
      const hitBody = dist(h.x, h.y, bx, by) < br + hr;
      const hitMouth = dist(h.x, h.y, mx, my) < mr + hr;
      if (hitBody || hitMouth) {
        hitHazard(h, i);
        if (mode !== 'playing') return;
        // A mine was removed; indices shifted. Avoid touching the same slot twice.
        if (h.type === 'mine') i = Math.min(i, hazards.length);
        break;
      }
    }
  }

  /* =========================================================
     MAIN UPDATE
     ========================================================= */
  function updateGame(dt) {
    game.elapsed += dt;
    game.hunger -= dt;

    if (game.comboTimer > 0) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) { game.comboTimer = 0; game.combo = 0; updateHud(true); }
    }
    if (game.hunger <= 0) {
      game.hunger = 0;
      updateHud(true);
      endGame('starve');
      return;
    }

    updatePlayer(dt);
    updateFish(dt);
    updateCrabs(dt);
    updateHazards(dt);

    // Timed spawns keep the hunt going
    game.fishTimer -= dt;
    if (game.fishTimer <= 0) {
      if (countFish('fish') < targetFishCount()) { spawnFish(false, false); game.fishTimer = rand(0.7, 1.3); }
      else game.fishTimer = 0.3;
    }
    game.crabTimer -= dt;
    if (game.crabTimer <= 0) {
      if (crabs.length < CONFIG.targetCrabs) { spawnCrab(false); game.crabTimer = rand(1.2, 2.2); }
      else game.crabTimer = 0.35;
    }
    game.goldenTimer -= dt;
    if (game.goldenTimer <= 0) {
      if (countFish('golden') === 0) { spawnFish(true, false); game.goldenTimer = rand(9, 15); }
      else game.goldenTimer = 0.5;
    }
    game.hazardTimer -= dt;
    if (game.hazardTimer <= 0) {
      if (hazards.length < targetHazardCount()) { spawnHazard(false); game.hazardTimer = rand(1.6, 3.0); }
      else game.hazardTimer = 0.35;
    }

    checkHazards();
    if (mode !== 'playing') return;
    tryEat();
    updateParticles(dt);
    updateHud(false);
  }
