/**
 * Physics Lab – Experiment 2: Standing Waves Physics Engine
 *
 * Supports two complementary simulation modes:
 *   1. 'harmonics': Resonant standing waves on a string fixed at both ends (x = 0 and x = L).
 *      - Allowed wavelengths: lambda_n = 2L / n
 *      - Allowed frequencies: f_n = n * v / (2L)
 *      - Superposition: y(x,t) = (A/2)*sin(kx - wt) + (A/2)*sin(kx + wt) = A*sin(kx)*cos(wt)
 *
 *   2. 'reflection': Traveling incident wave propagating from x = 0 toward x = L,
 *      reflecting off either a Fixed End (pi phase shift / inverted) or Free End (0 phase shift),
 *      and interfering with the incoming wave to build the standing-wave pattern.
 *      - Fundamental wave relation: v = lambda * f
 */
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

  /**
   * Compute derived wave quantities (k, omega, period, fundamental frequency, nodes, antinodes).
   */
  function deriveMetrics(state) {
    const L = clamp(Number(state.stringLength), LIMITS.stringLength.min, LIMITS.stringLength.max);
    const A = clamp(Number(state.amplitude), LIMITS.amplitude.min, LIMITS.amplitude.max);

    let v, lambda, f, n;

    if (state.mode === 'harmonics') {
      n = Math.round(clamp(Number(state.harmonic), LIMITS.harmonic.min, LIMITS.harmonic.max));
      v = clamp(Number(state.waveSpeed), LIMITS.waveSpeed.min, LIMITS.waveSpeed.max);
      // Resonant condition on string fixed at both ends:
      // lambda_n = 2L / n, f_n = n * v / (2L) = v / lambda_n
      lambda = (2 * L) / n;
      f = v / lambda;
    } else {
      v = clamp(Number(state.waveSpeed), 0.2, 24.0);
      f = clamp(Number(state.frequency), 0.1, 15.0);
      lambda = v / f;
      n = (2 * L) / lambda; // effective harmonic ratio (may be non-integer in free reflection)
    }

    const k = (2 * Math.PI) / lambda; // Angular wavenumber (rad/m)
    const omega = 2 * Math.PI * f;     // Angular frequency (rad/s)
    const period = 1 / f;              // Wave period T (s)
    const fundamentalFreq = v / (2 * L);

    // Compute exact Node and Antinode positions in [0, L]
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
      // Fixed end at x = L forces a node at x = L.
      // Nodes at L - m * (lambda / 2); Antinodes at L - (m + 0.5) * (lambda / 2)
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
      // Free end at x = L forces an antinode at x = L.
      // Antinodes at L - m * (lambda / 2); Nodes at L - (m + 0.5) * (lambda / 2)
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

    // Peak resultant standing-wave amplitude:
    // In 'harmonics' mode, each component has amplitude A/2 so resultant peak is A.
    // In 'reflection' mode, incident wave has amplitude A and reflected wave has amplitude A,
    // so constructive interference produces peak amplitude 2A.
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

  /**
   * Evaluate incident, reflected, resultant, and spatial envelope at position x and time t.
   */
  function evaluateAt(metrics, state, x, t) {
    const L = metrics.L;
    const k = metrics.k;
    const omega = metrics.omega;
    const v = metrics.v;
    const Ac = metrics.componentAmplitude;

    if (state.mode === 'harmonics') {
      // Steady-state resonant superposition on string fixed at x = 0 and x = L:
      // y_inc(x, t) = Ac * sin(k*x - omega*t)
      // y_ref(x, t) = Ac * sin(k*x + omega*t)
      // y_total(x, t) = 2*Ac * sin(k*x) * cos(omega*t)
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

    // Reflection mode (wavefront propagation from x = 0 toward boundary at x = L)
    const frontInc = v * t;
    const hasIncident = x <= frontInc + 1e-9;
    const yInc = hasIncident ? Ac * Math.sin(k * x - omega * t) : 0;

    const hitTime = L / v;
    let hasReflected = false;
    let yRef = 0;

    if (t >= hitTime) {
      // Reflected wavefront travels left from x = L: x_front = 2L - v*t
      const frontRef = 2 * L - v * t;
      if (x >= frontRef - 1e-9) {
        hasReflected = true;
        // Fixed end inverts phase (-Ac); Free end preserves phase (+Ac)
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
