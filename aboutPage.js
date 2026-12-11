
(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  const GITHUB_URL = 'https://github.com/28rrs';
  const INSTAGRAM_URL = 'https://www.instagram.com/rrsdamian_/';
  const DISCORD_USERNAME = '28rrs';

  function renderAboutPage(container) {
    container.innerHTML = [
      '<section class="page-enter">',
      '  <div class="exp-header">',
      '    <div>',
      '      <div class="eyebrow"><span class="eyebrow-dot"></span> Informații Proiect și Credite</div>',
      '      <h1 class="exp-title">Despre Physics Lab</h1>',
      '      <p class="exp-lead">',
      '        Un proiect interactiv de fizică conceput pentru a face conceptele științifice mai ușor de înțeles',
      '        prin calcule, experimente și simulări vizuale.',
      '      </p>',
      '    </div>',
      '  </div>',

      '  <div class="about-grid">',
      '    <div style="display:flex;flex-direction:column;gap:20px;">',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Autor și Rețele Sociale</h2>',
      '          <span class="badge badge-cyan">Proiect Educațional</span>',
      '        </div>',
      '        <div class="panel-body creator-card">',
      '          <div class="creator-header">',
      '            <div class="creator-avatar" aria-hidden="true">DR</div>',
      '            <div>',
      '              <div style="font-size:18px;font-weight:700;color:var(--text-primary);">Creat de Damian Rareș</div>',
      '              <div style="font-size:13.5px;color:var(--text-secondary);">Autor și Dezvoltator · Physics Lab – Experimente Interactive</div>',
      '            </div>',
      '          </div>',
      '          <p style="margin:0;color:var(--text-secondary);font-size:14px;">',
      '            „Un proiect interactiv de fizică conceput pentru a face conceptele științifice mai ușor de înțeles',
      '            prin calcule, experimente și simulări vizuale.”',
      '          </p>',
      '          <div>',
      '            <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin-bottom:10px;">Conturi personale &amp; Contact</div>',
      '            <div style="display:flex;flex-wrap:wrap;gap:10px;">',
      '              <a href="' + GITHUB_URL + '" class="github-link-btn" target="_blank" rel="noopener noreferrer">',
      '                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">',
      '                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>',
      '                </svg>',
      '                <span>GitHub · 28rrs</span>',
      '              </a>',
      '              <a href="' + INSTAGRAM_URL + '" class="github-link-btn" target="_blank" rel="noopener noreferrer">',
      '                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
      '                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>',
      '                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>',
      '                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>',
      '                </svg>',
      '                <span>Instagram · @rrsdamian_</span>',
      '              </a>',
      '              <a href="https://discord.com/app" id="about-discord-link" class="github-link-btn" target="_blank" rel="noopener noreferrer" title="Deschide Discord și copiază username-ul 28rrs">',
      '                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">',
      '                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>',
      '                </svg>',
      '                <span>Discord · ' + DISCORD_USERNAME + '</span>',
      '              </a>',
      '            </div>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Scopul Proiectului, Inspirație &amp; AI</h2>',
      '        </div>',
      '        <div class="panel-body" style="display:flex;flex-direction:column;gap:12px;">',
      '          <p style="margin:0;color:var(--text-secondary);font-size:14px;">',
      '            Physics Lab a fost creat pentru a oferi elevilor și profesorilor un laborator virtual clar și',
      '            riguros din punct de vedere științific, accesibil direct din orice browser modern. Fiecare modul',
      '            conectează ecuațiile fizice direct la vectori geometrici, grafice în timp real și animații dinamice.',
      '          </p>',
      '          <p style="margin:0;color:var(--text-secondary);font-size:14px;">',
      '            Acest proiect a fost realizat <strong>cu ajutorul inteligenței artificiale</strong> și a avut două',
      '            surse principale de inspirație: simulările clasice create de <strong>Walter Fendt</strong> și,',
      '            bineînțeles, <strong>orele de fizică din liceu ale autorului</strong>.',
      '          </p>',
      '          <div class="science-callout">',
      '            <strong>Ce urmează?</strong> Multe alte experimente.',
      '          </div>',
      '        </div>',
      '      </div>',
      '    </div>',

      '    <div style="display:flex;flex-direction:column;gap:20px;">',
      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Experimente Incluse</h2>',
      '        </div>',
      '        <div class="panel-body" style="display:flex;flex-direction:column;gap:14px;">',
      '          <div class="readout-cell" style="padding:14px;">',
      '            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">',
      '              <strong style="font-size:14.5px;">01 · Energia Potențială Gravitațională</strong>',
      '              <span class="mono" style="font-size:12px;color:var(--accent-cyan);">Eₚ = m · g · h</span>',
      '            </div>',
      '            <p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary);">',
      '              Vizualizează un corp ridicat deasupra nivelului de referință, cu controale pentru masă, gravitație',
      '              și înălțime, tragere verticală direct pe canvas, presetări planetare, grafice liniare',
      '              <span class="mono">Eₚ(h)</span> și <span class="mono">Eₚ(m)</span> și tabel comparativ de scenarii.',
      '            </p>',
      '            <a href="#/potential-energy" class="btn btn-ghost btn-sm">Deschide Experimentul 01 →</a>',
      '          </div>',

      '          <div class="readout-cell" style="padding:14px;">',
      '            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">',
      '              <strong style="font-size:14.5px;">02 · Simulare Unde Staționare</strong>',
      '              <span class="mono" style="font-size:12px;color:var(--accent-cyan);">v = λ · f</span>',
      '            </div>',
      '            <p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary);">',
      '              Demonstrează interferența undelor și formarea undelor staționare atât pentru armonicele rezonante',
      '              pe o coardă fixată (<span class="mono">λₙ = 2L/n</span>), cât și pentru reflexia la capăt fix sau',
      '              liber, cu identificarea nodurilor, ventrelor și avans pas cu pas.',
      '            </p>',
      '            <a href="#/standing-waves" class="btn btn-ghost btn-sm">Deschide Experimentul 02 →</a>',
      '          </div>',

      '          <div class="readout-cell" style="padding:14px;">',
      '            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">',
      '              <strong style="font-size:14.5px;">03 · Mișcarea Rectilinie Uniform Accelerată</strong>',
      '              <span class="mono" style="font-size:12px;color:var(--accent-cyan);">x = x₀ + v₀t + ½at²</span>',
      '            </div>',
      '            <p style="margin:0 0 10px;font-size:13px;color:var(--text-secondary);">',
      '              Simulează un vehicul cu accelerație constantă pe o pistă de 50 m, cu vectori de viteză și accelerație,',
      '              două bariere optice cu cronometre digitale și grafice live <span class="mono">x(t)</span>,',
      '              <span class="mono">v(t)</span> și <span class="mono">a(t)</span>.',
      '            </p>',
      '            <a href="#/acceleration" class="btn btn-ghost btn-sm">Deschide Experimentul 03 →</a>',
      '          </div>',
      '        </div>',
      '      </div>',

      '      <div class="panel">',
      '        <div class="panel-header">',
      '          <h2 class="panel-title">Tehnologii Utilizate</h2>',
      '        </div>',
      '        <div class="panel-body">',
      '          <div class="tech-list">',
      '            <span class="tech-pill">HTML5</span>',
      '            <span class="tech-pill">CSS3 Grid &amp; Flexbox</span>',
      '            <span class="tech-pill">JavaScript Modular (ES6+)</span>',
      '            <span class="tech-pill">HTML5 2D Canvas (HiDPI)</span>',
      '            <span class="tech-pill">Rutare Statică prin Hash</span>',
      '            <span class="tech-pill">Compatibil GitHub Pages</span>',
      '          </div>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</section>'
    ].join('\n');

    const discordLink = container.querySelector('#about-discord-link');
    discordLink.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(DISCORD_USERNAME).catch(function () {});
      }
      PhysicsLab.showToast('Username Discord „' + DISCORD_USERNAME + '” copiat! Se deschide Discord…');
    });

    return null;
  }

  PhysicsLab.Pages = PhysicsLab.Pages || {};
  PhysicsLab.Pages.about = renderAboutPage;
})(window);
