// The Squad Wall: fans' posted squads, likes, comments and reports. One script for the feed and for a single post.
import { wallOn, supa, currentUser, myName, openSignIn, setPending, takePending, esc, fmt, ago, niceError, jersey, AUCTION_START, needsWallWelcome, openWallWelcome } from './wall-core';

type Kit = [string, string, string, string];
interface LP { id: number; n: string; s: string | null; role: string; o: 0 | 1; v: number; i: string }
interface Team { id: string; short: string; name: string; logo: string; kit: Kit }
interface Sq { id: string; team: string; name: string; picks: number[]; spent_lakh: number; left_lakh: number; like_count: number; comment_count: number; created_at: string; user_id: string; profiles: { display_name: string } | null }

const root = document.querySelector<HTMLElement>('[data-wall]');
if (root) init(root.dataset.wall as 'feed' | 'post');

async function init(mode: 'feed' | 'post') {
  const $ = (id: string) => document.getElementById(id)!;
  const TEAMS: Record<string, Team> = Object.fromEntries((JSON.parse($('wall-teams').textContent!) as Team[]).map((t) => [t.id, t]));
  const body = $('wall-body');
  if (!wallOn) { body.innerHTML = `<div class="wall-empty"><h2 class="h2">The Wall opens soon</h2><p>Fans will post their squads here, like them and argue in the comments. Until then, <a href="/squad-builder/">build your squad</a> and share it.</p></div>`; return; }

  const [list, s] = await Promise.all([fetch('/squad-builder/data.json').then((r) => r.json() as Promise<LP[]>), supa()]);
  const P = new Map(list.map((p) => [p.id, p]));
  let me = await currentUser();
  let meName = me ? await myName(me.id) : '';
  let liked = new Set<string>();
  const SEL = 'id,team,name,picks,spent_lakh,left_lakh,like_count,comment_count,created_at,user_id,profiles!squads_user_id_fkey(display_name)';

  // ---- account bar
  function renderMe() {
    $('wall-me').innerHTML = me
      ? `<span class="xs">Signed in as <b>${esc(meName)}</b></span><button type="button" class="wall-txt" data-rename>Change name</button><button type="button" class="wall-txt" data-wallhelp>How the Wall works</button><button type="button" class="wall-txt" data-signout>Sign out</button>`
      : `<button type="button" class="wall-txt" data-wallhelp>How the Wall works</button><button type="button" class="btn ghost" data-signin>Sign in</button>`;
  }
  renderMe();
  s.auth.onAuthStateChange(async (_e, sess) => {
    const u = sess?.user ?? null;
    if ((u?.id ?? null) === (me?.id ?? null)) return;
    me = u; meName = me ? await myName(me.id) : ''; renderMe(); await loadLiked(); paint();
    if (me && await needsWallWelcome(me.id)) openWallWelcome(me.id, meName, 0, onRename);
  });

  // ---- a squad card
  const initials = (n: string) => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map((w) => w[0].toUpperCase()).slice(0, 2).join('') || 'F';
  const preAuction = (iso: string) => Date.parse(iso) < AUCTION_START;
  const postUrl = (id: string) => `${location.origin}/w/?id=${id}`; // preview card for shared Wall posts
  const copyUrl = (q: Sq) => `/squad-builder/${q.team}/?s=${q.picks.join('.')}&n=${encodeURIComponent(q.name)}`;
  function card(q: Sq, full = false) {
    const t = TEAMS[q.team]; const who = q.profiles?.display_name ?? 'Fan';
    const buys = q.picks.map((id) => P.get(id)).filter(Boolean).sort((a, b) => b!.v - a!.v) as LP[];
    const js = full
      ? `<ul class="wall-buys">${buys.map((p) => `<li>${jersey(t.kit, p.i, 34)}<span class="wall-bn">${p.s ? `<a href="/players/${p.s}/">${esc(p.n)}</a>` : esc(p.n)}<span class="xs muted">${esc(p.role)}${p.o ? ' · Overseas' : ''}</span></span><b class="sb-price">${fmt(Math.round(p.v * 100))}</b></li>`).join('')}</ul>`
      : `<div class="wall-js">${buys.map((p) => `<span title="${esc(p.n)}">${jersey(t.kit, p.i, 32)}</span>`).join('')}</div>`;
    const title = full ? `<h1 class="wall-t">${esc(q.name)}</h1>` : `<h3 class="wall-t"><a href="/squad-builder/wall/post/?id=${q.id}">${esc(q.name)}</a></h3>`;
    const mine = me?.id === q.user_id;
    return `<article class="wall-card" data-id="${q.id}">
      <div class="wall-by"><span class="wall-av" aria-hidden="true">${esc(initials(who))}</span><div><b>${esc(who)}</b><span class="xs muted">${esc(t.name)} · ${ago(q.created_at)}</span></div><span class="mono logo md"><img src="${t.logo}" alt="${esc(t.short)}" width="40" height="40" loading="lazy" /></span></div>
      <div class="wall-th">${title}${preAuction(q.created_at) ? '<span class="wall-stamp">Pre-auction</span>' : ''}</div>
      ${js}
      <div class="wall-stats xs"><span>${buys.length} buy${buys.length === 1 ? "" : "s"}</span><span>Spent <b>${fmt(q.spent_lakh)}</b></span><span>Left <b>${fmt(q.left_lakh)}</b></span></div>
      <div class="wall-acts">
        <button type="button" class="wall-act${liked.has(q.id) ? ' on' : ''}" data-like="${q.id}" aria-pressed="${liked.has(q.id)}" aria-label="Like">♥ <span>${q.like_count}</span></button>
        <a class="wall-act" href="/squad-builder/wall/post/?id=${q.id}#comments" >Comments <span>${q.comment_count}</span></a>
        <button type="button" class="wall-act" data-link="${q.id}">Share</button>
        <a class="wall-act" href="${copyUrl(q)}">Copy squad</a>
        <span class="wall-sp"></span>
        ${mine ? `<button type="button" class="wall-act" data-del="${q.id}">Delete</button>` : `<button type="button" class="wall-act" data-report="squad:${q.id}" aria-label="Report">Report</button>`}
      </div></article>`;
  }

  async function loadLiked(ids = rows.map((r) => r.id)) {
    liked = new Set();
    if (!me || !ids.length) return;
    const { data } = await s.from('likes').select('squad_id').eq('user_id', me.id).in('squad_id', ids);
    liked = new Set((data ?? []).map((r: any) => r.squad_id));
  }

  // ---- feed
  let rows: Sq[] = [];
  let comments: any[] = [];
  const f = { team: 'all', sort: 'likes', pre: false, mine: false, page: 0, done: false };
  async function loadFeed(reset = true) {
    if (reset) { f.page = 0; f.done = false; rows = []; }
    let qy = s.from('squads').select(SEL);
    if (f.mine && me) qy = qy.eq('user_id', me.id); else qy = qy.eq('hidden', false);
    if (f.team !== 'all') qy = qy.eq('team', f.team);
    if (f.pre) qy = qy.lt('created_at', new Date(AUCTION_START).toISOString());
    qy = (f.sort === 'likes' ? qy.order('like_count', { ascending: false }) : qy).order('created_at', { ascending: false }).range(f.page * 24, f.page * 24 + 23);
    $('wall-more').hidden = true;
    const { data, error } = await qy;
    if (error) { body.innerHTML = `<p class="muted">${esc(niceError(error))}</p>`; return; }
    rows = rows.concat(data as any); f.done = (data?.length ?? 0) < 24; f.page++;
    await loadLiked(); paint();
  }

  // ---- single post
  const postId = new URL(location.href).searchParams.get('id');
  async function loadPost() {
    if (!postId) { body.innerHTML = '<p class="muted">No squad picked. <a href="/squad-builder/wall/">Back to the Wall</a></p>'; return; }
    const { data, error } = await s.from('squads').select(SEL).eq('id', postId).maybeSingle();
    if (error || !data) { body.innerHTML = '<div class="wall-empty"><h2 class="h2">Squad not found</h2><p>It may have been deleted or hidden after reports. <a href="/squad-builder/wall/">Back to the Wall</a></p></div>'; return; }
    rows = [data as any];
    document.title = `${(data as any).name} · Squad Wall · Innings`;
    const c = await s.from('comments').select('id,body,created_at,user_id,profiles!comments_user_id_fkey(display_name)').eq('squad_id', postId).eq('hidden', false).order('created_at');
    comments = c.data ?? [];
    await loadLiked(); paint();
  }

  function paint() {
    if (mode === 'feed') {
      body.innerHTML = rows.length ? `<div class="wall-grid">${rows.map((q) => card(q)).join('')}</div>`
        : `<div class="wall-empty"><h2 class="h2">${f.mine ? 'You have not posted a squad yet' : 'No squads here yet'}</h2><p><a href="/squad-builder/">Build one</a> and post it from the share screen.</p></div>`;
      $('wall-more').hidden = f.done;
    } else {
      const q = rows[0]; if (!q) return;
      const cm = comments.map((c) => `<li class="wall-c"><span class="wall-av sm" aria-hidden="true">${esc(initials(c.profiles?.display_name ?? 'Fan'))}</span><div><div class="xs"><b>${esc(c.profiles?.display_name ?? 'Fan')}</b> <span class="muted">· ${ago(c.created_at)}</span></div><p>${esc(c.body)}</p>
        <div class="wall-c-acts">${me?.id === c.user_id ? `<button type="button" class="wall-txt" data-cdel="${c.id}">Delete</button>` : `<button type="button" class="wall-txt" data-report="comment:${c.id}">Report</button>`}</div></div></li>`).join('');
      body.innerHTML = `<div class="wall-post">${card(q, true)}<section class="wall-comments" id="comments"><h2 class="h2">${q.comment_count} comment${q.comment_count === 1 ? '' : 's'}</h2>
        <form class="wall-cform" id="wall-cform"><label class="sr" for="wall-cbody">Add a comment</label><textarea id="wall-cbody" maxlength="500" rows="2" placeholder="${me ? 'Add a comment' : 'Sign in to comment'}"></textarea><button type="submit" class="btn sb-primary">Post</button></form>
        <ul class="wall-cl">${cm || '<li class="muted">No comments yet. Start the argument.</li>'}</ul></section></div>`;
    }
  }

  // ---- toast
  let tt: number | undefined;
  function toast(m: string) { const el = $('sb-toast'); el.hidden = false; el.textContent = m; clearTimeout(tt); tt = window.setTimeout(() => (el.hidden = true), 3500); }

  // ---- actions
  async function like(id: string) {
    if (!me) { setPending({ kind: 'like', squad: id }); return openSignIn('Sign in to like squads.'); }
    const q = rows.find((r) => r.id === id); const on = liked.has(id);
    if (on) { liked.delete(id); if (q) q.like_count--; } else { liked.add(id); if (q) q.like_count++; }
    paint();
    const r = on ? await s.from('likes').delete().eq('squad_id', id).eq('user_id', me.id) : await s.from('likes').insert({ squad_id: id });
    if (r.error && !String(r.error.message).includes('duplicate')) { toast(niceError(r.error)); }
  }
  async function comment(text: string) {
    if (!postId) return;
    if (!me) { setPending({ kind: 'comment', squad: postId, body: text }); return openSignIn('Sign in to comment.'); }
    const { error } = await s.from('comments').insert({ squad_id: postId, body: text });
    if (error) return toast(niceError(error));
    await loadPost();
  }
  document.addEventListener('click', async (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-like],[data-link],[data-del],[data-report],[data-cdel],[data-signin],[data-signout],[data-rename],[data-team],[data-more],[data-wallhelp]');
    if (!el) return;
    const d = el.dataset;
    if (d.like) like(d.like);
    if (d.link) { try { await navigator.clipboard.writeText(postUrl(d.link)); toast('Link copied'); } catch { prompt('Copy this link', postUrl(d.link)); } }
    if (d.del && confirm('Delete this squad from the Wall? This cannot be undone.')) {
      const { error } = await s.from('squads').delete().eq('id', d.del);
      if (error) toast(niceError(error)); else if (mode === 'post') location.href = '/squad-builder/wall/'; else { rows = rows.filter((r) => r.id !== d.del); paint(); toast('Deleted'); }
    }
    if (d.cdel && confirm('Delete your comment?')) { const { error } = await s.from('comments').delete().eq('id', d.cdel); if (error) toast(niceError(error)); else loadPost(); }
    if (d.report) {
      if (!me) return openSignIn('Sign in to report a post.');
      const [type, id] = d.report.split(':');
      const { error } = await s.from('reports').insert({ target_type: type, target_id: id });
      toast(error ? (String(error.message).includes('duplicate') ? 'You already reported this.' : niceError(error)) : 'Reported. Posts that several fans report are hidden.');
    }
    if (d.signin !== undefined) openSignIn();
    if (d.wallhelp !== undefined) { if (me) openWallWelcome(me.id, meName, 1, onRename); else openSignIn('Sign in to post, like or comment.'); }
    if (d.signout !== undefined) { await s.auth.signOut(); }
    if (d.rename !== undefined && me) {
      const n = prompt('Your display name (2 to 30 characters)', meName)?.trim();
      if (n && n !== meName) { const { error } = await s.from('profiles').update({ display_name: n }).eq('id', me.id); if (error) toast(niceError(error)); else { meName = n; renderMe(); mode === 'feed' ? loadFeed() : loadPost(); } }
    }
    if (d.team) { f.team = d.team; document.querySelectorAll('[data-team]').forEach((b) => b.setAttribute('aria-pressed', String(b === el))); loadFeed(); }
    if (d.more !== undefined) loadFeed(false);
  });
  document.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement & HTMLSelectElement;
    if (t.id === 'wall-sort') { f.sort = t.value; loadFeed(); }
    if (t.id === 'wall-pre') { f.pre = t.checked; loadFeed(); }
    if (t.id === 'wall-mine') { if (t.checked && !me) { t.checked = false; return openSignIn('Sign in to see your squads.'); } f.mine = t.checked; loadFeed(); }
  });
  document.addEventListener('submit', (e) => {
    if ((e.target as HTMLElement).id !== 'wall-cform') return;
    e.preventDefault();
    const ta = document.getElementById('wall-cbody') as HTMLTextAreaElement; const v = ta.value.trim();
    if (v) comment(v);
  });

  function onRename(n: string) { meName = n; renderMe(); mode === 'feed' ? loadFeed() : loadPost(); }

  // ---- go: finish anything started before signing in
  if (mode === 'feed') await loadFeed(); else await loadPost();
  const pend = me ? takePending() : null;
  if (pend?.kind === 'like' && !liked.has(pend.squad)) { await s.from('likes').insert({ squad_id: pend.squad }); mode === 'feed' ? loadFeed() : loadPost(); }
  if (pend?.kind === 'comment' && pend.body && pend.squad === postId) comment(pend.body);
  if (me && await needsWallWelcome(me.id)) openWallWelcome(me.id, meName, 0, onRename);
}
