'use strict';

  /* =========================================================
     DRAWING — EFFECTS
     ========================================================= */
  function drawParticles() {
    for (const p of particles) {
      const k = clamp(p.age / p.life, 0, 1);
      ctx.save();
      if (p.kind === 'bubble') {
        ctx.globalAlpha = (1 - k) * 0.8;
        ctx.strokeStyle = '#c9fff6'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(220,255,250,0.3)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.62, 0, TAU); ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.globalAlpha = (1 - k) * 0.9;
        ctx.strokeStyle = p.color; ctx.lineWidth = Math.max(0.8, p.lw * (1 - k));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = 1 - k;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.4, p.r * (1 - k * 0.8)), 0, TAU); ctx.fill();
      } else if (p.kind === 'smoke') {
        ctx.globalAlpha = (1 - k) * 0.34;
        ctx.fillStyle = `rgb(${p.color})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      } else if (p.kind === 'text') {
        const pop = 1 + 0.35 * Math.max(0, 1 - p.age * 7);
        ctx.globalAlpha = k < 0.72 ? 1 : Math.max(0, 1 - (k - 0.72) / 0.28);
        ctx.translate(p.x, p.y); ctx.scale(pop, pop);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 25px "Trebuchet MS", "Segoe UI", sans-serif';
        ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(3,24,36,0.92)';
        ctx.strokeText(p.text, 0, 0);
        ctx.fillStyle = p.color || '#ffffff'; ctx.fillText(p.text, 0, 0);
        if (p.sub) {
          ctx.font = '800 12px "Trebuchet MS", sans-serif';
          ctx.lineWidth = 4; ctx.strokeText(p.sub, 0, 19);
          ctx.fillStyle = '#eaffee'; ctx.fillText(p.sub, 0, 19);
        }
      }
      ctx.restore();
    }
  }

  function drawScene(t) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#052b39';
    ctx.fillRect(0, 0, W, H);
    if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, W, H);

    ctx.save();
    if (state.shake > 0.2) ctx.translate(rand(-1, 1) * state.shake, rand(-1, 1) * state.shake);
    drawRays(t);
    drawAmbientLife(t);

    if (mode !== 'menu') {
      // Low mist just above the seabed
      const mist = ctx.createLinearGradient(0, floorY - 26, 0, floorY + 18);
      mist.addColorStop(0, 'rgba(160,240,225,0)');
      mist.addColorStop(0.6, 'rgba(160,240,225,0.08)');
      mist.addColorStop(1, 'rgba(160,240,225,0)');
      ctx.fillStyle = mist; ctx.fillRect(0, floorY - 26, W, 44);

      for (const c of crabs) drawCrab(c);
      for (const f of fish) drawFish(f);
      for (const h of hazards) drawHazard(h);
      if (mode !== 'over') drawPlayer(t);
      drawParticles();
    }

    ctx.restore();

    // Vignette + urgency glow when the hunger bar gets low
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.32, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,10,18,0)');
    vg.addColorStop(1, 'rgba(0,8,16,0.5)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    if (mode === 'playing' && game.hunger <= 10) {
      const urgency = 1 - game.hunger / 10;
      const ug = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.3, W * 0.5, H * 0.5, Math.max(W, H) * 0.7);
      ug.addColorStop(0, 'rgba(255,50,40,0)');
      ug.addColorStop(1, `rgba(255,50,40,${(0.12 + 0.22 * urgency).toFixed(3)})`);
      ctx.fillStyle = ug; ctx.fillRect(0, 0, W, H);
    }
  }
