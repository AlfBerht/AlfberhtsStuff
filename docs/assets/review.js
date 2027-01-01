// Review copy only: groups the marks into places, lets the reader go through them and tick them off.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], $ = (s, r = document) => r.querySelector(s);
  const KEY = 'abs-review-' + '20270101-' + document.documentElement.lang;
  let ok = {}; try { ok = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const NAMES = { edition: 'Версия', save: 'Save System', travel: 'Travel System', menu: 'Menu System', view: 'Вид', engine: 'Unreal' };
  const optOf = (k, v) => $$(`.wizard .q[data-k="${k}"] .opt`).find(o => o.dataset.v === v);
  const on = (k, v) => optOf(k, v)?.getAttribute('aria-pressed') === 'true';
  // The answers that would make a hidden element visible.
  const needs = el => { const out = {};
    for (let e = el; e; e = e.parentElement) if (e.dataset?.if) e.dataset.if.split(',').forEach(g => {
      const alts = g.split('+').map(c => { const [k, vs] = c.split('='); return [k, vs.split('|')]; });
      if (!alts.some(([k, vs]) => vs.some(v => (out[k] || (on(k, v) && v)) === v))) { const [k, vs] = alts[0]; out[k] ??= vs[0]; }
    });
    if (el.closest('#install') && out.edition === undefined && Object.keys(out).some(k => ['save', 'travel', 'menu'].includes(k)) && on('edition', 'lite')) out.edition = 'full';
    return out; };
  const apply = n => Object.entries(n).sort(([a]) => a === 'edition' ? -1 : 1).forEach(([k, v]) => optOf(k, v)?.click());
  const label = n => Object.entries(n).map(([k, v]) => `${NAMES[k] || k}: ${optOf(k, v)?.textContent.trim() || v}`).join(', ');

  const places = new Map;
  const marks = $$('[data-review]').filter(e => e.dataset.review !== 'path');
  marks.forEach(e => {
    const page = e.closest('section.page');
    let box = e.closest(':is(#install ol.steps, ol.foldable) > li[id]') || e.closest('details.issue'), title;
    if (box) title = $(':scope > b, :scope > summary', box);
    else { title = $$('h1,h2,h3', page).filter(h => h === e || h.compareDocumentPosition(e) & 4).filter(h => h.tagName !== 'H2' || true).at(-1); }
    const id = (box || title).id || page.id;
    if (!places.has(id)) places.set(id, { id, page, title, box, marks: [], name: title.firstChild.textContent.trim().replace(/:$/, '') });
    places.get(id).marks.push(e);
  });
  const list = [...places.values()];
  let cur = -1;
  list.forEach((p, i) => {
    p.badge = document.createElement('button'); p.badge.type = 'button'; p.badge.className = 'rvbadge';
    p.badge.onclick = e => { e.stopPropagation(); e.preventDefault(); ok[p.id] = !ok[p.id]; try { localStorage.setItem(KEY, JSON.stringify(ok)); } catch (x) {} draw(); };
    p.badge.onkeydown = e => e.stopPropagation();
    p.title.append(p.badge);
    p.more = document.createElement('div'); p.more.className = 'rvmore'; p.more.hidden = true;
    (p.box && p.box.tagName === 'LI' ? p.title : p.box ? p.title : p.title).after(p.more);
  });
  const panel = document.createElement('div'); panel.id = 'rv';
  panel.innerHTML = '<div class="head"><b></b><button type="button" class="p" aria-label="Предыдущее место">←</button><button type="button" class="n" aria-label="Следующее место">→</button><button type="button" class="l">Список</button></div><div class="list" hidden></div>';
  document.body.append(panel);
  const box = $('.list', panel);
  const paths = $$('[data-review=path]').length;
  function go(i) {
    cur = i; const p = list[i];
    if (!p.marks.some(shown)) apply(needs(p.marks[0]));
    location.hash = '#' + p.id;
    setTimeout(() => {
      p.marks.forEach(m => { for (let d = m.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; });
      if (p.box?.classList.contains('closed')) p.title.click();
      p.title.scrollIntoView(); draw(); }, 60);
  }
  const shown = e => !e.closest('.hide,[hidden]');
  function step(d) { for (let k = 1; k <= list.length; k++) { const i = (cur + d * k + list.length * 2) % list.length; if (!ok[list[i].id]) return go(i); } }
  $('.n', panel).onclick = () => step(1);
  $('.p', panel).onclick = () => { if (cur < 0) cur = 0; step(-1); };
  $('.l', panel).onclick = () => { box.hidden = !box.hidden; };
  function draw() {
    const left = list.filter(p => !ok[p.id]);
    $('b', panel).textContent = left.length ? `Проверить: ${left.length} из ${list.length}` : 'Всё проверено';
    list.forEach(p => {
      p.badge.textContent = ok[p.id] ? '✓ Проверено' : 'Проверить'; p.badge.classList.toggle('ok', !!ok[p.id]);
      p.badge.title = ok[p.id] ? 'Вернуть отметку' : 'Нажми, когда проверишь';
      p.marks.forEach(m => m.classList.toggle('rvok', !!ok[p.id]));
      const other = new Map; if (!ok[p.id]) p.marks.filter(m => !shown(m)).forEach(m => { const n = needs(m), t = label(n); if (t) other.set(t, n); });
      p.more.hidden = !other.size; p.more.replaceChildren();
      if (other.size) { p.more.append('Здесь есть ещё изменения, при другом выборе: ');
        other.forEach((n, t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = e => { e.stopPropagation(); apply(n); draw(); p.title.scrollIntoView(); }; p.more.append(b); }); }
    });
    $$('#nav > a').forEach(a => { const n = left.filter(p => p.page.id === a.dataset.page).length; a.classList.toggle('rvhas', n > 0); a.dataset.rv = n || ''; });
    box.replaceChildren(); let page;
    list.forEach((p, i) => { if (p.page !== page) { page = p.page; const h = document.createElement('h5'); h.textContent = page.dataset.title; box.append(h); }
      const a = document.createElement('a'); a.textContent = p.name; a.className = (ok[p.id] ? 'ok' : '') + (i === cur ? ' cur' : ''); a.onclick = () => go(i); box.append(a); });
    box.insertAdjacentHTML('beforeend', `<p>Серым подсвечены ${paths} мест, где только путь записан целиком или группа названа заголовком. Смысл там прежний, в счёт они не входят.</p>`);
  }
  $$('.wizard .opt').forEach(o => o.addEventListener('click', () => setTimeout(draw, 0)));
  draw();
})();
