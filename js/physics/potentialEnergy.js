(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  const LIMITS = {
    mass: { min: 0.1, max: 500, step: 0.1, default: 10 },
    gravity: { min: 0, max: 30, step: 0.01, default: 9.81 },
    height: { min: 0, max: 100, step: 0.1, default: 15 }
  };

  const GRAVITY_PRESETS = [
    { id: 'earth', name: 'Pământ', g: 9.81 },
    { id: 'moon', name: 'Lună', g: 1.62 },
    { id: 'mars', name: 'Marte', g: 3.72 },
    { id: 'jupiter', name: 'Jupiter', g: 24.79 }
  ];

  function clamp(value, min, max) {
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, value));
  }

  function roundTo(value, decimals) {
    const factor = Math.pow(10, decimals);
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  function formatScientific(value, unit) {
    const suffix = unit ? ' ' + unit : '';
    if (!Number.isFinite(value) || value === 0) {
      return '0.00' + suffix;
    }
    const abs = Math.abs(value);
    const exp = Math.floor(Math.log10(abs));
    const mantissa = value / Math.pow(10, exp);
    const superscripts = {
      '-': '⁻',
      '0': '⁰',
      '1': '¹',
      '2': '²',
      '3': '³',
      '4': '⁴',
      '5': '⁵',
      '6': '⁶',
      '7': '⁷',
      '8': '⁸',
      '9': '⁹'
    };
    const expStr = String(exp)
      .split('')
      .map(function (ch) { return superscripts[ch] || ch; })
      .join('');
    return mantissa.toFixed(2) + ' × 10' + expStr + suffix;
  }

  function formatEnergy(joules) {
    const abs = Math.abs(joules);
    let compact;
    if (abs >= 1e6) {
      compact = (joules / 1e6).toFixed(3) + ' MJ';
    } else if (abs >= 1e3) {
      compact = (joules / 1e3).toFixed(3) + ' kJ';
    } else {
      compact = joules.toFixed(2) + ' J';
    }

    return {
      joulesExact: joules.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }) + ' J',
      compact: compact,
      scientific: formatScientific(joules, 'J')
    };
  }

  function calculate(params) {
    const mass = clamp(Number(params.mass), LIMITS.mass.min, LIMITS.mass.max);
    const gravity = clamp(Number(params.gravity), LIMITS.gravity.min, LIMITS.gravity.max);
    const height = clamp(Number(params.height), LIMITS.height.min, LIMITS.height.max);

    const potentialEnergy = mass * gravity * height;

    const weightForce = mass * gravity;

    const impactVelocity = Math.sqrt(2 * gravity * height);

    return {
      mass: roundTo(mass, 3),
      gravity: roundTo(gravity, 3),
      height: roundTo(height, 3),
      potentialEnergy: potentialEnergy,
      weightForce: weightForce,
      impactVelocity: impactVelocity,
      energyFormatted: formatEnergy(potentialEnergy)
    };
  }

  PhysicsLab.PotentialEnergy = {
    LIMITS: LIMITS,
    GRAVITY_PRESETS: GRAVITY_PRESETS,
    clamp: clamp,
    roundTo: roundTo,
    formatScientific: formatScientific,
    formatEnergy: formatEnergy,
    calculate: calculate
  };
})(window);
