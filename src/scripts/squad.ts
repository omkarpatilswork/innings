import { wallOn, supa, currentUser, openSignIn, setPending, takePending, niceError } from './wall-core';
// Squad Builder: buy players from the IPL 2027 auction list for one team, within its purse and slots, then save and share.
type Role = 'BAT' | 'WK' | 'AR' | 'BOWL';
type Kit = [string, string, string, string];
interface LP { id: number; n: string; s: string | null; r: Role; role: string; c: string; o: 0 | 1; st: 'C' | 'U' | 'A'; b: number; v: number; k: 'innings' | 'list'; t: string | null; kit: Kit; i: string; a: number; steps: [string, string, string][] }
interface Kept { n: string; s: string | null; r: Role; o: 0 | 1; no: number | null; i: string }
interface Team { id: string; slug: string; short: string; name: string; color: string; ink: string; logo: string; purse: number; kept: Kept[]; os: number; slots: number; osSlots: number; mustBuy: number; kit: Kit; rules: { max: number; min: number; maxOverseas: number } }

const root = document.querySelector<HTMLElement>('[data-sb]');
if (root) init();

function init() {
  const T: Team = JSON.parse(document.getElementById('sb-team')!.textContent!);
  const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
  const KEY = `innings:sb:${T.id}`;
  const SHORT: Record<string, string> = { csk: 'CSK', mi: 'MI', rcb: 'RCB', kkr: 'KKR', rr: 'RR', srh: 'SRH', dc: 'DC', pbks: 'PBKS', gt: 'GT', lsg: 'LSG' };
  const ROLE_NAME: Record<Role, string> = { BAT: 'Batters', WK: 'Keepers', AR: 'All-rounders', BOWL: 'Bowlers' };
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const L = (cr: number) => Math.round(cr * 100); // work in lakh to avoid float drift
  const fmt = (lakh: number) => (Math.abs(lakh) >= 100 ? `₹${+(lakh / 100).toFixed(2)} Cr` : `₹${lakh} L`);
  const PURSE = L(T.purse);

  let list: LP[] = [];
  let byId = new Map<number, LP>();
  let picks: number[] = [];
  let name = `My ${T.short} for 2027`;
  let finished = false;
  const f = { q: '', role: 'all', origin: 'all', cap: 'all', rel: 'all', sort: 'price', only: false };

  // ---- state
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ picks, name, finished, at: Date.now() })); } catch { /* storage off */ } };
  // A squad from a link or storage keeps its buys in order only while they fit the slots, overseas slots and purse
  const fit = (ids: number[]) => {
    const out: number[] = []; let cost = 0, os = 0;
    for (const id of new Set(ids)) {
      const p = byId.get(id); if (!p || out.length >= T.slots) continue;
      if ((p.o && os >= T.osSlots) || cost + L(p.v) > PURSE) continue;
      out.push(id); cost += L(p.v); if (p.o) os++;
    }
    return out;
  };
  function load() {
    const u = new URL(location.href);
    const s = u.searchParams.get('s');
    if (s) {
      picks = fit(s.split('.').map(Number));
      name = (u.searchParams.get('n') || name).slice(0, 40);
      finished = true;
      $('sb-shared').hidden = false;
      return;
    }
    try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) { picks = fit(d.picks || []); name = d.name || name; finished = !!d.finished; } } catch { /* ignore */ }
  }

  const sum = () => {
    const bought = picks.map((id) => byId.get(id)!);
    const spent = bought.reduce((t, p) => t + L(p.v), 0);
    const osB = bought.filter((p) => p.o).length;
    const squad = T.kept.length + bought.length;
    const need = Math.max(0, T.rules.min - squad);
    const avail = list.filter((p) => !picks.includes(p.id));
    const cheapest = avail.length ? Math.min(...avail.map((p) => L(p.v))) : 0;
    return { bought, spent, left: PURSE - spent, osB, squad, need, slotsLeft: T.slots - bought.length, osLeft: T.osSlots - osB, cheapest };
  };
  type S = ReturnType<typeof sum>;
  // Why a player can't be bought right now (null = he can)
  function block(p: LP, s: S): string | null {
    if (picks.includes(p.id)) return 'In your squad';
    if (s.slotsLeft <= 0) return 'Squad full';
    if (p.o && s.osLeft <= 0) return 'Overseas full';
    if (L(p.v) > s.left) return 'Over budget';
    const reserve = Math.max(0, s.need - 1) * s.cheapest;
    if (L(p.v) > s.left - reserve) return `Keep ${fmt(reserve)} for ${s.need - 1} more`;
    return null;
  }
  const isDone = (s: S) => s.slotsLeft <= 0 || !list.some((p) => block(p, s) === null);

  // ---- jersey
  const SHIRT = 'M13 3 L8 5 L2 11 L6 17 L9 15 L9 37 L31 37 L31 15 L34 17 L38 11 L32 5 L27 3 C25.5 6 14.5 6 13 3 Z';
  const SLEEVE = 'M2 11 L6 17 L9 15 L8.4 13 Z M38 11 L34 17 L31 15 L31.6 13 Z';
  const COLLAR = 'M13 3 C14.5 6 25.5 6 27 3 L25 2.6 C23.5 4.6 16.5 4.6 15 2.6 Z';
  const FONT = "'Schibsted Grotesk Variable', system-ui, sans-serif";
  const jersey = (k: Kit, ini: string, no: number | null, size = 34) =>
    `<svg class="jersey" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><path d="${SHIRT}" fill="${k[0]}" stroke="${k[3]}" stroke-width="1" stroke-linejoin="round"/><path d="${SLEEVE}" fill="${k[1]}"/><path d="${COLLAR}" fill="${k[1]}"/>` +
    (no != null
      ? `<text x="20" y="${no >= 100 ? 24 : 25}" text-anchor="middle" font-size="${no >= 100 ? 10 : 13}" font-weight="700" fill="${k[2]}" font-family="${FONT}">${no}</text><text x="20" y="33.5" text-anchor="middle" font-size="6.4" font-weight="700" fill="${k[2]}" opacity=".85" letter-spacing=".4" font-family="${FONT}">${ini}</text>`
      : `<text x="20" y="26" text-anchor="middle" font-size="10.5" font-weight="700" fill="${k[2]}" letter-spacing=".3" font-family="${FONT}">${ini}</text>`) + '</svg>';
  const meta = (p: LP) => [p.role, p.c, p.st === 'U' ? 'Uncapped' : null, p.t ? `Released by ${SHORT[p.t] ?? p.t.toUpperCase()}` : null].filter(Boolean).join(' · ');

  // ---- render
  function render() {
    const s = sum();
    const done = isDone(s);
    const pct = (a: number, b: number) => (b ? Math.max(0, Math.min(100, (a / b) * 100)) : 100);
    const meter = (k: string, v: string, sub: string, p: number, c = 'var(--red)') => `<div class="sb-m"><span class="kicker">${k}</span><b>${v}</b><span class="sb-m-bar"><i style="width:${p}%;background:${c}"></i></span><span class="xs muted">${sub}</span></div>`;
    $('sb-meters').innerHTML =
      meter('Purse left', fmt(s.left), `${fmt(s.spent)} spent`, pct(s.left, PURSE)) +
      meter('Slots', `${s.bought.length} of ${T.slots}`, s.slotsLeft ? `${s.slotsLeft} to fill` : 'Full', pct(s.bought.length, T.slots), 'var(--ink)') +
      meter('Overseas', `${s.osB} of ${T.osSlots}`, s.osLeft ? `${s.osLeft} left` : 'Full', pct(s.osB, T.osSlots), '#C9A23F') +
      meter('Squad', `${s.squad} of ${T.rules.max}`, s.need ? `${s.need} more to reach ${T.rules.min}` : `${T.os + s.osB} overseas`, pct(s.squad, T.rules.max), 'var(--green)');
    $('sb-tab-squad').textContent = String(s.squad);

    // squad pane
    const bought = s.bought.length
      ? s.bought.map((p) => `<li class="sb-b">${jersey(T.kit, p.i, null, 40)}<div class="sb-b-n"><button type="button" class="sb-link" data-open="${p.id}">${esc(p.n)}</button><span class="xs muted">${esc(p.role)}${p.o ? ' · Overseas' : ''} · base ${fmt(p.b)}</span></div><b class="sb-price">${fmt(L(p.v))}</b><button type="button" class="sb-x" data-remove="${p.id}" aria-label="Remove ${esc(p.n)}">×</button></li>`).join('')
      : `<li class="sb-empty">No buys yet. Open the auction list and add players: you have ${fmt(PURSE)}, ${T.slots} slots and ${T.osSlots} overseas slots.</li>`;
    const kept = (['BAT', 'WK', 'AR', 'BOWL'] as Role[]).map((r) => {
      const ks = T.kept.filter((k) => k.r === r);
      return ks.length ? `<div class="sb-k"><span class="kicker">${ROLE_NAME[r]}</span><div class="sb-k-j">${ks.map((k) => `<a href="${k.s ? `/players/${k.s}/` : '#'}" title="${esc(k.n)}${k.o ? ' (overseas)' : ''}">${jersey(T.kit, k.i, k.no, 34)}</a>`).join('')}</div></div>` : '';
    }).join('');
    const doneBox = done || finished
      ? `<div class="sb-done"><p class="kicker" style="color:var(--green)">${s.slotsLeft <= 0 ? 'Squad full' : done ? 'Purse spent' : 'Squad finished'}</p>
         <h3 class="sb-done-h">${s.bought.length} buys, ${fmt(s.spent)} spent</h3>
         <label class="sb-name"><span class="kicker">Name your squad</span><input type="text" id="sb-name" maxlength="40" value="${esc(name)}" /></label>
         <div class="sb-actions"><button type="button" class="btn sb-primary" data-share>Save and share</button>${!done ? '<button type="button" class="btn ghost" data-unfinish>Keep buying</button>' : ''}</div></div>`
      : '';
    $('sb-squad').innerHTML = doneBox +
      `<div class="sb-sec"><div class="sb-sec-h"><span class="kicker red">Bought · ${s.bought.length}</span><span class="xs muted">Each costs his Innings value</span></div><ul class="sb-bl">${bought}</ul>` +
      (!done && !finished && !s.need && s.bought.length ? `<div class="sb-fin"><span class="xs muted">${s.squad} players is a full squad. Keep buying, or finish here.</span><button type="button" class="btn ghost" data-finish>Finish squad</button></div>` : '') + '</div>' +
      `<div class="sb-sec"><div class="sb-sec-h"><span class="kicker">Kept · ${T.kept.length}</span><span class="xs muted">Retained and traded in</span></div>${kept}</div>`;

    // list pane
    const q = f.q.trim().toLowerCase();
    let rows = list.filter((p) => (f.role === 'all' || p.r === f.role) && (f.origin === 'all' || (f.origin === 'os' ? p.o : !p.o)) && (f.cap === 'all' || p.st === f.cap)
      && (f.rel === 'all' || p.t === T.id) && (!q || p.n.toLowerCase().includes(q) || p.c.toLowerCase() === q));
    if (f.only) rows = rows.filter((p) => block(p, s) === null);
    const cmp: Record<string, (a: LP, b: LP) => number> = { price: (a, b) => b.v - a.v || b.b - a.b, cheap: (a, b) => a.v - b.v || a.b - b.b, base: (a, b) => b.b - a.b || b.v - a.v, name: (a, b) => a.n.localeCompare(b.n), age: (a, b) => a.a - b.a };
    rows.sort(cmp[f.sort]);
    $('sb-count').textContent = `${rows.length} of ${list.length} players`;
    $('sb-rows').innerHTML = rows.map((p) => {
      const why = block(p, s);
      const mine = picks.includes(p.id);
      const act = mine
        ? `<button type="button" class="sb-act in" data-remove="${p.id}" aria-label="Remove ${esc(p.n)}">✓ In squad</button>`
        : why ? `<span class="sb-act off">${why}</span>` : `<button type="button" class="sb-act add" data-add="${p.id}" aria-label="Add ${esc(p.n)} for ${fmt(L(p.v))}">+ Add</button>`;
      return `<div class="sb-row${why && !mine ? ' dim' : ''}">${jersey(p.kit, p.i, null, 34)}<div class="sb-row-n"><button type="button" class="sb-link" data-open="${p.id}">${esc(p.n)}</button><span class="xs muted">${esc(meta(p))}</span></div>` +
        `${p.o ? '<span class="sb-tag os">Overseas</span>' : '<span></span>'}<span class="sb-base xs muted">Base ${fmt(p.b)}</span><b class="sb-price">${fmt(L(p.v))}</b>${act}</div>`;
    }).join('') || '<p class="muted" style="padding:16px 0">No players match these filters.</p>';

    // bottom bar (phones)
    $('sb-bar').innerHTML = `<div><span class="xs muted">${s.slotsLeft ? `${s.slotsLeft} slots to fill` : 'Squad full'}</span><b>${fmt(s.left)} left</b></div>` +
      (done || finished ? '<button type="button" class="btn sb-primary" data-share>Save and share</button>'
        : `<span class="sb-bar-b">${s.need || !s.bought.length ? '' : '<button type="button" class="btn ghost" data-finish>Finish</button>'}<button type="button" class="btn sb-primary" data-tab-go="list">Add players</button></span>`);
  }

  // ---- player dialog
  const dlg = $<HTMLDialogElement>('sb-player');
  function openPlayer(id: number) {
    const p = byId.get(id)!; const s = sum(); const why = block(p, s); const mine = picks.includes(p.id);
    $('sb-player-body').innerHTML = `<div class="sb-dlg-head">${jersey(mine ? T.kit : p.kit, p.i, null, 64)}<div><h2 id="sb-player-name" class="sb-dlg-t">${esc(p.n)}</h2><p class="xs muted">${esc(meta(p))} · age ${p.a}</p>${p.s ? `<a class="xs" href="/players/${p.s}/">Player page →</a>` : ''}</div><button type="button" class="sb-x" data-close aria-label="Close">×</button></div>
      <div class="sb-cost"><div><span class="kicker" style="color:#E9C46A">He costs</span><b>${fmt(L(p.v))}</b></div><p>Every player costs his ${p.k === 'innings' ? 'Innings market value' : 'list value'}, never less than his base price of ${fmt(p.b)}.</p></div>
      <details class="sb-steps"><summary>How this price is worked out</summary><ol>${p.steps.map(([a, b, c]) => `<li><span><b>${esc(a)}</b> ${esc(b)}</span><span>${esc(c)}</span></li>`).join('')}</ol></details>
      ${mine ? `<button type="button" class="btn ghost sb-wide" data-remove="${p.id}" data-close>Remove from squad</button>`
        : why ? `<p class="sb-why">${why}</p>` : `<p class="xs muted">After this buy: ${fmt(s.left - L(p.v))} left · ${s.slotsLeft - 1} slots to fill</p><button type="button" class="btn sb-primary sb-wide" data-add="${p.id}" data-close>Add to squad</button>`}`;
    dlg.showModal();
  }

  // ---- toast
  let tt: number | undefined;
  function toast(msg: string, undo?: () => void) {
    const el = $('sb-toast'); el.hidden = false;
    el.innerHTML = `<span>${msg}</span>${undo ? '<button type="button" data-undo>Undo</button>' : ''}`;
    (el as any)._undo = undo; clearTimeout(tt); tt = window.setTimeout(() => (el.hidden = true), 4000);
  }

  // ---- actions
  function add(id: number) {
    const p = byId.get(id)!; if (block(p, sum())) return;
    picks.push(id); finished = false; save(); render();
    toast(`${esc(p.n)} added for ${fmt(L(p.v))}`, () => remove(id, true));
  }
  function remove(id: number, quiet = false) {
    const p = byId.get(id)!; const at = picks.indexOf(id); if (at < 0) return;
    picks.splice(at, 1); finished = false; save(); render();
    if (!quiet) toast(`${esc(p.n)} removed`, () => { picks.splice(at, 0, id); save(); render(); });
  }
  function tab(which: string) {
    document.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === which)));
    root!.querySelector<HTMLElement>('.sb-body')!.dataset.pane = which;
  }

  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-add],[data-remove],[data-open],[data-close],[data-tab],[data-tab-go],[data-finish],[data-unfinish],[data-share],[data-undo],[data-sb-reset],[data-role],[data-img],[data-dl],[data-native],[data-copy],[data-wallpost]');
    if (!el) return;
    const d = el.dataset;
    if (d.add) add(+d.add);
    if (d.remove) remove(+d.remove);
    if (d.open) openPlayer(+d.open);
    if (d.close !== undefined) (el.closest('dialog') as HTMLDialogElement)?.close();
    if (d.tab) tab(d.tab);
    if (d.tabGo) tab(d.tabGo);
    if (d.finish !== undefined) { finished = true; save(); render(); tab('squad'); window.scrollTo({ top: root!.offsetTop, behavior: 'smooth' }); }
    if (d.unfinish !== undefined) { finished = false; save(); render(); tab('list'); }
    if (d.share !== undefined) { const n = document.getElementById('sb-name') as HTMLInputElement | null; if (n) name = n.value.trim().slice(0, 40) || name; finished = true; save(); render(); openShare(); }
    if (d.undo !== undefined) { const u = ($('sb-toast') as any)._undo; $('sb-toast').hidden = true; u?.(); }
    if (d.sbReset !== undefined) { history.replaceState(null, '', location.pathname); $('sb-shared').hidden = true; picks = []; finished = false; name = `My ${T.short} for 2027`; save(); render(); }
    if (d.role) { f.role = d.role; document.querySelectorAll<HTMLElement>('[data-role]').forEach((b) => b.setAttribute('aria-pressed', String(b === el))); render(); }
    if (d.img) { shareKind = d.img as 'post' | 'story'; drawShare(); }
    if (d.dl !== undefined) download();
    if (d.native !== undefined) nativeShare();
    if (d.copy !== undefined) copyLink();
    if (d.wallpost !== undefined) postToWall(el as HTMLButtonElement);
  });
  document.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'sb-q') { f.q = t.value; render(); }
    if (t.id === 'sb-name') { name = t.value.slice(0, 40); save(); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement & HTMLSelectElement;
    if (t.id === 'sb-only') f.only = t.checked;
    else if (t.id === 'sb-origin') f.origin = t.value; else if (t.id === 'sb-cap') f.cap = t.value; else if (t.id === 'sb-rel') f.rel = t.value; else if (t.id === 'sb-sort') f.sort = t.value; else return;
    render();
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  // ---- share
  const shareDlg = $<HTMLDialogElement>('sb-share');
  shareDlg.addEventListener('click', (e) => { if (e.target === shareDlg) shareDlg.close(); });
  let shareKind: 'post' | 'story' = 'post';
  let blob: Blob | null = null;
  // /s/ serves a preview card (squad image, name, spend) to WhatsApp, X and others, then opens the squad here
  const link = () => `${location.origin}/s/?t=${T.id}&p=${picks.join('.')}&n=${encodeURIComponent(name)}`;
  const caption = () => {
    const s = sum(); const top = [...s.bought].sort((a, b) => b.v - a.v).slice(0, 3).map((p) => p.n.split(' ').slice(-1)[0]);
    return `My ${T.short} for IPL 2027: ${top.join(', ')}${s.bought.length > 3 ? ` and ${s.bought.length - 3} more` : ''} for ${fmt(s.spent)}. Build yours on Innings:`;
  };
  function openShare() {
    const text = caption(); const url = link();
    $('sb-share-body').innerHTML = `<div class="sb-dlg-head"><div><h2 class="sb-dlg-t">Share your squad</h2><p class="xs muted">Saved on this device. No sign-in needed to share.</p></div><button type="button" class="sb-x" data-close aria-label="Close">×</button></div>
      <div class="sb-pills" role="group" aria-label="Image size"><button type="button" class="btn ghost" data-img="post" aria-pressed="${shareKind === 'post'}">Post · 3:4</button><button type="button" class="btn ghost" data-img="story" aria-pressed="${shareKind === 'story'}">Story · 9:16</button></div>
      <div class="sb-prev"><canvas id="sb-canvas" width="1080" height="1440" aria-label="Preview of your squad image"></canvas></div>
      ${wallOn ? `<div class="sb-wallpost" id="sb-wallpost"><div><b>Post it to the Squad Wall</b><span class="xs muted">Other fans can like it, comment on it and copy it.</span></div><button type="button" class="btn sb-primary" data-wallpost>Post to the Wall</button></div>` : ''}
      <div class="sb-share-btns">
        <button type="button" class="btn ${wallOn ? 'ghost' : 'sb-primary'}" data-native>Share image</button>
        <button type="button" class="btn ghost" data-dl>Download image</button>
        <button type="button" class="btn ghost" data-copy>Copy link</button>
        <a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}">WhatsApp</a>
        <a class="btn ghost" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}">X</a>
      </div>
      <p class="sb-cap">${esc(text)} ${esc(url)}</p>`;
    shareDlg.showModal();
    drawShare();
  }
  async function drawShare() {
    document.querySelectorAll<HTMLElement>('[data-img]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.img === shareKind)));
    const c = document.getElementById('sb-canvas') as HTMLCanvasElement | null; if (!c) return;
    blob = null;
    await drawCard(c, shareKind);
    c.toBlob((b) => (blob = b), 'image/png');
  }
  const fileName = () => `innings-${T.id}-squad-${shareKind}.png`;
  async function getBlob(): Promise<Blob> {
    if (blob) return blob;
    const c = document.getElementById('sb-canvas') as HTMLCanvasElement;
    return new Promise((res) => c.toBlob((b) => res(b!), 'image/png'));
  }
  async function download() {
    const b = await getBlob(); const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = fileName(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function nativeShare() {
    const b = await getBlob(); const file = new File([b], fileName(), { type: 'image/png' });
    const data: ShareData = { files: [file], title: name, text: `${caption()} ${link()}` };
    if (navigator.canShare?.(data)) { try { await navigator.share(data); } catch { /* cancelled */ } }
    else { await download(); toast('Image downloaded. Post it from your phone or computer.'); }
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText(link()); toast('Link copied'); } catch { prompt('Copy this link', link()); }
  }

  // Draw the share image on a canvas (1080 × 1440 post, 1080 × 1920 story)
  async function drawCard(c: HTMLCanvasElement, kind: 'post' | 'story') {
    const W = 1080, H = kind === 'post' ? 1440 : 1920;
    c.width = W; c.height = H;
    const g = c.getContext('2d')!;
    const SERIF = "'Newsreader Variable', Georgia, serif", SANS = "'Schibsted Grotesk Variable', system-ui, sans-serif";
    try { await Promise.all([document.fonts.load(`400 100px ${SERIF}`), document.fonts.load(`700 20px ${SANS}`), document.fonts.load(`500 20px ${SANS}`)]); } catch { /* fall back */ }
    const INK = '#141310', PAPER = '#F5F2EA', GOLD = '#E9C46A', MUTE = '#A9A396';
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(W - 40, 120, 0, W - 40, 120, 520); rg.addColorStop(0, 'rgba(168,38,28,.55)'); rg.addColorStop(1, 'rgba(168,38,28,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    const s = sum(); const X = 80; let y = kind === 'post' ? 70 : 210;
    const text = (t: string, x: number, yy: number, font: string, color: string, align: CanvasTextAlign = 'left', ls = 0) => { g.font = font; g.fillStyle = color; g.textAlign = align; (g as any).letterSpacing = `${ls}px`; g.fillText(t, x, yy); (g as any).letterSpacing = '0px'; };
    // wordmark
    text('Innings', X, y + 36, `500 44px ${SERIF}`, PAPER); g.font = `500 44px ${SERIF}`; const ww = g.measureText('Innings').width;
    g.fillStyle = GOLD; g.beginPath(); g.arc(X + ww + 14, y + 26, 7, 0, Math.PI * 2); g.fill();
    text('SQUAD BUILDER', W - X, y + 32, `700 17px ${SANS}`, MUTE, 'right', 3);
    y += 90;
    // team
    const logo = await new Promise<HTMLImageElement | null>((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = T.logo; });
    g.fillStyle = PAPER; roundRect(g, X, y, 100, 100, 24); g.fill();
    if (logo) { const r = Math.min(80 / logo.width, 80 / logo.height); g.drawImage(logo, X + 50 - (logo.width * r) / 2, y + 50 - (logo.height * r) / 2, logo.width * r, logo.height * r); }
    text(`MY ${T.name.toUpperCase()}`, X + 128, y + 44, `700 21px ${SANS}`, GOLD, 'left', 3);
    text('IPL 2027 AUCTION', X + 128, y + 78, `700 21px ${SANS}`, MUTE, 'left', 3);
    y += 150;
    // title (wraps to two lines, shrinks if needed)
    let size = kind === 'post' ? 112 : 132; let lines: string[] = [];
    for (; size >= 56; size -= 6) { g.font = `400 ${size}px ${SERIF}`; lines = wrap(g, name, W - 2 * X); if (lines.length <= 2) break; }
    lines.slice(0, 2).forEach((l, i) => text(l, X, y + size * 0.82 + i * size * 0.98, `400 ${size}px ${SERIF}`, PAPER, 'left', -size * 0.03));
    y += size * 0.98 * Math.min(2, lines.length) + 40;
    // jerseys
    const B = [...s.bought].sort((a, b) => b.v - a.v);
    const cols = 5, js = B.length > 10 ? 96 : kind === 'post' ? 120 : 140, cw = (W - 2 * X) / cols, rh = js + 86;
    const sh = new Path2D(SHIRT), sl = new Path2D(SLEEVE), co = new Path2D(COLLAR);
    B.slice(0, 15).forEach((p, i) => {
      const cx = X + cw * (i % cols) + cw / 2, top = y + Math.floor(i / cols) * rh;
      g.save(); g.translate(cx - js / 2, top); g.scale(js / 40, js / 40);
      g.fillStyle = T.kit[0]; g.fill(sh); g.strokeStyle = T.kit[3]; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(sh);
      g.fillStyle = T.kit[1]; g.fill(sl); g.fill(co);
      g.fillStyle = T.kit[2]; g.font = `700 10.5px ${SANS}`; g.textAlign = 'center'; g.fillText(p.i, 20, 26); g.restore();
      const last = p.n.split(' ').slice(-1)[0];
      text(last.length > 12 ? last.slice(0, 11) + '.' : last, cx, top + js + 30, `600 ${js > 100 ? 20 : 17}px ${SANS}`, '#E8E2D4', 'center');
      text(fmt(L(p.v)), cx, top + js + 66, `400 ${js > 100 ? 30 : 26}px ${SERIF}`, GOLD, 'center');
    });
    if (B.length > 15) text(`+ ${B.length - 15} more`, W - X, y + 3 * rh - 10, `600 20px ${SANS}`, MUTE, 'right');
    // stats + footer (anchored to the bottom)
    const bottom = H - (kind === 'post' ? 64 : 250);
    const sy = bottom - 230;
    g.fillStyle = '#3A372F'; g.fillRect(X, sy, W - 2 * X, 2);
    [['SPENT', fmt(s.spent), PAPER], ['LEFT', fmt(s.left), GOLD], ['SQUAD', `${s.squad} · ${T.os + s.osB} OS`, PAPER]].forEach(([k, v, col], i) => {
      const x = X + i * ((W - 2 * X) / 3);
      text(k, x, sy + 46, `700 16px ${SANS}`, MUTE, 'left', 3); text(v, x, sy + 104, `400 48px ${SERIF}`, col);
    });
    text('Build yours at', X, bottom - 46, `400 36px ${SERIF}`, PAPER); text('innings.site', X, bottom, `500 36px ${SERIF}`, GOLD);
    text('Independent fan site. Not affiliated', W - X, bottom - 30, `500 15px ${SANS}`, MUTE, 'right');
    text('with the BCCI or the IPL.', W - X, bottom - 6, `500 15px ${SANS}`, MUTE, 'right');
  }
  function wrap(g: CanvasRenderingContext2D, t: string, max: number) {
    const words = t.split(/\s+/); const out: string[] = []; let line = '';
    for (const w of words) { const test = line ? `${line} ${w}` : w; if (g.measureText(test).width > max && line) { out.push(line); line = w; } else line = test; }
    if (line) out.push(line); return out;
  }
  function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  // ---- post to the Squad Wall (sign-in needed; the database checks the squad and works out the money)
  async function postToWall(btn?: HTMLButtonElement) {
    if (!picks.length) return toast('Buy at least one player first.');
    const user = await currentUser();
    if (!user) { setPending({ kind: 'post', team: T.id, picks: [...picks], name }); return openSignIn('Sign in to post your squad.'); }
    if (btn) { btn.disabled = true; btn.textContent = 'Posting…'; }
    const s = await supa();
    const { data, error } = await s.from('squads').insert({ team: T.id, name, picks }).select('id').single();
    if (error) { if (btn) { btn.disabled = false; btn.textContent = 'Post to the Wall'; } return toast(esc(niceError(error))); }
    const url = `/squad-builder/wall/post/?id=${data.id}`;
    const box = document.getElementById('sb-wallpost');
    if (box) box.innerHTML = `<div><b>Posted to the Squad Wall</b><span class="xs muted">Share the post link so friends can like it.</span></div><a class="btn sb-primary" href="${url}">View it</a>`;
    else toast(`Posted to the Squad Wall. <a href="${url}" style="color:#E9C46A">View it</a>`);
  }

  // ---- go
  fetch('/squad-builder/data.json').then((r) => r.json()).then((d: LP[]) => {
    list = d; byId = new Map(list.map((p) => [p.id, p]));
    load(); render();
    if (wallOn) currentUser().then((u) => {
      if (!u) return;
      const p = takePending();
      if (p?.kind === 'post' && p.team === T.id) { picks = p.picks.filter((id) => byId.has(id)); name = p.name; finished = true; save(); render(); postToWall(); }
    });
  }).catch(() => { $('sb-squad').innerHTML = '<p class="muted">The auction list could not load. Refresh the page to try again.</p>'; });
}
