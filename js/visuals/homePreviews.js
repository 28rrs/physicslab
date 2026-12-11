/**
 * Animated Canvas Previews for the Homepage Experiment Cards
 */
(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, rect.width || 480);
    const h = Math.max(160, rect.height || 220);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function drawGrid(ctx, w, h, step) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  /**
   * Starts both homepage card preview animations and returns a cleanup function.
   */
  function startHomePreviews(peCanvas, waveCanvas) {
    let rafId = null;
    const startTime = performance.now();

    function render(now) {
      const t = (now - startTime) / 1000;
      if (peCanvas && peCanvas.isConnected) {
        drawPotentialEnergyPreview(peCanvas, t);
      }
      if (waveCanvas && waveCanvas.isConnected) {
        drawStandingWavePreview(waveCanvas, t);
      }
      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    return function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }

  function drawPotentialEnergyPreview(canvas, t) {
    const view = setupCanvas(canvas);
    const ctx = view.ctx;
    const w = view.w;
    const h = view.h;

    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h, 28);

    const groundY = h - 34;
    const minBlockY = 44;
    const maxBlockY = groundY - 50;
    // Smooth sinusoidal elevation cycle to illustrate height -> energy relationship
    const phase = 0.5 + 0.5 * Math.sin(t * 1.15);
    const blockY = maxBlockY - phase * (maxBlockY - minBlockY);
    const blockSize = 36;
    const centerX = w * 0.44;

    // Ground datum platform
    ctx.fillStyle = '#0f1b30';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    // Subtle ground hatch
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -20; x < w + 20; x += 14) {
      ctx.moveTo(x, groundY);
      ctx.lineTo(x - 12, groundY + 14);
    }
    ctx.stroke();

    // Dashed projection to height measurement line
    const dimX = centerX - 78;
    const blockBottom = blockY + blockSize / 2;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.beginPath();
    ctx.moveTo(dimX, blockBottom);
    ctx.lineTo(centerX - blockSize / 2, blockBottom);
    ctx.stroke();
    ctx.restore();

    // Height measurement line
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dimX, blockBottom);
    ctx.lineTo(dimX, groundY);
    ctx.moveTo(dimX - 5, blockBottom);
    ctx.lineTo(dimX + 5, blockBottom);
    ctx.moveTo(dimX - 5, groundY);
    ctx.lineTo(dimX + 5, groundY);
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('h', dimX - 9, (blockBottom + groundY) / 2 + 4);

    // Mass block
    const bx = centerX - blockSize / 2;
    const by = blockY - blockSize / 2;
    ctx.fillStyle = '#172847';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.roundRect(bx, by, blockSize, blockSize, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('m', centerX, blockY + 4);

    // Gravity downward vector
    const arrowStartY = blockBottom + 6;
    const arrowEndY = Math.min(groundY - 6, arrowStartY + 28);
    if (arrowEndY > arrowStartY + 10) {
      ctx.strokeStyle = '#f59e0b';
      ctx.fillStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX, arrowStartY);
      ctx.lineTo(centerX, arrowEndY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(centerX, arrowEndY + 3);
      ctx.lineTo(centerX - 4.5, arrowEndY - 4);
      ctx.lineTo(centerX + 4.5, arrowEndY - 4);
      ctx.closePath();
      ctx.fill();

      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('g', centerX + 9, arrowEndY - 2);
    }

    // Mini Energy bar gauge on the right
    const barX = w - 64;
    const barTop = 34;
    const barH = groundY - barTop - 10;
    const barW = 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(barX, barTop, barW, barH, 4);
    ctx.fill();
    ctx.stroke();

    const fillH = Math.max(4, barH * (0.15 + 0.8 * phase));
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.roundRect(barX + 2, barTop + barH - fillH + 2, barW - 4, fillH - 4, 3);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Ep', barX + barW / 2, barTop - 8);
  }

  function drawStandingWavePreview(canvas, t) {
    const view = setupCanvas(canvas);
    const ctx = view.ctx;
    const w = view.w;
    const h = view.h;

    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h, 28);

    const padX = 32;
    const spanW = w - padX * 2;
    const midY = h * 0.52;
    const amp = h * 0.25;
    const n = 3; // 3rd harmonic preview
    const omega = 3.2;

    // Equilibrium line
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, midY);
    ctx.lineTo(padX + spanW, midY);
    ctx.stroke();
    ctx.restore();

    // Envelope
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.lineWidth = 1;
    for (const sign of [1, -1]) {
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const x = padX + u * spanW;
        const y = midY - sign * amp * Math.abs(Math.sin(n * Math.PI * u));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Traveling component waves (subtle)
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const x = padX + u * spanW;
      const y = midY - (amp * 0.5) * Math.sin(n * Math.PI * u - omega * t);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const x = padX + u * spanW;
      const y = midY - (amp * 0.5) * Math.sin(n * Math.PI * u + omega * t);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Resultant standing wave
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const u = i / 140;
      const x = padX + u * spanW;
      const y = midY - amp * Math.sin(n * Math.PI * u) * Math.cos(omega * t);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Nodes
    for (let m = 0; m <= n; m++) {
      const nx = padX + (m / n) * spanW;
      ctx.fillStyle = '#070b14';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(nx, midY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Antinodes
    for (let m = 0; m < n; m++) {
      const ax = padX + ((m + 0.5) / n) * spanW;
      const ay = midY - amp * Math.sin((m + 0.5) * Math.PI) * Math.cos(omega * t);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(ax, ay, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  PhysicsLab.HomePreviews = {
    start: startHomePreviews
  };
})(window);
