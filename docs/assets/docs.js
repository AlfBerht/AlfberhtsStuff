// AlfBerht's Stuff documentation: page switching, navigation, search, table filters, installation wizard.
// Works from GitHub Pages and from a double-clicked file: nothing is fetched, everything is read from this page.
(() => {
  const RU = document.documentElement.lang === 'ru';
  const T = RU ? {
    filter: 'Фильтр по таблице', rows: n => `строк: ${n}`, none: 'Ничего не нашлось.', copy: 'Копировать', copied: 'Скопировано',
    done: 'Готово', map: 'На схеме', prev: 'Назад', next: 'Дальше', reset: 'Сбросить отметки',
    zoom: 'Увеличить', close: 'Закрыть'
  } : {
    filter: 'Filter this table', rows: n => `${n} rows`, none: 'Nothing found.', copy: 'Copy', copied: 'Copied',
    done: 'Done', map: 'On the map', prev: 'Previous', next: 'Next', reset: 'Clear the checkmarks',
    zoom: 'Enlarge', close: 'Close'
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // The number of a numbered heading lives in data-num (CSS draws it), so add it back for the menu and the search.
  const headingText = h => (h.dataset.num ? h.dataset.num + '. ' : '') + h.firstChild.textContent;
  const pages = $$('section.page');
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const slug = s => s.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-|-$/g, '');

  // Ids for headings that have none, so every heading can be linked.
  pages.forEach(p => $$('h2,h3,h4', p).forEach((h, i) => {
    if (!h.id) h.id = `${p.id}-${slug(h.textContent) || i}`;
    const a = document.createElement('a'); a.className = 'anchor'; a.href = '#' + h.id; a.textContent = '#';
    a.setAttribute('aria-hidden', 'true'); h.append(a);
  }));

  // In the reference pages the stars of the lists and the menu paths take the color of the plugin heading above them.
  $$('h2[data-sys]').forEach(h => {
    for (let el = h.nextElementSibling; el && el.tagName !== 'H2'; el = el.nextElementSibling) el.style.setProperty('--part', `var(--${h.dataset.sys})`);
  });

  // Links to the dependency map.
  const MAP = document.body.dataset.map;
  $$('a[data-map-root]').forEach(a => { a.href = MAP; a.target = '_blank'; a.rel = 'noopener'; });
  $$('a.maplink').forEach(a => { a.href = `${MAP}#${a.dataset.n}`; a.target = '_blank'; a.rel = 'noopener'; if (!a.textContent.trim()) a.textContent = T.map; });

  // Every letter gets its own box, so CSS can spread the word to the width of the name above it.
  const brandWord = $('#top .brand span'), word = brandWord.textContent;
  brandWord.setAttribute('role', 'text'); brandWord.setAttribute('aria-label', word);
  brandWord.replaceChildren(...[...word].map(letter => { const box = document.createElement('i'); box.ariaHidden = 'true'; box.textContent = letter; return box; }));

  // The browser loads a font only when a visible text needs it, so the text of a step moved after the step was opened.
  // All fonts are loaded at once, while the reader is still on the first screen.
  document.fonts.forEach(font => font.load().catch(() => {}));

  // Pictures are loaded before their step is opened: only those that fit the choice in the installation.
  const pictures = $$('.shot .pic img');
  let pageLoaded = false;
  const loadPictures = () => { if (pageLoaded) pictures.forEach(img => { if (!img.closest('[hidden]')) img.loading = 'eager'; }); };
  pictures.forEach(img => {
    img.decoding = 'sync'; // The picture appears together with the text of the step, not a moment later.
    const ready = () => img.closest('.pic').classList.add('ready');
    if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready, { once: true });
  });
  addEventListener('load', () => { pageLoaded = true; loadPictures(); });

  // Navigation, built from the sections.
  const nav = $('#nav');
  let group = null;
  pages.forEach(p => {
    if (p.dataset.group && p.dataset.group !== group) {
      group = p.dataset.group;
      nav.insertAdjacentHTML('beforeend', `<div class="grp">${group}</div>`);
    }
    const a = document.createElement('a');
    a.href = '#' + p.id; a.dataset.page = p.id;
    const title = p.dataset.title || $('h1', p).textContent;
    a.innerHTML = '<i class="dot"></i>';
    if (p.dataset.sys) a.style.setProperty('--c', `var(--${p.dataset.sys})`);
    a.append(title);
    nav.append(a);
    const subs = ['start', 'limits'].includes(p.id) ? [] : $$(':scope > h2' + ('deepMenu' in p.dataset ? ', :scope > h3' : ''), p); // These pages are short enough without a submenu.
    if (subs.length) {
      const d = document.createElement('div'); d.className = 'sub';
      subs.forEach(h => { const s = document.createElement('a'); s.href = '#' + h.id; s.textContent = headingText(h).trim(); if (h.tagName === 'H3') s.className = 'deep'; d.append(s); });
      nav.append(d);
    }
  });

  // Previous / next at the end of every section.
  pages.forEach((p, i) => {
    const link = (q, cls, label) => q ? `<a class="${cls}" href="#${q.id}"><small>${label}</small>${q.dataset.title || $('h1', q).textContent}</a>` : '';
    p.insertAdjacentHTML('beforeend', `<nav class="pager">${link(pages[i - 1], 'prev', T.prev)}${link(pages[i + 1], 'next', T.next)}</nav>`);
  });

  // The table row that a link or the search opened is marked until the next click.
  function markRow(el) {
    $$('tr.found').forEach(r => r.classList.remove('found'));
    if (el && el.matches('tbody tr')) el.classList.add('found');
  }

  // One section at a time. The hash names a section or any element inside one.
  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    let el = id && document.getElementById(id);
    if (!el && id) el = document.getElementById(id.split('-')[0]); // a heading missing in this language: its section
    const page = (el && el.closest('section.page')) || pages[0];
    pages.forEach(p => p.classList.toggle('on', p === page));
    $$('#nav > a').forEach(a => a.classList.toggle('on', a.dataset.page === page.id));
    document.title = `${page.dataset.title || $('h1', page).textContent} · AlfBerht's Stuff`;
    document.body.classList.remove('navOpen');
    markRow(el);
    if (el && el !== page) { const d = el.closest('details'); if (d) d.open = true;
      const step = el.closest(':is(#install ol.steps, ol.foldable) > li[id]'); if (step) setStep(step, true);
      el.scrollIntoView(); }
    else window.scrollTo(0, 0);
    const other = $('#lang'); if (other) other.href = other.dataset.base + location.hash;
  }
  addEventListener('hashchange', route);
  // A link to the row that is already open does not change the hash, so its row is marked here.
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    markRow(link && link.hash === location.hash ? document.getElementById(decodeURIComponent(link.hash.slice(1))) : null);
  });
  $('#menuBtn').onclick = () => document.body.classList.toggle('navOpen');
  // The top bar wraps into several rows on a narrow screen; the side menu and the scroll offset follow its height.
  const topBar = $('#top');
  const syncTopHeight = () => document.documentElement.style.setProperty('--top-h', topBar.offsetHeight + 'px');
  new ResizeObserver(syncTopHeight).observe(topBar);

  // Table filters.
  $$('table.filterable').forEach(t => {
    const box = document.createElement('div'); box.className = 'filter';
    box.innerHTML = `<input type="search" placeholder="${T.filter}" aria-label="${T.filter}"><small></small>`;
    t.closest('.tw').before(box);
    const [inp, info] = [$('input', box), $('small', box)];
    inp.oninput = () => {
      const words = inp.value.toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0, lastGroup = null, groupHit = false;
      const rows = $$('tbody tr', t);
      rows.forEach(r => {
        if (r.classList.contains('grp')) { if (lastGroup) lastGroup.hidden = !groupHit && words.length > 0; lastGroup = r; groupHit = false; return; }
        const hit = words.every(w => r.textContent.toLowerCase().includes(w));
        r.hidden = !hit; if (hit) { shown++; groupHit = true; }
      });
      if (lastGroup) lastGroup.hidden = !groupHit && words.length > 0;
      info.textContent = words.length ? T.rows(shown) : '';
    };
  });

  // Copy buttons on code blocks.
  // Break points in names, paths and default values: after "/" and "_", so /Game/AlfBerhtsStuff/Generated never breaks inside a word.
  $$('code, td.def').forEach(c => {
    if (c.closest('pre') || c.children.length || !/[\/_]/.test(c.textContent)) return;
    const parts = c.textContent.split(/(?<=[\/_])/);
    c.textContent = '';
    parts.forEach((part, i) => { if (i) c.append(document.createElement('wbr')); c.append(part); });
  });
  // A white glint at the moment of the click. It starts at once, without waiting for the clipboard.
  const flash = el => {
    el.getAnimations().forEach(a => a.cancel());
    el.animate([{ backgroundColor: '#ffffff80', borderColor: '#ffffff', color: '#ffffff' }, {}], { duration: 300, easing: 'ease-out' });
  };
  $$('pre').forEach(pre => {
    const b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = T.copy;
    let timer;
    b.onclick = () => {
      flash(b);
      navigator.clipboard.writeText(pre.querySelector('code')?.innerText ?? pre.innerText).then(() => {
        b.textContent = T.copied;
        clearTimeout(timer);
        timer = setTimeout(() => { b.textContent = T.copy; }, 1200);
      });
    };
    pre.append(b);
  });

  // Names to copy into the editor: a click or Enter copies the name.
  $$('code.cp').forEach(c => {
    const name = c.textContent;
    c.tabIndex = 0; c.setAttribute('role', 'button'); c.title = T.copy;
    let timer;
    const copy = () => {
      flash(c);
      navigator.clipboard.writeText(name).then(() => {
        c.title = T.copied;
        clearTimeout(timer);
        timer = setTimeout(() => { c.title = T.copy; }, 1200);
      });
    };
    c.onclick = copy;
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(); } };
  });

  // Installation wizard: the choices hide the steps that do not apply; checkmarks are kept in this browser.
  const choice = JSON.parse(store('abs-install') || '{}');
  const opts = $$('.wizard .opt');
  // Lite has no choice of systems: its answers are fixed in data-lite. A stored answer that is no longer offered falls back to the default.
  function answer(k) {
    const q = $(`.wizard .q[data-k="${k}"]`);
    if (!q) return undefined;
    if (q.dataset.lite && answer('edition') === 'lite') return q.dataset.lite;
    return $$('.opt', q).some(o => o.dataset.v === choice[k]) ? choice[k] : q.dataset.def;
  }
  function choose(k, v) { choice[k] = v; store('abs-install', JSON.stringify(choice)); applyWizard(); }
  function applyWizard() {
    opts.forEach(o => o.setAttribute('aria-pressed', String(answer(o.dataset.k) === o.dataset.v)));
    $$('[data-if]').forEach(el => {
      // "a=x,b=y": both; "a=x+b=y": at least one; "a=x|y": either value.
      const ok = el.dataset.if.split(',').every(group => group.split('+').some(c => {
        const [k, vs] = c.split('=');
        return vs.split('|').includes(answer(k));
      }));
      el.classList.toggle('hide', !ok); if (el.tagName !== 'LI') el.hidden = !ok;
    });
    loadPictures();
    // A heading can have its own text for Lite.
    $$('#install > h2[data-lite]').forEach(h => {
      h.dataset.full ??= h.firstChild.textContent;
      h.firstChild.textContent = answer('edition') === 'lite' ? h.dataset.lite : h.dataset.full;
    });
    // After Installation comes the page of the plugin that was installed.
    const afterInstall = $('#install .pager .next'), pageAfter = answer('edition') === 'lite' ? $('#lite') : pages[pages.indexOf($('#install')) + 1];
    afterInstall.href = '#' + pageAfter.id;
    afterInstall.lastChild.textContent = pageAfter.dataset.title || $('h1', pageAfter).textContent;
    // The choices hide whole parts, so the parts that are left are numbered again.
    $$('#install > h2[data-num]').filter(h => !h.hidden).forEach((h, i) => h.dataset.num = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i]);
    $$('#nav .sub a').forEach(a => {
      const t = document.getElementById(a.hash.slice(1));
      a.hidden = !!(t && t.hidden);
      if (t && t.dataset.num) a.textContent = headingText(t);
    });
  }
  $$('.wizard .q').forEach(q => $$('.opt', q).forEach(o => o.dataset.k = q.dataset.k));
  opts.forEach(o => o.onclick = () => choose(o.dataset.k, o.dataset.v));
  // A link to Installation can bring an answer with it: data-set="edition=lite".
  $$('a[data-set]').forEach(a => a.addEventListener('click', () => choose(...a.dataset.set.split('='))));
  applyWizard();
  const ticks = JSON.parse(store('abs-ticks') || '{}');
  $$('ol.steps > li[id]').forEach(li => {
    const l = document.createElement('label'); l.className = 'check';
    l.innerHTML = `<input type="checkbox"> ${T.done}`;
    const c = $('input', l); c.checked = !!ticks[li.id]; li.classList.toggle('done', c.checked);
    c.onchange = () => { ticks[li.id] = c.checked; li.classList.toggle('done', c.checked); store('abs-ticks', JSON.stringify(ticks)); };
    li.prepend(l);
  });
  // Installation steps are folded to their titles; a click on the title opens the step.
  function setStep(li, open) {
    li.classList.toggle('closed', !open);
    $(':scope > b', li).setAttribute('aria-expanded', String(open));
  }
  $$(':is(#install ol.steps, ol.foldable) > li[id]').forEach(li => {
    const title = $(':scope > b', li);
    // Loose text gets its own element, so that it can be hidden together with the rest of the step.
    [...li.childNodes].filter(n => n.nodeType === Node.TEXT_NODE && n.data.trim()).forEach(n => {
      const text = document.createElement('span'); n.replaceWith(text); text.append(n);
    });
    title.classList.add('toggle'); title.tabIndex = 0; title.setAttribute('role', 'button');
    setStep(li, false);
    li.addEventListener('click', e => {
      if (e.target.closest('.check')) return;
      if (li.classList.contains('closed')) setStep(li, true);
      else if (e.target.closest('b.toggle')) setStep(li, false);
    });
    title.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setStep(li, li.classList.contains('closed')); } };
  });
  $$('button.reset').forEach(b => { b.textContent = T.reset; b.onclick = () => { store('abs-ticks', '{}'); $$('ol.steps .check input').forEach(c => { c.checked = false; c.closest('li').classList.remove('done'); }); }; });

  // Search over headings, table rows, questions of the troubleshooting section and boxes.
  const index = [];
  pages.forEach(p => {
    const where = p.dataset.title || $('h1', p).textContent;
    $$('h2,h3,h4', p).forEach(h => index.push({ t: headingText(h), w: where, id: h.id, x: '' }));
    $$('tbody tr:not(.grp)', p).forEach((r, i) => {
      const first = r.cells[0]?.textContent.trim(); if (!first) return;
      if (!r.id) r.id = `${p.id}-row-${i}`;
      const head = r.closest('.tw')?.previousElementSibling;
      index.push({ t: first, w: where, id: r.id, x: r.textContent.slice(first.length, first.length + 160) });
    });
    $$('details.issue > summary', p).forEach((s, i) => { const d = s.parentElement; if (!d.id) d.id = `${p.id}-issue-${i}`; index.push({ t: s.textContent, w: where, id: d.id, x: d.textContent.slice(s.textContent.length, 200) }); });
  });
  const q = $('#q'), hits = $('#hits'); let sel = -1;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const markHit = i => { sel = i; $$('a', hits).forEach((a, k) => a.classList.toggle('on', k === i)); };
  hits.onpointermove = e => { const i = $$('a', hits).indexOf(e.target.closest('a')); if (i >= 0 && i !== sel) markHit(i); };
  q.oninput = () => {
    const words = q.value.replace(/>/g, '⟶').toLowerCase().split(/\s+/).filter(Boolean); sel = -1;
    if (!words.length) { hits.style.display = 'none'; return; }
    const found = index.map(e => {
      const t = e.t.toLowerCase(), all = (e.t + ' ' + e.x + ' ' + e.w).toLowerCase();
      if (!words.every(w => all.includes(w))) return null;
      return { e, s: words.every(w => t.includes(w)) ? (t.startsWith(words[0]) ? 0 : 1) : 2 };
    }).filter(Boolean).sort((a, b) => a.s - b.s).slice(0, 40);
    hits.innerHTML = found.length ? found.map(f => `<a href="#${f.e.id}">${esc(f.e.t)}<small>${esc(f.e.w)}${f.e.x ? ' · ' + esc(f.e.x.trim().slice(0, 90)) : ''}</small></a>`).join('') : `<p>${T.none}</p>`;
    hits.style.display = 'block';
  };
  q.onkeydown = e => {
    const items = $$('a', hits);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); markHit(Math.max(0, Math.min(items.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)))); items[sel]?.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && items.length) { location.hash = items[Math.max(sel, 0)].getAttribute('href'); hits.style.display = 'none'; q.blur(); }
    if (e.key === 'Escape') { hits.style.display = 'none'; q.blur(); }
  };
  hits.onclick = e => { if (e.target.closest('a')) hits.style.display = 'none'; };
  document.addEventListener('click', e => { if (!e.target.closest('#search')) hits.style.display = 'none'; });
  document.addEventListener('keydown', e => { if (e.key === '/' && !viewer.open && document.activeElement !== q && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });

  // Screenshots open in one window of a fixed size. A dialog closes on Escape by itself and keeps the focus inside.
  const MAX_ZOOM = 1.5; // Small screenshots get blurry when they are enlarged more.
  const viewer = document.createElement('dialog'); viewer.id = 'viewer';
  const closeButton = document.createElement('button');
  closeButton.type = 'button'; closeButton.className = 'close'; closeButton.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11"/></svg>'; closeButton.setAttribute('aria-label', T.close);
  const stage = document.createElement('div'); stage.className = 'stage';
  viewer.append(closeButton, stage); document.body.append(viewer);
  closeButton.onclick = () => viewer.close();
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  const openViewer = pic => {
    const copy = pic.cloneNode(true), img = $('img', copy);
    ['role', 'tabindex', 'title'].forEach(name => copy.removeAttribute(name));
    img.loading = 'eager';
    // The cross and the marks take the colour of the place where the picture stands.
    const style = getComputedStyle(pic);
    viewer.style.setProperty('--sys', style.getPropertyValue('--part') || style.getPropertyValue('--sys'));
    viewer.setAttribute('aria-label', img.alt);
    const width = +img.getAttribute('width'), height = +img.getAttribute('height');
    stage.replaceChildren(copy); viewer.showModal();
    const fit = Math.min(stage.clientWidth / width, stage.clientHeight / height, MAX_ZOOM);
    copy.style.width = `${Math.floor(width * fit)}px`;
  };
  $$('.shot .pic').forEach(pic => {
    pic.tabIndex = 0; pic.title = T.zoom; pic.setAttribute('role', 'button');
    pic.onclick = () => openViewer(pic);
    pic.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(pic); } };
  });

  route();
})();
