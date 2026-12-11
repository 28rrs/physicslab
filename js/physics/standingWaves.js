(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  const LIMITS = {
    stringLength: { min: 1.0, max: 6.0, step: 0.1, default: 2.0 },
    harmonic: { min: 1, max: 8, step: 1, default: 3 },
    waveSpeed: { min: 0.5, max: 12.0, step: 0.1, default: 2.0 },
    frequency: { min: 0.2, max: 8.0, step: 0.05, default: 1.5 },
    wavelength: { min: 0.3, max: 6.0, step: 0.05, default: 1.333 },
    amplitude: { min: 0.05, max: 0.45, step: 0.01, default: 0.24 },
    simSpeed: { min: 0.1, max: 2.0, step: 0.05, default: 1.0 }
  };

  function clamp(value, min, max) {
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, value));
  }

  function roundTo(value, decimals) {
    const factor = Math.pow(10, decimals);
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  function deriveMetrics(state) {
    const L = clamp(Number(state.stringLength), LIMITS.stringLength.min, LIMITS.stringLength.max);
    const A = clamp(Number(state.amplitude), LIMITS.amplitude.min, LIMITS.amplitude.max);

    let v, lambda, f, n;

    if (state.mode === 'harmonics') {
      n = Math.round(clamp(Number(state.harmonic), LIMITS.harmonic.min, LIMITS.harmonic.max));
      v = clamp(Number(state.waveSpeed), LIMITS.waveSpeed.min, LIMITS.waveSpeed.max);
      lambda = (2 * L) / n;
      f = v / lambda;
    } else {
      v = clamp(Number(state.waveSpeed), 0.2, 24.0);
      f = clamp(Number(state.frequency), 0.1, 15.0);
      lambda = v / f;
      n = (2 * L) / lambda;
    }

    const k = (2 * Math.PI) / lambda;
    const omega = 2 * Math.PI * f;    
    const period = 1 / f;             
    const fundamentalFreq = v / (2 * L);

    const nodes = [];
    const antinodes = [];
    const eps = 1e-6;

    if (state.mode === 'harmonics') {
      for (let m = 0; m <= n; m++) {
        nodes.push((m * L) / n);
      }
      for (let m = 0; m < n; m++) {
        antinodes.push(((m + 0.5) * L) / n);
      }
    } else if (state.boundary === 'fixed') {
      const halfLambda = lambda / 2;
      for (let m = 0; m < 100; m++) {
        const xNode = L - m * halfLambda;
        if (xNode < -eps) break;
        nodes.push(Math.max(0, roundTo(xNode, 4)));
      }
      for (let m = 0; m < 100; m++) {
        const xAnti = L - (m + 0.5) * halfLambda;
        if (xAnti < -eps) break;
        antinodes.push(Math.max(0, roundTo(xAnti, 4)));
      }
      nodes.reverse();
      antinodes.reverse();
    } else {
      const halfLambda = lambda / 2;
      for (let m = 0; m < 100; m++) {
        const xAnti = L - m * halfLambda;
        if (xAnti < -eps) break;
        antinodes.push(Math.max(0, roundTo(xAnti, 4)));
      }
      for (let m = 0; m < 100; m++) {
        const xNode = L - (m + 0.5) * halfLambda;
        if (xNode < -eps) break;
        nodes.push(Math.max(0, roundTo(xNode, 4)));
      }
      nodes.reverse();
      antinodes.reverse();
    }
    const componentAmplitude = state.mode === 'harmonics' ? A / 2 : A;
    const maxStandingAmplitude = state.mode === 'harmonics' ? A : 2 * A;

    return {
      L: L,
      A: A,
      componentAmplitude: componentAmplitude,
      maxStandingAmplitude: maxStandingAmplitude,
      v: v,
      lambda: lambda,
      f: f,
      n: n,
      k: k,
      omega: omega,
      period: period,
      fundamentalFreq: fundamentalFreq,
      nodes: nodes,
      antinodes: antinodes
    };
  }
  function evaluateAt(metrics, state, x, t) {
    const L = metrics.L;
    const k = metrics.k;
    const omega = metrics.omega;
    const v = metrics.v;
    const Ac = metrics.componentAmplitude;

    if (state.mode === 'harmonics') {
      const yInc = Ac * Math.sin(k * x - omega * t);
      const yRef = Ac * Math.sin(k * x + omega * t);
      const yTotal = yInc + yRef;
      const envelope = Math.abs(metrics.maxStandingAmplitude * Math.sin(k * x));
      return {
        yInc: yInc,
        yRef: yRef,
        yTotal: yTotal,
        envelope: envelope,
        hasIncident: true,
        hasReflected: true
      };
    }

    const frontInc = v * t;
    const hasIncident = x <= frontInc + 1e-9;
    const yInc = hasIncident ? Ac * Math.sin(k * x - omega * t) : 0;

    const hitTime = L / v;
    let hasReflected = false;
    let yRef = 0;

    if (t >= hitTime) {
      const frontRef = 2 * L - v * t;
      if (x >= frontRef - 1e-9) {
        hasReflected = true;
        const sign = state.boundary === 'fixed' ? -1 : 1;
        yRef = sign * Ac * Math.sin(k * (2 * L - x) - omega * t);
      }
    }

    const yTotal = yInc + yRef;
    const envelopeFactor = state.boundary === 'fixed'
      ? Math.abs(Math.sin(k * (x - L)))
      : Math.abs(Math.cos(k * (x - L)));
    const envelope = metrics.maxStandingAmplitude * envelopeFactor;

    return {
      yInc: yInc,
      yRef: yRef,
      yTotal: yTotal,
      envelope: envelope,
      hasIncident: hasIncident,
      hasReflected: hasReflected
    };
  }

  PhysicsLab.StandingWaves = {
    LIMITS: LIMITS,
    clamp: clamp,
    roundTo: roundTo,
    deriveMetrics: deriveMetrics,
    evaluateAt: evaluateAt
  };
})(window);
