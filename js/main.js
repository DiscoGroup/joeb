/* rowboats-custom — mobile nav */
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav__toggle');
  const nav = document.querySelector('.nav');
  if (!toggle || !nav) return;

  // Create full-page dimmer overlay (appended to body to escape backdrop-filter stacking context)
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  function openMenu() {
    nav.classList.add('nav--open');
    toggle.setAttribute('aria-expanded', 'true');
    overlay.classList.add('nav-overlay--active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    nav.classList.remove('nav--open');
    toggle.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('nav-overlay--active');
    document.body.style.overflow = '';
  }

  // Hamburger toggle
  toggle.addEventListener('click', () => {
    nav.classList.contains('nav--open') ? closeMenu() : openMenu();
  });

  // Close on overlay click
  overlay.addEventListener('click', closeMenu);

  // Scrolled state
  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav--scrolled', window.scrollY > 50);
  }, { passive: true });

  // Click-to-open dropdown — desktop and mobile
  const dropdownParents = nav.querySelectorAll('.nav__item--has-dropdown');

  function closeAllDropdowns() {
    dropdownParents.forEach(p => p.classList.remove('nav__item--open'));
  }

  dropdownParents.forEach(item => {
    const link = item.querySelector('.nav__link');
    if (!link) return;
    link.addEventListener('click', e => {
      e.preventDefault();
      const wasOpen = item.classList.contains('nav__item--open');
      closeAllDropdowns();
      if (!wasOpen) item.classList.add('nav__item--open');
    });
  });

  // Click outside closes all dropdowns
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav__item--has-dropdown')) {
      closeAllDropdowns();
    }
  });

  // Escape key closes all dropdowns
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllDropdowns();
  });
});

// ── YouTube Privacy Facade ─────────────────────────────────────────────────
// Inject iframe ONLY when user explicitly clicks play.
// Zero YouTube network requests until interaction (GDPR compliant).
// Thumbnail is served from our CDN (processed at build time by Hugo).
document.addEventListener('click', e => {
  const facade = e.target.closest('.yt-facade');
  if (!facade) return;
  const id    = facade.dataset.videoid;
  const title = facade.getAttribute('aria-label') || 'YouTube video';

  // Videos with embedding disabled (e.g. NFL Films) — open in new tab
  if (facade.dataset.noEmbed) {
    window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(id), '_blank', 'noopener,noreferrer');
    return;
  }

  const iframe = document.createElement('iframe');
  iframe.src              = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1';
  iframe.allow            = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  iframe.allowFullscreen  = true;
  iframe.referrerPolicy   = 'strict-origin-when-cross-origin';
  iframe.title            = title;
  iframe.className        = 'yt-facade__iframe';
  facade.replaceWith(iframe);
});

// ── Work Page — Category Filter ────────────────────────────────────────────
// Client-side filtering by data-cats attribute on each .credit-video-card.
// No page reload — instant show/hide via CSS class toggling.
(function () {
  const filterContainer = document.querySelector('.work-filters');
  if (!filterContainer) return;

  const grid      = document.getElementById('work-grid');
  const empty     = document.getElementById('work-empty');
  const countEl   = document.querySelector('.work-filter-count');
  const cards     = grid ? Array.from(grid.querySelectorAll('.credit-video-card')) : [];
  const buttons   = Array.from(filterContainer.querySelectorAll('.work-filter'));

  function updateCount(visible) {
    if (!countEl) return;
    countEl.textContent = visible === cards.length
      ? visible + ' credits'
      : visible + ' of ' + cards.length + ' credits';
  }

  function filter(cat) {
    let visible = 0;
    cards.forEach(card => {
      const cats = (card.dataset.cats || '').split(' ');
      const show = cat === 'all' || cats.includes(cat);
      card.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible > 0;
    updateCount(visible);
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('work-filter--active'));
      btn.classList.add('work-filter--active');
      filter(btn.dataset.filter);
    });
  });

  // Init: show count
  updateCount(cards.length);
}());

// ── Hire Page — Formspree Booking Form ────────────────────────────────────
(function () {
  const form   = document.getElementById('hire-contact-form');
  if (!form) return;

  const btn    = form.querySelector('.hire-form__submit');
  const status = form.querySelector('.hire-form__status');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    btn.disabled = true;
    btn.textContent = 'Sending…';
    status.hidden = true;
    status.className = 'hire-form__status';

    try {
      const res = await fetch('https://formspree.io/p/3014918778161986992/f/bookingRequest', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      });

      if (res.ok) {
        form.reset();
        status.textContent = '✓ Message sent — Joe will be in touch within one business day.';
        status.classList.add('hire-form__status--success');
        status.hidden = false;
        btn.textContent = 'Send Request';
        btn.disabled = false;
      } else {
        const data = await res.json().catch(() => ({}));
        const msg  = data.errors ? data.errors.map(err => err.message).join(', ') : 'Something went wrong. Please try again or call 602.617.8168.';
        status.textContent = msg;
        status.classList.add('hire-form__status--error');
        status.hidden = false;
        btn.textContent = 'Send Request';
        btn.disabled = false;
      }
    } catch (_) {
      status.textContent = 'Network error — please try again or call 602.617.8168.';
      status.classList.add('hire-form__status--error');
      status.hidden = false;
      btn.textContent = 'Send Request';
      btn.disabled = false;
    }
  });
}());
