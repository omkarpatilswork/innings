// The Innings tour: a short, skippable walk through the site. Loaded only when it is about to show.
import { TOUR } from '../data/tour';

const KEY = 'innings:tour';
type State = { v: 1; welcomed?: boolean; nudged?: boolean; done?: boolean; skipped?: boolean };
export const tourState = (): State => { try { return { v: 1, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { v: 1 }; } };
const setState = (p: Partial<State>) => { try { localStorage.setItem(KEY, JSON.stringify({ ...tourState(), ...p })); } catch { /* storage off */ } };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const ARROW = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const ICON: Record<string, string> = {
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5M12 16.6v.1"/>',
};
const ico = (n: string) => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;
const N = TOUR.length + 1;

let dlg: HTMLDialogElement | null = null;
let at = 0;
let finished = false;

function dots(i: number) {
  return `<div class="tour-dots" aria-hidden="true">${Array.from({ length: N }, (_, k) => `<span${k === i ? ' class="on"' : ''}></span>`).join('')}</div>`;
}
function stepHtml(i: number) {
  if (i >= TOUR.length) {
    const tips = [
      ['<kbd>/</kbd>', 'Search anything', 'A player, team or season, from any page. On phones, tap the search box at the top.'],
      [ico('star'), 'Follow players and teams', 'They show on your home page, on this device.'],
      [ico('help'), 'Take this tour again', 'From the ? button at the top, the phone menu or the footer. The Guide has it all on one page.'],
    ];
    return `<div class="tour-card done"><div class="tour-text">
      <div class="tour-top">${dots(i)}<span class="tour-of">${i + 1} of ${N}</span></div>
      <p class="tour-kick">You're all set</p><h2 class="tour-h" id="tour-h">Three things worth knowing.</h2>
      <ul class="tour-tips">${tips.map(([a, b, c]) => `<li><span class="tour-ti">${a}</span><div><b>${b}</b><span>${c}</span></div></li>`).join('')}</ul>
      <div class="tour-nav"><span></span><div class="tour-btns"><button type="button" class="btn ghost tour-b" data-tour-close>Start exploring</button><a class="btn tour-go" href="/squad-builder/" data-tour-finish>Build my squad ${ARROW}</a></div></div>
    </div></div>`;
  }
  const s = TOUR[i];
  const ex = s.example ? `<div class="tour-ex"><span class="tour-ex-l">${esc(s.example.label)}</span><div class="tour-ex-r">${s.example.rows.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div><span class="tour-ex-n">${esc(s.example.note)}</span></div>` : '';
  const first = i === 0;
  return `<div class="tour-card${first ? ' gate' : ''}${s.example ? ' ex' : ''}">
    <div class="tour-vis" aria-hidden="true"><picture><source media="(max-width: 640px)" srcset="/tour/${s.id}-m.webp"><img src="/tour/${s.id}-d.webp" alt="" width="880" height="800"></picture></div>
    <div class="tour-text">
      <div class="tour-top">${dots(i)}<button type="button" class="tour-skip" data-tour-close>${first ? 'Close' : 'Skip tour'}</button></div>
      <p class="tour-kick">${esc(s.kicker)}</p><h2 class="tour-h" id="tour-h">${esc(s.title)}</h2>
      <p class="tour-p">${esc(s.text)}</p>${ex}
      <div class="tour-chips">${s.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
      ${first ? '' : `<a class="tour-link" href="${s.href}" data-tour-finish>${esc(s.link)} →</a>`}
      <div class="tour-nav"><span class="tour-of">${i + 1} of ${N}</span><div class="tour-btns">
        ${first ? '<button type="button" class="btn ghost tour-b" data-tour-close>I\'ll explore on my own</button>' : '<button type="button" class="btn ghost tour-b" data-tour-back>Back</button>'}
        <button type="button" class="btn tour-go" data-tour-next>${first ? 'Show me around' : 'Next'} ${ARROW}</button></div></div>
    </div></div>`;
}
function show(i: number) {
  at = Math.max(0, Math.min(N - 1, i));
  dlg!.innerHTML = stepHtml(at);
  dlg!.setAttribute('aria-label', `Innings tour, step ${at + 1} of ${N}`);
  (dlg!.querySelector('[data-tour-next], [data-tour-finish].tour-go') as HTMLElement | null)?.focus();
}
function close(how: 'done' | 'skipped') {
  setState(how === 'done' ? { done: true } : { skipped: true });
  finished = true;
  dlg?.close();
}

export function openTour(start = 0, auto = false) {
  document.getElementById('tour-nudge')?.remove();
  if (auto) setState({ welcomed: true });
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.className = 'tour'; dlg.setAttribute('aria-labelledby', 'tour-h');
    document.body.append(dlg);
    dlg.addEventListener('click', (e) => {
      const el = e.target as HTMLElement;
      if (e.target === dlg) return close(at >= N - 1 ? 'done' : 'skipped');
      if (el.closest('[data-tour-next]')) show(at + 1);
      else if (el.closest('[data-tour-back]')) show(at - 1);
      else if (el.closest('[data-tour-finish]')) close('done');
      else if (el.closest('[data-tour-close]')) close(at >= N - 1 ? 'done' : 'skipped');
    });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(at >= N - 1 ? 'done' : 'skipped'); });
    dlg.addEventListener('keydown', (e) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' && at < N - 1) show(at + 1);
      if (e.key === 'ArrowLeft' && at > 0) show(at - 1);
    });
    let x0 = 0, y0 = 0;
    dlg.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    dlg.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
    });
  }
  finished = false;
  show(start);
  if (!dlg.open) dlg.showModal();
  (dlg.querySelector('[data-tour-next], .tour-go') as HTMLElement | null)?.focus();
}

// A small card for first visits that start somewhere other than the home page
export function showNudge() {
  if (document.getElementById('tour-nudge')) return;
  setState({ nudged: true });
  const el = document.createElement('div');
  el.id = 'tour-nudge'; el.className = 'tour-nudge'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'New to Innings');
  el.innerHTML = `<div><b>New to Innings?</b><span>Think Transfermarkt, for the IPL. Take a one-minute tour of players, market values, auctions and the Squad Builder.</span></div>
    <div class="tour-nudge-b"><button type="button" class="btn" data-tour-open>Take the tour</button><button type="button" class="tour-skip" data-nudge-close>Not now</button></div>
    <button type="button" class="tour-x" data-nudge-close aria-label="Close">×</button>`;
  el.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-tour-open]')) openTour(0);
    if (t.closest('[data-nudge-close]')) el.remove();
  });
  document.body.append(el);
}
export const tourFinished = () => finished;
