// DR Moving Co. — Site navigation behavior (homepages + quote flow + 404).
// Mobile menu: toggle, Escape, outside click, resize reset and scroll lock.
// Loaded by /en/index.html, /es/index.html, /en/request-a-quote/index.html,
// /es/solicitar-presupuesto/index.html, /en/request-received/index.html,
// /es/solicitud-recibida/index.html and the root /404.html. Vanilla JS only.
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // Only run on pages that carry the shared design class.
    if (!document.body.classList.contains('home')) {
      return;
    }

    var header = document.querySelector('header');
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('site-nav');

    if (!header || !toggle || !nav) {
      return;
    }

    // Menu labels come from the page so each language ships its own copy;
    // no menu wording is hardcoded here.
    var openLabel = toggle.getAttribute('data-label-open');
    var closeLabel = toggle.getAttribute('data-label-close');

    // The desktop layout starts at 1024px; below that the panel is used.
    var desktopQuery = window.matchMedia('(min-width: 1024px)');

    function isOpen() {
      return toggle.getAttribute('aria-expanded') === 'true';
    }

    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      if (closeLabel) {
        toggle.setAttribute('aria-label', closeLabel);
      }
      nav.classList.add('open');
      document.body.classList.add('menu-open');
    }

    function closeMenu(returnFocus) {
      toggle.setAttribute('aria-expanded', 'false');
      if (openLabel) {
        toggle.setAttribute('aria-label', openLabel);
      }
      nav.classList.remove('open');
      document.body.classList.remove('menu-open');
      if (returnFocus) {
        toggle.focus();
      }
    }

    // Toggle button.
    toggle.addEventListener('click', function () {
      if (isOpen()) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    // Close when a navigation link is chosen.
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (link) {
      link.addEventListener('click', function () {
        closeMenu(false);
      });
    });

    // Close on Escape (and return focus to the toggle).
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        closeMenu(true);
      }
    });

    // Close when clicking/tapping outside the header.
    document.addEventListener('click', function (event) {
      if (isOpen() && !header.contains(event.target)) {
        closeMenu(false);
      }
    });

    // Reset state when the viewport crosses into desktop layout.
    // This also guards against the CSS specificity issue that left the nav
    // stacked in a column after rotating/resizing from mobile to desktop.
    function handleViewportChange(event) {
      if (event.matches && isOpen()) {
        closeMenu(false);
      }
    }

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleViewportChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleViewportChange);
    }

    // Close if the menu is open and the page is reloaded/resized past the
    // breakpoint while hidden (older browsers without matchMedia listeners).
    window.addEventListener('resize', function () {
      if (desktopQuery.matches && isOpen()) {
        closeMenu(false);
      }
    });
  });
})();
