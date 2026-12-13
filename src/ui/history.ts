import './history.css';
import type { FlightStory, Person, Programme } from '../../missions/history.ts';
import type { Told } from '../app/lineup/row.ts';
import type { Confidence } from '../types.ts';
import { esc } from '../util/dom.ts';
import { emblem, emblemFigure, flag, icon } from './icons.ts';
import { dot } from './ui.ts';

/**
 * The history's words (missions/history.ts) as the page writes them, the same wherever they are told: on the Lineup's
 * card (ui/lineup.ts) and in a flight's own gallery (its History tab, ui/gallery.ts). A flight's story under its
 * headline, what it was first to do, why it has its name, who flew it (each opens to their own story), its programme,
 * its moments. Each is markup for the page to put where it wants it (history.css is its look, the panels' glass
 * round it is the page's); what is pressed in it is the page's to hear. Nothing here is written but what the
 * history says and the names of its headings, but for what a programme's emblem is, which icons.ts says.
 */

/** Text as paragraphs: a blank line parts them (the history's one convention). */
export const paras = (text: string): string =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`)
    .join('');

/** A short day: 12 Apr 1961. */
export const shortDay = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const yearOf = (iso: string): number => new Date(iso).getUTCFullYear();

/** The years someone lived, or when they were born. */
export const lived = (p: Person): string => (p.died ? `${yearOf(p.born)} to ${yearOf(p.died)}` : `born ${yearOf(p.born)}`);

/** A flight's headline, its story (or what speaks for it where the history has none) and its firsts. */
export function storyMarkup(headline: string, story: string, firsts: readonly string[]): string {
  return `
    <p class="hist-headline">${esc(headline)}</p>
    <div class="hist-story">${paras(story)}</div>
    ${firsts.length ? `<ul class="hist-firsts" aria-label="Firsts">${firsts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
}

/** Why the ship has its name: the words, then where they are from with how sure they are. */
export function namedMarkup(named: NonNullable<FlightStory['named']>): string {
  return `<h3>The name</h3><div class="hist-told hist-named">${paras(named.why)}<small>${dot(named.confidence)}${esc(named.source)}</small></div>`;
}

/**
 * Who flew it, under its heading: each the history tells of opens to their story (a button with `data-person`, its
 * `aria-expanded` saying whether it is open; the page hears the press). `more` adds to a person's story where the page
 * has more to say (the Lineup: the other flights they flew that stand in its row).
 */
export function crewMarkup(
  crew: readonly { name: string; person: Person | null }[],
  open: (id: string) => boolean = () => false,
  more: (person: Person) => string = () => '',
): string {
  if (!crew.length) return '<h3>Crew</h3><p>Uncrewed</p>';
  return `
    <h3>${crew.length > 1 ? 'Crew' : 'Pilot'}</h3>
    <ul class="hist-crew">${crew
      .map(({ name, person }) =>
        person
          ? `<li><button data-person="${esc(person.id)}" aria-expanded="${open(person.id)}"><span class="name">${esc(name)}${person.native ? `<em lang="ru">${esc(person.native)}</em>` : ''}</span><span class="what">${esc(lived(person))}</span><i class="chevron"></i></button>
             <div class="hist-told">${paras(person.bio)}${more(person)}<small>${dot(person.confidence)}${esc(person.source)}</small></div></li>`
          : `<li><p><span class="name">${esc(name)}</span></p></li>`,
      )
      .join('')}</ul>`;
}

/** A programme's words: why it was, how it was done, what it left, and where they are from. */
export function programmeMarkup(told: Programme): string {
  return `${emblemFigure(told.id)}<h4>Why</h4>${paras(told.why)}<h4>How</h4>${paras(told.how)}<h4>What it left</h4>${paras(told.legacy)}<small>${esc(told.source)}</small>`;
}

/** A moment of the race as one row of a list of them (`hist-moments`): its day, its title with how sure it is, `what` under that, its words and their source. */
export function momentMarkup(m: {
  date: string;
  title: string;
  text: string;
  what: string;
  source: string | null;
  confidence: Confidence | null;
}): string {
  return `
    <time datetime="${esc(m.date)}">${esc(shortDay(m.date))}</time>
    <span class="name">${m.confidence ? dot(m.confidence) : ''}${esc(m.title)}</span>
    ${m.what ? `<span class="what">${m.what}</span>` : ''}
    ${m.text ? `<span class="hist-text">${paras(m.text)}${m.source ? `<small>${esc(m.source)}</small>` : ''}</span>` : ''}`;
}

/** A common scale across the reports. The marks stand for ships, never for their actual sizes or bearings. */
function approachMarkup(record: NonNullable<FlightStory['approach']>): string {
  const { observer, target, chaser, reports, programme, outcome, source } = record;
  const span = Math.max(...reports.map((r) => r.metres.value));
  return `<h3>${esc(observer)} · Observer’s view</h3>
   <div class="hist-approach hist-told">
   <p>${shortDay(reports[0]!.utc)} · UTC</p>
   <div class="hist-times" role="group" aria-label="Reported separations">
     ${reports.map(({ utc }, i) => `<button type="button" data-sighting="${i}" aria-pressed="${i === 0}">${utc.slice(11, 16)}</button>`).join('')}
   </div>
   <div aria-live="polite" aria-atomic="true">
   ${reports
     .map(
       ({ metres, utc }, i) => `<figure ${i ? 'hidden' : ''} title="${esc(metres.source)}">
     <figcaption><span>${esc(target)}</span><strong>${metres.value / 1000} km</strong><span>${esc(chaser)}</span></figcaption>
     <div class="hist-range" aria-hidden="true"><div style="width:${(100 * metres.value) / span}%">${emblem(programme)}${emblem(programme)}</div></div>
     <small>Reported gap at ${utc.slice(11, 16)} UTC. Ships enlarged. The viewing angle is unknown.</small>
   </figure>`,
     )
     .join('')}
   </div>
   <p>${esc(outcome)}</p><small>${esc(source)}</small>
   </div>`;
}

/** The gallery's History tab card, rendered from a flight's `Told` summary. */
function galleryHistoryMarkup(told: Told, legend: string): string {
  const { story, crew, programme, milestones } = told;
  return `
    <article class="hist-card">
      ${storyMarkup(story.headline, story.story, story.firsts)}
      <p class="hist-actions"><button class="hist-go" data-lineup title="The Lineup: it beside every other vehicle, to one scale, in the order they flew">${icon('lineup')}See it in the Lineup<i class="arrow"></i></button></p>
      ${story.approach ? approachMarkup(story.approach) : ''}
      ${story.named ? namedMarkup(story.named) : ''}
      ${crew.length ? crewMarkup(crew) : ''}
      ${
        milestones.length
          ? `<h3>In the race</h3><ol class="hist-moments">${milestones
              .map((m) => `<li><div>${momentMarkup({ ...m, what: '' })}</div></li>`)
              .join('')}</ol>`
          : ''
      }
      ${
        programme
          ? `<h3>The programme</h3><ul class="hist-crew"><li><button data-programme aria-expanded="false"><span class="name">${emblem(programme.id)}${esc(programme.name)}</span><span class="what">${flag(programme.nation)}${esc(programme.nation)} · ${esc(programme.years)}</span><i class="chevron"></i></button>
             <div class="hist-told">${programmeMarkup(programme)}</div></li></ul>`
          : ''
      }
      <p class="fine hist-source">${esc(story.source)}</p>
      ${legend}
    </article>`;
}

/** The gallery owns navigation. Keep the panel’s local controls with their markup. */
export function galleryHistoryPanel(told: Told, legend: string, openLineup: () => void): HTMLElement {
  const section = Object.assign(document.createElement('section'), {
    id: 'gallery-pane-History',
    hidden: true,
    innerHTML: galleryHistoryMarkup(told, legend),
  });
  section.dataset.pane = 'History';
  section.setAttribute('role', 'tabpanel');
  section.setAttribute('aria-labelledby', 'gallery-tab-History');
  section.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.hasAttribute('data-lineup')) openLineup();
    else if (b.dataset.sighting !== undefined) {
      const chart = b.closest('.hist-approach')!;
      for (const time of chart.querySelectorAll('[data-sighting]')) time.setAttribute('aria-pressed', String(time === b));
      chart.querySelectorAll('figure').forEach((frame, i) => {
        frame.hidden = i !== Number(b.dataset.sighting);
      });
    } else if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
  });
  return section;
}
