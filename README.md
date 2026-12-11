# Physics Lab – Experimente Interactive

O aplicație web educațională interactivă dedicată fizicii, concepută pentru elevi și profesori pentru a explora fenomenele fizice prin calcule în timp real în Sistemul Internațional (SI), simulări grafice pe HTML5 Canvas și grafice dinamice.

**Creat de Damian Rareș**

> „Un proiect interactiv de fizică conceput pentru a face conceptele științifice mai ușor de înțeles prin calcule, experimente și simulări vizuale.”

---

## Funcționalități și Experimente

### 1. Energia Potențială Gravitațională (`Eₚ = m × g × h`)
- **Calcule SI în timp real:** Calculează energia potențială gravitațională (`Eₚ` în Jouli), greutatea (`Fg = m · g` în Newtoni) și viteza teoretică de impact la nivelul de referință (`v = √(2gh)` în m/s).
- **Precizie științifică:** Distinge clar între energia potențială gravitațională (`Eₚ` în Jouli) și forța gravitațională (`Fg` în Newtoni), permițând totodată afișarea notației prescurtate din enunț (`F = mgh`).
- **Scenă interactivă 2D:** Trage corpul pe verticală direct pe canvas sau ajustează cursoarele și câmpurile numerice pentru Masă (`0.1–500 kg`), Gravitație (`0–30 m/s²`, cu presetări pentru Pământ `9.81 m/s²`, Lună, Marte și Jupiter) și Înălțime (`0–100 m`).
- **Grafice liniare interactive:** Reprezentări dinamice `Eₚ(h)` și `Eₚ(m)` cu inspecție la trecerea cursorului.
- **Comparare scenarii în sesiune:** Salvează, compară, încarcă și șterge mai multe configurații experimentale în aceeași sesiune.

### 2. Unde Staționare – Simulare Interactivă
- **Două moduri complementare:**
  - **Coardă rezonantă (fixată la ambele capete):** Explorează armonicele discrete `n = 1..8`, frecvența fundamentală `f₁`, `λₙ = 2L / n` și `fₙ = n · v / (2L)`.
  - **Reflexie și suprapunere a undei:** Urmărește propagarea unei unde incidente de-a lungul corzii și reflexia acesteia la un **Capăt fix** (inversare de fază `π`, nod la capăt) sau **Capăt liber** (defazaj `0`, ventru/antinod la capăt).
- **Control complet al simulării:** Start/Pauză, Resetare `t = 0`, Mișcare lentă (`0.1×`), viteză reglabilă (`0.1×–2.0×`) și avans pas cu pas (`T/4`, `T/8`, `T/12`, `T/24`).
- **Straturi vizuale și inspector:** Activează sau ascunde unda incidentă, unda reflectată, rezultanta, anvelopa, marcajele de noduri/ventre și particulele corzii, plus inspecție instantanee `y(x, t)` la trecerea cursorului.

---

## Structura Proiectului

```text
physics-lab/
├── index.html                          # Punctul principal de intrare
├── 404.html                            # Redirecționare sigură pentru subcăi pe GitHub Pages
├── .nojekyll                           # Dezactivează procesarea Jekyll pe GitHub Pages
├── README.md                           # Documentația proiectului și ghidul de publicare
├── assets/
│   └── favicon.svg                     # Pictogramă vectorială
├── css/
│   └── styles.css                      # Stilul științific dark-mode și designul adaptiv
└── js/
    ├── app.js                          # Router hash (#/, #/potential-energy, #/standing-waves, #/about)
    ├── physics/
    │   ├── potentialEnergy.js          # Calcule Ep = mgh, Fg = mg, formatare SI
    │   └── standingWaves.js            # Solver pentru suprapunere, armonice, noduri și ventre
    ├── visuals/
    │   ├── homePreviews.js             # Previzualizări animate pe pagina principală
    │   ├── potentialEnergyCanvas.js    # Scenă 2D interactivă și grafice Ep(h)/Ep(m)
    │   └── standingWavesCanvas.js      # Randare HiDPI pentru unde staționare și reflexie
    └── pages/
        ├── home.js                     # Pagina principală
        ├── potentialEnergyPage.js      # Controller Experiment 1
        ├── standingWavesPage.js        # Controller Experiment 2
        └── aboutPage.js                # Pagina Despre și credite
```
