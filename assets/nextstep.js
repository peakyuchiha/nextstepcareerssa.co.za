/* ═══════════════════════════════════════════════════════════
   NextStep Careers SA — Shared Enhancement Script
   • Hamburger mobile menu (auto-built from desktop nav)
   • Scroll-to-top button
   • Dynamic header (auto-hides on scroll-down, shows on scroll-up)
   • Smooth in-page anchor scroll with header offset
   • Real SA flag injected wherever .gov-banner / .gov-strip is found
   • Active link highlighting based on current page
   • Lucide icon auto-init (if Lucide is present)
══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── Helpers ─────────────────────────────────────────── */
  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const ready = (fn) => {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };

  /* ─── Lucide auto-init ─────────────────────────────────── */
  function initLucide() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (e) { /* noop */ }
    }
  }

  /* ─── Inject real SA flag inside gov banner ───────────── */
  function injectFlag() {
    const banners = $$('.gov-banner, .gov-strip');
    banners.forEach((banner) => {
      if (banner.dataset.nsFlagInjected === '1') return;
      // Remove emoji 🇿🇦 inside text nodes; replace with flag pill
      const walker = document.createTreeWalker(banner, NodeFilter.SHOW_TEXT, null);
      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) textNodes.push(n);
      textNodes.forEach((tn) => {
        if (tn.nodeValue && tn.nodeValue.includes('🇿🇦')) {
          tn.nodeValue = tn.nodeValue.replace(/🇿🇦/g, '');
        }
      });

      // Build a leading flag + emblem pill
      const pill = document.createElement('span');
      pill.className = 'ns-gov-pill';
      pill.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin-right:6px;';
      pill.innerHTML =
        '<span class="ns-flag ns-flag-sm" aria-label="South African flag"></span>' +
        '<span class="ns-emblem" aria-label="South African government emblem"></span>';
      banner.insertBefore(pill, banner.firstChild);
      banner.dataset.nsFlagInjected = '1';
    });
  }

  /* ─── Hamburger mobile menu (built from desktop nav) ──── */
  function setupMobileMenu() {
    const header = $('.site-header');
    const desktopNav = $('.desktop-nav, .hdr-nav');
    if (!header) return;

    // Build the toggle button if not already present
    let toggle = $('.ns-menu-toggle', header);
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'ns-menu-toggle';
      toggle.setAttribute('aria-label', 'Open menu');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', 'nsMobileNav');
      toggle.innerHTML = '<span class="ns-burger" aria-hidden="true"></span>';

      // Insert toggle: prefer header-controls, else end of header-inner / hdr-inner
      const controls = $('.header-controls', header);
      if (controls) controls.appendChild(toggle);
      else {
        const inner = $('.header-inner, .hdr-inner', header) || header;
        inner.appendChild(toggle);
      }
    }

    // Build the drawer if not present
    let drawer = $('#nsMobileNav');
    if (!drawer) {
      drawer = document.createElement('nav');
      drawer.id = 'nsMobileNav';
      drawer.className = 'ns-mobile-nav';
      drawer.setAttribute('aria-label', 'Mobile navigation');

      // Mirror desktop nav links if available
      const links = desktopNav ? $$('a', desktopNav) : [];
      const inner = document.createElement('div');
      inner.className = 'ns-mobile-nav-inner';

      const pageHeading = document.createElement('div');
      pageHeading.className = 'ns-mobile-section';
      pageHeading.textContent = 'Navigate';
      inner.appendChild(pageHeading);

      // Lucide icons mapped by link text/href fragment
      const iconFor = (href, text) => {
        const h = (href || '').toLowerCase();
        const t = (text || '').toLowerCase();
        if (h.includes('index') || t === 'home') return 'home';
        if (h.includes('sectors') || t.includes('job')) return 'briefcase';
        if (h.includes('learnership')) return 'graduation-cap';
        if (h.includes('bursar')) return 'banknote';
        if (h.includes('aiedge') || t.includes('ai edge')) return 'sparkles';
        if (h.includes('digitalhustles') || t.includes('hustle')) return 'flame';
        if (h.includes('creator')) return 'video';
        if (h.includes('academy')) return 'book-open';
        if (h.includes('sector-guides') || h.includes('guides')) return 'compass';
        if (h.includes('contact')) return 'mail';
        if (h.includes('about')) return 'info';
        if (h.includes('myservices')) return 'star';
        return 'arrow-right';
      };

      const fallback = [
        { href: 'index.html',          label: 'Home' },
        { href: 'sectors.html',        label: 'Jobs' },
        { href: 'learnerships.html',   label: 'Learnerships' },
        { href: 'bursaries.html',      label: 'Bursaries' },
        { href: 'aiedge.html',         label: 'AI Edge' },
        { href: 'digitalhustles.html', label: 'Hustles' },
        { href: 'creatoreconomy.html', label: 'Creators' },
        { href: 'academy.html',        label: 'Academy' },
        { href: 'sector-guides.html',  label: 'Sector Guides' },
        { href: 'contact.html',        label: 'Contact' },
      ];

      const sources = links.length ? links.map(a => ({ href: a.getAttribute('href'), label: a.textContent.trim(), active: a.classList.contains('active') })) : fallback;
      const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

      sources.forEach((src) => {
        if (!src.href) return;
        const a = document.createElement('a');
        a.href = src.href;
        const isActive = src.active || src.href.toLowerCase() === currentFile;
        if (isActive) a.classList.add('is-active');
        a.innerHTML =
          `<i data-lucide="${iconFor(src.href, src.label)}" aria-hidden="true"></i>` +
          `<span>${src.label}</span>`;
        inner.appendChild(a);
      });

      // CTA row
      const ctaRow = document.createElement('a');
      ctaRow.href = 'myservices.html';
      ctaRow.className = 'is-active';
      ctaRow.style.cssText = 'background:linear-gradient(135deg,#FFB612,#D4900A);color:#1A1200;font-weight:700;margin-top:10px;justify-content:center;border-bottom:none;';
      ctaRow.innerHTML = '<i data-lucide="file-text" aria-hidden="true"></i><span>Request a CV Draft</span>';
      inner.appendChild(ctaRow);

      drawer.appendChild(inner);
      document.body.appendChild(drawer);
    }

    const open = () => {
      drawer.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('ns-no-scroll');
    };
    const close = () => {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('ns-no-scroll');
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !drawer.classList.contains('is-open');
      willOpen ? open() : close();
    });

    // Close on link click
    drawer.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a) close();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
    });

    // Close drawer if resized to desktop
    const mql = window.matchMedia('(min-width: 768px)');
    const onMqChange = (ev) => { if (ev.matches) close(); };
    mql.addEventListener ? mql.addEventListener('change', onMqChange) : mql.addListener(onMqChange);

    // Lucide refresh after building
    initLucide();
  }

  /* ─── Scroll-to-top button ───────────────────────────── */
  function setupScrollToTop() {
    if ($('.ns-to-top')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ns-to-top';
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>';
    document.body.appendChild(btn);
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        btn.classList.toggle('is-visible', window.scrollY > 600);
        raf = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ─── Dynamic header (hide on scroll down, show on up) ─ */
  function setupDynamicHeader() {
    const header = $('.site-header');
    if (!header) return;
    let lastY = window.scrollY;
    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        header.classList.toggle('ns-scrolled', y > 8);
        // Only hide once we are well past header height, and ignore tiny jitter
        if (y > 200 && delta > 6) header.classList.add('ns-hidden');
        else if (delta < -6) header.classList.remove('ns-hidden');
        lastY = y;
        raf = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ─── Smooth anchor scroll with offset ────────────────── */
  function setupSmoothScroll() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      const target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      const headerH = ($('.site-header')?.offsetHeight || 64) + 12;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top, behavior: 'smooth' });
      // Optional: update hash without jumping
      try { history.pushState(null, '', id); } catch (_) {}
    });
  }

  /* ─── Active state for current page in any nav ────────── */
  function markActiveNav() {
    const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    $$('.desktop-nav a, .hdr-nav a, .footer-col a').forEach((a) => {
      const h = (a.getAttribute('href') || '').toLowerCase();
      if (h === current && !a.classList.contains('active')) a.classList.add('active');
    });
  }

  /* ─── Boot ────────────────────────────────────────────── */
  ready(() => {
    initLucide();
    injectFlag();
    setupMobileMenu();
    setupScrollToTop();
    setupDynamicHeader();
    setupSmoothScroll();
    markActiveNav();
    // Re-run Lucide once everything is wired
    setTimeout(initLucide, 50);
  });
})();
