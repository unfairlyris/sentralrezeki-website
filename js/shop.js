(() => {
  'use strict';

  const catalog = window.SR_SHOP_CATALOG;
  if (!catalog || !Array.isArray(catalog.products)) return;

  const ROWS_PER_PAGE = 7;

  function getColumnsPerRow() {
    if (window.matchMedia('(max-width: 640px)').matches) return 2;
    if (window.matchMedia('(max-width: 900px)').matches) return 3;
    if (window.matchMedia('(max-width: 1120px)').matches) return 4;
    return 5;
  }

  function getPerPage() {
    return ROWS_PER_PAGE * getColumnsPerRow();
  }
  const FALLBACK_IMAGE = 'assets/images/sr-hardware-mark.png';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const grid = document.getElementById('shopGrid');
  const search = document.getElementById('shopSearch');
  const clearSearch = document.getElementById('shopSearchClear');
  const resultCount = document.getElementById('shopResultCount');
  const categoryFilter = document.getElementById('shopCategory');
  const pageSummary = document.getElementById('shopPageSummary');
  const pagination = document.getElementById('shopPagination');
  const empty = document.getElementById('shopEmpty');
  const totalBadge = document.getElementById('shopTotalBadge');
  const modal = document.getElementById('shopProductModal');
  const modalCard = modal?.querySelector('.shop-modal-card');
  const modalImage = document.getElementById('shopModalImage');
  const modalThumbs = document.getElementById('shopModalThumbs');
  const modalTitle = document.getElementById('shopModalTitle');
  const modalCategory = document.getElementById('shopModalCategory');
  const modalSku = document.getElementById('shopModalSku');
  const modalDescription = document.getElementById('shopModalDescription');
  const modalShare = document.getElementById('shopModalShare');
  const modalWhatsapp = document.getElementById('shopModalWhatsapp');
  const modalImageCounter = document.getElementById('shopModalImageCounter');
  const toast = document.getElementById('shopToast');
  const waBridge = document.getElementById('shopWaBridge');

  if (!grid || !search || !pagination || !modal) return;

  const normalize = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('id-ID');

  const products = catalog.products.map((product) => ({
    ...product,
    _search: normalize([
      product.name,
      product.sku,
      product.category,
      product.categoryPath,
      product.catalogCategory,
      product.description,
      product.seoAliases,
      product.seoCustomerAliases,
      product.seoKeywords,
      product.seoTransactionKeywords,
      product.seoProjectKeywords,
      product.seoLocations,
      product.seoCategory,
      product.id
    ].join(' '))
  }));

  const productById = new Map(products.map((product) => [String(product.id), product]));

  const params = new URLSearchParams(location.search);
  const state = {
    query: params.get('q') || params.get('search') || '',
    page: Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1),
    category: params.get('kategori') || '',
    selected: null,
    selectedImage: 0,
    returnFocus: null
  };

  function escapeHTML(value) {
    return String(value || '').replace(/[&<>'"]/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[char]));
  }

  function getFiltered() {
    const terms = normalize(state.query).trim().split(/\s+/).filter(Boolean);
    return products.filter((product) => {
      const matchesTerms = !terms.length || terms.every((term) => product._search.includes(term));
      const matchesCategory = !state.category || product.catalogCategory === state.category;
      return matchesTerms && matchesCategory;
    });
  }

  function updateURL({ includeProduct = true, replace = true } = {}) {
    const url = new URL(location.href);
    if (state.query.trim()) url.searchParams.set('q', state.query.trim());
    else url.searchParams.delete('q');

    if (state.category) url.searchParams.set('kategori', state.category);
    else url.searchParams.delete('kategori');

    if (state.page > 1) url.searchParams.set('page', String(state.page));
    else url.searchParams.delete('page');

    if (includeProduct && state.selected) url.searchParams.set('product', String(state.selected.id));
    else url.searchParams.delete('product');

    const method = replace ? 'replaceState' : 'pushState';
    history[method](null, '', url.pathname + url.search + url.hash);
  }

  function cardTemplate(product) {
    const category = product.catalogCategory || product.seoCategory || product.category || 'Hardware';
    const cover = product.cover || FALLBACK_IMAGE;
    const sku = product.sku ? `<span class="shop-card-sku">SKU ${escapeHTML(product.sku)}</span>` : '';
    return `
      <article class="shop-card" data-product-id="${escapeHTML(product.id)}">
        <button class="shop-card-media" type="button" data-shop-detail="${escapeHTML(product.id)}" aria-label="Lihat detail ${escapeHTML(product.name)}">
          <img src="${escapeHTML(cover)}" alt="${escapeHTML(product.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
          <span class="shop-card-view">Lihat detail</span>
        </button>
        <div class="shop-card-body">
          <span class="shop-card-category" title="${escapeHTML(product.catalogCategory || product.categoryPath || category)}">${escapeHTML(category)}</span>
          <button class="shop-card-title" type="button" data-shop-detail="${escapeHTML(product.id)}">${escapeHTML(product.name)}</button>
          ${sku}
          <div class="shop-card-actions">
            <button class="shop-card-detail" type="button" data-shop-detail="${escapeHTML(product.id)}">Detail</button>
            <a class="shop-card-market" href="${escapeHTML(product.seoPage || '#')}" aria-label="Buka halaman lengkap ${escapeHTML(product.name)}">Detail lengkap ↗</a>
          </div>
        </div>
      </article>`;
  }

  function animateCards() {
    if (reduceMotion || !('animate' in Element.prototype)) return;
    grid.querySelectorAll('.shop-card').forEach((card, index) => {
      card.animate([
        { opacity: 0, transform: 'translate3d(0,30px,0)' },
        { opacity: 1, transform: 'translate3d(0,0,0)' }
      ], {
        duration: 760,
        delay: Math.min(index * 90, 540),
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'both'
      });
    });
  }

  function pageList(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const keep = new Set([1, total, current - 2, current - 1, current, current + 1, current + 2]);
    const nums = [...keep].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
    const out = [];
    nums.forEach((n, index) => {
      if (index && n - nums[index - 1] > 1) out.push('…');
      out.push(n);
    });
    return out;
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) {
      pagination.innerHTML = '';
      pagination.hidden = true;
      return;
    }
    pagination.hidden = false;
    const items = pageList(state.page, totalPages);
    const pageButtons = items.map((item) => item === '…'
      ? '<span class="shop-page-ellipsis" aria-hidden="true">…</span>'
      : `<button type="button" class="shop-page-number${item === state.page ? ' active' : ''}" data-page="${item}"${item === state.page ? ' aria-current="page"' : ''}>${item}</button>`
    ).join('');

    pagination.innerHTML = `
      <button type="button" class="shop-page-nav" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>← Sebelumnya</button>
      <div class="shop-page-numbers">${pageButtons}</div>
      <button type="button" class="shop-page-nav" data-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''}>Berikutnya →</button>`;
  }

  function render({ scrollTop = false } = {}) {
    const filtered = getFiltered();
    const perPage = getPerPage();
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    state.page = Math.min(Math.max(1, state.page), totalPages);
    const start = (state.page - 1) * perPage;
    const current = filtered.slice(start, start + perPage);

    grid.innerHTML = current.map(cardTemplate).join('');
    empty.hidden = filtered.length !== 0;
    grid.hidden = filtered.length === 0;

    const first = filtered.length ? start + 1 : 0;
    const last = Math.min(start + current.length, filtered.length);
    resultCount.textContent = `${filtered.length.toLocaleString('id-ID')} produk ditemukan`;
    pageSummary.textContent = filtered.length
      ? `Menampilkan ${first.toLocaleString('id-ID')}–${last.toLocaleString('id-ID')} dari ${filtered.length.toLocaleString('id-ID')} produk`
      : 'Tidak ada produk yang cocok dengan pencarian.';

    renderPagination(filtered.length ? totalPages : 0);
    updateURL({ includeProduct: Boolean(state.selected), replace: true });
    animateCards();

    if (scrollTop) {
      const toolbar = document.querySelector('.shop-toolbar');
      toolbar?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function imageFallback(img) {
    if (!img || img.dataset.fallbackApplied === 'true') return;
    img.dataset.fallbackApplied = 'true';
    img.src = FALLBACK_IMAGE;
    img.classList.add('shop-image-fallback');
  }

  function setModalImage(index) {
    if (!state.selected) return;
    const images = state.selected.images?.length ? state.selected.images : [state.selected.cover || FALLBACK_IMAGE];
    state.selectedImage = Math.max(0, Math.min(index, images.length - 1));
    modalImage.classList.add('is-loading');
    modalImage.src = images[state.selectedImage] || FALLBACK_IMAGE;
    modalImage.alt = `${state.selected.name} — foto ${state.selectedImage + 1}`;
    modalImageCounter.textContent = `${state.selectedImage + 1} / ${images.length}`;
    modalThumbs.querySelectorAll('button').forEach((button, i) => button.classList.toggle('active', i === state.selectedImage));
  }

  function renderModalGallery(product) {
    const images = product.images?.length ? product.images : [product.cover || FALLBACK_IMAGE];
    modalThumbs.innerHTML = images.map((src, index) => `
      <button type="button" class="shop-modal-thumb${index === 0 ? ' active' : ''}" data-modal-image="${index}" aria-label="Buka foto ${index + 1}">
        <img src="${escapeHTML(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">
      </button>`).join('');
    modalThumbs.hidden = images.length <= 1;
    const prev = document.getElementById('shopModalPrev');
    const next = document.getElementById('shopModalNext');
    if (prev) prev.hidden = images.length <= 1;
    if (next) next.hidden = images.length <= 1;
    setModalImage(0);
  }

  function openProduct(productId, { push = true } = {}) {
    const product = productById.get(String(productId));
    if (!product) return;

    state.selected = product;
    state.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modalTitle.textContent = product.name;
    modalCategory.textContent = product.catalogCategory || product.seoCategory || product.category || 'Hardware';
    modalSku.textContent = product.sku ? `SKU: ${product.sku}` : `Kode Produk: ${product.id}`;
    modalDescription.textContent = product.description || 'Deskripsi produk dapat ditanyakan langsung melalui WhatsApp.';
    renderModalGallery(product);

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('shop-modal-open');
    if (push) updateURL({ includeProduct: true, replace: false });
    requestAnimationFrame(() => modalCard?.focus());
  }

  function closeProduct({ update = true } = {}) {
    if (!state.selected) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('shop-modal-open');
    const focus = state.returnFocus;
    state.selected = null;
    state.selectedImage = 0;
    if (update) updateURL({ includeProduct: false, replace: false });
    requestAnimationFrame(() => focus?.focus?.());
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function shareSelected() {
    if (!state.selected) return;
    const url = new URL(location.href);
    url.searchParams.set('product', String(state.selected.id));
    const data = {
      title: `${state.selected.name} — Sentral Rezeki`,
      text: `Lihat ${state.selected.name} di katalog Sentral Rezeki.`,
      url: url.toString()
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(data.url);
      showToast('Link produk disalin.');
    } catch (error) {
      if (error?.name !== 'AbortError') showToast('Tidak dapat membagikan link.');
    }
  }

  function askWhatsapp() {
    if (!state.selected || !waBridge) return;
    const product = state.selected;
    waBridge.dataset.waMessage = `Halo Sentral Rezeki, saya ingin bertanya mengenai produk:\n${product.name}\nKode Produk: ${product.id}\n${new URL(product.seoPage, location.origin).href}`;
    closeProduct({ update: true });
    setTimeout(() => waBridge.click(), 80);
  }

  function trapModalFocus(event) {
    if (event.key !== 'Tab' || !modal.classList.contains('open')) return;
    const focusable = [...modal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled])')]
      .filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (categoryFilter) {
    const categories = catalog.catalogCategories?.length
      ? catalog.catalogCategories
      : [...new Set(products.map((product) => product.catalogCategory).filter(Boolean))].sort((a,b) => a.localeCompare(b, 'id'));
    categories.forEach((category) => {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    });
    categoryFilter.value = categories.includes(state.category) ? state.category : '';
    state.category = categoryFilter.value;
    categoryFilter.addEventListener('change', () => {
      state.category = categoryFilter.value;
      state.page = 1;
      render();
    });
  }

  search.value = state.query;
  if (totalBadge) totalBadge.textContent = `${products.length.toLocaleString('id-ID')} Produk Aktif`;

  let searchTimer;
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = search.value;
      state.page = 1;
      render();
    }, 90);
  });

  clearSearch?.addEventListener('click', () => {
    search.value = '';
    state.query = '';
    state.page = 1;
    search.focus();
    render();
  });

  pagination.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (!button || button.disabled) return;
    state.page = Number(button.dataset.page) || 1;
    render({ scrollTop: true });
  });

  grid.addEventListener('click', (event) => {
    const detail = event.target.closest('[data-shop-detail]');
    if (detail) openProduct(detail.dataset.shopDetail);
  });

  document.addEventListener('error', (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.closest('.shop-card,.shop-product-modal')) imageFallback(img);
  }, true);

  modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-shop-modal-close]')) closeProduct();
    const thumb = event.target.closest('[data-modal-image]');
    if (thumb) setModalImage(Number(thumb.dataset.modalImage));
  });

  modalImage.addEventListener('load', () => modalImage.classList.remove('is-loading'));
  modalImage.addEventListener('error', () => {
    imageFallback(modalImage);
    modalImage.classList.remove('is-loading');
  });

  document.getElementById('shopModalPrev')?.addEventListener('click', () => {
    if (!state.selected) return;
    const images = state.selected.images?.length ? state.selected.images : [state.selected.cover];
    setModalImage((state.selectedImage - 1 + images.length) % images.length);
  });
  document.getElementById('shopModalNext')?.addEventListener('click', () => {
    if (!state.selected) return;
    const images = state.selected.images?.length ? state.selected.images : [state.selected.cover];
    setModalImage((state.selectedImage + 1) % images.length);
  });
  modalShare?.addEventListener('click', shareSelected);
  modalWhatsapp?.addEventListener('click', askWhatsapp);

  document.addEventListener('keydown', (event) => {
    if (!modal.classList.contains('open')) return;
    if (event.key === 'Escape') closeProduct();
    else if (event.key === 'ArrowLeft') document.getElementById('shopModalPrev')?.click();
    else if (event.key === 'ArrowRight') document.getElementById('shopModalNext')?.click();
    else trapModalFocus(event);
  });

  addEventListener('popstate', () => {
    const nextParams = new URLSearchParams(location.search);
    state.query = nextParams.get('q') || '';
    state.page = Math.max(1, Number.parseInt(nextParams.get('page') || '1', 10) || 1);
    state.category = nextParams.get('kategori') || '';
    search.value = state.query;
    if (categoryFilter) categoryFilter.value = state.category;
    const wantedProduct = nextParams.get('product');
    if (wantedProduct) openProduct(wantedProduct, { push: false });
    else if (state.selected) closeProduct({ update: false });
    render();
  });

  let lastPerPage = getPerPage();
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const nextPerPage = getPerPage();
      if (nextPerPage === lastPerPage) return;

      // Preserve approximately the same catalog position when the number of columns changes.
      const previousFirstIndex = (state.page - 1) * lastPerPage;
      lastPerPage = nextPerPage;
      state.page = Math.floor(previousFirstIndex / nextPerPage) + 1;
      render();
    }, 120);
  }, { passive: true });

  render();

  const initialProduct = params.get('product');
  if (initialProduct && productById.has(initialProduct)) {
    setTimeout(() => {
      openProduct(initialProduct, { push: false });
      updateURL({ includeProduct: true, replace: true });
    }, 50);
  }
})();
