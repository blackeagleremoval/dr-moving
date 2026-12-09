// DR Moving Co. — Navigation behavior (mobile menu, language switcher links).
// Progressive enhancement: the header and links work without this script.
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var container = document.querySelector('header .container');
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.querySelector('header nav');
    var navLinks = document.querySelectorAll('header nav a');

    if (!toggle || !container || !nav) {
      return;
    }

    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      container.setAttribute('aria-expanded', 'true');
      nav.classList.add('open');
    }

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      container.removeAttribute('aria-expanded');
      nav.classList.remove('open');
    }

    toggle.addEventListener('click', function () {
      if (toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close the mobile menu when a navigation link is chosen.
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });
  });
})();
