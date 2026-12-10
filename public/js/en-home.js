// DR Moving Co. — Home (EN) navigation behavior.
// Mobile menu: toggle, Escape, outside click, resize reset and scroll lock.
// Scoped to this page (loaded only by /en/index.html). Vanilla JS only.
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // Only run on the redesigned English homepage.
    if (!document.body.classList.contains('home-en')) {
      return;
    }

    var header = document.querySelector('header');
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('site-nav');

    if (!header || !toggle || !nav) {
      return;
    }

    var desktopQuery = window.matchMedia('(min-width: 769px)');

    function isOpen() {
      return toggle.getAttribute('aria-expanded') === 'true';
    }

    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      nav.classList.add('open');
      document.body.classList.add('menu-open');
    }

    function closeMenu(returnFocus) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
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
