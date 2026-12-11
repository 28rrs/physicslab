/**
 * Physics Lab – Inițializare Aplicație și Router Hash
 *
 * Folosește rutare bazată pe hash (#/, #/potential-energy, #/standing-waves, #/about)
 * astfel încât toate rutele să funcționeze corect pe GitHub Pages (inclusiv pe subcăi),
 * iar reîmprospătarea oricărei pagini de experiment să nu producă eroarea 404.
 */
(function (global) {
  'use strict';

  const PhysicsLab = (global.PhysicsLab = global.PhysicsLab || {});

  const ROUTES = {
    '/': {
      title: 'Physics Lab – Experimente Interactive',
      render: function (el) { return PhysicsLab.Pages.home(el); }
    },
    '/potential-energy': {
      title: 'Energia Potențială Gravitațională – Physics Lab',
      render: function (el) { return PhysicsLab.Pages.potentialEnergy(el); }
    },
    '/standing-waves': {
      title: 'Simulare Unde Staționare – Physics Lab',
      render: function (el) { return PhysicsLab.Pages.standingWaves(el); }
    },
    '/about': {
      title: 'Despre – Physics Lab',
      render: function (el) { return PhysicsLab.Pages.about(el); }
    }
  };

  let currentCleanup = null;
  let toastTimer = null;

  PhysicsLab.showToast = function (message) {
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3400);
  };

  function getRouteFromHash() {
    const raw = window.location.hash || '#/';
    const clean = raw.replace(/^#/, '');
    return ROUTES[clean] ? clean : '/';
  }

  function updateActiveNav(route) {
    const links = document.querySelectorAll('.nav-link[data-route]');
    links.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-route') === route);
    });
  }

  function navigate() {
    const route = getRouteFromHash();
    const spec = ROUTES[route];
    const mainEl = document.getElementById('app-main');
    if (!mainEl) return;

    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    document.title = spec.title;
    updateActiveNav(route);
    currentCleanup = spec.render(mainEl) || null;
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Închide meniul mobil după navigare
    const navLinks = document.getElementById('nav-links');
    const navToggle = document.getElementById('nav-toggle');
    if (navLinks && navToggle) {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  }

  function init() {
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    if (navToggle && navLinks) {
      navToggle.addEventListener('click', function () {
        const isOpen = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    window.addEventListener('hashchange', navigate);
    navigate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
