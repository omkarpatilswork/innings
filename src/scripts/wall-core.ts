// Squad Wall: the Supabase connection, sign-in and the shared bits used by the builder and the Wall pages.
import type { SupabaseClient, User } from '@supabase/supabase-js';

const URL_ = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
export const wallOn = !!(URL_ && KEY);
export const AUCTION_START = Date.parse('2026-12-16T11:00:00+05:30');
const PENDING = 'innings:wall:pending';

let client: Promise<SupabaseClient> | null = null;
export function supa(): Promise<SupabaseClient> {
  if (!wallOn) return Promise.reject(new Error('The Wall is not connected yet.'));
  client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(URL_!, KEY!, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } }));
  return client;
}
export async function currentUser(): Promise<User | null> {
  if (!wallOn) return null;
  const s = await supa();
  const { data } = await s.auth.getSession();
  return data.session?.user ?? null;
}
export async function myName(uid: string): Promise<string> {
  const s = await supa();
  const { data } = await s.from('profiles').select('display_name').eq('id', uid).maybeSingle();
  return data?.display_name ?? 'Fan';
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const fmt = (lakh: number) => (Math.abs(lakh) >= 100 ? `₹${+(lakh / 100).toFixed(2)} Cr` : `₹${lakh} L`);
export function ago(iso: string) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
export const niceError = (e: any) => String(e?.message || e || 'Something went wrong.').replace(/^.*?ERROR:\s*/, '');

// Something the fan asked for before signing in, done when they come back
export type Pending = { kind: 'post'; team: string; picks: number[]; name: string } | { kind: 'like' | 'comment'; squad: string; body?: string };
export function setPending(p: Pending) { try { sessionStorage.setItem(PENDING, JSON.stringify(p)); } catch { /* ignore */ } }
export function takePending(): Pending | null {
  try { const p = JSON.parse(sessionStorage.getItem(PENDING) || 'null'); sessionStorage.removeItem(PENDING); return p; } catch { return null; }
}

// ---- sign-in dialog (Google, or a link by email)
let dlg: HTMLDialogElement | null = null;
export function openSignIn(why = 'Sign in to post, like or comment.') {
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.className = 'sb-dlg wall-signin'; dlg.setAttribute('aria-label', 'Sign in');
    document.body.append(dlg);
    dlg.addEventListener('click', async (e) => {
      const el = e.target as HTMLElement;
      if (e.target === dlg || el.closest('[data-close]')) return dlg!.close();
      if (el.closest('[data-google]')) {
        const s = await supa();
        const { error } = await s.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href } });
        if (error) msg(niceError(error), true);
      }
    });
    dlg.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (dlg!.querySelector('input[type=email]') as HTMLInputElement).value.trim();
      if (!email) return;
      const s = await supa();
      const { error } = await s.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href } });
      msg(error ? niceError(error) : `Check ${email} for a sign-in link. Open it on this device.`, !!error);
    });
  }
  dlg.innerHTML = `<div><div class="sb-dlg-head"><div><h2 class="sb-dlg-t">Sign in to the Squad Wall</h2><p class="xs muted">${esc(why)} Reading the Wall and sharing never need it.</p></div><button type="button" class="sb-x" data-close aria-label="Close">×</button></div>
    <button type="button" class="btn ghost sb-wide" data-google>Continue with Google</button>
    <div class="wall-or"><span>or</span></div>
    <form class="wall-email"><label for="wall-email" class="kicker">Email</label><input id="wall-email" type="email" required autocomplete="email" placeholder="you@example.com" /><button type="submit" class="btn sb-primary sb-wide">Email me a sign-in link</button></form>
    <p class="wall-msg xs" role="status"></p>
    <p class="xs muted">No passwords. Only the display name you choose shows on your posts. Independent fan site, not affiliated with the BCCI or the IPL.</p></div>`;
  dlg.showModal();
  function msg(t: string, bad: boolean) { const m = dlg!.querySelector('.wall-msg') as HTMLElement; m.textContent = t; m.style.color = bad ? 'var(--red)' : 'var(--green)'; }
}

// ---- jersey (same drawing as the rest of the site)
type Kit = [string, string, string, string];
const SHIRT = 'M13 3 L8 5 L2 11 L6 17 L9 15 L9 37 L31 37 L31 15 L34 17 L38 11 L32 5 L27 3 C25.5 6 14.5 6 13 3 Z';
const SLEEVE = 'M2 11 L6 17 L9 15 L8.4 13 Z M38 11 L34 17 L31 15 L31.6 13 Z';
const COLLAR = 'M13 3 C14.5 6 25.5 6 27 3 L25 2.6 C23.5 4.6 16.5 4.6 15 2.6 Z';
export const jersey = (k: Kit, ini: string, size = 34) =>
  `<svg class="jersey" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><path d="${SHIRT}" fill="${k[0]}" stroke="${k[3]}" stroke-width="1" stroke-linejoin="round"/><path d="${SLEEVE}" fill="${k[1]}"/><path d="${COLLAR}" fill="${k[1]}"/>` +
  `<text x="20" y="26" text-anchor="middle" font-size="10.5" font-weight="700" fill="${k[2]}" letter-spacing=".3" font-family="'Schibsted Grotesk Variable', system-ui, sans-serif">${ini}</text></svg>`;

// ---- first sign-in: welcome to the Squad Wall (name → how it works → post)
const WW = (uid: string) => `innings:wall-welcomed:${uid}`;
export async function needsWallWelcome(uid: string): Promise<boolean> {
  try { if (localStorage.getItem(WW(uid))) return false; } catch { /* ignore */ }
  const s = await supa();
  const { data, error } = await s.from('profiles').select('onboarded_at').eq('id', uid).maybeSingle();
  if (error) return true; // column not added yet: fall back to this device
  return !data?.onboarded_at;
}
async function markWelcomed(uid: string) {
  try { localStorage.setItem(WW(uid), '1'); } catch { /* ignore */ }
  const s = await supa();
  await s.from('profiles').update({ onboarded_at: new Date().toISOString() }).eq('id', uid);
}
let wdlg: HTMLDialogElement | null = null;
export function openWallWelcome(uid: string, name: string, start = 0, onName?: (n: string) => void) {
  let at = start; let current = name;
  if (!wdlg) { wdlg = document.createElement('dialog'); wdlg.className = 'sb-dlg wall-welcome'; wdlg.setAttribute('aria-label', 'Welcome to the Squad Wall'); document.body.append(wdlg); }
  const d = wdlg;
  const dots = (i: number) => `<div class="tour-dots" aria-hidden="true">${[0, 1, 2].map((k) => `<span${k === i ? ' class="on"' : ''}></span>`).join('')}</div>`;
  const RULES = [['♥', 'Like squads you rate', 'The most liked rise to the top of the Wall.'], ['…', 'Argue in the comments', 'Keep it about cricket. Abuse is filtered out.'],
    ['⧉', 'Copy a squad', 'Open anyone\'s squad in your own builder and change it.'], ['⚑', 'Report what crosses the line', 'Three reports from different fans hide a post.']];
  const first = current.split(' ')[0];
  const views = [
    () => `<p class="tour-kick">Welcome to the Squad Wall</p><h2 class="sb-dlg-t ww-h">You're in, ${esc(first)}.</h2>
      <p class="ww-p">This is the name other fans see on your squads and comments. Change it now or any time later.</p>
      <label class="ww-name"><span class="kicker">Display name</span><input type="text" id="ww-name" maxlength="30" value="${esc(current)}" autocomplete="nickname" /></label>
      <p class="xs muted">2 to 30 characters. Your email is never shown.</p><p class="wall-msg xs" role="status"></p>
      <button type="button" class="btn sb-primary sb-wide" data-ww-name>Continue</button>`,
    () => `<p class="tour-kick">How the Wall works</p><h2 class="sb-dlg-t ww-h">Four things you can do.</h2>
      <ul class="tour-tips ww-rules">${RULES.map(([a, b, c]) => `<li><span class="tour-ti">${a}</span><div><b>${b}</b><span>${c}</span></div></li>`).join('')}</ul>
      <div class="ww-btns"><button type="button" class="btn ghost" data-ww-back>Back</button><button type="button" class="btn sb-primary" data-ww-next>Next</button></div>`,
    () => `<p class="tour-kick">Your turn</p><h2 class="sb-dlg-t ww-h">Post your first squad.</h2>
      <p class="ww-p">Squads posted before 11 AM on 16 December get the <span class="wall-stamp">Pre-auction</span> stamp. After the auction, see how close you got.</p>
      <a class="btn sb-primary sb-wide" href="/squad-builder/" data-ww-done>Build a squad</a><button type="button" class="btn ghost sb-wide" data-ww-done>Browse the Wall first</button>`,
  ];
  function paint() {
    d.innerHTML = `<div><div class="sb-dlg-head"><div>${dots(at)}</div><span class="xs muted">${at + 1} of 3</span><button type="button" class="sb-x" data-ww-done aria-label="Close">×</button></div>${views[at]()}</div>`;
    (d.querySelector('#ww-name, [data-ww-next], [data-ww-done].sb-primary') as HTMLElement | null)?.focus();
  }
  d.onclick = async (e) => {
    const el = e.target as HTMLElement;
    if (el.closest('[data-ww-next]')) { at++; paint(); }
    if (el.closest('[data-ww-back]')) { at--; paint(); }
    if (el.closest('[data-ww-name]')) {
      const v = (d.querySelector('#ww-name') as HTMLInputElement).value.trim();
      const msg = d.querySelector('.wall-msg') as HTMLElement;
      if (v.length < 2) { msg.textContent = 'Use at least 2 characters.'; msg.style.color = 'var(--red)'; return; }
      if (v !== current) {
        const s = await supa();
        const { error } = await s.from('profiles').update({ display_name: v }).eq('id', uid);
        if (error) { msg.textContent = niceError(error); msg.style.color = 'var(--red)'; return; }
        current = v; onName?.(v);
      }
      at = 1; paint();
    }
    if (el.closest('[data-ww-done]') || e.target === d) { d.close(); markWelcomed(uid); }
  };
  d.oncancel = () => markWelcomed(uid);
  paint();
  if (!d.open) d.showModal();
}
