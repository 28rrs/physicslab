/**
 * Physics Lab – Controller Experiment 2
 * Unde Staționare – Simulare Interactivă a Undelor și Reflexiei
 */
(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  function renderStandingWavesPage(container) {
    const SW = PhysicsLab.StandingWaves;
    const LIMITS = SW.LIMITS;

    const state = {
      mode: 'harmonics',      // 'harmonics' | 'reflection'
      boundary: 'fixed',      // 'fixed' | 'free' (folosit în modul reflexie)
      lockVar: 'v',           // 'v' | 'lambda' | 'f' (folosit în modul reflexie)
      stringLength: LIMITS.stringLength.default,
      harmonic: LIMITS.harmonic.default,
      waveSpeed: LIMITS.waveSpeed.default,
      frequency: 1.5,
      wavelength: 1.333,
      amplitude: LIMITS.amplitude.default,
      simSpeed: LIMITS.simSpeed.default,
      running: true,
      showIncident: true,
      showReflected: true,
      showResultant: true,
      showEnvelope: true,
      showNodesAntinodes: true,
      showParticles: true
    };

    let simTime = 0;
    let rafId = null;
    let lastFrameMs = performance.now();

    container.innerHTML = [
      '<section class="page-enter">',
      '  <div class="exp-header">',
      '    <div>',
      '      <div class="eyebrow"><span class="eyebrow-dot"></span> Experiment 02 · Suprapunerea Undelor</div>',
      '      <h1 class="exp-title">Simulare Unde Staționare</h1>',
      '      <p class="exp-lead">',
      '        Observă modul în care o undă incidentă și o undă reflectată interferează pentru a forma unde staționare,',
      '        noduri fixe, ventre (antinoduri) și armonice rezonante discrete.',
      '      </p>',
      '    </div>',
      '    <div class="formula-pill">v = λ × f &nbsp;|&nbsp; fₙ = n·v / 2L</div>',
      '  </div>',

      '  <div class="lab-grid">',
      '    <!-- Panou stânga: Controale -->',
      '    <aside class="lab-sidebar">',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Configurare Simulare</h2>',
      '          <button type="button" class="btn btn-ghost btn-sm" id="sw-reset-defaults">Valori implicite</button>',
      '        </div>',
      '        <div class="panel-body">',
      '          <div class="control-group">',
      '            <div class="control-top"><span class="control-label">Mod Experiment</span></div>',
      '            <div class="segmented" role="group" aria-label="Mod de simulare">',
      '              <button type="button" class="segmented-btn active" data-mode="harmonics">Coardă rezonantă</button>',
      '              <button type="button" class="segmented-btn" data-mode="reflection">Reflexie undă</button>',
      '            </div>',
      '          </div>',

      '          <!-- Controale capăt reflexie -->',
      '          <div class="control-group" id="sw-boundary-group" hidden>',
      '            <div class="control-top"><span class="control-label">Capătul din dreapta (x = L)</span></div>',
      '            <div class="segmented" role="group" aria-label="Tipul capătului de reflexie">',
      '              <button type="button" class="segmented-btn active" data-boundary="fixed">Capăt fix (defazaj π)</button>',
      '              <button type="button" class="segmented-btn" data-boundary="free">Capăt liber (defazaj 0)</button>',
      '            </div>',
      '          </div>',

      '          <div class="control-group" id="sw-lock-group" hidden>',
      '            <div class="control-top"><span class="control-label">Menține constant în v = λ · f</span></div>',
      '            <div class="segmented" role="group" aria-label="Variabilă fixată">',
      '              <button type="button" class="segmented-btn active" data-lock="v">Viteză (v)</button>',
      '              <button type="button" class="segmented-btn" data-lock="lambda">Lungime λ</button>',
      '              <button type="button" class="segmented-btn" data-lock="f">Frecvență (f)</button>',
      '            </div>',
      '          </div>',

      '          <!-- Selector armonică -->',
      '          <div class="control-group" id="sw-harmonic-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="sw-harmonic-num">Armonica <span class="control-symbol">n</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="sw-harmonic-num" class="number-input" min="1" max="8" step="1" value="' + state.harmonic + '" />',
      '                <span class="unit-tag">mod</span>',
      '              </div>',
      '            </div>',
      '            <div class="harmonics-strip" id="sw-harmonics-strip" aria-label="Butoane rapide pentru armonice"></div>',
      '          </div>',

      '          <!-- Lungimea corzii L -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="sw-length-num">Lungimea corzii <span class="control-symbol">L</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="sw-length-num" class="number-input" min="' + LIMITS.stringLength.min + '" max="' + LIMITS.stringLength.max + '" step="0.1" value="' + state.stringLength + '" />',
      '                <span class="unit-tag">m</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="sw-length-range" class="range-slider" min="' + LIMITS.stringLength.min + '" max="' + LIMITS.stringLength.max + '" step="0.1" value="' + state.stringLength + '" />',
      '          </div>',

      '          <!-- Frecvența f -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="sw-freq-num">Frecvența <span class="control-symbol">f</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="sw-freq-num" class="number-input" min="0.1" max="15" step="0.05" value="1.5" />',
      '                <span class="unit-tag">Hz</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="sw-freq-range" class="range-slider" min="0.2" max="8.0" step="0.05" value="1.5" />',
      '          </div>',

      '          <!-- Lungimea de undă lambda -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="sw-lambda-num">Lungimea de undă <span class="control-symbol">λ</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="sw-lambda-num" class="number-input" min="0.25" max="12" step="0.05" value="1.33" />',
      '                <span class="unit-tag">m</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="sw-lambda-range" class="range-slider" min="0.3" max="6.0" step="0.05" value="1.33" />',
      '          </div>',

      '          <!-- Viteza undei v -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="sw-speed-num">Viteza undei <span class="control-symbol">v</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="sw-speed-num" class="number-input" min="' + LIMITS.waveSpeed.min + '" max="' + LIMITS.waveSpeed.max + '" step="0.1" value="' + state.waveSpeed + '" />',
      '                <span class="unit-tag">m/s</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="sw-speed-range" class="range-slider" min="' + LIMITS.waveSpeed.min + '" max="' + LIMITS.waveSpeed.max + '" step="0.1" value="' + state.waveSpeed + '" />',
      '          </div>',

      '          <!-- Amplitudinea A -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="sw-amp-num">Amplitudinea <span class="control-symbol">A</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="sw-amp-num" class="number-input" min="' + LIMITS.amplitude.min + '" max="' + LIMITS.amplitude.max + '" step="0.01" value="' + state.amplitude + '" />',
      '                <span class="unit-tag">m</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="sw-amp-range" class="range-slider" min="' + LIMITS.amplitude.min + '" max="' + LIMITS.amplitude.max + '" step="0.01" value="' + state.amplitude + '" />',
      '          </div>',

      '          <!-- Viteza simulării -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="sw-simspeed-range">Viteza simulării</label>',
      '              <span class="mono" id="sw-simspeed-label" style="font-size:12.5px;color:var(--accent-cyan);">1.00×</span>',
      '            </div>',
      '            <input type="range" id="sw-simspeed-range" class="range-slider" min="0.1" max="2.0" step="0.05" value="1.0" />',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <!-- Straturi vizuale -->',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Straturi Vizuale</h2>',
      '        </div>',
      '        <div class="panel-body">',
      '          <div class="checkbox-grid">',
      '            <label class="check-item"><input type="checkbox" id="sw-chk-resultant" checked /><span class="check-swatch" style="background:#22d3ee;"></span>Rezultantă</label>',
      '            <label class="check-item"><input type="checkbox" id="sw-chk-incident" checked /><span class="check-swatch" style="background:#3b82f6;"></span>Incidentă</label>',
      '            <label class="check-item"><input type="checkbox" id="sw-chk-reflected" checked /><span class="check-swatch" style="background:#f59e0b;"></span>Reflectată</label>',
      '            <label class="check-item"><input type="checkbox" id="sw-chk-envelope" checked /><span class="check-swatch" style="background:#38bdf8;opacity:0.5;"></span>Anvelopă</label>',
      '            <label class="check-item"><input type="checkbox" id="sw-chk-nodes" checked /><span class="check-swatch" style="background:#10b981;"></span>Noduri &amp; Ventre</label>',
      '            <label class="check-item"><input type="checkbox" id="sw-chk-particles" checked /><span class="check-swatch" style="background:#e2e8f0;"></span>Particule</label>',
      '          </div>',
      '        </div>',
      '      </div>',
      '    </aside>',

      '    <!-- Zona principală: Simulare și Telemetrie -->',
      '    <div class="lab-main">',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title" id="sw-canvas-title">Undă Staționară Rezonantă (Fixată la Ambele Capete)</h2>',
      '          <span class="badge badge-cyan" id="sw-mode-badge">Armonica n = 3</span>',
      '        </div>',
      '        <div class="panel-body">',
      '          <div class="transport-bar" style="margin-bottom:14px;">',
      '            <button type="button" class="btn btn-primary btn-sm" id="sw-play-btn">Pauză</button>',
      '            <button type="button" class="btn btn-ghost btn-sm" id="sw-reset-time-btn">Resetare t = 0</button>',
      '            <button type="button" class="btn btn-ghost btn-sm" id="sw-slowmo-btn">Mișcare lentă (0.1×)</button>',
      '            <button type="button" class="btn btn-secondary btn-sm" id="sw-steady-btn" hidden>Regim staționar</button>',
      '            <span class="transport-spacer"></span>',
      '            <span style="font-size:11.5px;color:var(--text-muted);">Pas:</span>',
      '            <button type="button" class="btn btn-ghost btn-sm sw-step-btn" data-frac="4">T/4</button>',
      '            <button type="button" class="btn btn-ghost btn-sm sw-step-btn" data-frac="8">T/8</button>',
      '            <button type="button" class="btn btn-ghost btn-sm sw-step-btn" data-frac="12">T/12</button>',
      '            <button type="button" class="btn btn-ghost btn-sm sw-step-btn" data-frac="24">T/24</button>',
      '          </div>',

      '          <div class="canvas-frame">',
      '            <canvas id="sw-canvas" class="wave-canvas" aria-label="Simulare interactivă a undelor staționare"></canvas>',
      '          </div>',

      '          <div class="canvas-hint">',
      '            <span>Plimbă cursorul de-a lungul corzii pentru a inspecta elongația instantanee <span class="mono">y(x,t)</span> și anvelopa.</span>',
      '            <span><span style="color:#10b981;">● N</span> Nod (elongație 0) &nbsp; <span style="color:#f59e0b;">● A</span> Ventru / Antinod (max)</span>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <!-- Telemetrie și Poziții Noduri -->',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h3 class="panel-title">Telemetrie Undă și Pozițiile Nodurilor</h3>',
      '          <span class="panel-subtitle mono" id="sw-verify-eq">v = λ × f</span>',
      '        </div>',
      '        <div class="panel-body" style="display:flex;flex-direction:column;gap:14px;">',
      '          <div class="readout-grid" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr));">',
      '            <div class="readout-cell"><div class="readout-cell-label">Viteza undei (v)</div><div class="readout-cell-val" id="sw-out-v">2.00 m/s</div></div>',
      '            <div class="readout-cell"><div class="readout-cell-label">Lungimea de undă (λ)</div><div class="readout-cell-val" id="sw-out-lambda">1.333 m</div></div>',
      '            <div class="readout-cell"><div class="readout-cell-label">Frecvența (f)</div><div class="readout-cell-val" id="sw-out-f">1.500 Hz</div></div>',
      '            <div class="readout-cell"><div class="readout-cell-label">Frecvența fundamentală (f₁)</div><div class="readout-cell-val" id="sw-out-f1">0.500 Hz</div></div>',
      '            <div class="readout-cell"><div class="readout-cell-label">Perioada (T = 1/f)</div><div class="readout-cell-val" id="sw-out-T">0.667 s</div></div>',
      '            <div class="readout-cell"><div class="readout-cell-label">Amplitudinea maximă</div><div class="readout-cell-val" id="sw-out-amp">0.24 m</div></div>',
      '          </div>',

      '          <div class="readout-grid readout-grid-2">',
      '            <div class="readout-cell">',
      '              <div class="readout-cell-label" id="sw-nodes-label">Noduri (4 puncte)</div>',
      '              <div class="readout-cell-val" id="sw-nodes-list" style="font-size:12.5px;color:#34d399;white-space:normal;">0.00 m, 0.67 m, 1.33 m, 2.00 m</div>',
      '            </div>',
      '            <div class="readout-cell">',
      '              <div class="readout-cell-label" id="sw-antis-label">Ventre / Antinoduri (3 puncte)</div>',
      '              <div class="readout-cell-val" id="sw-antis-list" style="font-size:12.5px;color:#fbbf24;white-space:normal;">0.33 m, 1.00 m, 1.67 m</div>',
      '            </div>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <!-- Model Matematic și Explicații -->',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h3 class="panel-title">Model Matematic și Fizica Undelor</h3>',
      '          <span class="panel-subtitle">Principiul Superpoziției</span>',
      '        </div>',
      '        <div class="panel-body theory-grid">',
      '          <div>',
      '            <p style="margin-top:0;color:var(--text-secondary);font-size:13.5px;">',
      '              O undă staționară apare atunci când două unde cu aceeași frecvență, lungime de undă și amplitudine',
      '              se propagă în sensuri opuse și interferează. Punctele cu interferență distructivă permanentă rămân',
      '              imobile (<strong>Noduri</strong>), iar punctele cu interferență constructivă oscilează cu amplitudine',
      '              maximă (<strong>Ventre / Antinoduri</strong>).',
      '            </p>',
      '            <div class="equation-box">v = λ × f &nbsp;&nbsp;|&nbsp;&nbsp; λₙ = 2L / n &nbsp;&nbsp;|&nbsp;&nbsp; fₙ = n·v / 2L</div>',
      '          </div>',
      '          <div>',
      '            <strong style="font-size:13.5px;">Reguli de Reflexie la Capete</strong>',
      '            <ul class="var-list">',
      '              <li><strong>Capăt fix:</strong> Unda reflectată suferă o inversare de fază de <span class="mono">π</span> rad (<span class="mono">180°</span>), impunând un <strong>Nod</strong> la perete.</li>',
      '              <li><strong>Capăt liber:</strong> Unda reflectată nu își schimbă faza, formând un <strong>Ventru (Antinod)</strong> la inelul glisant.</li>',
      '              <li><strong>Fixată la ambele capete:</strong> Doar armonicele discrete <span class="mono">n = 1, 2, 3, …</span> respectă condițiile la limită, rezultând <span class="mono">fₙ = n·f₁</span>.</li>',
      '            </ul>',
      '          </div>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</section>'
    ].join('\n');

    // Elemente DOM
    const modeBtns = container.querySelectorAll('[data-mode]');
    const boundaryGroup = container.querySelector('#sw-boundary-group');
    const boundaryBtns = container.querySelectorAll('[data-boundary]');
    const lockGroup = container.querySelector('#sw-lock-group');
    const lockBtns = container.querySelectorAll('[data-lock]');
    const harmonicGroup = container.querySelector('#sw-harmonic-group');
    const harmonicNum = container.querySelector('#sw-harmonic-num');
    const harmonicsStrip = container.querySelector('#sw-harmonics-strip');
    const lengthRange = container.querySelector('#sw-length-range');
    const lengthNum = container.querySelector('#sw-length-num');
    const freqRange = container.querySelector('#sw-freq-range');
    const freqNum = container.querySelector('#sw-freq-num');
    const lambdaRange = container.querySelector('#sw-lambda-range');
    const lambdaNum = container.querySelector('#sw-lambda-num');
    const speedRange = container.querySelector('#sw-speed-range');
    const speedNum = container.querySelector('#sw-speed-num');
    const ampRange = container.querySelector('#sw-amp-range');
    const ampNum = container.querySelector('#sw-amp-num');
    const simSpeedRange = container.querySelector('#sw-simspeed-range');
    const simSpeedLabel = container.querySelector('#sw-simspeed-label');

    const playBtn = container.querySelector('#sw-play-btn');
    const resetTimeBtn = container.querySelector('#sw-reset-time-btn');
    const slowMoBtn = container.querySelector('#sw-slowmo-btn');
    const steadyBtn = container.querySelector('#sw-steady-btn');
    const stepBtns = container.querySelectorAll('.sw-step-btn');
    const resetDefaultsBtn = container.querySelector('#sw-reset-defaults');

    const canvasTitle = container.querySelector('#sw-canvas-title');
    const modeBadge = container.querySelector('#sw-mode-badge');

    const chkResultant = container.querySelector('#sw-chk-resultant');
    const chkIncident = container.querySelector('#sw-chk-incident');
    const chkReflected = container.querySelector('#sw-chk-reflected');
    const chkEnvelope = container.querySelector('#sw-chk-envelope');
    const chkNodes = container.querySelector('#sw-chk-nodes');
    const chkParticles = container.querySelector('#sw-chk-particles');

    const outV = container.querySelector('#sw-out-v');
    const outLambda = container.querySelector('#sw-out-lambda');
    const outF = container.querySelector('#sw-out-f');
    const outF1 = container.querySelector('#sw-out-f1');
    const outT = container.querySelector('#sw-out-T');
    const outAmp = container.querySelector('#sw-out-amp');
    const verifyEq = container.querySelector('#sw-verify-eq');
    const nodesLabel = container.querySelector('#sw-nodes-label');
    const nodesList = container.querySelector('#sw-nodes-list');
    const antisLabel = container.querySelector('#sw-antis-label');
    const antisList = container.querySelector('#sw-antis-list');

    for (let n = 1; n <= 6; n++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'harmonic-btn';
      btn.dataset.n = String(n);
      btn.textContent = n === 1 ? 'n=1 (f₁)' : 'n=' + n;
      btn.addEventListener('click', function () {
        state.harmonic = n;
        syncControlsAndRender();
      });
      harmonicsStrip.appendChild(btn);
    }

    const renderer = new PhysicsLab.StandingWavesVisual.Renderer(container.querySelector('#sw-canvas'));

    function syncControlsAndRender() {
      const metrics = SW.deriveMetrics(state);
      state.frequency = metrics.f;
      state.wavelength = metrics.lambda;
      state.waveSpeed = metrics.v;
      state.stringLength = metrics.L;

      const isHarmonics = state.mode === 'harmonics';
      harmonicGroup.hidden = !isHarmonics;
      boundaryGroup.hidden = isHarmonics;
      lockGroup.hidden = isHarmonics;
      steadyBtn.hidden = isHarmonics;

      modeBtns.forEach(function (b) {
        b.classList.toggle('active', b.dataset.mode === state.mode);
      });
      boundaryBtns.forEach(function (b) {
        b.classList.toggle('active', b.dataset.boundary === state.boundary);
      });
      lockBtns.forEach(function (b) {
        b.classList.toggle('active', b.dataset.lock === state.lockVar);
      });

      harmonicNum.value = String(state.harmonic);
      Array.prototype.forEach.call(harmonicsStrip.children, function (b) {
        b.classList.toggle('active', parseInt(b.dataset.n, 10) === state.harmonic);
      });

      lengthRange.value = String(metrics.L);
      lengthNum.value = metrics.L.toFixed(1);
      freqRange.value = String(SW.clamp(metrics.f, 0.2, 8.0));
      freqNum.value = metrics.f.toFixed(2);
      lambdaRange.value = String(SW.clamp(metrics.lambda, 0.3, 6.0));
      lambdaNum.value = metrics.lambda.toFixed(2);
      speedRange.value = String(SW.clamp(metrics.v, LIMITS.waveSpeed.min, LIMITS.waveSpeed.max));
      speedNum.value = metrics.v.toFixed(2);
      ampRange.value = String(state.amplitude);
      ampNum.value = state.amplitude.toFixed(2);
      simSpeedRange.value = String(state.simSpeed);
      simSpeedLabel.textContent = state.simSpeed.toFixed(2) + '×';

      slowMoBtn.classList.toggle('btn-secondary', Math.abs(state.simSpeed - 0.1) < 0.01);

      if (isHarmonics) {
        canvasTitle.textContent = 'Undă Staționară Rezonantă (Fixată la Ambele Capete)';
        modeBadge.textContent = state.harmonic === 1
          ? 'n = 1 (Fundamentală)'
          : 'Armonica n = ' + state.harmonic + ' (' + state.harmonic + 'f₁)';
      } else {
        canvasTitle.textContent = state.boundary === 'fixed'
          ? 'Reflexie și Suprapunere a Undei (Capăt Fix)'
          : 'Reflexie și Suprapunere a Undei (Capăt Liber)';
        modeBadge.textContent = state.boundary === 'fixed' ? 'Capăt Fix' : 'Capăt Liber';
      }

      outV.textContent = metrics.v.toFixed(2) + ' m/s';
      outLambda.textContent = metrics.lambda.toFixed(3) + ' m';
      outF.textContent = metrics.f.toFixed(3) + ' Hz';
      outF1.textContent = metrics.fundamentalFreq.toFixed(3) + ' Hz';
      outT.textContent = metrics.period.toFixed(3) + ' s';
      outAmp.textContent = isHarmonics
        ? state.amplitude.toFixed(2) + ' m'
        : metrics.maxStandingAmplitude.toFixed(2) + ' m (2A)';

      verifyEq.textContent =
        'v = ' + metrics.lambda.toFixed(2) + ' m × ' + metrics.f.toFixed(2) + ' Hz = ' + metrics.v.toFixed(2) + ' m/s';

      nodesLabel.textContent = 'Noduri (' + metrics.nodes.length + ' puncte)';
      nodesList.textContent = metrics.nodes.length
        ? metrics.nodes.map(function (x) { return x.toFixed(2) + 'm'; }).join(', ')
        : 'Niciunul în [0, L]';

      antisLabel.textContent = 'Ventre / Antinoduri (' + metrics.antinodes.length + ' puncte)';
      antisList.textContent = metrics.antinodes.length
        ? metrics.antinodes.map(function (x) { return x.toFixed(2) + 'm'; }).join(', ')
        : 'Niciunul în [0, L]';

      renderer.render(state, metrics, simTime);
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.dataset.mode;
        if (state.mode === 'reflection') {
          simTime = 0;
        }
        syncControlsAndRender();
      });
    });

    boundaryBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.boundary = btn.dataset.boundary;
        syncControlsAndRender();
      });
    });

    lockBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.lockVar = btn.dataset.lock;
        syncControlsAndRender();
      });
    });

    function setHarmonic(val) {
      state.harmonic = Math.round(SW.clamp(val, 1, 8));
      syncControlsAndRender();
    }

    harmonicNum.addEventListener('change', function () {
      setHarmonic(parseFloat(harmonicNum.value) || 1);
    });

    function onLengthInput(val) {
      state.stringLength = SW.clamp(val, LIMITS.stringLength.min, LIMITS.stringLength.max);
      syncControlsAndRender();
    }

    function onSpeedInput(val) {
      const newV = SW.clamp(val, LIMITS.waveSpeed.min, LIMITS.waveSpeed.max);
      if (state.mode === 'harmonics') {
        state.waveSpeed = newV;
      } else {
        state.waveSpeed = newV;
        if (state.lockVar === 'lambda') {
          state.frequency = newV / state.wavelength;
        } else {
          state.wavelength = newV / state.frequency;
        }
      }
      syncControlsAndRender();
    }

    function onFreqInput(val) {
      const newF = SW.clamp(val, 0.1, 15.0);
      if (state.mode === 'harmonics') {
        const lambdaN = (2 * state.stringLength) / state.harmonic;
        state.waveSpeed = SW.clamp(newF * lambdaN, LIMITS.waveSpeed.min, LIMITS.waveSpeed.max);
      } else {
        state.frequency = newF;
        if (state.lockVar === 'lambda') {
          state.waveSpeed = state.wavelength * newF;
        } else {
          state.wavelength = state.waveSpeed / newF;
        }
      }
      syncControlsAndRender();
    }

    function onLambdaInput(val) {
      const newLambda = SW.clamp(val, 0.25, 12.0);
      if (state.mode === 'harmonics') {
        state.stringLength = SW.clamp((state.harmonic * newLambda) / 2, LIMITS.stringLength.min, LIMITS.stringLength.max);
      } else {
        state.wavelength = newLambda;
        if (state.lockVar === 'f') {
          state.waveSpeed = newLambda * state.frequency;
        } else {
          state.frequency = state.waveSpeed / newLambda;
        }
      }
      syncControlsAndRender();
    }

    function onAmpInput(val) {
      state.amplitude = SW.clamp(val, LIMITS.amplitude.min, LIMITS.amplitude.max);
      syncAndRender();
    }

    function syncAndRender() {
      syncControlsAndRender();
    }

    lengthRange.addEventListener('input', function () { onLengthInput(parseFloat(lengthRange.value)); });
    lengthNum.addEventListener('change', function () { onLengthInput(parseFloat(lengthNum.value)); });

    speedRange.addEventListener('input', function () { onSpeedInput(parseFloat(speedRange.value)); });
    speedNum.addEventListener('change', function () { onSpeedInput(parseFloat(speedNum.value)); });

    freqRange.addEventListener('input', function () { onFreqInput(parseFloat(freqRange.value)); });
    freqNum.addEventListener('change', function () { onFreqInput(parseFloat(freqNum.value)); });

    lambdaRange.addEventListener('input', function () { onLambdaInput(parseFloat(lambdaRange.value)); });
    lambdaNum.addEventListener('change', function () { onLambdaInput(parseFloat(lambdaNum.value)); });

    ampRange.addEventListener('input', function () { onAmpInput(parseFloat(ampRange.value)); });
    ampNum.addEventListener('change', function () { onAmpInput(parseFloat(ampNum.value)); });

    simSpeedRange.addEventListener('input', function () {
      state.simSpeed = parseFloat(simSpeedRange.value);
      simSpeedLabel.textContent = state.simSpeed.toFixed(2) + '×';
      slowMoBtn.classList.toggle('btn-secondary', Math.abs(state.simSpeed - 0.1) < 0.01);
    });

    function updatePlayButton() {
      playBtn.textContent = state.running ? 'Pauză' : 'Start';
      playBtn.classList.toggle('btn-primary', !state.running);
      playBtn.classList.toggle('btn-secondary', state.running);
    }

    playBtn.addEventListener('click', function () {
      state.running = !state.running;
      lastFrameMs = performance.now();
      updatePlayButton();
    });

    resetTimeBtn.addEventListener('click', function () {
      simTime = 0;
      syncControlsAndRender();
    });

    slowMoBtn.addEventListener('click', function () {
      state.simSpeed = Math.abs(state.simSpeed - 0.1) < 0.01 ? 1.0 : 0.1;
      syncControlsAndRender();
    });

    steadyBtn.addEventListener('click', function () {
      const metrics = SW.deriveMetrics(state);
      simTime = Math.max(simTime, (2 * metrics.L) / metrics.v + 0.05);
      syncControlsAndRender();
    });

    stepBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.running = false;
        updatePlayButton();
        const metrics = SW.deriveMetrics(state);
        const frac = parseInt(btn.dataset.frac, 10);
        simTime += metrics.period / frac;
        renderer.render(state, metrics, simTime);
      });
    });

    resetDefaultsBtn.addEventListener('click', function () {
      state.mode = 'harmonics';
      state.boundary = 'fixed';
      state.lockVar = 'v';
      state.stringLength = LIMITS.stringLength.default;
      state.harmonic = LIMITS.harmonic.default;
      state.waveSpeed = LIMITS.waveSpeed.default;
      state.amplitude = LIMITS.amplitude.default;
      state.simSpeed = LIMITS.simSpeed.default;
      state.running = true;
      simTime = 0;
      updatePlayButton();
      syncControlsAndRender();
      PhysicsLab.showToast('Parametrii undei staționare au fost resetați la valorile implicite');
    });

    function bindCheck(el, prop) {
      el.addEventListener('change', function () {
        state[prop] = el.checked;
        renderer.render(state, SW.deriveMetrics(state), simTime);
      });
    }
    bindCheck(chkResultant, 'showResultant');
    bindCheck(chkIncident, 'showIncident');
    bindCheck(chkReflected, 'showReflected');
    bindCheck(chkEnvelope, 'showEnvelope');
    bindCheck(chkNodes, 'showNodesAntinodes');
    bindCheck(chkParticles, 'showParticles');

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameMs) / 1000));
      lastFrameMs = now;
      if (state.running) {
        simTime += dt * state.simSpeed;
        renderer.render(state, SW.deriveMetrics(state), simTime);
      }
      rafId = requestAnimationFrame(tick);
    }

    updatePlayButton();
    syncControlsAndRender();
    rafId = requestAnimationFrame(tick);

    return function cleanup() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      renderer.destroy();
    };
  }

  PhysicsLab.Pages = PhysicsLab.Pages || {};
  PhysicsLab.Pages.standingWaves = renderStandingWavesPage;
})(window);
