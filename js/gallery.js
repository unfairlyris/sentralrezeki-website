/* =========================================================
   SENTRAL REZEKI — V29 PROJECT GALLERY
   Masonry gallery + accessible lightbox + per-photo share links.
   ========================================================= */
(() => {
  'use strict';

  const gallery = document.getElementById('projectGallery');
  const lightbox = document.getElementById('projectLightbox');
  if (!gallery || !lightbox) return;

  const items = Array.from(gallery.querySelectorAll('.project-gallery-item'));
  const image = document.getElementById('projectLightboxImage');
  const caption = document.getElementById('projectLightboxCaption');
  const currentLabel = document.getElementById('projectLightboxCurrent');
  const totalLabel = document.getElementById('projectLightboxTotal');
  const shell = lightbox.querySelector('.project-lightbox-shell');
  const toast = document.getElementById('galleryToast');
  let activeIndex = 0;
  let lastFocus = null;
  let touchStartX = 0;
  let toastTimer = 0;

  totalLabel.textContent = String(items.length);
  document.querySelectorAll('[data-gallery-count]').forEach((el) => { el.textContent = String(items.length); });

  const getData = (index) => {
    const item = items[index];
    const img = item?.querySelector('img');
    return item && img ? {
      id: `foto-${String(index + 1).padStart(2, '0')}`,
      full: img.dataset.full || img.src,
      alt: img.alt || `Foto proyek ${index + 1}`
    } : null;
  };

  const normalizeIndex = (index) => (index + items.length) % items.length;

  function setHashFor(index) {
    const url = new URL(location.href);
    url.hash = getData(index).id;
    history.replaceState(null, '', url);
  }

  function clearGalleryHash() {
    if (!/^#foto-\d{2}$/.test(location.hash)) return;
    const url = new URL(location.href);
    url.hash = '';
    history.replaceState(null, '', `${url.pathname}${url.search}`);
  }

  function preload(index) {
    const data = getData(normalizeIndex(index));
    if (!data) return;
    const preloader = new Image();
    preloader.src = data.full;
  }

  function render(index, updateHash = true) {
    activeIndex = normalizeIndex(index);
    const data = getData(activeIndex);
    if (!data) return;

    image.classList.add('is-loading');
    image.src = data.full;
    image.alt = data.alt;
    caption.textContent = data.alt;
    currentLabel.textContent = String(activeIndex + 1);
    if (updateHash) setHashFor(activeIndex);

    preload(activeIndex + 1);
    preload(activeIndex - 1);
  }

  image.addEventListener('load', () => image.classList.remove('is-loading'));

  function open(index, { updateHash = true } = {}) {
    lastFocus = document.activeElement;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gallery-open');
    render(index, updateHash);
    requestAnimationFrame(() => shell.focus());
  }

  function close({ restoreFocus = true, clearHash = true } = {}) {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gallery-open');
    if (clearHash) clearGalleryHash();
    if (restoreFocus && lastFocus && document.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  }

  function next() { render(activeIndex + 1); }
  function prev() { render(activeIndex - 1); }

  function showToast(message) {
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function copyText(text) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }

  async function share(index) {
    const data = getData(normalizeIndex(index));
    if (!data) return;
    const url = new URL(location.href);
    url.hash = data.id;
    const payload = {
      title: 'Galeri Proyek Sentral Rezeki',
      text: data.alt,
      url: url.href
    };

    if (navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    try {
      await copyText(url.href);
      showToast('Link foto berhasil disalin');
    } catch {
      showToast('Tidak dapat menyalin link');
    }
  }

  gallery.addEventListener('click', (event) => {
    const openButton = event.target.closest('[data-gallery-open]');
    if (openButton) {
      open(Number(openButton.dataset.galleryOpen));
      return;
    }
    const shareButton = event.target.closest('[data-gallery-share]');
    if (shareButton) share(Number(shareButton.dataset.galleryShare));
  });

  lightbox.querySelectorAll('[data-gallery-close]').forEach((button) => button.addEventListener('click', () => close()));
  lightbox.querySelector('[data-gallery-prev]')?.addEventListener('click', prev);
  lightbox.querySelector('[data-gallery-next]')?.addEventListener('click', next);
  lightbox.querySelector('[data-gallery-share-active]')?.addEventListener('click', () => share(activeIndex));

  lightbox.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0]?.clientX || 0;
  }, { passive: true });

  lightbox.addEventListener('touchend', (event) => {
    const endX = event.changedTouches[0]?.clientX || 0;
    const delta = endX - touchStartX;
    if (Math.abs(delta) < 55) return;
    delta < 0 ? next() : prev();
  }, { passive: true });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('open')) return;
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowRight') next();
    else if (event.key === 'ArrowLeft') prev();
    else if (event.key === 'Tab') {
      const focusable = Array.from(lightbox.querySelectorAll('button,[href],[tabindex]:not([tabindex="-1"])'))
        .filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });

  function openFromHash() {
    const match = location.hash.match(/^#foto-(\d{2})$/);
    if (!match) return;
    const index = Number(match[1]) - 1;
    if (index >= 0 && index < items.length) open(index, { updateHash: false });
  }

  addEventListener('hashchange', () => {
    if (/^#foto-\d{2}$/.test(location.hash)) openFromHash();
    else if (lightbox.classList.contains('open')) close({ restoreFocus: false, clearHash: false });
  });


  // V29: visible project-type filters. Filtering does not alter the lightbox source order.
  const filterButtons = Array.from(document.querySelectorAll('[data-project-filter]'));
  if (filterButtons.length) {
    filterButtons.forEach((button) => button.addEventListener('click', () => {
      const category = button.dataset.projectFilter || '';
      filterButtons.forEach((b) => {
        const active = b === button;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      let visible = 0;
      items.forEach((item) => {
        const show = !category || item.dataset.projectCategory === category;
        item.hidden = !show;
        if (show) visible += 1;
      });
      document.querySelectorAll('[data-gallery-count]').forEach((el) => { el.textContent = String(visible); });
    }));
  }

  openFromHash();
})();
