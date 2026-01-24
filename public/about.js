// Fetch donation and request stats from backend and update the About page
document.addEventListener('DOMContentLoaded', async function() {
  try {
    // Fetch total donations
    const donationRes = await fetch('/api/donations');
    const donations = await donationRes.json();
    const donationCount = Array.isArray(donations) ? donations.length : (donations.data ? donations.data.length : 0);

    // Fetch total requests
    const requestRes = await fetch('/api/requests');
    const requests = await requestRes.json();
    const requestCount = Array.isArray(requests) ? requests.length : (requests.data ? requests.data.length : 0);

    // Animated counters
    animateCounter('donationCount', donationCount);
    animateCounter('requestCount', requestCount);

    // FAQ toggles
    setupFAQ();

    // Back to top
    setupBackToTop();

    // Active nav highlight
    setActiveNav();

  } catch (error) {
    console.error('Error fetching stats:', error);
  }
});

// Animate a numeric counter in an element from 0 to target
function animateCounter(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = 0;
  const duration = 1200;
  const startTime = performance.now();

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value = Math.floor(start + (target - start) * easeOutCubic(progress));
    el.textContent = value + (value > 0 ? '+' : '');
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

function setupFAQ() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const btn = item.querySelector('.faq-q');
    btn && btn.addEventListener('click', () => {
      item.classList.toggle('open');
    });
  });
}

function setupBackToTop() {
  const btn = document.querySelector('.back-to-top') || createBackToTop();
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) btn.classList.add('show'); else btn.classList.remove('show');
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function createBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.innerHTML = '↑';
  document.body.appendChild(btn);
  return btn;
}

function setActiveNav() {
  const links = document.querySelectorAll('.nav-links a');
  const current = location.pathname.split('/').pop() || 'index.html';
  links.forEach(a => {
    const href = a.getAttribute('href');
    if (href === current || (href === 'index.html' && current === '')) a.classList.add('active');
    else a.classList.remove('active');
  });
}
