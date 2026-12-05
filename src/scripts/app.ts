// Innings client: search, follow, compare tray, sortable/filterable tables, mobile menu.
// Storage is per-browser and wrapped in try/catch (it can be unavailable).

const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
};
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();

// ── Mobile menu ────────────────────────────────────────
$('[data-menu]')?.addEventListener('click', (e) => {
  const b = e.currentTarget as HTMLButtonElement; const n = $('#nav')!;
  const open = n.classList.toggle('open'); b.setAttribute('aria-expanded', String(open));
});

// ── Search ─────────────────────────────────────────────
type Item = { k: 'Player' | 'Team' | 'Season' | 'Page'; n: string; m: string; u: string; a?: string[]; c?: string; w?: number };
let index: Item[] | null = null;
const dlg = $('#search') as HTMLDialogElement;
const input = $('input', dlg) as HTMLInputElement;
const list = $('#search-results')!;
let sel = 0;

async function openSearch() {
  if (!dlg.open) dlg.showModal();
  input.value = ''; render('');
  input.focus();
  if (!index) { try { index = await (await fetch('/search.json')).json(); render(input.value); } catch { list.innerHTML = '<li class="grp">Search index could not be loaded.</li>'; } }
}
function score(it: Item, q: string) {
  const names = [it.n, ...(it.a ?? [])].map(norm);
  let best = 0;
  for (const n of names) {
    if (n === q) best = Math.max(best, 100);
    else if (n.startsWith(q)) best = Math.max(best, 80);
    else if (n.split(' ').some((w) => w.startsWith(q))) best = Math.max(best, 60);
    else if (q.split(' ').every((t) => n.includes(t))) best = Math.max(best, 40);
  }
  return best ? best + (it.w ?? 0) : 0;
}
function render(raw: string) {
  const q = norm(raw);
  if (!index) { list.innerHTML = '<li class="grp">Loading…</li>'; return; }
  let items: Item[];
  if (!q) items = index.filter((i) => i.w && i.w >= 8).slice(0, 8);
  else items = index.map((i) => [i, score(i, q)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([i]) => i);
  sel = 0;
  if (!items.length) { list.innerHTML = `<li class="grp">No match for “${raw.replace(/</g, '&lt;')}”. Try a surname, a team code like CSK, or a year.</li>`; return; }
  list.innerHTML = (q ? '' : '<li class="grp">Popular</li>') + items.map((i, ix) => `
    <li role="option" aria-selected="${ix === 0}"><a href="${i.u}">
      <span class="${i.k === 'Team' ? 'mono sm' : 'face'}" style="--c:${i.c ?? 'var(--rule-2)'};${i.k === 'Team' ? `--k:#fff` : ''}" aria-hidden="true">${i.k === 'Team' ? i.n.split(' ').map((w) => w[0]).join('').slice(0, 3) : i.k === 'Season' ? i.n.slice(-2) : i.n.split(' ').map((w) => w[0]).filter((c) => /[A-Z]/.test(c)).slice(0, 2).join('')}</span>
      <span><span class="r-name">${i.n}</span><br><span class="r-meta">${i.m}</span></span>
      <span class="r-kind">${i.k}</span></a></li>`).join('');
}
function move(d: number) {
  const opts = $$('li[role=option]', list); if (!opts.length) return;
  opts[sel]?.setAttribute('aria-selected', 'false');
  sel = (sel + d + opts.length) % opts.length;
  opts[sel].setAttribute('aria-selected', 'true'); opts[sel].scrollIntoView({ block: 'nearest' });
}
input?.addEventListener('input', () => render(input.value));
input?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
  else if (e.key === 'Enter') { const a = $$<HTMLAnchorElement>('li[role=option] a', list)[sel]; if (a) location.href = a.href; }
});
dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
$$('[data-open-search]').forEach((b) => b.addEventListener('click', openSearch));
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); }
});

// ── Follow ─────────────────────────────────────────────
type Fav = { id: string; label: string; href: string; kind: string };
const FKEY = 'innings.follow';
function syncFollow() {
  const favs = store.get<Fav[]>(FKEY, []);
  $$('[data-follow]').forEach((b) => {
    const on = favs.some((f) => f.id === b.dataset.follow);
    b.setAttribute('aria-pressed', String(on));
    const l = $('.lbl', b); if (l) l.textContent = on ? 'Following' : 'Follow';
    const s = $('.star', b); if (s) s.textContent = on ? '★' : '☆';
  });
  $$('[data-following]').forEach((box) => {
    const empty = $('[data-following-empty]', box.parentElement!);
    if (!favs.length) { box.innerHTML = ''; empty?.removeAttribute('hidden'); return; }
    empty?.setAttribute('hidden', '');
    box.innerHTML = favs.map((f) => `<a class="btn ghost" href="${f.href}"><span class="tag">${f.kind}</span>${f.label}</a>`).join('');
  });
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-follow]'); if (!b) return;
  const favs = store.get<Fav[]>(FKEY, []);
  const id = b.dataset.follow!; const i = favs.findIndex((f) => f.id === id);
  if (i >= 0) favs.splice(i, 1); else favs.unshift({ id, label: b.dataset.label!, href: b.dataset.href!, kind: id.split(':')[0] === 'team' ? 'Team' : 'Player' });
  store.set(FKEY, favs.slice(0, 24)); syncFollow();
});
syncFollow();

// ── Compare tray ───────────────────────────────────────
type Cmp = { slug: string; label: string };
const CKEY = 'innings.compare';
function syncTray() {
  const items = store.get<Cmp[]>(CKEY, []);
  const tray = $('#tray')!;
  tray.classList.toggle('on', items.length > 0 && !location.pathname.startsWith('/compare'));
  $('.chips', tray)!.innerHTML = items.map((c) => `<span class="chip">${c.label}<button type="button" aria-label="Remove ${c.label}" data-uncompare="${c.slug}">×</button></span>`).join('');
  ($('a.go', tray) as HTMLAnchorElement).href = `/compare/?p=${items.map((c) => c.slug).join(',')}`;
  $$('[data-compare]').forEach((b) => {
    const on = items.some((c) => c.slug === b.dataset.compare);
    b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'In compare' : 'Compare';
  });
}
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const add = t.closest<HTMLElement>('[data-compare]');
  const rm = t.closest<HTMLElement>('[data-uncompare]');
  if (!add && !rm) return;
  let items = store.get<Cmp[]>(CKEY, []);
  if (rm) items = items.filter((c) => c.slug !== rm.dataset.uncompare);
  else if (add) {
    const slug = add.dataset.compare!;
    if (items.some((c) => c.slug === slug)) items = items.filter((c) => c.slug !== slug);
    else { items.push({ slug, label: add.dataset.label! }); if (items.length > 4) items.shift(); }
  }
  store.set(CKEY, items); syncTray();
});
syncTray();

// ── Tables: sort + filter ──────────────────────────────
$$<HTMLTableElement>('table[data-table]').forEach((table) => {
  const tbody = table.tBodies[0];
  const ths = $$<HTMLTableCellElement>('th[data-sort]', table);
  ths.forEach((th) => th.addEventListener('click', () => {
    const col = Array.from(th.parentElement!.children).indexOf(th);
    const type = th.dataset.sort;
    const dir = th.getAttribute('aria-sort') === 'descending' ? 'ascending' : 'descending';
    ths.forEach((x) => x.removeAttribute('aria-sort')); th.setAttribute('aria-sort', dir);
    const rows = Array.from(tbody.rows);
    const val = (r: HTMLTableRowElement) => { const c = r.cells[col]; const v = c?.dataset.v ?? c?.textContent?.trim() ?? ''; return type === 'num' ? (v === '' || v === '—' ? -Infinity : parseFloat(v)) : v.toLowerCase(); };
    rows.sort((a, b) => { const x = val(a), y = val(b); const r = x < y ? -1 : x > y ? 1 : 0; return dir === 'ascending' ? r : -r; });
    rows.forEach((r) => tbody.appendChild(r));
    renumber(table);
  }));
  const form = document.querySelector<HTMLFormElement>(`form[data-filters-for="${table.id}"]`);
  if (form) {
    const apply = () => {
      const fd = new FormData(form); const q = norm(String(fd.get('q') ?? ''));
      let shown = 0;
      Array.from(tbody.rows).forEach((r) => {
        let ok = true;
        fd.forEach((v, k) => {
          if (k === 'q' || !v) return;
          const have = (r.dataset[k] ?? '').split(' ');
          if (!have.includes(String(v))) ok = false;
        });
        if (q && !norm(r.dataset.q ?? r.textContent ?? '').includes(q)) ok = false;
        r.hidden = !ok; if (ok) shown++;
      });
      let any = !!q; fd.forEach((v, k) => { if (k !== 'q' && v) any = true; });
      table.classList.toggle('filtering', any);
      const c = $('[data-count]', form); if (c) c.textContent = `${shown} of ${tbody.rows.length}`;
      const e = document.getElementById(`${table.id}-empty`); if (e) e.hidden = shown > 0;
      renumber(table);
      const url = new URL(location.href);
      fd.forEach((v, k) => { if (v) url.searchParams.set(k, String(v)); else url.searchParams.delete(k); });
      history.replaceState(null, '', url);
    };
    const params = new URLSearchParams(location.search);
    params.forEach((v, k) => { const el = form.elements.namedItem(k) as HTMLInputElement | HTMLSelectElement | null; if (el) el.value = v; });
    form.addEventListener('input', apply); form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('reset', () => setTimeout(apply));
    apply();
  }
});
function renumber(table: HTMLTableElement) {
  let i = 0; Array.from(table.tBodies[0].rows).forEach((r) => { if (!r.hidden) { const c = r.querySelector('.rank'); if (c) c.textContent = String(++i); } });
}

// ── Season selectors that navigate ─────────────────────
$$<HTMLSelectElement>('select[data-nav]').forEach((s) => s.addEventListener('change', () => { if (s.value) location.href = s.value; }));

// ── Player profile: season filter for IPL stats ─────────────────
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tween(el: HTMLElement, to: string) {
  const m = /^(\d+)(\.\d+)?$/.exec(to);
  const fromN = parseFloat(el.textContent || '0');
  if (!m || reduce || isNaN(fromN)) { el.textContent = to; return; }
  const dec = m[2] ? m[2].length - 1 : 0, target = parseFloat(to), t0 = performance.now(), dur = 520;
  const step = (t: number) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = (fromN + (target - fromN) * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); else el.textContent = to; };
  requestAnimationFrame(step);
}
$$('[data-stats]').forEach((root) => {
  const views = JSON.parse($('[data-stats-json]', root)!.textContent || '{}');
  const chips = $$<HTMLButtonElement>('.chip', root);
  const bars = $('.ipl-bars', root);
  const cap = $('[data-st-caption]', root);
  const capAll = cap?.textContent ?? '';
  const pick = (key: string) => {
    const d = views[key]; if (!d) return;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === key)));
    $$('[data-f]', root).forEach((el) => { const v = String(d[el.dataset.f!] ?? '–'); if (el.textContent !== v) { tween(el, v); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 450); } });
    $$('[data-team-for]', root).forEach((el) => (el.hidden = key === 'all' ? el.dataset.teamFor !== 'all' : el.dataset.teamFor !== d.t));
    const tot = d.r + d.w * 25 || 1;
    const sb = $('[data-share="bat"]', root), sw = $('[data-share="bowl"]', root);
    if (sb) sb.style.width = `${(d.r / tot) * 100}%`; if (sw) sw.style.width = `${((d.w * 25) / tot) * 100}%`;
    bars?.classList.toggle('picked', key !== 'all');
    $$('.col[data-pick]', root).forEach((g) => g.classList.toggle('on', g.dataset.pick === key));
    if (cap) cap.textContent = key === 'all' ? capAll : `IPL ${key} · ${d.m} match${d.m === 1 ? '' : 'es'}`;
    const c = chips.find((x) => x.dataset.v === key); c?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  root.addEventListener('click', (e) => {
    const t = e.target as Element;
    const c = t.closest<HTMLElement>('.chip'); if (c) return pick(c.dataset.v!);
    const g = t.closest<HTMLElement>('.col[data-pick]'); if (g) { const k = g.dataset.pick!; const cur = chips.find((x) => x.getAttribute('aria-pressed') === 'true')?.dataset.v; pick(cur === k ? 'all' : k); }
  });
  root.addEventListener('keydown', (e) => {
    const g = (e.target as Element).closest<HTMLElement>('.col[data-pick]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
});

// ── Player profile: market value chart tooltip ──────────────────
$$('[data-chart]').forEach((fig) => {
  const tip = $('.mvtip', fig)!;
  const show = (r: HTMLElement) => {
    const d = r.dataset;
    tip.innerHTML = `<b>${d.s} · ${d.t}</b><div class="r"><span>Market value</span><strong class="mvv">${d.mv}</strong></div><div class="r"><span>Salary</span><strong>${d.pay}</strong></div><div class="r"><span>Signing</span>${d.how}</div><div class="s">${d.st}</div>`;
    tip.hidden = false;
    const w = fig.clientWidth, x = parseFloat(d.x!) * w, h = fig.clientHeight, y = parseFloat(d.y!) * h;
    tip.style.left = `${Math.max(95, Math.min(w - 95, x))}px`; tip.style.top = `${Math.max(tip.offsetHeight + 16, y)}px`;
  };
  $$('rect.hit', fig).forEach((r) => { r.addEventListener('mouseenter', () => show(r)); r.addEventListener('click', () => show(r)); });
  fig.addEventListener('mouseleave', () => (tip.hidden = true));
});

// ── Reveal-on-scroll (honours cards) ───────────────────────────
const rv = $$('[data-reveal]');
if (rv.length) {
  if (!('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('in'));
  else { const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.2 }); rv.forEach((el) => io.observe(el)); }
}

// ── Clipped tables (records): show the first 15 rows until expanded ──
$$<HTMLButtonElement>('[data-unclip]').forEach((b) => {
  const t = document.getElementById(b.dataset.unclip!); if (!t) return;
  t.classList.add('clipped');
  b.addEventListener('click', () => { const on = t.classList.toggle('clipped'); b.textContent = on ? (b.dataset.more ?? 'Show all 50') : (b.dataset.less ?? 'Show top 15'); });
});

// ── Generic chart tooltip: rects carry pre-rendered data-tip HTML (built at compile time from our own data) ──
$$('[data-tipchart]').forEach((fig) => {
  const tip = $('.mvtip', fig)!;
  const show = (r: HTMLElement) => {
    tip.innerHTML = r.dataset.tip!; tip.hidden = false;
    const w = fig.clientWidth, h = fig.clientHeight;
    tip.style.left = `${Math.max(95, Math.min(w - 95, parseFloat(r.dataset.x!) * w))}px`;
    tip.style.top = `${Math.max(tip.offsetHeight + 16, parseFloat(r.dataset.y!) * h)}px`;
  };
  $$('[data-tip]', fig).forEach((r) => { r.addEventListener('mouseenter', () => show(r)); r.addEventListener('focus', () => show(r)); });
  fig.addEventListener('mouseleave', () => (tip.hidden = true));
});

// ── Live "days to go" for the 2027 auction (server value is a fallback) ──
document.querySelectorAll<HTMLElement>('[data-days-to]').forEach((el) => { const ms = Date.parse(el.dataset.daysTo!) - Date.now(); if (!Number.isNaN(ms)) el.textContent = String(Math.max(0, Math.ceil(ms / 864e5))); });

// ── Tour: first-visit welcome, nudge elsewhere, and "Take the tour" anywhere ──
{
  const help = $('[data-help]') as HTMLButtonElement | null; const pop = $('#help-pop');
  const setHelp = (open: boolean) => { if (!help || !pop) return; pop.hidden = !open; help.setAttribute('aria-expanded', String(open)); };
  help?.addEventListener('click', (e) => { e.stopPropagation(); setHelp(pop!.hidden); });
  document.addEventListener('click', (e) => { if (pop && !pop.hidden && !pop.contains(e.target as Node)) setHelp(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setHelp(false); });
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest('[data-tour]');
    if (!t) return;
    e.preventDefault(); setHelp(false);
    $('#nav')?.classList.remove('open'); $('[data-menu]')?.setAttribute('aria-expanded', 'false');
    import('./tour').then((m) => m.openTour(0));
  });
  const st = store.get<{ welcomed?: boolean; nudged?: boolean; done?: boolean; skipped?: boolean }>('innings:tour', {});
  const path = location.pathname;
  const quiet = /^\/(guide|squad-builder\/wall)\//.test(path) || new URLSearchParams(location.search).has('s');
  const free = () => !document.querySelector('dialog[open]');
  if (!st.done && !st.skipped && !st.welcomed) {
    if (path === '/') setTimeout(() => { if (free()) import('./tour').then((m) => m.openTour(0, true)); }, 1200);
    else if (!st.nudged && !quiet) setTimeout(() => { if (free()) import('./tour').then((m) => m.showNudge()); }, 3000);
  }
}
