/**
 * Physics Lab – Experiment 1 Visualizations
 * 1. PotentialEnergyScene: Interactive 2D scientific canvas with draggable mass,
 *    dynamic height ruler, downward gravity vector, and live energy gauge.
 * 2. PotentialEnergyChart: Interactive linear relationship chart (Ep vs h, Ep vs m)
 *    with current operating point marker and hover inspection tooltip.
 */
(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  function getCanvasContext(canvas, fallbackW, fallbackH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const parent = canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
    const cssH = canvas.getBoundingClientRect().height || fallbackH;
    const w = Math.max(220, rect.width || fallbackW);
    const h = Math.max(200, cssH);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  /**
   * Choose a clean axis ceiling for height so small and large heights both read cleanly.
   */
  function chooseHeightAxisMax(currentHeight) {
    if (currentHeight <= 20) return 25;
    if (currentHeight <= 45) return 50;
    return 100;
  }

  /**
   * Interactive 2D Gravitational Potential Energy Canvas Scene.
   */
  function PotentialEnergyScene(canvas, options) {
    this.canvas = canvas;
    this.onHeightChange = options && options.onHeightChange ? options.onHeightChange : function () {};
    this.state = {
      mass: 10,
      gravity: 9.81,
      height: 15,
      potentialEnergy: 1471.5,
      weightForce: 98.1
    };
    this.dragging = false;
    this.hoverBlock = false;
    this.geometry = null;

    this._bindEvents();
  }

  PotentialEnergyScene.prototype._bindEvents = function () {
    const self = this;

    function getLocalY(evt) {
      const rect = self.canvas.getBoundingClientRect();
      return evt.clientY - rect.top;
    }

    function getLocalX(evt) {
      const rect = self.canvas.getBoundingClientRect();
      return evt.clientX - rect.left;
    }

    function isInsideBlock(x, y) {
      if (!self.geometry) return false;
      const b = self.geometry.blockRect;
      const pad = 12;
      return x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
    }

    function updateHeightFromPointer(y) {
      if (!self.geometry) return;
      const g = self.geometry;
      // blockBottom corresponds to height
      const clampedY = Math.min(g.groundY, Math.max(g.topY, y));
      const ratio = (g.groundY - clampedY) / (g.groundY - g.topY);
      const newHeight = PhysicsLab.PotentialEnergy.roundTo(ratio * g.axisMaxH, 1);
      self.onHeightChange(
        PhysicsLab.PotentialEnergy.clamp(newHeight, 0, PhysicsLab.PotentialEnergy.LIMITS.height.max)
      );
    }

    this._onPointerDown = function (e) {
      const x = getLocalX(e);
      const y = getLocalY(e);
      if (isInsideBlock(x, y) || (self.geometry && Math.abs(x - self.geometry.centerX) < 70)) {
        self.dragging = true;
        self.canvas.setPointerCapture(e.pointerId);
        self.canvas.style.cursor = 'grabbing';
        updateHeightFromPointer(y);
      }
    };

    this._onPointerMove = function (e) {
      const x = getLocalX(e);
      const y = getLocalY(e);
      if (self.dragging) {
        updateHeightFromPointer(y);
        return;
      }
      const over = isInsideBlock(x, y);
      if (over !== self.hoverBlock) {
        self.hoverBlock = over;
        self.render();
      }
      self.canvas.style.cursor = over ? 'ns-resize' : 'default';
    };

    this._onPointerUp = function (e) {
      if (self.dragging) {
        self.dragging = false;
        try { self.canvas.releasePointerCapture(e.pointerId); } catch (_) {}
        self.canvas.style.cursor = self.hoverBlock ? 'ns-resize' : 'default';
      }
    };

    this._onResize = function () {
      self.render();
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', this._onPointerUp);
    window.addEventListener('resize', this._onResize);
  };

  PotentialEnergyScene.prototype.destroy = function () {
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointercancel', this._onPointerUp);
    window.removeEventListener('resize', this._onResize);
  };

  PotentialEnergyScene.prototype.update = function (computed) {
    this.state = computed;
    this.render();
  };

  PotentialEnergyScene.prototype.render = function () {
    const view = getCanvasContext(this.canvas, 680, 410);
    const ctx = view.ctx;
    const w = view.w;
    const h = view.h;

    ctx.clearRect(0, 0, w, h);

    // Background engineering grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < w; x += 24) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 24; y < h; y += 24) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    const groundY = h - 54;
    const topY = 48;
    const axisMaxH = chooseHeightAxisMax(this.state.height);
    const pxPerMeter = (groundY - topY) / axisMaxH;

    // Visual block sizing scaled perceptually with mass (0.1 kg -> 34px, 500 kg -> 84px)
    const massRatio = Math.log10(1 + this.state.mass) / Math.log10(1 + 500);
    const blockSize = Math.round(34 + massRatio * 50);

    const centerX = Math.round(w * 0.46);
    const blockBottomY = groundY - this.state.height * pxPerMeter;
    const blockTopY = blockBottomY - blockSize;
    const blockX = centerX - blockSize / 2;

    this.geometry = {
      groundY: groundY,
      topY: topY,
      axisMaxH: axisMaxH,
      centerX: centerX,
      blockRect: { x: blockX, y: blockTopY, w: blockSize, h: blockSize }
    };

    // 1. Elevation ruler on the left
    const rulerX = Math.max(58, Math.round(w * 0.14));
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(rulerX, topY);
    ctx.lineTo(rulerX, groundY);
    ctx.stroke();

    const tickCount = 5;
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    for (let i = 0; i <= tickCount; i++) {
      const val = (axisMaxH / tickCount) * i;
      const ty = groundY - val * pxPerMeter;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.moveTo(rulerX - 6, ty);
      ctx.lineTo(rulerX, ty);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.fillText(val.toFixed(0) + ' m', rulerX - 10, ty + 4);
    }

    // 2. Ground Reference Platform (h = 0 m)
    ctx.fillStyle = '#0c1526';
    ctx.fillRect(0, groundY, w, h - groundY);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    // Ground engineering hatch
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -20; x < w + 20; x += 16) {
      ctx.moveTo(x, groundY);
      ctx.lineTo(x - 14, groundY + 18);
    }
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Nivel de referință  h = 0.0 m  (Ep = 0 J)', rulerX + 12, groundY + 32);

    // 3. Height projection & measurement line
    const dimX = Math.max(rulerX + 46, centerX - blockSize / 2 - 54);

    if (this.state.height > 0.05) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dimX, blockBottomY);
      ctx.lineTo(blockX, blockBottomY);
      ctx.stroke();
      ctx.restore();

      // Vertical measurement line
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(dimX, blockBottomY);
      ctx.lineTo(dimX, groundY);
      // End caps
      ctx.moveTo(dimX - 6, blockBottomY);
      ctx.lineTo(dimX + 6, blockBottomY);
      ctx.moveTo(dimX - 6, groundY);
      ctx.lineTo(dimX + 6, groundY);
      ctx.stroke();

      // Height badge
      const hLabel = 'h = ' + this.state.height.toFixed(1) + ' m';
      const labelY = Math.min(groundY - 14, Math.max(topY + 14, (blockBottomY + groundY) / 2));
      ctx.font = '600 11.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(hLabel).width + 14;
      ctx.fillStyle = '#09111f';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(dimX - tw - 10, labelY - 11, tw, 22, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#22d3ee';
      ctx.textAlign = 'center';
      ctx.fillText(hLabel, dimX - tw / 2 - 10, labelY + 4);
    }

    // 4. Mass Object (with subtle glow when hovered/dragged)
    ctx.save();
    if (this.hoverBlock || this.dragging) {
      ctx.shadowColor = 'rgba(34, 211, 238, 0.35)';
      ctx.shadowBlur = 14;
    }
    const grad = ctx.createLinearGradient(blockX, blockTopY, blockX, blockBottomY);
    grad.addColorStop(0, '#1e3358');
    grad.addColorStop(1, '#12203b');
    ctx.fillStyle = grad;
    ctx.strokeStyle = this.hoverBlock || this.dragging ? '#22d3ee' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(blockX, blockTopY, blockSize, blockSize, 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner weight core lines for engineering aesthetic
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(blockX + 5, blockTopY + 5, blockSize - 10, blockSize - 10, 4);
    ctx.stroke();

    // Mass label inside or above block
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 11.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    if (blockSize >= 46) {
      ctx.fillText(this.state.mass.toFixed(1) + ' kg', centerX, blockTopY + blockSize / 2 + 4);
    } else {
      ctx.fillText('m', centerX, blockTopY + blockSize / 2 + 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('m = ' + this.state.mass.toFixed(1) + ' kg', centerX, blockTopY - 10);
    }

    // Drag hint badge above block
    if (blockSize >= 46) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText('m = ' + this.state.mass.toFixed(1) + ' kg', centerX, blockTopY - 9);
    }

    // 5. Downward Gravity Vector Arrow (g & Fg)
    if (this.state.gravity > 0.01) {
      const gNorm = Math.min(1, this.state.gravity / 25);
      const maxVecLen = Math.max(24, Math.min(82, groundY - blockBottomY - 12));
      const vecLen = blockBottomY < groundY - 18
        ? Math.min(maxVecLen, 24 + gNorm * 58)
        : 44; // if sitting near/on ground, draw arrow beside the block

      const arrowX = blockBottomY < groundY - 20 ? centerX : centerX + blockSize / 2 + 28;
      const startY = blockBottomY < groundY - 20 ? blockBottomY + 4 : Math.max(topY + 10, blockTopY);
      const endY = startY + vecLen;

      ctx.strokeStyle = '#f59e0b';
      ctx.fillStyle = '#f59e0b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(arrowX, startY);
      ctx.lineTo(arrowX, endY - 7);
      ctx.stroke();

      // Arrowhead
      ctx.beginPath();
      ctx.moveTo(arrowX, endY);
      ctx.lineTo(arrowX - 5.5, endY - 9);
      ctx.lineTo(arrowX + 5.5, endY - 9);
      ctx.closePath();
      ctx.fill();

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('g = ' + this.state.gravity.toFixed(2) + ' m/s²', arrowX + 10, startY + vecLen * 0.45);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText('Fg = ' + this.state.weightForce.toFixed(1) + ' N', arrowX + 10, startY + vecLen * 0.45 + 15);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('g = 0.00 m/s² (microgravitație)', centerX + blockSize / 2 + 14, blockTopY + blockSize / 2 + 4);
    }

    // 6. Right-hand Energy Gauge & Readout Overlay
    const gaugeW = 24;
    const gaugeX = w - 68;
    const gaugeTop = 52;
    const gaugeH = groundY - gaugeTop - 16;

    // Max theoretical energy at max default bounds for gauge reference (or dynamic scale)
    const maxScaleE = Math.max(5000, this.state.mass * Math.max(this.state.gravity, 9.81) * axisMaxH);
    const fillRatio = Math.min(1, this.state.potentialEnergy / maxScaleE);

    ctx.fillStyle = '#09111f';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(gaugeX, gaugeTop, gaugeW, gaugeH, 6);
    ctx.fill();
    ctx.stroke();

    if (fillRatio > 0.002) {
      const fh = Math.max(6, (gaugeH - 6) * fillRatio);
      const barGrad = ctx.createLinearGradient(gaugeX, gaugeTop + gaugeH, gaugeX, gaugeTop);
      barGrad.addColorStop(0, '#3b82f6');
      barGrad.addColorStop(1, '#22d3ee');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(gaugeX + 3, gaugeTop + gaugeH - fh - 3, gaugeW - 6, fh, 4);
      ctx.fill();
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Ep', gaugeX + gaugeW / 2, gaugeTop - 10);

    // Top-right HUD Pill
    const hudText = 'Ep = ' + PhysicsLab.PotentialEnergy.formatEnergy(this.state.potentialEnergy).compact;
    ctx.font = '600 12px "JetBrains Mono", monospace';
    const hudW = ctx.measureText(hudText).width + 20;
    ctx.fillStyle = 'rgba(9, 17, 31, 0.9)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(w - hudW - 16, 14, hudW, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22d3ee';
    ctx.textAlign = 'center';
    ctx.fillText(hudText, w - hudW / 2 - 16, 31);
  };

  /**
   * Interactive Linear Relationship Chart for Ep vs Height or Ep vs Mass.
   */
  function PotentialEnergyChart(canvas, config) {
    this.canvas = canvas;
    this.mode = config.mode; // 'height' or 'mass'
    this.state = null;
    this.hoverRatio = null;

    const self = this;
    this._onMove = function (e) {
      const rect = self.canvas.getBoundingClientRect();
      const padL = 62;
      const padR = 20;
      const plotW = rect.width - padL - padR;
      const relX = e.clientX - rect.left - padL;
      if (relX >= 0 && relX <= plotW) {
        self.hoverRatio = relX / plotW;
      } else {
        self.hoverRatio = null;
      }
      self.render();
    };
    this._onLeave = function () {
      self.hoverRatio = null;
      self.render();
    };
    this._onResize = function () {
      self.render();
    };

    this.canvas.addEventListener('pointermove', this._onMove);
    this.canvas.addEventListener('pointerleave', this._onLeave);
    window.addEventListener('resize', this._onResize);
  }

  PotentialEnergyChart.prototype.destroy = function () {
    this.canvas.removeEventListener('pointermove', this._onMove);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
    window.removeEventListener('resize', this._onResize);
  };

  PotentialEnergyChart.prototype.update = function (computed) {
    this.state = computed;
    this.render();
  };

  PotentialEnergyChart.prototype.render = function () {
    if (!this.state) return;
    const view = getCanvasContext(this.canvas, 460, 250);
    const ctx = view.ctx;
    const w = view.w;
    const h = view.h;

    ctx.clearRect(0, 0, w, h);

    const padL = 62;
    const padR = 20;
    const padT = 22;
    const padB = 40;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const isHeight = this.mode === 'height';
    const maxX = isHeight ? chooseHeightAxisMax(this.state.height) : Math.max(50, Math.ceil(this.state.mass / 50) * 50);
    const currentX = isHeight ? this.state.height : this.state.mass;
    const slope = isHeight
      ? this.state.mass * this.state.gravity
      : this.state.gravity * this.state.height;
    const maxY = Math.max(10, slope * maxX);

    // Grid & Y ticks
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    for (let i = 0; i <= 4; i++) {
      const frac = i / 4;
      const py = padT + plotH - frac * plotH;
      const valY = frac * maxY;

      ctx.strokeStyle = i === 0 ? 'rgba(148, 163, 184, 0.35)' : 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(padL + plotW, py);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      const label = valY >= 1000 ? (valY / 1000).toFixed(1) + 'k' : valY.toFixed(0);
      ctx.fillText(label, padL - 8, py + 3.5);
    }

    // X ticks
    for (let i = 0; i <= 5; i++) {
      const frac = i / 5;
      const px = padL + frac * plotW;
      const valX = frac * maxX;

      ctx.strokeStyle = i === 0 ? 'rgba(148, 163, 184, 0.35)' : 'rgba(148, 163, 184, 0.09)';
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText(valX.toFixed(0), px, padT + plotH + 16);
    }

    // Axis titles
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 11px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isHeight ? 'Înălțimea h (m)' : 'Masa m (kg)', padL + plotW / 2, h - 6);

    ctx.save();
    ctx.translate(15, padT + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Ep (J)', 0, 0);
    ctx.restore();

    // Linear curve area fill
    const endX = padL + plotW;
    const endY = padT + plotH - ((slope * maxX) / maxY) * plotH;
    const startY = padT + plotH;

    const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    areaGrad.addColorStop(0, isHeight ? 'rgba(34, 211, 238, 0.22)' : 'rgba(59, 130, 246, 0.22)');
    areaGrad.addColorStop(1, 'rgba(34, 211, 238, 0.01)');

    ctx.fillStyle = areaGrad;
    ctx.beginPath();
    ctx.moveTo(padL, startY);
    ctx.lineTo(endX, endY);
    ctx.lineTo(endX, startY);
    ctx.closePath();
    ctx.fill();

    // Linear curve line
    ctx.strokeStyle = isHeight ? '#22d3ee' : '#3b82f6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(padL, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Current Operating Point
    const curX = padL + (currentX / maxX) * plotW;
    const curY = padT + plotH - (this.state.potentialEnergy / maxY) * plotH;

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(curX, padT + plotH);
    ctx.lineTo(curX, curY);
    ctx.moveTo(padL, curY);
    ctx.lineTo(curX, curY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#070b14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(curX, curY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hover crosshair + tooltip
    if (this.hoverRatio !== null) {
      const hxVal = this.hoverRatio * maxX;
      const hyVal = slope * hxVal;
      const hx = padL + this.hoverRatio * plotW;
      const hy = padT + plotH - (hyVal / maxY) * plotH;

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, padT);
      ctx.lineTo(hx, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.arc(hx, hy, 4, 0, Math.PI * 2);
      ctx.fill();

      const tip = (isHeight ? 'h=' + hxVal.toFixed(1) + ' m' : 'm=' + hxVal.toFixed(1) + ' kg') +
        ' → ' + PhysicsLab.PotentialEnergy.formatEnergy(hyVal).compact;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      const tipW = ctx.measureText(tip).width + 14;
      const tipX = Math.min(w - tipW - 8, Math.max(padL + 6, hx - tipW / 2));
      const tipY = Math.max(padT + 4, hy - 30);

      ctx.fillStyle = 'rgba(7, 11, 20, 0.94)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.roundRect(tipX, tipY, tipW, 22, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(tip, tipX + tipW / 2, tipY + 15);
    }
  };

  PhysicsLab.PotentialEnergyVisuals = {
    Scene: PotentialEnergyScene,
    Chart: PotentialEnergyChart
  };
})(window);
