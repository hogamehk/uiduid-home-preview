(function () {
  const catalog = Array.isArray(window.UIDUID_CATALOG) ? window.UIDUID_CATALOG : [];
  const cats = [
    { id: 'all', label: '全部商品' },
    { id: 'featured', label: '熱門推薦' },
    { id: '點卡禮品卡', label: '點卡／禮品卡' },
    { id: '遊戲儲值', label: '遊戲儲值' },
    { id: '日本區', label: '日本區' },
    { id: '台灣區', label: '台灣區' },
    { id: '香港區', label: '香港區' },
    { id: '熱門平台', label: '熱門平台' },
  ];

  const state = { q: '', cat: 'all' };

  const el = {
    chips: document.getElementById('catChips'),
    featured: document.getElementById('featuredGrid'),
    grid: document.getElementById('productGrid'),
    empty: document.getElementById('emptyState'),
    meta: document.getElementById('resultsMeta'),
    search: document.getElementById('searchInput'),
    count: document.getElementById('catalogCount'),
  };

  function matches(item) {
    const q = state.q.trim().toLowerCase();
    if (state.cat === 'featured' && !item.featured) return false;
    if (state.cat !== 'all' && state.cat !== 'featured' && !(item.categories || []).includes(state.cat)) {
      return false;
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

  function renderChips() {
    el.chips.innerHTML = cats.map((c) =>
      `<button type="button" class="cat-chip${state.cat === c.id ? ' active' : ''}" data-cat="${c.id}">${c.label}</button>`
    ).join('');
  }

  function render() {
    const featured = catalog.filter((p) => p.featured);
    const filtered = catalog.filter(matches);

    if (el.count) el.count.textContent = String(catalog.length);

    // Featured row only when browsing default / featured and no search
    const showFeatured = !state.q && (state.cat === 'all' || state.cat === 'featured');
    const featuredWrap = document.getElementById('featuredSection');
    if (featuredWrap) featuredWrap.hidden = !showFeatured;
    if (showFeatured) {
      el.featured.innerHTML = featured.map((p) => card(p, true)).join('');
    }

    el.grid.innerHTML = filtered.map((p) => card(p, true)).join('');
    el.empty.classList.toggle('show', filtered.length === 0);
    const label = cats.find((c) => c.id === state.cat)?.label || '全部商品';
    el.meta.textContent = state.q
      ? `搜尋「${state.q}」：找到 ${filtered.length} 項商品`
      : `目前分類：${label} · 顯示 ${filtered.length} 項`;
  }

  el.chips.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.cat = btn.getAttribute('data-cat');
    renderChips();
    render();
  });

  el.search.addEventListener('input', () => {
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
      state.cat = node.getAttribute('data-jump-cat');
      state.q = '';
      el.search.value = '';
      renderChips();
      render();
      document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  renderChips();
  render();
})();
