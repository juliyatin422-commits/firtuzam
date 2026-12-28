'use strict';

  /* =========================================================
     DRAWING — PARTICLES
     ========================================================= */
  function drawParticle(p, over) {
    const isOver = p.kind === 'spark' || p.kind === 'text';
    if (isOver !== over) return;
    const prog = clamp(p.age / p.life, 0, 1);
    const alpha = 1 - prog;

    if (p.kind === 'bubble') {
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = 'rgba(190,255,247,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(220,255,252,0.22)'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(p.x - p.r * 0.32, p.y - p.r * 0.32, Math.max(0.6, p.r * 0.22), 0, TAU); ctx.fill();
    } else if (p.kind === 'ring') {
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = p.color; ctx.lineWidth = Math.max(0.8, p.lw * (1 - prog * 0.6));
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
    } else if (p.kind === 'smoke') {
      ctx.globalAlpha = alpha * 0.32;
      ctx.fillStyle = `rgb(${p.color})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.r * (0.35 + alpha * 0.75)), 0, TAU); ctx.fill();
    } else if (p.kind === 'text') {
      const a = clamp(1 - Math.max(0, prog - 0.55) / 0.45, 0, 1);
      ctx.globalAlpha = a;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (p.sub) {
        ctx.font = '900 14px "Trebuchet MS", "Segoe UI", sans-serif';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(2,17,24,0.9)';
        ctx.strokeText(p.sub, p.x, p.y - 19);
        ctx.fillStyle = '#f4fffb'; ctx.fillText(p.sub, p.x, p.y - 19);
      }
      ctx.font = '900 26px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(2,17,24,0.92)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawParticles(over) {
    ctx.save();
    for (const p of particles) drawParticle(p, over);
    ctx.restore();
  }

  function drawHungerVignette() {
    const urgency = 1 - clamp(game.hunger / 10, 0, 1);
    const a = 0.1 + urgency * 0.13 + Math.sin(clock * 7) * 0.035;
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
    g.addColorStop(0, 'rgba(255,60,40,0)');
    g.addColorStop(0.72, 'rgba(255,60,40,0)');
    g.addColorStop(1, `rgba(255,54,36,${Math.max(0, a).toFixed(3)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
