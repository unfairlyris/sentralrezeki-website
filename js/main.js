const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');

if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', navLinks.classList.contains('open'));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

/* =========================================================
   SR HARDWARE — SMOOTH FADE-UP REVEAL
   One motion language for the entire site:
   opacity 0 + translateY(30px) -> opacity 1 + translateY(0)

   Primary engine : GSAP + ScrollTrigger
   Safety fallback: IntersectionObserver + Web Animations API
   ========================================================= */
(function initSmoothFadeUpReveal() {
  const params = new URLSearchParams(window.location.search);
  const forceMotion = params.get('motion') === 'force';
  const reduceMotion = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DURATION_MS = 900;
  const DURATION_S = 0.9;
  const Y = 30;
  const STAGGER_MS = 100;
  const STAGGER_S = 0.1;
  const EASE_GSAP = 'power3.out';
  const EASE_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const START = 'top 88%';

  if (reduceMotion) {
    document.documentElement.dataset.motionEngine = 'reduced';
    document.querySelectorAll('.sr-motion-item').forEach((el) => el.classList.remove('sr-motion-item'));
    return;
  }

  const groups = [];
  const claimed = new WeakSet();

  const unique = (items) => Array.from(new Set(items.filter(Boolean))).filter((el) => !claimed.has(el));
  const claim = (items) => {
    const targets = unique(items);
    targets.forEach((el) => claimed.add(el));
    return targets;
  };

  const childrenMatching = (root, selectors) => {
    if (!root) return [];
    return selectors.flatMap((selector) => Array.from(root.querySelectorAll(selector)));
  };

  const addGroup = (trigger, items, options = {}) => {
    const targets = claim(items);
    if (!targets.length) return;
    groups.push({
      trigger: trigger || targets[0],
      targets,
      hero: Boolean(options.hero),
      stagger: options.stagger ?? STAGGER_S,
    });
  };

  /* Hero / page hero — reveal immediately on first paint. */
  const hero = document.querySelector('.hero');
  if (hero) {
    addGroup(hero, [
      hero.querySelector('.hero-media'),
      hero.querySelector('.hero-copy .eyebrow'),
      hero.querySelector('.hero-copy .h1'),
      hero.querySelector('.hero-copy > p'),
      hero.querySelector('.hero-copy .btn-row'),
      hero.querySelector('.hero-copy .hero-note'),
    ], { hero: true, stagger: 0.1 });
  }

  const pageHero = document.querySelector('.page-hero');
  if (pageHero) {
    addGroup(pageHero, [
      ...childrenMatching(pageHero, ['.eyebrow', '.display', '.lead', '.service-tags', '.page-cover']),
    ], { hero: true, stagger: 0.1 });
  }

  /* Reusable section heading/copy blocks. */
  document.querySelectorAll('.statement').forEach((section) => {
    addGroup(section, [section.querySelector('.eyebrow'), section.querySelector('.big-copy')]);
  });

  document.querySelectorAll('.section-head').forEach((section) => {
    addGroup(section, [
      ...childrenMatching(section, ['.eyebrow', '.h2', '.lead', '.kicker']),
    ]);
  });

  document.querySelectorAll('.guarantee-head').forEach((section) => {
    addGroup(section, childrenMatching(section, ['.eyebrow', '.h2', '.lead']));
  });

  /* Card grids — cards reveal with a small stagger. */
  document.querySelectorAll('.service-grid').forEach((grid) => {
    addGroup(grid, Array.from(grid.children), { stagger: 0.1 });
  });

  document.querySelectorAll('.category-chips').forEach((grid) => {
    addGroup(grid, Array.from(grid.children), { stagger: 0.08 });
  });

  document.querySelectorAll('.process-grid').forEach((grid) => {
    addGroup(grid, Array.from(grid.children), { stagger: 0.1 });
  });

  document.querySelectorAll('.vm-grid').forEach((grid) => {
    addGroup(grid, Array.from(grid.children), { stagger: 0.1 });
  });

  /* Product catalogue rows. */
  document.querySelectorAll('.product-row').forEach((row) => {
    addGroup(row, [row.querySelector('img'), row.querySelector('.product-title'), row.querySelector('.product-desc')], { stagger: 0.1 });
  });

  /* Portfolio cards. Two-at-a-time on desktop, one-at-a-time on mobile. */
  document.querySelectorAll('.project-grid').forEach((grid) => {
    const cards = Array.from(grid.children);
    const chunk = window.matchMedia('(max-width: 640px)').matches ? 1 : 2;
    for (let i = 0; i < cards.length; i += chunk) {
      const set = cards.slice(i, i + chunk);
      addGroup(set[0], set, { stagger: 0.1 });
    }
  });

  /* About / editorial content. */
  document.querySelectorAll('.two-col').forEach((section) => {
    addGroup(section, [
      ...childrenMatching(section, [':scope > div:first-child .eyebrow', ':scope > div:first-child .h2', '.copy > p']),
    ], { stagger: 0.1 });
  });

  document.querySelectorAll('.quote-banner').forEach((section) => {
    addGroup(section, Array.from(section.querySelectorAll('p')), { stagger: 0.1 });
  });

  /* CTA. */
  document.querySelectorAll('.cta-box').forEach((section) => {
    addGroup(section, [
      ...childrenMatching(section, ['.eyebrow', '.h2', 'p']),
      section.querySelector('.btn'),
    ], { stagger: 0.1 });
  });

  /* Contact. */
  document.querySelectorAll('.contact-wrap').forEach((wrap) => {
    const left = wrap.children[0];
    const form = wrap.querySelector('.contact-form');
    if (left) {
      addGroup(left, [left.querySelector('.contact-image'), ...Array.from(left.querySelectorAll('.contact-item'))], { stagger: 0.09 });
    }
    if (form) {
      addGroup(form, [
        form.querySelector('.eyebrow'),
        form.querySelector('.h2'),
        form.querySelector('.form-note'),
        ...Array.from(form.querySelectorAll('.field')),
        form.querySelector('.btn'),
      ], { stagger: 0.08 });
    }
  });

  /* Footer. */
  document.querySelectorAll('.footer').forEach((footer) => {
    addGroup(footer, Array.from(footer.querySelectorAll('.footer-grid > *')), { stagger: 0.1 });
    const bottom = footer.querySelector('.footer-bottom');
    if (bottom) addGroup(bottom, [bottom], { stagger: 0 });
  });

  /* Any legacy .reveal element not covered above still receives the same motion. */
  document.querySelectorAll('.reveal').forEach((el) => {
    if (!claimed.has(el) && !Array.from(el.querySelectorAll('*')).some((child) => claimed.has(child))) {
      addGroup(el, [el], { stagger: 0 });
    }
  });

  const allTargets = groups.flatMap((group) => group.targets);
  allTargets.forEach((el) => el.classList.add('sr-motion-item'));

  const showEverything = () => {
    allTargets.forEach((el) => {
      el.style.opacity = '';
      el.style.visibility = '';
      el.style.transform = '';
      el.style.willChange = '';
      el.classList.remove('sr-motion-item');
    });
  };

  /* Primary implementation: GSAP + ScrollTrigger. */
  if (window.gsap && window.ScrollTrigger) {
    document.documentElement.dataset.motionEngine = 'gsap';
    gsap.registerPlugin(ScrollTrigger);

    groups.forEach((group) => {
      gsap.set(group.targets, { autoAlpha: 0, y: Y, force3D: true });

      const vars = {
        autoAlpha: 1,
        y: 0,
        duration: DURATION_S,
        ease: EASE_GSAP,
        stagger: group.stagger,
        force3D: true,
        overwrite: 'auto',
        onComplete: () => {
          group.targets.forEach((el) => {
            el.classList.remove('sr-motion-item');
            el.style.willChange = '';
          });
        },
      };

      if (group.hero) {
        gsap.to(group.targets, { ...vars, delay: 0.08 });
      } else {
        gsap.to(group.targets, {
          ...vars,
          scrollTrigger: {
            trigger: group.trigger,
            start: START,
            once: true,
          },
        });
      }
    });

    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    return;
  }

  /*
    Safety fallback. The requested production engine is GSAP + ScrollTrigger,
    but this makes the reveal still visible when a browser/network blocks the CDN.
  */
  document.documentElement.dataset.motionEngine = 'fallback';

  const prepare = (targets) => {
    targets.forEach((el) => {
      el.style.opacity = '0';
      el.style.visibility = 'visible';
      el.style.transform = `translate3d(0, ${Y}px, 0)`;
      el.style.willChange = 'transform, opacity';
    });
  };

  const play = (group) => {
    group.targets.forEach((el, index) => {
      const delay = Math.round(index * group.stagger * 1000);
      const animation = el.animate(
        [
          { opacity: 0, transform: `translate3d(0, ${Y}px, 0)` },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: DURATION_MS,
          delay,
          easing: EASE_CSS,
          fill: 'forwards',
        }
      );
      animation.addEventListener('finish', () => {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0, 0)';
        el.style.willChange = '';
        el.classList.remove('sr-motion-item');
      }, { once: true });
    });
  };

  groups.forEach((group) => prepare(group.targets));

  groups.filter((group) => group.hero).forEach((group) => {
    window.setTimeout(() => play(group), 80);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const group = groups.find((item) => item.trigger === entry.target && !item.hero);
        if (group) play(group);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });

    groups.filter((group) => !group.hero).forEach((group) => observer.observe(group.trigger));
  } else {
    // Ancient-browser safety: never leave content invisible.
    showEverything();
  }
})();

const waModal = document.getElementById('waModal');
let pendingMessage = 'Halo SR Hardware, saya ingin bertanya.';

function openPicker(message) {
  pendingMessage = message || pendingMessage;
  if (!waModal) return;
  waModal.classList.add('open');
  waModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closePicker() {
  if (!waModal) return;
  waModal.classList.remove('open');
  waModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function openWhatsApp(number, message) {
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
}

document.querySelectorAll('.js-wa').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    openPicker(btn.dataset.waMessage);
  });
});

document.querySelectorAll('[data-wa-close]').forEach((el) => el.addEventListener('click', closePicker));
document.querySelectorAll('[data-wa-admin]').forEach((btn) => {
  btn.addEventListener('click', () => {
    openWhatsApp(btn.dataset.waAdmin, pendingMessage);
    closePicker();
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closePicker();
});

const contactForm = document.querySelector('#contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const message = `Halo SR Hardware, saya ingin mengirim inquiry.\n\nNama: ${data.get('name')}\nNo. WhatsApp: ${data.get('phone')}\nKebutuhan: ${data.get('need')}\n\nDetail:\n${data.get('message')}`;
    openPicker(message);
  });
}
