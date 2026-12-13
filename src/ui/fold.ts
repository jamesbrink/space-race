import './fold.css';
import { prefs } from '../app/prefs.ts';
import { setExpanded } from '../util/dom.ts';
import { scripted } from '../util/env.ts';
import type { Scope } from '../util/scope.ts';
import type { Sheet } from './sheet.ts';

/**
 * How a place folds on a phone (under 960 px wide or 520 px tall). The gallery is the first place built this way; the
 * launch site, on foot and the flight deck are to follow it:
 *
 * the view, one slim line across the top (the way back, the name, one control for the place) and one **handle** on
 * the bottom edge that holds the place's two or three first actions. Everything else is in the sheet the handle opens
 * (sheet.ts: tucked, half, full; upright it rises from the foot, on its side it is a drawer down the right). Nothing
 * else stands on the view and nothing opens by itself: choosing a part names it in the handle and leaves the sheet
 * where it was put.
 *
 * This file is what such a place uses to do that: moving its control block into the sheet's View pane and back as the
 * page narrows and widens, the handle's own button, and the hint that is shown once.
 */
export const NARROW = '(max-width: 960px), (max-height: 520px)';

/** The page is a phone's or a small tablet's: the layout above is in force. */
export const narrow = (): boolean => typeof matchMedia === 'function' && matchMedia(NARROW).matches;

/**
 * A flight's name is one line in its title card whatever its length (style.css), and the card is only so wide: a name
 * too long for it (a callsign with its Cyrillic beside it: "Berkut (Беркут)") is set smaller until all of it is on the
 * card. It is fitted again when the card changes width or comes back from being tucked away. On a narrow page the top
 * line has its own rule (fold.css) and the name is left to it.
 */
export function fitName(name: HTMLElement, scope?: Scope): void {
  const card = name.parentElement;
  if (!card || typeof ResizeObserver !== 'function') return;
  let was = '';
  const fit = (): void => {
    // (its own change of size changes the card's height, which comes back here: only a new width or a new layout is acted on)
    const now = `${card.clientWidth} ${name.offsetParent !== null} ${narrow()}`;
    if (now === was) return;
    was = now;
    name.style.fontSize = '';
    if (narrow() || !name.clientWidth || name.scrollWidth <= name.clientWidth) return;
    const size = parseFloat(getComputedStyle(name).fontSize);
    name.style.fontSize = `${Math.floor(((size * name.clientWidth) / name.scrollWidth) * 10 - 1) / 10}px`;
  };
  (scope ? scope.observer(fit) : new ResizeObserver(fit)).observe(card);
  // (the face it is measured in arrives after the card does, and is asked for only once the name is on the page)
  const again = () => {
    was = '';
    fit();
  };
  if (scope && document.fonts) scope.on(document.fonts, 'loadingdone', again);
  else document.fonts?.addEventListener('loadingdone', again);
}

/**
 * While the page is narrow each block lives in its slot (a place in a pane of the sheet); while it is wide it is back
 * where it was made. `changed` is told each time they move, and once at the start.
 */
export function dock(pairs: [block: HTMLElement, slot: HTMLElement][], changed: (narrow: boolean) => void = () => {}, scope?: Scope): void {
  for (const pane of new Set(pairs.map(([, slot]) => slot.closest<HTMLElement>('[data-pane]') ?? slot))) lines(pane, scope);
  const homes = pairs.map(([el]) => ({ el, parent: el.parentNode!, next: el.nextSibling }));
  const query = matchMedia(NARROW);
  const put = (): void => {
    if (query.matches) for (const [el, slot] of pairs) slot.append(el);
    else for (const { el, parent, next } of [...homes].reverse()) parent.insertBefore(el, next?.parentNode === parent ? next : null);
    changed(query.matches);
  };
  if (scope) scope.on(query, 'change', put);
  else query.addEventListener('change', put);
  put();
}

/**
 * Each line of buttons in `root` that is one line however long (`.sideways`: what stands there, the views; fold.css
 * scrolls it sideways under a finger) says which way there is more of it to be had, `data-more` "left", "right", both or
 * neither, and fold.css fades it at that end and only there. Kept as it is scrolled, as it changes size and as its
 * buttons are written again (another model, another vehicle).
 */
function lines(root: HTMLElement, scope?: Scope): void {
  const mark = (line: HTMLElement): void => {
    const over = line.scrollWidth - line.clientWidth;
    const more = [line.scrollLeft > 1 && 'left', line.scrollLeft < over - 1 && 'right'].filter(Boolean).join(' ');
    if (line.dataset.more !== more) line.dataset.more = more;
  };
  const all = (): void => {
    for (const line of root.querySelectorAll<HTMLElement>('.sideways')) mark(line);
  };
  const on = (type: string, fn: (e: Event) => void, options: AddEventListenerOptions) =>
    scope ? scope.on(root, type, fn, options) : root.addEventListener(type, fn, options);
  // (a scroll is not handed up, but it is seen on its way down)
  on('scroll', (e) => e.target instanceof HTMLElement && e.target.matches('.sideways') && mark(e.target), { capture: true, passive: true });
  const sized = scope ? scope.observer(all) : new ResizeObserver(all);
  const watch = (): void => {
    sized.disconnect();
    sized.observe(root);
    for (const line of root.querySelectorAll<HTMLElement>('.sideways')) sized.observe(line);
    all();
  };
  // (only what changes a line: the diagnostics' figures, written several times a second beside them, are not looked at)
  const ours = (n: Node): boolean => n instanceof Element && Boolean(n.closest('.sideways') ?? n.querySelector('.sideways'));
  const written = new MutationObserver((records) => {
    if (records.some((r) => ours(r.target) || [...r.addedNodes].some(ours))) watch();
  });
  written.observe(root, { childList: true, subtree: true });
  scope?.signal.addEventListener('abort', () => written.disconnect());
  watch();
}

/**
 * The handle's own button: a press opens the sheet at half or tucks it again, and it says which it would do. Where the
 * sheet was left is remembered (`sheetOpen`), so the page comes back the way it was left.
 */
export function handle(button: HTMLElement, panel: HTMLElement, sheet: Sheet): { shown(): void } {
  const shown = (): void => {
    const open = sheet.stop > 0;
    setExpanded(button, open);
    if (narrow()) prefs.set('sheetOpen', open);
    if (open) prefs.set('handleSeen', true);
  };
  button.addEventListener('click', () => {
    if (narrow()) sheet.set(sheet.stop > 0 ? 0 : 1);
  });
  if (narrow() && prefs.get('sheetOpen')) panel.classList.add('open');
  shown();
  return { shown };
}

/**
 * On a first visit, one line in the place's stack of passing notes saying what the handle holds. Shown once and
 * remembered; nothing modal: the page is in use under it. Not for a browser driven by a script (whose pictures are of
 * the page at rest) unless it asks: `?hint`.
 */
export function hintOnce(stack: HTMLElement, title: string, line: string): void {
  if (!narrow() || prefs.get('handleSeen')) return;
  if (scripted('hint')) return;
  prefs.set('handleSeen', true);
  sayIn(stack, title, line, true);
}

/**
 * How tall a sheet is with its View pane open and nothing in the pane scrolled out of sight, pixels (0 on a wide page,
 * or with nothing in the pane). Measured with the sheet as it would be open, whether or not it is: nothing is drawn
 * in between.
 */
export function viewHeight(panel: HTMLElement): number {
  const pane = panel.querySelector<HTMLElement>('[data-pane=View]');
  if (!pane || pane.hidden || !narrow()) return 0;
  const moving = panel.classList.contains('moving');
  panel.classList.add('moving');
  // (as tall as what it holds, not as the room it has been given: or it would only ever grow)
  pane.style.flex = 'none';
  let tall = pane.scrollHeight + 2;
  pane.style.flex = '';
  for (const el of panel.querySelectorAll<HTMLElement>(':scope > :is(.tabs, .handle)')) tall += el.offsetHeight;
  if (!moving) panel.classList.remove('moving');
  const cs = getComputedStyle(panel);
  return Math.ceil(tall + Number.parseFloat(cs.paddingBottom) + Number.parseFloat(cs.borderTopWidth));
}

/**
 * Say something in a stack of passing notes (a place's `.notes`) for a moment; it goes by itself, and saying something
 * else replaces it. `long`: for a line that is read once and not again (a first visit's hint), it stays a while longer.
 */
export function sayIn(stack: HTMLElement, title: string, line: string, long = false): void {
  const had = stack.querySelector<HTMLElement>('.say');
  const el = had ?? document.createElement('p');
  if (!had) {
    el.className = 'say';
    el.setAttribute('role', 'status');
    stack.append(el);
    // (gone, it takes no room in the stack)
    el.addEventListener('animationend', () => (el.hidden = true));
  }
  el.hidden = false;
  const [b, span] = [document.createElement('b'), document.createElement('span')];
  b.textContent = title;
  span.textContent = line;
  el.replaceChildren(b, span);
  el.classList.remove('going');
  el.classList.toggle('long', long);
  void el.offsetWidth; // (so the fade starts again from the top)
  el.classList.add('going');
}

/**
 * On a phone's top line the ways stand beside the flight's name. Where they do not fit whole, the programme's line under
 * the name and the ways' icons go first (`tight`), then the way back keeps only its chevron (`tighter`): the way on keeps
 * its words, and the name its letters as long as it can (fold.css). On a wide page, where the ways are in the title card, neither is set.
 */
export function fitWays(nav: HTMLElement, scope: Scope): void {
  const fit = (): void => {
    const title = nav.parentElement;
    nav.classList.remove('tight', 'tighter');
    if (!title || !narrow() || getComputedStyle(title).flexDirection !== 'row') return;
    const size = (sel: string): number => {
      const el = title.querySelector<HTMLElement>(sel);
      return el && getComputedStyle(el).display !== 'none' ? el.scrollWidth : 0;
    };
    const need = (): number => {
      const gap = parseFloat(getComputedStyle(title).columnGap) || 0;
      const kids = [...title.children].filter((c) => getComputedStyle(c).display !== 'none').length;
      return (
        size(':scope > h1') +
        size(':scope > .sub') +
        nav.offsetWidth +
        gap * Math.max(0, kids - 1) +
        parseFloat(getComputedStyle(title).paddingLeft)
      );
    };
    if (need() <= title.clientWidth) return;
    nav.classList.add('tight');
    if (need() > title.clientWidth) nav.classList.add('tighter');
  };
  // (its own size changes with the words in it, and the title's with the page)
  let pending = false;
  const watch = scope.observer(() => {
    if (nav.parentElement) watch.observe(nav.parentElement);
    if (pending) return;
    pending = true;
    // (measuring can resize what is watched: done outside the observer's delivery)
    scope.frame(() => {
      pending = false;
      fit();
    });
  });
  watch.observe(nav);
}
