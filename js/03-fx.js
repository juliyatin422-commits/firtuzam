'use strict';

  /* =========================================================
     PARTICLES
     ========================================================= */
  function addEatBurst(x, y, color, golden) {
    particles.push({ kind: 'ring', x, y, r: 10, vr: golden ? 230 : 175, age: 0, life: 0.38, color, lw: 3.5 });
    const n = golden ? 24 : 13;
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), sp = rand(45, golden ? 205 : 170);
      particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(2, 5), age: 0, life: rand(0.35, 0.72), color: i % 3 === 0 ? '#ffffff' : color, drag: 2.6, grav: 35 });
    }
    for (let i = 0; i < (golden ? 8 : 4); i++) {
      particles.push({ kind: 'bubble', x: x + rand(-12, 12), y: y + rand(-10, 10), vx: rand(-12, 12), vy: rand(26, 62), r: rand(2, 5), age: 0, life: rand(0.6, 1.3), wob: rand(0, TAU) });
    }
  }

  function addExplosion(x, y) {
    particles.push({ kind: 'ring', x, y, r: 14, vr: 310, age: 0, life: 0.5, color: '#ffb347', lw: 5 });
    particles.push({ kind: 'ring', x, y, r: 6, vr: 190, age: 0, life: 0.38, color: '#ffffff', lw: 3 });
    const cols = ['#ffd166', '#ff8a3d', '#ff4b3e', '#ffffff'];
    for (let i = 0; i < 30; i++) {
      const a = rand(0, TAU), sp = rand(70, 320);
      particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(2, 6), age: 0, life: rand(0.4, 0.95), color: cols[i % cols.length], drag: 1.9, grav: 80 });
    }
    for (let i = 0; i < 9; i++) {
      const a = rand(0, TAU);
      particles.push({ kind: 'smoke', x: x + Math.cos(a) * rand(6, 20), y: y + Math.sin(a) * rand(6, 20), r: rand(9, 20), vr: rand(12, 34), age: 0, life: rand(0.6, 1.1), drift: rand(-16, 16), color: i % 2 ? '26,74,86' : '70,80,86' });
    }
    for (let i = 0; i < 7; i++) {
      particles.push({ kind: 'bubble', x: x + rand(-16, 16), y: y + rand(-14, 14), vx: rand(-22, 22), vy: rand(35, 85), r: rand(2, 6), age: 0, life: rand(0.7, 1.5), wob: rand(0, TAU) });
    }
  }

  function addFloater(x, y, text, color, sub) {
    particles.push({ kind: 'text', x, y, vx: rand(-8, 8), vy: -46, age: 0, life: 0.95, text, sub: sub || '', color });
  }

  function addBubble(x, y, vx = rand(-10, 10), vy = rand(26, 60), r = rand(2, 5), life = rand(0.6, 1.4)) {
    particles.push({ kind: 'bubble', x, y, vx, vy, r, age: 0, life, wob: rand(0, TAU) });
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      if (p.kind === 'bubble') {
        p.x += (p.vx + Math.sin(p.wob + p.age * 5) * 9) * dt; p.y -= p.vy * dt;
      } else if (p.kind === 'ring') {
        p.r += p.vr * dt;
      } else if (p.kind === 'smoke') {
        p.r += p.vr * dt; p.y -= 12 * dt; p.x += (p.drift || 0) * dt;
      } else if (p.kind === 'spark') {
        const drag = Math.exp(-(p.drag || 2) * dt);
        p.vx *= drag; p.vy = p.vy * drag + (p.grav || 0) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
      } else if (p.kind === 'text') {
        p.y += p.vy * dt; p.vy *= Math.exp(-1.8 * dt); p.x += (p.vx || 0) * dt;
      }
    }
    if (particles.length > 340) particles.splice(0, particles.length - 340);
  }
