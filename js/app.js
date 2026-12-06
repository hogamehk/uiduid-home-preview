(function () {
  const catalog = Array.isArray(window.UIDUID_CATALOG) ? window.UIDUID_CATALOG : [];

  const catLabels = {
    all: '全部商品',
    featured: '熱門推薦',
    '點卡禮品卡': '點數',
    '遊戲儲值': '遊戲儲值',
    '主機點數': '主機點數',
    '日本區': '日本區',
    '台灣區': '台灣區',
    '香港區': '香港區',
    '熱門平台': '熱門平台',
  };

  const state = { q: '', cat: 'all' };

  const el = {
    featured: document.getElementById('featuredGrid'),
    grid: document.getElementById('productGrid'),
    empty: document.getElementById('emptyState'),
    meta: document.getElementById('resultsMeta'),
    search: document.getElementById('searchInput'),
    count: document.getElementById('catalogCount'),
    mainNav: document.getElementById('mainNav'),
    regionChips: document.getElementById('regionChips'),
  };

  function isConsolePoints(item) {
    const hay = `${item.id || ''} ${item.name || ''} ${item.search || ''}`.toLowerCase();
    return ['psn', 'playstation', 'xbox', 'nintendo', 'eshop', 'steam', 'game pass'].some((k) => hay.includes(k));
  }

  function matches(item) {
    const q = state.q.trim().toLowerCase();
    if (state.cat === 'featured' && !item.featured) return false;
    if (state.cat === '主機點數') {
      if (!isConsolePoints(item)) return false;
    } else if (state.cat !== 'all' && state.cat !== 'featured') {
      if (!(item.categories || []).includes(state.cat)) return false;
    }
    if (!q) return true;
    const hay = `${item.name} ${item.search || ''} ${(item.categories || []).join(' ')}`.toLowerCase();
    return q.split(/\s+/).every((part) => hay.includes(part));
  }

  function initials(name) {
    return (name || 'UID').replace(/\s+/g, '').slice(0, 2).toUpperCase();
  }

  function card(item, withBadge) {
    const tags = (item.categories || []).slice(0, 2)
      .map((c) => `<span class="mini-tag">${c}</span>`)
      .join('');
    const media = item.img
      ? `<img src="${item.img}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.insertAdjacentHTML('beforeend','<div class=\\'fallback\\'>${initials(item.name)}</div>')">`
      : `<div class="fallback">${initials(item.name)}</div>`;
    const badge = withBadge && item.featured ? `<span class="badge">HOT</span>` : '';
    return `<a class="product-card" href="${item.href}" target="_blank" rel="noopener">
      <div class="product-media">${badge}${media}</div>
      <div class="product-body">
        <div class="product-cats">${tags}</div>
        <h3 class="product-name">${item.name}</h3>
        <div class="product-foot">
          <span class="muted">官方正品渠道</span>
          <span class="buy-link">立即選購</span>
        </div>
      </div>
    </a>`;
  }

  function syncNav() {
    el.mainNav?.querySelectorAll('[data-cat]').forEach((node) => {
      node.classList.toggle('active', node.getAttribute('data-cat') === state.cat);
    });
    el.regionChips?.querySelectorAll('[data-cat]').forEach((node) => {
      node.classList.toggle('active', node.getAttribute('data-cat') === state.cat);
    });
  }

  function setCat(cat, scroll) {
    state.cat = cat || 'all';
    state.q = state.q; // keep search unless cleared by jump
    syncNav();
    render();
    if (scroll) {
      document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function render() {
    const featured = catalog.filter((p) => p.featured);
    const filtered = catalog.filter(matches);
    if (el.count) el.count.textContent = String(catalog.length);

    const showFeatured = !state.q && (state.cat === 'all' || state.cat === 'featured');
    const featuredWrap = document.getElementById('featuredSection');
    if (featuredWrap) featuredWrap.hidden = !showFeatured;
    if (showFeatured) el.featured.innerHTML = featured.map((p) => card(p, true)).join('');

    el.grid.innerHTML = filtered.map((p) => card(p, true)).join('');
    el.empty.classList.toggle('show', filtered.length === 0);
    const label = catLabels[state.cat] || '全部商品';
    el.meta.textContent = state.q
      ? `搜尋「${state.q}」：找到 ${filtered.length} 項商品`
      : `目前分類：${label} · 顯示 ${filtered.length} 項`;
  }

  el.mainNav?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    e.preventDefault();
    state.q = '';
    if (el.search) el.search.value = '';
    setCat(btn.getAttribute('data-cat'), true);
  });

  el.regionChips?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.q = '';
    if (el.search) el.search.value = '';
    setCat(btn.getAttribute('data-cat'), true);
  });

  el.search?.addEventListener('input', () => {
    state.q = el.search.value || '';
    render();
  });

  document.getElementById('searchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = el.search.value || '';
    render();
    document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.querySelectorAll('[data-jump-cat]').forEach((node) => {
    node.addEventListener('click', (e) => {
      e.preventDefault();
      state.q = '';
      if (el.search) el.search.value = '';
      setCat(node.getAttribute('data-jump-cat'), true);
    });
  });

  syncNav();
  render();
})();
