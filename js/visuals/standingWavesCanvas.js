(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  function StandingWavesRenderer(canvas) {
    this.canvas = canvas;
    this.hoverRatio = null;
    this.lastState = null;
    this.lastMetrics = null;
    this.lastTime = 0;

    const self = this;
    this._onMove = function (e) {
      const rect = self.canvas.getBoundingClientRect();
      const padL = 56;
      const padR = 44;
      const plotW = rect.width - padL - padR;
      const relX = e.clientX - rect.left - padL;
      if (relX >= 0 && relX <= plotW) {
        self.hoverRatio = relX / plotW;
      } else {
        self.hoverRatio = null;
      }
      if (self.lastState && self.lastMetrics) {
        self.render(self.lastState, self.lastMetrics, self.lastTime);
      }
    };
    this._onLeave = function () {
      self.hoverRatio = null;
      if (self.lastState && self.lastMetrics) {
        self.render(self.lastState, self.lastMetrics, self.lastTime);
      }
    };
    this._onResize = function () {
      if (self.lastState && self.lastMetrics) {
        self.render(self.lastState, self.lastMetrics, self.lastTime);
      }
    };

    this.canvas.addEventListener('pointermove', this._onMove);
    this.canvas.addEventListener('pointerleave', this._onLeave);
    window.addEventListener('resize', this._onResize);
  }

  StandingWavesRenderer.prototype.destroy = function () {
    this.canvas.removeEventListener('pointermove', this._onMove);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
    window.removeEventListener('resize', this._onResize);
  };

  StandingWavesRenderer.prototype.render = function (state, metrics, simTime) {
    this.lastState = state;
    this.lastMetrics = metrics;
    this.lastTime = simTime;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const parent = this.canvas.parentElement;
    const parentRect = parent ? parent.getBoundingClientRect() : this.canvas.getBoundingClientRect();
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(260, parentRect.width || rect.width || 720);
    const h = Math.max(240, rect.height || 390);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const padL = 56;
    const padR = 44;
    const padT = 36;
    const padB = 42;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const midY = padT + plotH / 2;

    const yMax = Math.max(0.5, metrics.maxStandingAmplitude * 1.22);
    const pxPerMeterY = (plotH / 2) / yMax;

    function xToPx(xMeters) {
      return padL + (xMeters / metrics.L) * plotW;
    }

    function yToPx(yMeters) {
      return midY - yMeters * pxPerMeterY;
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    const yTicks = [-yMax * 0.75, -yMax * 0.375, 0, yMax * 0.375, yMax * 0.75];
    yTicks.forEach(function (yv) {
      const py = yToPx(yv);
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(padL + plotW, py);
      ctx.stroke();
    });

    const xDivs = 8;
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    for (let i = 0; i <= xDivs; i++) {
      const xm = (metrics.L / xDivs) * i;
      const px = xToPx(xm);
      ctx.strokeStyle = i === 0 || i === xDivs ? 'rgba(148, 163, 184, 0.22)' : 'rgba(148, 163, 184, 0.08)';
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText(xm.toFixed(2) + ' m', px, padT + plotH + 18);
    }

    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.fillText('+' + metrics.maxStandingAmplitude.toFixed(2) + 'm', padL - 8, yToPx(metrics.maxStandingAmplitude) + 4);
    ctx.fillText('0', padL - 8, midY + 4);
    ctx.fillText('-' + metrics.maxStandingAmplitude.toFixed(2) + 'm', padL - 8, yToPx(-metrics.maxStandingAmplitude) + 4);

    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, midY);
    ctx.lineTo(padL + plotW, midY);
    ctx.stroke();
    ctx.restore();

    const samples = 280;
    const evalFn = PhysicsLab.StandingWaves.evaluateAt;

    if (state.showEnvelope) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const xm = (i / samples) * metrics.L;
        const val = evalFn(metrics, state, xm, simTime);
        const px = xToPx(xm);
        const py = yToPx(val.envelope);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = samples; i >= 0; i--) {
        const xm = (i / samples) * metrics.L;
        const val = evalFn(metrics, state, xm, simTime);
        ctx.lineTo(xToPx(xm), yToPx(-val.envelope));
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.055)';
      ctx.fill();

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
      ctx.lineWidth = 1.1;
      for (const sign of [1, -1]) {
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const xm = (i / samples) * metrics.L;
          const val = evalFn(metrics, state, xm, simTime);
          const px = xToPx(xm);
          const py = yToPx(sign * val.envelope);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    if (state.showIncident) {
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= samples; i++) {
        const xm = (i / samples) * metrics.L;
        const val = evalFn(metrics, state, xm, simTime);
        if (!val.hasIncident) continue;
        const px = xToPx(xm);
        const py = yToPx(val.yInc);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }

    if (state.showReflected) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= samples; i++) {
        const xm = (i / samples) * metrics.L;
        const val = evalFn(metrics, state, xm, simTime);
        if (!val.hasReflected) continue;
        const px = xToPx(xm);
        const py = yToPx(val.yRef);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }

    if (state.showResultant) {
      ctx.save();
      ctx.shadowColor = 'rgba(34, 211, 238, 0.38)';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const xm = (i / samples) * metrics.L;
        const val = evalFn(metrics, state, xm, simTime);
        const px = xToPx(xm);
        const py = yToPx(val.yTotal);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (state.showParticles) {
      const beadCount = 32;
      for (let i = 0; i <= beadCount; i++) {
        const xm = (i / beadCount) * metrics.L;
        const val = evalFn(metrics, state, xm, simTime);
        const px = xToPx(xm);
        const py = yToPx(state.showResultant ? val.yTotal : (state.showIncident ? val.yInc : val.yRef));
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (state.showNodesAntinodes) {
      metrics.antinodes.forEach(function (ax, idx) {
        const px = xToPx(ax);
        const topPx = yToPx(metrics.maxStandingAmplitude);
        const botPx = yToPx(-metrics.maxStandingAmplitude);

        ctx.save();
        ctx.setLineDash([2, 3]);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, topPx);
        ctx.lineTo(px, botPx);
        ctx.stroke();
        ctx.restore();

        const val = evalFn(metrics, state, ax, simTime);
        const curPy = yToPx(val.yTotal);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(px, curPy, 4.2, 0, Math.PI * 2);
        ctx.fill();

        if (idx === 0) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('A', px, topPx - 7);
        }
      });

      metrics.nodes.forEach(function (nx, idx) {
        const px = xToPx(nx);
        ctx.fillStyle = '#070b14';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(px, midY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (idx === 1 || (metrics.nodes.length === 1 && idx === 0)) {
          ctx.fillStyle = '#34d399';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('N', px, midY + 18);
        }
      });
    }

    const leftVal = evalFn(metrics, state, 0, simTime);
    const leftY = state.mode === 'harmonics' ? midY : yToPx(leftVal.yTotal);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    if (state.mode === 'harmonics') {
      ctx.fillRect(padL - 10, midY - 14, 10, 28);
      ctx.strokeRect(padL - 10, midY - 14, 10, 28);
    } else {
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(padL - 6, padT + 20);
      ctx.lineTo(padL - 6, padT + plotH - 20);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(padL, leftY, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    const rightX = padL + plotW;
    const isFixedEnd = state.mode === 'harmonics' || state.boundary === 'fixed';
    if (isFixedEnd) {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(rightX, midY - 22, 12, 44);
      ctx.strokeRect(rightX, midY - 22, 12, 44);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Fix', rightX + 4, midY - 28);
    } else {
      const rightVal = evalFn(metrics, state, metrics.L, simTime);
      const ringY = yToPx(rightVal.yTotal);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rightX + 4, padT + 8);
      ctx.lineTo(rightX + 4, padT + plotH - 8);
      ctx.stroke();

      ctx.fillStyle = '#070b14';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rightX + 4, ringY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Liber', rightX - 4, padT + 4);
    }
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      't = ' + simTime.toFixed(2) + ' s   |   T = ' + metrics.period.toFixed(2) + ' s   |   λ = ' + metrics.lambda.toFixed(3) + ' m',
      padL,
      20
    );

    if (this.hoverRatio !== null) {
      const hxMeters = this.hoverRatio * metrics.L;
      const hxPx = xToPx(hxMeters);
      const val = evalFn(metrics, state, hxMeters, simTime);
      const hyPx = yToPx(val.yTotal);

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hxPx, padT);
      ctx.lineTo(hxPx, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hxPx, hyPx, 4, 0, Math.PI * 2);
      ctx.fill();

      const tip = 'x=' + hxMeters.toFixed(2) + 'm  y=' + (val.yTotal >= 0 ? '+' : '') + val.yTotal.toFixed(3) + 'm  (anv ±' + val.envelope.toFixed(2) + 'm)';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      const tipW = ctx.measureText(tip).width + 16;
      const tipX = Math.min(w - tipW - 10, Math.max(padL, hxPx - tipW / 2));

      ctx.fillStyle = 'rgba(7, 11, 20, 0.94)';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
      ctx.beginPath();
      ctx.roundRect(tipX, padT + 4, tipW, 22, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(tip, tipX + tipW / 2, padT + 19);
    }
  };

  PhysicsLab.StandingWavesVisual = {
    Renderer: StandingWavesRenderer
  };
})(window);
