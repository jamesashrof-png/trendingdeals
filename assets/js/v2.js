/* Trending Deals V2 interactions. Lightweight and dependency-free. */
(() => {
  'use strict';
  const navToggle = document.querySelector('.td-nav-toggle');
  const nav = document.getElementById('td-nav');
  if (navToggle && nav) {
    const close = () => {nav.classList.remove('is-open'); navToggle.setAttribute('aria-expanded','false');};
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', e => {if(e.target.closest('a')) close();});
    document.addEventListener('keydown', e => {if(e.key === 'Escape') close();});
    document.addEventListener('click', e => {if(!nav.contains(e.target) && !navToggle.contains(e.target)) close();});
  }
  const filterContainer = document.querySelector('[data-filter-target]');
  const search = document.getElementById('td-search');
  const filters = [...document.querySelectorAll('.td-filter')];
  if (filterContainer && filters.length) {
    let activeCategory = 'All';
    const items = [...filterContainer.children].filter(el => el.dataset.category);
    function update() {
      const query = (search?.value || '').toLocaleLowerCase().trim();
      let visible = 0;
      for (const item of items) {
        const categoryMatch = activeCategory === 'All' || item.dataset.category === activeCategory;
        const text = (item.dataset.search || item.textContent || '').toLocaleLowerCase();
        const show = categoryMatch && (!query || text.includes(query));
        item.hidden = !show;
        if (show) visible++;
      }
      const count = document.getElementById('td-result-count');
      if (count) count.textContent = `Showing ${visible} ${visible === 1 ? 'guide' : 'guides'}`;
      const empty = document.getElementById('td-empty');
      if (empty) empty.hidden = visible !== 0;
    }
    for (const btn of filters) btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter || 'All';
      for (const other of filters) {
        const isActive = other === btn;
        other.classList.toggle('is-active', isActive);
        other.setAttribute('aria-pressed', String(isActive));
      }
      update();
    });
    if (search) search.addEventListener('input', update);
    update();
  }
})();
