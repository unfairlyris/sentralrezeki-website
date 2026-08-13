/* =========================================================
   SENTRAL REZEKI HARDWARE — V12
   Self-contained premium motion. No external CDN required.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const qs = new URLSearchParams(location.search);
  const forceMotion = qs.get('motion') === 'force';
  const motionOff = qs.get('motion') === 'off';
  const reduceMotion = !forceMotion && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // V11: reveal motion still runs in reduced-motion environments as a short fade only.
  // Smooth/inertial scrolling remains disabled there.
  const motionOK = !motionOff;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const expoOut = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

  /* ---------------- Smooth desktop wheel ---------------- */
  class SmoothScroll {
    constructor() {
      this.enabled = false;
      this.current = scrollY;
      this.target = scrollY;
      this.raf = 0;
      this.inertia = false;
      this.tween = false;
      this.selfWrite = false;

      // Always register the listeners. The previous pointer:fine gate could report
      // false on some Windows laptops / touch-capable PCs and silently disable
      // desktop smooth motion. V11 keys desktop scrolling to viewport + wheel input.
      addEventListener('wheel', (e) => this.onWheel(e), { passive:false });
      addEventListener('scroll', () => this.onNativeScroll(), { passive:true });
      addEventListener('keydown', (e) => {
        if (['PageDown','PageUp','Home','End','ArrowDown','ArrowUp',' '].includes(e.key)) this.cancel();
      }, { passive:true });
      addEventListener('mousedown', (e) => {
        if (e.clientX >= document.documentElement.clientWidth - 24) this.cancel();
      }, { passive:true });
      addEventListener('resize', () => this.syncMode(), { passive:true });
      this.syncMode();
    }

    syncMode() {
      const next = motionOK && !reduceMotion && innerWidth > 960;
      if (this.enabled && !next) this.cancel();
      this.enabled = next;
      this.current = this.target = scrollY;
      root.dataset.scrollEngine = this.enabled ? 'sr-smooth' : (reduceMotion ? 'reduced' : 'native');
    }

    max() { return Math.max(0, document.documentElement.scrollHeight - innerHeight); }

    nativeArea(e) {
      if (e.ctrlKey || e.metaKey) return true;
      const el = e.target instanceof Element ? e.target : null;
      return !!el?.closest('textarea,select,[data-native-scroll],.nav-links.open,.wa-modal-card');
    }

    delta(e) {
      let d = e.deltaY;
      if (e.deltaMode === 1) d *= 18;
      if (e.deltaMode === 2) d *= innerHeight;
      return d;
    }

    onWheel(e) {
      if (!this.enabled || this.nativeArea(e)) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      this.cancelTween();
      if (!this.inertia) this.current = this.target = scrollY;
      const raw = this.delta(e);
      const step = clamp(raw, -520, 520);
      const multiplier = Math.abs(raw) < 50 ? 1.15 : .92;
      this.target = clamp(this.target + step * multiplier, 0, this.max());
      this.startInertia();
    }

    write(y) {
      this.selfWrite = true;
      scrollTo(0, y);
      requestAnimationFrame(() => { this.selfWrite = false; });
    }

    startInertia() {
      if (this.inertia) return;
      this.inertia = true;
      const tick = () => {
        if (!this.inertia) return;
        const diff = this.target - this.current;
        this.current += diff * .105;
        if (Math.abs(diff) < .35) {
          this.current = this.target;
          this.write(this.current);
          this.inertia = false;
          this.raf = 0;
          return;
        }
        this.write(this.current);
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }

    onNativeScroll() {
      if (this.selfWrite || this.inertia || this.tween) return;
      this.current = this.target = scrollY;
    }

    cancelInertia() {
      this.inertia = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.current = this.target = scrollY;
    }

    cancelTween() {
      this.tween = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    }

    cancel() { this.cancelInertia(); this.cancelTween(); }
    stop() { this.cancel(); }
    start() { this.current = this.target = scrollY; }

    to(y, { duration=1000, immediate=false }={}) {
      const end = clamp(y, 0, this.max());
      this.cancel();
      if (!this.enabled || immediate || !motionOK) {
        const behavior = !immediate && motionOK && !reduceMotion ? 'smooth' : 'auto';
        scrollTo({ top:end, left:0, behavior });
        this.current = this.target = end;
        return;
      }
      const start = scrollY;
      const distance = end - start;
      const started = performance.now();
      this.tween = true;
      const tick = (now) => {
        if (!this.tween) return;
        const t = clamp((now - started) / duration, 0, 1);
        const value = start + distance * expoOut(t);
        this.current = value;
        this.target = end;
        this.write(value);
        if (t < 1) this.raf = requestAnimationFrame(tick);
        else {
          this.tween = false;
          this.raf = 0;
          this.current = this.target = end;
        }
      };
      this.raf = requestAnimationFrame(tick);
    }
  }

  const smooth = new SmoothScroll();
  const headerOffset = () => (document.querySelector('.site-header')?.offsetHeight || 86) + 18;

  /* ---------------- Navigation ---------------- */
  const menuBtn = document.querySelector('.menu-btn');
  const navLinks = document.querySelector('.nav-links');
  function setMenuOpen(open) {
    if (!menuBtn || !navLinks) return;
    navLinks.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    if (open) smooth.stop(); else if (!document.body.classList.contains('modal-open')) smooth.start();
  }
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => setMenuOpen(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenuOpen(false)));
    addEventListener('resize', () => { if (innerWidth > 960) setMenuOpen(false); }, { passive:true });
  }

  /* ---------------- Anchor smooth scroll ---------------- */
  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    const link = el?.closest('a[href*="#"]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    const here = new URL(location.href);
    if (url.origin !== here.origin || url.pathname !== here.pathname || !url.hash) return;
    const target = document.querySelector(url.hash);
    if (!target) return;
    e.preventDefault();
    setMenuOpen(false);
    const y = target.getBoundingClientRect().top + scrollY - headerOffset();
    smooth.to(y, { duration:1050 });
    history.pushState(null, '', url.hash);
  });
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) requestAnimationFrame(() => smooth.to(target.getBoundingClientRect().top + scrollY - headerOffset(), { immediate:true }));
  }

  /* ---------------- Sticky header progress ---------------- */
  function initScrollChrome() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const progress = document.createElement('span');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden','true');
    header.appendChild(progress);
    let ticking = false;
    const render = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      progress.style.transform = `scaleX(${clamp(scrollY / max, 0, 1)})`;
      header.classList.toggle('is-scrolled', scrollY > 16);
      ticking = false;
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };
    addEventListener('scroll', request, { passive:true });
    addEventListener('resize', request, { passive:true });
    render();
  }

  /* ---------------- Premium reveal system ---------------- */
  function initMotion() {
    if (!motionOK || !('animate' in Element.prototype)) {
      root.dataset.motionEngine = motionOff ? 'off' : 'static';
      return;
    }
    root.dataset.motionEngine = reduceMotion ? 'waapi-reduced' : 'waapi';
    const mobile = matchMedia('(max-width:720px)').matches;
    const defaultY = reduceMotion ? 0 : (mobile ? 24 : 38);
    const groups = [];
    const claimed = new WeakSet();

    function add(trigger, items, options={}, immediate=false) {
      const unique = items.filter(Boolean).filter(el => !claimed.has(el));
      if (!unique.length) return;
      unique.forEach(el => claimed.add(el));
      groups.push({ trigger:trigger || unique[0], items:unique, options, immediate, played:false });
    }

    add(document.querySelector('.site-header'), Array.from(document.querySelectorAll('.site-header .brand-logo,.site-header .nav-links>a,.site-header .nav-cta,.site-header .menu-btn')), {y:-12,duration:720,stagger:40,delay:30}, true);

    const hero = document.querySelector('.hero');
    if (hero) {
      add(hero, [hero.querySelector('.hero-media')], {y:22,scale:.992,duration:1050,delay:90}, true);
      add(hero, [hero.querySelector('.hero-copy .eyebrow'),hero.querySelector('.hero-copy .h1'),hero.querySelector('.hero-copy>p'),hero.querySelector('.hero-copy .btn-row'),hero.querySelector('.hero-copy .hero-note')], {y:mobile?28:46,duration:1020,stagger:85,delay:180}, true);
    }

    const pageHero = document.querySelector('.page-hero');
    if (pageHero) add(pageHero, Array.from(pageHero.querySelectorAll('.eyebrow,.display,.lead,.service-tags')), {y:mobile?24:40,duration:980,stagger:75,delay:80}, true);
    const pageCover = document.querySelector('.page-cover');
    if (pageCover) add(pageCover,[pageCover],{y:22,scale:.994,duration:1080,delay:160},true);

    document.querySelectorAll('.statement').forEach(s => add(s,[s.querySelector('.eyebrow'),s.querySelector('.big-copy')],{stagger:95}));
    document.querySelectorAll('.section-head,.guarantee-head').forEach(s => add(s,Array.from(s.querySelectorAll('.eyebrow,.h2,.lead,.kicker')),{stagger:72}));
    document.querySelectorAll('.service-grid').forEach(g => add(g,Array.from(g.children),{y:34,scale:.987,stagger:95,duration:980}));
    document.querySelectorAll('.category-chips').forEach(g => add(g,Array.from(g.children),{y:18,stagger:40,duration:760}));
    document.querySelectorAll('.process-grid').forEach(g => add(g,Array.from(g.children),{y:30,stagger:75,duration:880}));
    document.querySelectorAll('.vm-grid').forEach(g => add(g,Array.from(g.children),{y:30,scale:.99,stagger:85}));
    document.querySelectorAll('.two-col').forEach(s => add(s,Array.from(s.children),{y:34,stagger:100}));
    document.querySelectorAll('.quote-banner').forEach(s => add(s,Array.from(s.querySelectorAll('p')),{y:34}));
    document.querySelectorAll('.product-row').forEach(r => add(r,[r.querySelector('img'),r.querySelector('.product-title'),r.querySelector('.product-desc')],{y:28,stagger:80,duration:900}));
    document.querySelectorAll('.project-grid').forEach(g => add(g,Array.from(g.children),{y:36,scale:.992,stagger:90,duration:950}));
    document.querySelectorAll('.cta-box').forEach(s => add(s,Array.from(s.children),{y:30,stagger:85}));
    document.querySelectorAll('.contact-wrap').forEach(w => add(w,Array.from(w.children),{y:34,stagger:110,duration:980}));
    document.querySelectorAll('.footer-grid').forEach(g => add(g,Array.from(g.children),{y:24,stagger:65,duration:820}));
    const fb = document.querySelector('.footer-bottom'); if (fb) add(fb,[fb],{y:16,duration:720});

    document.querySelectorAll('.reveal').forEach(el => {
      if (claimed.has(el)) return;
      if (Array.from(el.querySelectorAll('*')).some(c => claimed.has(c))) return;
      add(el,[el],{y:30,duration:900});
    });
    const wa = document.querySelector('.wa-float'); if (wa) add(wa,[wa],{y:14,scale:.94,duration:720,delay:680},true);

    function prepare(group) {
      const y = reduceMotion ? 0 : (group.options.y ?? defaultY);
      const scale = reduceMotion ? 1 : (group.options.scale ?? 1);
      group.items.forEach(el => {
        el.classList.add('sr-motion-item');
        el.style.opacity='0';
        el.style.visibility='hidden';
        el.style.transform=`translate3d(0,${y}px,0) scale(${scale})`;
      });
    }

    function play(group) {
      if (group.played) return;
      group.played=true;
      const y=reduceMotion ? 0 : (group.options.y ?? defaultY);
      const scale=reduceMotion ? 1 : (group.options.scale ?? 1);
      const duration=reduceMotion ? 240 : (group.options.duration ?? 930);
      const stagger=reduceMotion ? 22 : (group.options.stagger ?? 78);
      const delay=reduceMotion ? Math.min(group.options.delay ?? 0, 80) : (group.options.delay ?? 0);
      group.items.forEach((el,i) => {
        const anim=el.animate([
          {opacity:0,visibility:'hidden',transform:`translate3d(0,${y}px,0) scale(${scale})`},
          {opacity:1,visibility:'visible',transform:'translate3d(0,0,0) scale(1)'}
        ],{duration,delay:delay+i*stagger,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
        anim.addEventListener('finish',() => {
          el.style.opacity=''; el.style.visibility=''; el.style.transform=''; el.classList.remove('sr-motion-item'); anim.cancel();
        },{once:true});
      });
    }

    groups.forEach(prepare);
    groups.filter(g => g.immediate).forEach(g => requestAnimationFrame(() => play(g)));
    const scrollGroups=groups.filter(g => !g.immediate);
    if (!('IntersectionObserver' in window)) { scrollGroups.forEach(play); return; }
    const map=new Map();
    scrollGroups.forEach(g => { const list=map.get(g.trigger)||[]; list.push(g); map.set(g.trigger,list); });
    const observer=new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      (map.get(entry.target)||[]).forEach(play);
      observer.unobserve(entry.target);
    }),{threshold:.08,rootMargin:'0px 0px -9% 0px'});
    map.forEach((_,trigger) => observer.observe(trigger));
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
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      update();
    }, { threshold:.01, rootMargin:'-4% 0px -4% 0px' });
    blockers.forEach(el => observer.observe(el));
    if (mq.addEventListener) mq.addEventListener('change', update);
    else mq.addListener(update);
    update();
  }

  /* ---------------- WhatsApp picker ---------------- */
  const modal=document.getElementById('waModal');
  let pendingMessage='Halo SR Hardware, saya ingin bertanya.';
  let lastFocus=null;
  const focusables=() => modal ? Array.from(modal.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled && el.getAttribute('aria-hidden')!=='true') : [];

  function openPicker(message) {
    pendingMessage=message || pendingMessage;
    if (!modal) return;
    lastFocus=document.activeElement;
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.classList.add('modal-open'); smooth.stop();
    requestAnimationFrame(() => {
      const card=modal.querySelector('.wa-modal-card');
      if (motionOK && card?.animate) {
        const fromTransform = reduceMotion ? 'none' : 'translate3d(0,18px,0) scale(.985)';
        card.animate([{opacity:0,transform:fromTransform},{opacity:1,transform:'none'}],{duration:reduceMotion?220:420,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
      }
      (modal.querySelector('.wa-close') || focusables()[0])?.focus();
    });
  }
  function closePicker({restoreFocus=true}={}) {
    if (!modal) return;
    modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.classList.remove('modal-open');
    if (!document.body.classList.contains('nav-open')) smooth.start();
    if (restoreFocus && lastFocus && document.contains(lastFocus)) lastFocus.focus();
    lastFocus=null;
  }
  function openWA(number,message) { window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`,'_blank','noopener'); }
  document.querySelectorAll('.js-wa').forEach(btn => btn.addEventListener('click',e => {e.preventDefault();openPicker(btn.dataset.waMessage);}));
  document.querySelectorAll('[data-wa-close]').forEach(el => el.addEventListener('click',() => closePicker()));
  document.querySelectorAll('[data-wa-admin]').forEach(btn => btn.addEventListener('click',() => {openWA(btn.dataset.waAdmin,pendingMessage);closePicker({restoreFocus:false});}));
  document.addEventListener('keydown',e => {
    if (e.key==='Escape') { setMenuOpen(false); if (modal?.classList.contains('open')) closePicker(); return; }
    if (e.key==='Tab' && modal?.classList.contains('open')) {
      const list=focusables(); if (!list.length) return; const first=list[0],last=list[list.length-1];
      if (e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus();}
      else if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus();}
    }
  });
  const form=document.querySelector('#contactForm');
  if (form) form.addEventListener('submit',e => {
    e.preventDefault(); const d=new FormData(form);
    openPicker(`Halo SR Hardware, saya ingin mengirim inquiry.\n\nNama: ${d.get('name')}\nNo. WhatsApp: ${d.get('phone')}\nKebutuhan: ${d.get('need')}\n\nDetail:\n${d.get('message')}`);
  });

  initWaClearance();
  initScrollChrome();
  initMotion();
})();
