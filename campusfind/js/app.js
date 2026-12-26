// Shared UI and page controllers. Only static path data goes into inline SVGs.
((C) => {
  const $ = selector => document.querySelector(selector);
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const paths = {
    logo:'M18 16l4 5 M20 10a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M7 10l3 3 5-6',
    menu:'M3 6h18M3 12h18M3 18h18',
    user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2',
    search:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    plus:'M12 4v16M4 12h16', arrow:'M3 12h17m-6-6 6 6-6 6',
    box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M8 5l8 4',
    check:'M22 12a10 10 0 1 1-10-10q3 0 5 1M7 11l5 5 10-11',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    calendar:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.3',
    laptop:'M4 16V4h16v12M2 16h20l-1 3H3z',
    id:'M2 5h20v14H2zM10 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 16q3-6 6 0M14 10h5m-5 4h3',
    book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15',
    wallet:'M20 9V6H5a2 2 0 0 1 0-4h13v4M3 4v14q0 2 2 2h15v-5M22 10h-6a2.5 2.5 0 0 0 0 5h6z',
    key:'M14 14a6 6 0 1 0-4-4l-8 8v4h5v-3h3v-2zM16 7h1',
    bag:'M9 5a3 3 0 1 1 6 0M4 20V11q0-6 8-6t8 6v9q0 2-2 2H6q-2 0-2-2M8 21v-7h8v7M10 10h4',
    shirt:'M8 3q4 6 8 0l6 3-2 6-3-1v10H7V11l-3 1-2-6z',
    watch:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 6l1-5h6l1 5m-8 12 1 5h6l1-5M12 9v3l2 1',
    other:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
  };
  C.icon = name => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d', paths[name]);
    svg.append(path);
    return svg;
  };
  document.querySelectorAll('[data-icon]').forEach(node => node.append(C.icon(node.dataset.icon)));
  C.highlight = name => document.querySelectorAll('nav a').forEach(a => {
    if (a.dataset.link === name) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  C.highlight(page);
  const menu = $('#menu');
  function toggle(open) {
    $('#nav').classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    if (open) $('#nav a').focus();
  }
  menu.onclick = () => toggle(!$('#nav').classList.contains('open'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('header')) toggle(false);
  });

  let timer;
  C.toast = (message, error = false) => {
    const toast = $('#toast');
    (document.querySelector('dialog[open]') || document.body).append(toast);
    toast.className = error ? 'failure' : '';
    toast.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => toast.textContent = '', error ? 8500 : 3500);
  };
  $('#details').onclose = () => document.body.append($('#toast'));
  C.confirm = (deleting, title, accept) => {
    const dialog = $('#confirm');
    $('#question').textContent = deleting ? 'Delete report?' : 'Mark as recovered?';
    $('#warning').textContent = deleting ? '“' + title + '” will be permanently deleted.'
      : 'Confirm that “' + title + '” has been returned to its owner.';
    $('#proceed').textContent = deleting ? 'Delete' : 'Mark as Recovered';
    $('#proceed').className = deleting ? 'red' : '';
    dialog.returnValue = '';
    dialog.onclose = () => {
      if (dialog.returnValue !== 'ok') return;
      try { accept(); } catch (e) { C.toast(e.message, true); }
    };
    dialog.showModal();
  };

  let items;
  const filters = $('#filters');
  function reset() {
    Array.from(filters.elements).forEach(field => {
      if (field.tagName === 'SELECT') field.selectedIndex = 0;
      if (field.name === 'q') field.value = '';
    });
    if (location.search) {
      try { history.replaceState(null, '', 'browse.html'); }
      catch { location.replace('browse.html'); return; }
    }
    C.render();
  }

  C.render = (updated = items) => {
    items = updated;
    const grid = $('#items');
    let results = C.filter(items);
    if (page === 'home') {
      const recovered = items.filter(i => i.itemStatus === 'Recovered').length;
      $('#total').textContent = items.length;
      $('#recovered').textContent = recovered;
      $('#active').textContent = items.length - recovered;
      results = results.slice(0, 6);
    } else if (page === 'mine') {
      results = results.filter(i => i.ownerId === C.user);
    } else {
      results = C.filter(items, Object.fromEntries(new FormData(filters)));
      $('#count').textContent = results.length + (results.length === 1 ? ' result' : ' results');
    }
    grid.replaceChildren(...results.map(item => C.card(item, page === 'mine')));
    if (results.length) return;
    if (filters) {
      const button = document.createElement('button');
      button.textContent = 'Reset';
      button.onclick = reset;
      C.message(grid, 'No matching items', 'Try a different keyword or clear your filters.', button);
    } else C.message(grid, 'No reports yet', 'Add a lost or found item to get started.',
      C.link('Create report','report.html?type=lost'));
  };

  const icons = ['laptop','id','book','wallet','key','bag','shirt','watch','other'];
  C.categories.forEach((category, index) => {
    if ($('#category')) $('#category').add(new Option(category, category));
    if (page === 'home') {
      const tile = C.link(category, 'browse.html?category=' + encodeURIComponent(category), 'tile');
      tile.prepend(C.icon(icons[index]));
      $('#categories').append(tile);
    }
  });
  if (filters) {
    $('#q').value = params.get('q') || '';
    if (C.categories.includes(params.get('category'))) $('#category').value = params.get('category');
    filters.oninput = () => C.render();
    filters.onsubmit = e => e.preventDefault();
    filters.onreset = e => { e.preventDefault(); reset(); };
  }
  function init() {
    try {
      items = C.read();
      if (page === 'report') C.setupReport(items, params);
      else C.render();
    } catch (e) {
      if (filters) Array.from(filters.elements).forEach(field => field.disabled = true);
      C.message($('#items') || $('#editor'), 'Reports unavailable', e.message);
      C.toast(e.message, true);
    }
  }
  init();
  // Back-forward cache may restore a page from before an edit.
  window.addEventListener('pageshow', e => {
    if (e.persisted && page !== 'report') {
      $('#details').close();
      init();
    }
  });
})(window.CampusFind);
