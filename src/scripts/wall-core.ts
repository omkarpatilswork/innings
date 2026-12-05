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
