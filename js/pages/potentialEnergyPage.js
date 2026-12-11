/**
 * Physics Lab – Controller Experiment 1
 * Energia Potențială Gravitațională (Ep = m * g * h)
 */
(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  // Păstrează scenariile salvate în sesiunea curentă la navigarea între pagini
  const sessionScenarios = [
    { label: 'Referință (Pământ)', mass: 10, gravity: 9.81, height: 15 },
    { label: 'Elevație lunară', mass: 10, gravity: 1.62, height: 15 }
  ];

  function renderPotentialEnergyPage(container) {
    const PE = PhysicsLab.PotentialEnergy;
    const LIMITS = PE.LIMITS;

    const state = {
      mass: LIMITS.mass.default,
      gravity: LIMITS.gravity.default,
      height: LIMITS.height.default,
      showAssignmentFormula: false
    };

    container.innerHTML = [
      '<section class="page-enter">',
      '  <div class="exp-header">',
      '    <div>',
      '      <div class="eyebrow"><span class="eyebrow-dot"></span> Experiment 01 · Mecanică Clasică</div>',
      '      <h1 class="exp-title">Energia Potențială Gravitațională</h1>',
      '      <p class="exp-lead">',
      '        Explorează modul în care energia potențială gravitațională depinde liniar de masă,',
      '        accelerația gravitațională și înălțimea verticală față de nivelul de referință.',
      '      </p>',
      '    </div>',
      '    <div class="formula-pill" id="pe-formula-pill">Eₚ = m × g × h</div>',
      '  </div>',

      '  <div class="lab-grid">',
      '    <!-- Coloana stângă: Controale și Calcule live -->',
      '    <aside class="lab-sidebar">',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Parametri și Controale</h2>',
      '          <button type="button" class="btn btn-ghost btn-sm" id="pe-reset-btn">Resetare valori</button>',
      '        </div>',
      '        <div class="panel-body">',
      '          <!-- Masa -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="pe-mass-num">Masa <span class="control-symbol">m</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="pe-mass-num" class="number-input" min="' + LIMITS.mass.min + '" max="' + LIMITS.mass.max + '" step="' + LIMITS.mass.step + '" value="' + state.mass + '" />',
      '                <span class="unit-tag">kg</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="pe-mass-range" class="range-slider" min="' + LIMITS.mass.min + '" max="' + LIMITS.mass.max + '" step="' + LIMITS.mass.step + '" value="' + state.mass + '" aria-label="Masa în kilograme" />',
      '            <div class="range-bounds"><span>0.1 kg</span><span>250 kg</span><span>500 kg</span></div>',
      '          </div>',

      '          <!-- Gravitația -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="pe-gravity-num">Gravitația <span class="control-symbol">g</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="pe-gravity-num" class="number-input" min="' + LIMITS.gravity.min + '" max="' + LIMITS.gravity.max + '" step="' + LIMITS.gravity.step + '" value="' + state.gravity + '" />',
      '                <span class="unit-tag">m/s²</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="pe-gravity-range" class="range-slider" min="' + LIMITS.gravity.min + '" max="' + LIMITS.gravity.max + '" step="' + LIMITS.gravity.step + '" value="' + state.gravity + '" aria-label="Accelerația gravitațională în metri pe secundă la pătrat" />',
      '            <div class="range-bounds"><span>0 m/s²</span><span>15 m/s²</span><span>30 m/s²</span></div>',
      '            <div class="preset-row" id="pe-gravity-presets" aria-label="Presetări gravitație planetară"></div>',
      '          </div>',

      '          <!-- Înălțimea -->',
      '          <div class="control-group">',
      '            <div class="control-top">',
      '              <label class="control-label" for="pe-height-num">Înălțimea <span class="control-symbol">h</span></label>',
      '              <div class="number-input-wrap">',
      '                <input type="number" id="pe-height-num" class="number-input" min="' + LIMITS.height.min + '" max="' + LIMITS.height.max + '" step="' + LIMITS.height.step + '" value="' + state.height + '" />',
      '                <span class="unit-tag">m</span>',
      '              </div>',
      '            </div>',
      '            <input type="range" id="pe-height-range" class="range-slider" min="' + LIMITS.height.min + '" max="' + LIMITS.height.max + '" step="' + LIMITS.height.step + '" value="' + state.height + '" aria-label="Înălțimea în metri" />',
      '            <div class="range-bounds"><span>0 m</span><span>50 m</span><span>100 m</span></div>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <!-- Panou Calcul Energie în Timp Real -->',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Calcul Energie în Timp Real</h2>',
      '          <button type="button" class="btn btn-ghost btn-sm" id="pe-notation-toggle" title="Comută afișarea notației din enunț">Notație</button>',
      '        </div>',
      '        <div class="panel-body" style="display:flex;flex-direction:column;gap:12px;">',
      '          <div class="readout-hero">',
      '            <div class="readout-label" id="pe-hero-label">Energia Potențială Gravitațională (Eₚ)</div>',
      '            <div class="readout-value-lg" id="pe-result-joules">1,471.50 J</div>',
      '            <div class="readout-sub" id="pe-result-sub">1.472 kJ · 1.47 × 10³ J</div>',
      '            <div class="readout-sub" id="pe-substitution" style="color:var(--accent-cyan);margin-top:8px;">Eₚ = 10.0 kg × 9.81 m/s² × 15.0 m</div>',
      '          </div>',

      '          <div class="readout-grid">',
      '            <div class="readout-cell">',
      '              <div class="readout-cell-label">Masa (m)</div>',
      '              <div class="readout-cell-val" id="pe-val-m">10.0 kg</div>',
      '            </div>',
      '            <div class="readout-cell">',
      '              <div class="readout-cell-label">Gravitația (g)</div>',
      '              <div class="readout-cell-val" id="pe-val-g">9.81 m/s²</div>',
      '            </div>',
      '            <div class="readout-cell">',
      '              <div class="readout-cell-label">Înălțimea (h)</div>',
      '              <div class="readout-cell-val" id="pe-val-h">15.0 m</div>',
      '            </div>',
      '          </div>',

      '          <div class="readout-grid readout-grid-2">',
      '            <div class="readout-cell">',
      '              <div class="readout-cell-label">Greutatea (Fg = m·g)</div>',
      '              <div class="readout-cell-val" id="pe-val-fg">98.10 N</div>',
      '            </div>',
      '            <div class="readout-cell">',
      '              <div class="readout-cell-label">Viteză la impact (h=0)</div>',
      '              <div class="readout-cell-val" id="pe-val-v">17.16 m/s</div>',
      '            </div>',
      '          </div>',

      '          <div class="science-callout">',
      '            <strong>Notă științifică:</strong> Deși în unele enunțuri școlare formula apare scrisă ca',
      '            <span class="mono">F = mgh</span>, din punct de vedere fizic produsul <span class="mono">m·g·h</span>',
      '            calculează <strong>energia potențială gravitațională (<span class="mono">Eₚ</span>)</strong> în',
      '            <strong>Jouli (J)</strong>. Forța gravitațională (greutatea) este <span class="mono">Fg = m·g</span> în',
      '            <strong>Newtoni (N)</strong>.',
      '          </div>',
      '        </div>',
      '      </div>',
      '    </aside>',

      '    <!-- Zona principală: Vizualizare, Grafice, Comparații, Teorie -->',
      '    <div class="lab-main">',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Vizualizare Interactivă a Elevației</h2>',
      '          <span class="panel-subtitle">Trage corpul vertical pentru a modifica înălțimea h</span>',
      '        </div>',
      '        <div class="panel-body">',
      '          <div class="canvas-frame">',
      '            <canvas id="pe-scene-canvas" class="sim-canvas" aria-label="Simulare interactivă a energiei potențiale gravitaționale"></canvas>',
      '          </div>',
      '          <div class="canvas-hint">',
      '            <span>Dimensiunea blocului variază cu masa <span class="mono">m</span> · Vectorul galben indică gravitația <span class="mono">g</span> și greutatea <span class="mono">Fg</span></span>',
      '            <span class="mono" id="pe-canvas-ratio">1 J = 1 kg·m²/s²</span>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <!-- Grafice -->',
      '      <div class="charts-row">',
      '        <div class="panel">',
      '          <div class="panel-header">',
      '            <h3 class="panel-title">Eₚ în funcție de Înălțime (h)</h3>',
      '            <span class="panel-subtitle">m, g constante · Mișcă cursorul pentru detalii</span>',
      '          </div>',
      '          <div class="panel-body">',
      '            <canvas id="pe-chart-height" class="chart-canvas" aria-label="Grafic energie potențială în funcție de înălțime"></canvas>',
      '          </div>',
      '        </div>',
      '        <div class="panel">',
      '          <div class="panel-header">',
      '            <h3 class="panel-title">Eₚ în funcție de Masă (m)</h3>',
      '            <span class="panel-subtitle">g, h constante · Mișcă cursorul pentru detalii</span>',
      '          </div>',
      '          <div class="panel-body">',
      '            <canvas id="pe-chart-mass" class="chart-canvas" aria-label="Grafic energie potențială în funcție de masă"></canvas>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <!-- Panou Comparare Scenarii -->',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <div>',
      '            <h3 class="panel-title">Comparare Scenarii</h3>',
      '          </div>',
      '          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">',
      '            <input type="text" id="pe-scenario-label" placeholder="Etichetă opțională (ex. Proba 1)" style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:6px;padding:6px 10px;color:var(--text-primary);font-size:12.5px;width:210px;" />',
      '            <button type="button" class="btn btn-primary btn-sm" id="pe-save-scenario">+ Salvează scenariu</button>',
      '            <button type="button" class="btn btn-ghost btn-sm" id="pe-clear-scenarios">Șterge tot</button>',
      '          </div>',
      '        </div>',
      '        <div class="panel-body">',
      '          <div class="table-wrap">',
      '            <table class="data-table">',
      '              <thead>',
      '                <tr>',
      '                  <th>Scenariu</th>',
      '                  <th>Masă (m)</th>',
      '                  <th>Gravitație (g)</th>',
      '                  <th>Înălțime (h)</th>',
      '                  <th>Greutate (Fg)</th>',
      '                  <th>Energie Potențială (Eₚ)</th>',
      '                  <th>Δ față de curent</th>',
      '                  <th>Acțiuni</th>',
      '                </tr>',
      '              </thead>',
      '              <tbody id="pe-scenarios-body"></tbody>',
      '            </table>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <!-- Explicație Științifică -->',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h3 class="panel-title">Principii Fizice</h3>',
      '          <span class="panel-subtitle">Teorema Lucru Mecanic – Energie</span>',
      '        </div>',
      '        <div class="panel-body theory-grid">',
      '          <div>',
      '            <p style="margin-top:0;color:var(--text-secondary);font-size:13.5px;">',
      '              Energia potențială gravitațională reprezintă energia mecanică înmagazinată în sistemul corp-planetă',
      '              datorită poziției verticale într-un câmp gravitațional uniform. Ridicarea unei mase <span class="mono">m</span>',
      '              cu viteză constantă necesită un lucru mecanic <span class="mono">L = Fg · h = (m · g) · h</span>.',
      '            </p>',
      '            <div class="equation-box">Eₚ = m · g · h   [1 J = 1 kg · m² / s²]</div>',
      '          </div>',
      '          <div>',
      '            <strong style="font-size:13.5px;">Mărimi Fizice și Analiză Dimensională SI</strong>',
      '            <ul class="var-list">',
      '              <li><span class="mono">Eₚ</span> — Energia potențială gravitațională, în Jouli (<span class="mono">J</span>)</li>',
      '              <li><span class="mono">m</span> — Masa corpului, în kilograme (<span class="mono">kg</span>)</li>',
      '              <li><span class="mono">g</span> — Accelerația gravitațională (<span class="mono">m/s²</span>, pe Pământ ≈ 9.81)</li>',
      '              <li><span class="mono">h</span> — Înălțimea verticală față de nivelul de referință (<span class="mono">m</span>)</li>',
      '            </ul>',
      '          </div>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</section>'
    ].join('\n');

    // Referințe DOM
    const massRange = container.querySelector('#pe-mass-range');
    const massNum = container.querySelector('#pe-mass-num');
    const gravRange = container.querySelector('#pe-gravity-range');
    const gravNum = container.querySelector('#pe-gravity-num');
    const heightRange = container.querySelector('#pe-height-range');
    const heightNum = container.querySelector('#pe-height-num');
    const presetsWrap = container.querySelector('#pe-gravity-presets');
    const resetBtn = container.querySelector('#pe-reset-btn');
    const notationToggle = container.querySelector('#pe-notation-toggle');
    const formulaPill = container.querySelector('#pe-formula-pill');
    const heroLabel = container.querySelector('#pe-hero-label');
    const resultJoules = container.querySelector('#pe-result-joules');
    const resultSub = container.querySelector('#pe-result-sub');
    const substitutionEl = container.querySelector('#pe-substitution');
    const valM = container.querySelector('#pe-val-m');
    const valG = container.querySelector('#pe-val-g');
    const valH = container.querySelector('#pe-val-h');
    const valFg = container.querySelector('#pe-val-fg');
    const valV = container.querySelector('#pe-val-v');
    const labelInput = container.querySelector('#pe-scenario-label');
    const saveScenarioBtn = container.querySelector('#pe-save-scenario');
    const clearScenariosBtn = container.querySelector('#pe-clear-scenarios');
    const scenariosBody = container.querySelector('#pe-scenarios-body');

    // Presetări gravitație
    PE.GRAVITY_PRESETS.forEach(function (preset) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-chip';
      btn.dataset.g = String(preset.g);
      btn.textContent = preset.name + ' (' + preset.g.toFixed(2) + ')';
      btn.addEventListener('click', function () {
        state.gravity = preset.g;
        syncAndRender();
      });
      presetsWrap.appendChild(btn);
    });

    // Vizualizări Canvas
    const scene = new PhysicsLab.PotentialEnergyVisuals.Scene(
      container.querySelector('#pe-scene-canvas'),
      {
        onHeightChange: function (newH) {
          state.height = newH;
          syncAndRender();
        }
      }
    );
    const chartHeight = new PhysicsLab.PotentialEnergyVisuals.Chart(
      container.querySelector('#pe-chart-height'),
      { mode: 'height' }
    );
    const chartMass = new PhysicsLab.PotentialEnergyVisuals.Chart(
      container.querySelector('#pe-chart-mass'),
      { mode: 'mass' }
    );

    function renderScenariosTable(currentComputed) {
      if (sessionScenarios.length === 0) {
        scenariosBody.innerHTML = '<tr><td colspan="8" style="color:var(--text-muted);text-align:center;font-family:var(--font-sans);">Niciun scenariu salvat încă. Modifică parametrii și apasă "+ Salvează scenariu" pentru a compara valorile.</td></tr>';
        return;
      }

      scenariosBody.innerHTML = '';
      sessionScenarios.forEach(function (item, idx) {
        const calc = PE.calculate(item);
        const diff = calc.potentialEnergy - currentComputed.potentialEnergy;
        const diffSign = diff > 0.005 ? '+' : '';
        const diffColor = Math.abs(diff) < 0.01 ? 'var(--text-muted)' : (diff > 0 ? '#34d399' : '#f59e0b');

        const tr = document.createElement('tr');
        tr.innerHTML = [
          '<td style="font-family:var(--font-sans);font-weight:500;"></td>',
          '<td>' + calc.mass.toFixed(1) + ' kg</td>',
          '<td>' + calc.gravity.toFixed(2) + ' m/s²</td>',
          '<td>' + calc.height.toFixed(1) + ' m</td>',
          '<td>' + calc.weightForce.toFixed(2) + ' N</td>',
          '<td style="color:var(--accent-cyan);font-weight:600;">' + calc.energyFormatted.joulesExact + '</td>',
          '<td style="color:' + diffColor + ';">' + diffSign + diff.toFixed(2) + ' J</td>',
          '<td></td>'
        ].join('');

        tr.children[0].textContent = item.label;

        const actionsCell = tr.children[7];
        const loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.className = 'btn btn-ghost btn-sm';
        loadBtn.textContent = 'Încarcă';
        loadBtn.style.marginRight = '6px';
        loadBtn.addEventListener('click', function () {
          state.mass = item.mass;
          state.gravity = item.gravity;
          state.height = item.height;
          syncAndRender();
          PhysicsLab.showToast('Scenariul "' + item.label + '" a fost încărcat');
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-ghost btn-sm';
        delBtn.textContent = '×';
        delBtn.setAttribute('aria-label', 'Șterge scenariul ' + item.label);
        delBtn.addEventListener('click', function () {
          sessionScenarios.splice(idx, 1);
          renderScenariosTable(PE.calculate(state));
        });

        actionsCell.appendChild(loadBtn);
        actionsCell.appendChild(delBtn);
        scenariosBody.appendChild(tr);
      });
    }

    function syncAndRender() {
      const computed = PE.calculate(state);
      state.mass = computed.mass;
      state.gravity = computed.gravity;
      state.height = computed.height;

      massRange.value = String(computed.mass);
      massNum.value = String(computed.mass);
      gravRange.value = String(computed.gravity);
      gravNum.value = String(computed.gravity);
      heightRange.value = String(computed.height);
      heightNum.value = String(computed.height);

      Array.prototype.forEach.call(presetsWrap.children, function (chip) {
        const gVal = parseFloat(chip.dataset.g);
        chip.classList.toggle('active', Math.abs(gVal - computed.gravity) < 0.005);
      });

      const symbol = state.showAssignmentFormula ? 'F (enunț) / Eₚ' : 'Eₚ';
      formulaPill.textContent = state.showAssignmentFormula ? 'F = m × g × h  [Eₚ în J]' : 'Eₚ = m × g × h';
      heroLabel.textContent = state.showAssignmentFormula
        ? 'Energie Potențială (Enunț: F = mgh → Eₚ)'
        : 'Energia Potențială Gravitațională (Eₚ)';
      notationToggle.textContent = state.showAssignmentFormula ? 'Arată Eₚ' : 'Arată F = mgh';

      resultJoules.textContent = computed.energyFormatted.joulesExact;
      resultSub.textContent = computed.energyFormatted.compact + '  ·  ' + computed.energyFormatted.scientific;
      substitutionEl.textContent =
        symbol + ' = ' +
        computed.mass.toFixed(1) + ' kg × ' +
        computed.gravity.toFixed(2) + ' m/s² × ' +
        computed.height.toFixed(1) + ' m';

      valM.textContent = computed.mass.toFixed(1) + ' kg';
      valG.textContent = computed.gravity.toFixed(2) + ' m/s²';
      valH.textContent = computed.height.toFixed(1) + ' m';
      valFg.textContent = computed.weightForce.toFixed(2) + ' N';
      valV.textContent = computed.impactVelocity.toFixed(2) + ' m/s';

      scene.update(computed);
      chartHeight.update(computed);
      chartMass.update(computed);
      renderScenariosTable(computed);
    }

    function bindInputPair(rangeEl, numEl, key, minVal, maxVal) {
      rangeEl.addEventListener('input', function () {
        state[key] = parseFloat(rangeEl.value);
        syncAndRender();
      });
      numEl.addEventListener('input', function () {
        const val = parseFloat(numEl.value);
        if (Number.isFinite(val)) {
          state[key] = PE.clamp(val, minVal, maxVal);
          const computed = PE.calculate(state);
          rangeEl.value = String(computed[key]);
          resultJoules.textContent = computed.energyFormatted.joulesExact;
          resultSub.textContent = computed.energyFormatted.compact + '  ·  ' + computed.energyFormatted.scientific;
          scene.update(computed);
          chartHeight.update(computed);
          chartMass.update(computed);
          renderScenariosTable(computed);
        }
      });
      numEl.addEventListener('change', function () {
        const val = parseFloat(numEl.value);
        state[key] = PE.clamp(Number.isFinite(val) ? val : LIMITS[key].default, minVal, maxVal);
        syncAndRender();
      });
    }

    bindInputPair(massRange, massNum, 'mass', LIMITS.mass.min, LIMITS.mass.max);
    bindInputPair(gravRange, gravNum, 'gravity', LIMITS.gravity.min, LIMITS.gravity.max);
    bindInputPair(heightRange, heightNum, 'height', LIMITS.height.min, LIMITS.height.max);

    resetBtn.addEventListener('click', function () {
      state.mass = LIMITS.mass.default;
      state.gravity = LIMITS.gravity.default;
      state.height = LIMITS.height.default;
      syncAndRender();
      PhysicsLab.showToast('Valori resetate la parametrii Pământului (g = 9.81 m/s²)');
    });

    notationToggle.addEventListener('click', function () {
      state.showAssignmentFormula = !state.showAssignmentFormula;
      syncAndRender();
    });

    saveScenarioBtn.addEventListener('click', function () {
      const customName = labelInput.value.trim();
      const presetMatch = PE.GRAVITY_PRESETS.find(function (p) {
        return Math.abs(p.g - state.gravity) < 0.01;
      });
      const autoLabel = (presetMatch ? presetMatch.name : 'g=' + state.gravity.toFixed(2)) +
        ' · ' + state.mass.toFixed(1) + ' kg · ' + state.height.toFixed(1) + ' m';
      sessionScenarios.unshift({
        label: customName || autoLabel,
        mass: state.mass,
        gravity: state.gravity,
        height: state.height
      });
      labelInput.value = '';
      renderScenariosTable(PE.calculate(state));
      PhysicsLab.showToast('Scenariul a fost salvat');
    });

    clearScenariosBtn.addEventListener('click', function () {
      sessionScenarios.length = 0;
      renderScenariosTable(PE.calculate(state));
    });

    syncAndRender();

    return function cleanup() {
      scene.destroy();
      chartHeight.destroy();
      chartMass.destroy();
    };
  }

  PhysicsLab.Pages = PhysicsLab.Pages || {};
  PhysicsLab.Pages.potentialEnergy = renderPotentialEnergyPage;
})(window);
