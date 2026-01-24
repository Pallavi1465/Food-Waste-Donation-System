// Mobile nav toggle with accessibility and keyboard handling
document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (!toggle || !navLinks) return;

  // Make navLinks identifiable for ARIA and keyboard
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', navLinks.id || 'mainNav');
  toggle.setAttribute('aria-haspopup', 'true');
  navLinks.setAttribute('role', 'menu');
  navLinks.setAttribute('aria-hidden', 'true');

  let previousFocus = null;

  function openMenu() {
    navLinks.classList.add('open');
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    navLinks.setAttribute('aria-hidden', 'false');
    previousFocus = document.activeElement;
    // focus first focusable link inside menu
    const firstLink = navLinks.querySelector('a');
    if (firstLink) firstLink.focus();
    document.addEventListener('keydown', onKeyDown);
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    navLinks.setAttribute('aria-hidden', 'true');
    // restore focus
    if (previousFocus) previousFocus.focus();
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    // Close on Escape
    if (e.key === 'Escape' || e.key === 'Esc') {
      closeMenu();
      return;
    }

    // Simple focus trap: keep Tab within menu when open
    if (e.key === 'Tab') {
      const focusable = Array.from(navLinks.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])'));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    }
  }

  toggle.addEventListener('click', function () {
    if (navLinks.classList.contains('open')) closeMenu(); else openMenu();
  });

  // Close nav when a link is clicked (mobile) and restore focus
  navLinks.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      closeMenu();
    }
  });

  // Close menu if window is resized to desktop size
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && navLinks.classList.contains('open')) {
      closeMenu();
    }
  });
});
