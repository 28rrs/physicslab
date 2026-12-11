/**
 * Physics Lab – Controller Pagina Principală
 */
(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  function renderHome(container) {
    container.innerHTML = [
      '<section class="hero page-enter">',
      '  <div>',
      '    <div class="eyebrow"><span class="eyebrow-dot"></span> Suită Statică de Simulări Științifice</div>',
      '    <h1 class="hero-title">Physics <span class="hero-title-accent">Lab</span></h1>',
      '    <p class="hero-desc">',
      '      Un mediu interactiv pentru explorarea fenomenelor fizice prin calcule în timp real în Sistemul',
      '      Internațional, vizualizări inginerești interactive și grafice matematice dinamice.',
      '    </p>',
      '    <div class="hero-actions">',
      '      <a href="#/potential-energy" class="btn btn-primary">Explorează Energia Potențială</a>',
      '      <a href="#/standing-waves" class="btn btn-secondary">Simulează Unde Staționare</a>',
      '      <a href="#/about" class="btn btn-ghost">Despre Proiect</a>',
      '    </div>',
      '  </div>',
      '  <div class="hero-metrics" aria-label="Specificații laborator">',
      '    <div class="metric-box">',
      '      <div class="metric-label">Experimente</div>',
      '      <div class="metric-value">02 Module</div>',
      '      <div class="metric-note">Mecanică &amp; Unde</div>',
      '    </div>',
      '    <div class="metric-box">',
      '      <div class="metric-label">Standard Unități</div>',
      '      <div class="metric-value">Sistemul SI</div>',
      '      <div class="metric-note">kg, m, s, N, J, Hz</div>',
      '    </div>',
      '    <div class="metric-box">',
      '      <div class="metric-label">Gravitație Implicită</div>',
      '      <div class="metric-value">9.81 m/s²</div>',
      '      <div class="metric-note">Plus Lună, Marte, Jupiter</div>',
      '    </div>',
      '    <div class="metric-box">',
      '      <div class="metric-label">Arhitectură</div>',
      '      <div class="metric-value">100% Static</div>',
      '      <div class="metric-note">Fără backend · Canvas 60 fps</div>',
      '    </div>',
      '  </div>',
      '</section>',

      '<section aria-labelledby="experiments-heading">',
      '  <div class="eyebrow">Module Interactive</div>',
      '  <h2 class="section-heading" id="experiments-heading">Alege un Experiment</h2>',
      '  <div class="experiments-grid">',

      '    <article class="exp-card">',
      '      <div class="exp-preview-wrap">',
      '        <canvas id="home-pe-preview" class="exp-preview-canvas" aria-label="Previzualizare animată pentru energia potențială gravitațională"></canvas>',
      '        <span class="exp-preview-tag">Experiment 01 · Mecanică</span>',
      '        <span class="exp-preview-formula">Ep = m · g · h</span>',
      '      </div>',
      '      <div class="exp-card-body">',
      '        <h3 class="exp-card-title">Energia Potențială Gravitațională – F = mgh</h3>',
      '        <p class="exp-card-desc">',
      '          Investighează modul în care masa, accelerația gravitațională și înălțimea față de nivelul de referință',
      '          determină energia potențială gravitațională (<span class="mono">Ep</span> în Jouli), cu control prin tragere',
      '          pe canvas, grafice <span class="mono">Ep(h)</span> și <span class="mono">Ep(m)</span> și comparații de scenarii.',
      '        </p>',
      '        <div class="exp-card-features">',
      '          <span class="badge badge-cyan">Masă interactivă 2D</span>',
      '          <span class="badge">Presetări planetare</span>',
      '          <span class="badge">Grafice liniare</span>',
      '          <span class="badge">Comparații în sesiune</span>',
      '        </div>',
      '        <div class="exp-card-footer">',
      '          <span class="mono" style="font-size:12px;color:var(--text-muted);">Unități: kg · m/s² · m → J</span>',
      '          <a href="#/potential-energy" class="btn btn-primary btn-sm">Deschide Experimentul →</a>',
      '        </div>',
      '      </div>',
      '    </article>',

      '    <article class="exp-card">',
      '      <div class="exp-preview-wrap">',
      '        <canvas id="home-wave-preview" class="exp-preview-canvas" aria-label="Previzualizare animată pentru interferența undelor staționare"></canvas>',
      '        <span class="exp-preview-tag">Experiment 02 · Unde</span>',
      '        <span class="exp-preview-formula">v = λ · f</span>',
      '      </div>',
      '      <div class="exp-card-body">',
      '        <h3 class="exp-card-title">Unde Staționare – Simulare Interactivă</h3>',
      '        <p class="exp-card-desc">',
      '          Observă propagarea undelor, reflexia la capete (fix sau liber), interferența și armonicele',
      '          rezonante pe o coardă. Analizează nodurile, ventrele (antinodurile), undele componente și',
      '          avansul pas cu pas pe fracțiuni de perioadă.',
      '        </p>',
      '        <div class="exp-card-features">',
      '          <span class="badge badge-cyan">Armonice n = 1–8</span>',
      '          <span class="badge">Capăt fix &amp; liber</span>',
      '          <span class="badge">Mișcare lentă &amp; pas</span>',
      '          <span class="badge">Inspector noduri/ventre</span>',
      '        </div>',
      '        <div class="exp-card-footer">',
      '          <span class="mono" style="font-size:12px;color:var(--text-muted);">λₙ = 2L/n · fₙ = nv/2L</span>',
      '          <a href="#/standing-waves" class="btn btn-primary btn-sm">Deschide Simularea →</a>',
      '        </div>',
      '      </div>',
      '    </article>',

      '  </div>',
      '</section>',

      '<section class="panel" aria-labelledby="purpose-heading">',
      '  <div class="panel-header">',
      '    <h2 class="panel-title" id="purpose-heading">Scopul proiectului Physics Lab</h2>',
      '    <span class="panel-subtitle">Pentru Elevi și Profesori</span>',
      '  </div>',
      '  <div class="panel-body purpose-grid">',
      '    <div>',
      '      <p style="margin:0;color:var(--text-secondary);font-size:14px;">',
      '        Ecuațiile teoretice devin intuitive atunci când poți modifica variabilele și poți observa imediat',
      '        răspunsul geometric al sistemului fizic. <strong>Physics Lab</strong> leagă formulele algebrice de',
      '        simulări precise în timp real, ajutând elevii să testeze ipoteze, să verifice unitățile SI și să',
      '        compare scenarii experimentale.',
      '      </p>',
      '    </div>',
      '    <div class="purpose-cards">',
      '      <div class="purpose-item">',
      '        <h3>Feedback Imediat</h3>',
      '        <p>Fiecare cursor, câmp numeric și mișcare pe canvas recalculează valorile SI și vectorii la 60 fps.</p>',
      '      </div>',
      '      <div class="purpose-item">',
      '        <h3>Rigoare Științifică</h3>',
      '        <p>Terminologie fizică corectă, unități SI consecvente și matematică autentică de suprapunere a undelor.</p>',
      '      </div>',
      '      <div class="purpose-item">',
      '        <h3>Accesibil Oriunde</h3>',
      '        <p>Rulează complet în browser ca aplicație web statică, cu design adaptiv pentru desktop și mobil.</p>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</section>'
    ].join('\n');

    const peCanvas = container.querySelector('#home-pe-preview');
    const waveCanvas = container.querySelector('#home-wave-preview');
    const stopPreviews = PhysicsLab.HomePreviews.start(peCanvas, waveCanvas);

    return function cleanup() {
      stopPreviews();
    };
  }

  PhysicsLab.Pages = PhysicsLab.Pages || {};
  PhysicsLab.Pages.home = renderHome;
})(window);
