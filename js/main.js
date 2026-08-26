/* =========================================================
   SENTRAL REZEKI HARDWARE — V16
   One motion language only: Smooth Fade-Up Reveal.
   Primary engine: GSAP + ScrollTrigger.
   Fallback: Web Animations API + IntersectionObserver.
   Native browser scrolling is preserved.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const qs = new URLSearchParams(location.search);
  const forceMotion = qs.get('motion') === 'force';
  const motionOff = qs.get('motion') === 'off';
  const reduceMotion = !forceMotion && !motionOff && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionOK = !motionOff;
  const REVEAL = Object.freeze(reduceMotion
    ? { y: 0, duration: 0.3, stagger: 0.035, start: 'top 92%' }
    : { y: 30, duration: 0.9, stagger: 0.1, start: 'top 88%' }
  );
  const GSAP_CDN = 'https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js';
  const SCROLLTRIGGER_CDN = 'https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js';
  root.dataset.motionPreference = motionOff ? 'off' : (reduceMotion ? 'reduced' : 'full');

  /* ---------------- Navigation ---------------- */
  const menuBtn = document.querySelector('.menu-btn');
  const navLinks = document.querySelector('.nav-links');

  function setMenuOpen(open) {
    if (!menuBtn || !navLinks) return;
    navLinks.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => setMenuOpen(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenuOpen(false)));
    addEventListener('resize', () => {
      if (innerWidth > 960) setMenuOpen(false);
    }, { passive: true });
  }

  /* ---------------- Native anchor scrolling ---------------- */
  document.addEventListener('click', (event) => {
    const el = event.target instanceof Element ? event.target : null;
    const link = el?.closest('a[href*="#"]');
    if (!link) return;

    const url = new URL(link.href, location.href);
    const here = new URL(location.href);
    if (url.origin !== here.origin || url.pathname !== here.pathname || !url.hash) return;

    const target = document.querySelector(url.hash);
    if (!target) return;

    event.preventDefault();
    setMenuOpen(false);
    target.scrollIntoView({ behavior: motionOK && !reduceMotion ? 'smooth' : 'auto', block: 'start' });
    history.pushState(null, '', url.hash);
  });

  /* ---------------- Reveal map ---------------- */
  function collectRevealGroups() {
    const groups = [];
    const claimed = new WeakSet();

    const add = (trigger, items, immediate = false) => {
      const unique = items.filter(Boolean).filter((item) => !claimed.has(item));
      if (!unique.length) return;
      unique.forEach((item) => claimed.add(item));
      groups.push({ trigger: trigger || unique[0], items: unique, immediate, played: false });
    };

    const hero = document.querySelector('.hero');
    if (hero) {
      add(hero, [
        hero.querySelector('.hero-media'),
        hero.querySelector('.hero-copy .eyebrow'),
        hero.querySelector('.hero-copy .h1'),
        hero.querySelector('.hero-copy > p'),
        hero.querySelector('.hero-copy .btn-row'),
        hero.querySelector('.hero-copy .hero-note')
      ], true);
    }

    const pageHero = document.querySelector('.page-hero');
    if (pageHero) {
      add(pageHero, Array.from(pageHero.querySelectorAll('.eyebrow,.display,.lead,.service-tags')), true);
    }

    const pageCover = document.querySelector('.page-cover');
    if (pageCover) add(pageCover, [pageCover]);

    document.querySelectorAll('.statement').forEach((section) =>
      add(section, [section.querySelector('.eyebrow'), section.querySelector('.big-copy')])
    );

    document.querySelectorAll('.section-head,.guarantee-head').forEach((section) =>
      add(section, Array.from(section.children))
    );

    document.querySelectorAll('.service-grid,.process-grid,.vm-grid,.project-grid,.project-masonry,.footer-grid').forEach((grid) =>
      add(grid, Array.from(grid.children))
    );

    document.querySelectorAll('.category-chips').forEach((grid) => add(grid, Array.from(grid.children)));
    document.querySelectorAll('.two-col').forEach((section) => add(section, Array.from(section.children)));
    document.querySelectorAll('.quote-banner').forEach((section) => add(section, Array.from(section.children)));

    document.querySelectorAll('.product-row').forEach((row) =>
      add(row, [row.querySelector('img'), row.querySelector('.product-title'), row.querySelector('.product-desc')])
    );

    document.querySelectorAll('.cta-box,.contact-wrap').forEach((section) => add(section, Array.from(section.children)));

    const footerBottom = document.querySelector('.footer-bottom');
    if (footerBottom) add(footerBottom, [footerBottom]);

    document.querySelectorAll('.reveal').forEach((item) => {
      if (claimed.has(item)) return;
      const containsClaimedChild = Array.from(item.querySelectorAll('*')).some((child) => claimed.has(child));
      if (containsClaimedChild) return;
      add(item, [item]);
    });

    return groups;
  }

  function clearRevealStyles(items) {
    items.forEach((item) => {
      item.style.removeProperty('opacity');
      item.style.removeProperty('visibility');
      item.style.removeProperty('transform');
      item.style.removeProperty('will-change');
    });
  }

  /* ---------------- GSAP + ScrollTrigger ---------------- */
  function initGsapMotion(groups) {
    if (!window.gsap || !window.ScrollTrigger) return false;

    gsap.registerPlugin(ScrollTrigger);
    root.dataset.motionEngine = reduceMotion ? 'gsap-scrolltrigger-reduced' : 'gsap-scrolltrigger';

    groups.forEach((group) => {
      gsap.set(group.items, {
        autoAlpha: 0,
        y: REVEAL.y,
        force3D: true,
        willChange: 'transform,opacity'
      });

      const tween = gsap.to(group.items, {
        autoAlpha: 1,
        y: 0,
        duration: REVEAL.duration,
        ease: 'power3.out',
        stagger: REVEAL.stagger,
        paused: !group.immediate,
        clearProps: 'transform,opacity,visibility,willChange',
        onStart: () => { group.played = true; },
        onComplete: () => clearRevealStyles(group.items)
      });
      group.tween = tween;

      if (group.immediate) {
        requestAnimationFrame(() => tween.play());
      } else {
        ScrollTrigger.create({
          trigger: group.trigger,
          start: REVEAL.start,
          once: true,
          animation: tween,
          toggleActions: 'play none none none'
        });
      }
    });

    // Browser-level safety net: if ScrollTrigger fails to fire for any reason,
    // IntersectionObserver plays the exact same GSAP tween once.
    if ('IntersectionObserver' in window) {
      const byTrigger = new Map();
      groups.filter((group) => !group.immediate).forEach((group) => {
        const list = byTrigger.get(group.trigger) || [];
        list.push(group);
        byTrigger.set(group.trigger, list);
      });

      const safetyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const pending = byTrigger.get(entry.target) || [];
          setTimeout(() => {
            pending.forEach((group) => {
              if (!group.played && group.tween) group.tween.play();
            });
          }, 140);
          safetyObserver.unobserve(entry.target);
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -8% 0px' });

      byTrigger.forEach((_, trigger) => safetyObserver.observe(trigger));
    }

    requestAnimationFrame(() => ScrollTrigger.refresh());
    addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    return true;
  }

  /* ---------------- Dependency-safe fallback ---------------- */
  function initFallbackMotion(groups) {
    if (!('animate' in Element.prototype)) {
      root.dataset.motionEngine = 'static-fallback';
      clearRevealStyles(groups.flatMap((group) => group.items));
      return;
    }

    root.dataset.motionEngine = reduceMotion ? 'waapi-reduced-fallback' : 'waapi-fallback';

    const prepare = (group) => {
      group.items.forEach((item) => {
        item.style.opacity = '0';
        item.style.visibility = 'hidden';
        item.style.transform = `translate3d(0,${REVEAL.y}px,0)`;
        item.style.willChange = 'transform,opacity';
      });
    };

    const play = (group) => {
      if (group.played) return;
      group.played = true;

      group.items.forEach((item, index) => {
        const animation = item.animate([
          { opacity: 0, visibility: 'hidden', transform: `translate3d(0,${REVEAL.y}px,0)` },
          { opacity: 1, visibility: 'visible', transform: 'translate3d(0,0,0)' }
        ], {
          duration: REVEAL.duration * 1000,
          delay: index * REVEAL.stagger * 1000,
          easing: 'cubic-bezier(.22,1,.36,1)',
          fill: 'both'
        });

        animation.addEventListener('finish', () => {
          clearRevealStyles([item]);
          animation.cancel();
        }, { once: true });
      });
    };

    groups.forEach(prepare);
    groups.filter((group) => group.immediate).forEach((group) => requestAnimationFrame(() => play(group)));

    const scrollGroups = groups.filter((group) => !group.immediate);
    if (!('IntersectionObserver' in window)) {
      scrollGroups.forEach(play);
      return;
    }

    const byTrigger = new Map();
    scrollGroups.forEach((group) => {
      const list = byTrigger.get(group.trigger) || [];
      list.push(group);
      byTrigger.set(group.trigger, list);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (byTrigger.get(entry.target) || []).forEach(play);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -10% 0px' });

    byTrigger.forEach((_, trigger) => observer.observe(trigger));
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const found = Array.from(document.scripts).find((script) => script.src === src);
      if (found) {
        if (found.dataset.loaded === 'true') return resolve();
        found.addEventListener('load', resolve, { once: true });
        found.addEventListener('error', reject, { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.dataset.motionDependency = 'true';
      script.addEventListener('load', () => {
        script.dataset.loaded = 'true';
        resolve();
      }, { once: true });
      script.addEventListener('error', reject, { once: true });
      document.head.appendChild(script);
    });
  }

  async function ensureGsapWithin(timeoutMs = 900) {
    if (window.gsap && window.ScrollTrigger) return true;

    const dependencyLoad = (async () => {
      if (!window.gsap) await loadScript(GSAP_CDN);
      if (!window.ScrollTrigger) await loadScript(SCROLLTRIGGER_CDN);
      return Boolean(window.gsap && window.ScrollTrigger);
    })().catch(() => false);

    const timeout = new Promise((resolve) => setTimeout(() => resolve(false), timeoutMs));
    return Promise.race([dependencyLoad, timeout]);
  }

  async function initMotion() {
    const groups = collectRevealGroups();

    if (!motionOK) {
      root.dataset.motionEngine = 'off';
      clearRevealStyles(groups.flatMap((group) => group.items));
      return;
    }

    const gsapReady = await ensureGsapWithin();
    if (gsapReady && initGsapMotion(groups)) return;

    // CDN blocked/slow/offline: never sacrifice the reveal.
    initFallbackMotion(groups);
  }

  /* ---------------- Mobile WhatsApp clearance ---------------- */
  function initWaClearance() {
    const float = document.querySelector('.wa-float');
    if (!float || !('IntersectionObserver' in window)) return;

    const mq = matchMedia('(max-width:720px)');
    const blockers = Array.from(document.querySelectorAll('.js-wa:not(.wa-float), .contact-form, .footer'));
    if (!blockers.length) return;

    const visible = new Set();
    const update = () => float.classList.toggle('wa-clearance-hidden', mq.matches && visible.size > 0);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      update();
    }, { threshold: 0.01, rootMargin: '-4% 0px -4% 0px' });

    blockers.forEach((el) => observer.observe(el));
    if (mq.addEventListener) mq.addEventListener('change', update);
    else mq.addListener(update);
    update();
  }

  /* ---------------- WhatsApp picker ---------------- */
  const modal = document.getElementById('waModal');
  let pendingMessage = 'Halo Sentral Rezeki, saya ingin bertanya.';
  let lastFocus = null;

  const focusables = () => modal
    ? Array.from(modal.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'))
      .filter((el) => !el.disabled && el.getAttribute('aria-hidden') !== 'true')
    : [];

  function animateModalCard() {
    const card = modal?.querySelector('.wa-modal-card');
    if (!card || !motionOK) return;

    if (window.gsap) {
      gsap.fromTo(card,
        { autoAlpha: 0, y: REVEAL.y },
        { autoAlpha: 1, y: 0, duration: REVEAL.duration, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }
      );
      return;
    }

    if (card.animate) {
      card.animate([
        { opacity: 0, transform: `translate3d(0,${REVEAL.y}px,0)` },
        { opacity: 1, transform: 'translate3d(0,0,0)' }
      ], { duration: REVEAL.duration * 1000, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  }

  function openPicker(message) {
    pendingMessage = message || pendingMessage;
    if (!modal) return;

    lastFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    requestAnimationFrame(() => {
      animateModalCard();
      (modal.querySelector('.wa-close') || focusables()[0])?.focus();
    });
  }

  function closePicker({ restoreFocus = true } = {}) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (restoreFocus && lastFocus && document.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  }

  function openWA(number, message) {
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  }

  document.querySelectorAll('.js-wa').forEach((btn) => btn.addEventListener('click', (event) => {
    event.preventDefault();
    openWA('628111017471', btn.dataset.waMessage || pendingMessage);
  }));

  document.querySelectorAll('[data-wa-close]').forEach((el) => el.addEventListener('click', () => closePicker()));
  document.querySelectorAll('[data-wa-admin]').forEach((btn) => btn.addEventListener('click', () => {
    openWA(btn.dataset.waAdmin, pendingMessage);
    closePicker({ restoreFocus: false });
  }));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
      if (modal?.classList.contains('open')) closePicker();
      return;
    }

    if (event.key === 'Tab' && modal?.classList.contains('open')) {
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  const form = document.querySelector('#contactForm');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      openWA('628111017471', `Halo Sentral Rezeki, saya ingin mengirim permintaan.\n\nNama: ${data.get('name')}\nKebutuhan: ${data.get('need')}\n\nDetail:\n${data.get('message')}`);
    });
  }

  /* V7.11: keep local folder navigation functional while preserving clean production URL */
  if ((location.protocol === 'http:' || location.protocol === 'https:') && /\/panduan\/index\.html$/.test(location.pathname)) {
    history.replaceState(null, '', location.pathname.replace(/index\.html$/, '') + location.search + location.hash);
  }

  initWaClearance();
  initMotion();
})();
