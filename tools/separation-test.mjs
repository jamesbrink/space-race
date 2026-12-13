// Every flight's every drop (`Flight.flies.drops`), read off the GLB nodes in the running viewer after the stage has drawn
// the clock's instant on the record's run: before it leaves it is on the vehicle; from when it leaves it is drawn as a
// piece of its own and on the vehicle at no level of detail, and it moves away from the vehicle; and what has not yet
// left is still on the vehicle. One rule for every flight, from the flights' own data: no flight is named here.
// pnpm test:separation [url] [--flight usa/gemini/gt-3] [--from usa/gemini/gt-3]
import { flights } from '../missions/index.ts';
import { checks, launch, open, opt, url } from './browser.mjs';

const args = process.argv.slice(2);
const only = opt(args, '--flight', null);
// (--from <flight id>: that flight and those after it, to take a long run up again)
const from = opt(args, '--from', null);
const base = url(args);
const sited = flights.filter((f) => f.plan && f.site && f.flies);
const flown = sited.filter((f, i) => (!only || f.id === only) && (!from || i >= sited.findIndex((g) => g.id === from)));
if (!flown.length) throw new Error(`no flown flight ${only ?? ''}`);
const { check, failures } = checks();
/** How far off the vehicle's axis something it overtakes must be, m: more than the widest stack's radius and a tower's. */
const CLEAR = 10;
const browser = await launch();
try {
  for (const flight of flown) {
    console.log(flight.id);
    const { page, close, errors } = await open(browser, `${base}#${flight.id}/site/${flight.flies.model}`, { timeout: 180000 });
    try {
      /** Put the clock at `t` on the record's run and wait for the stage to have drawn it. */
      const at = async (t) => {
        await page.evaluate((t) => {
          window.sr.clock.pause();
          window.sr.clock.seek(t);
        }, t);
        // (a seek days on flies every piece let go so far as far as the clock, tick by tick: minutes for a piece in orbit)
        await page.waitForFunction((t) => Math.abs(window.sr.stage.lifted.t - t) < 1e-6, t, { timeout: 600000 });
      };
      const drops = await page.evaluate(() => {
        const { stage, flight } = window.sr;
        const ascent = stage.show.ascent;
        return ascent.drops.map((d, i) => ({
          i,
          at: d.at,
          nodes: d.nodes,
          // (what a parachute carries off is lost to sight over its first seconds: ascent.ts `seen`)
          under: Boolean(d.under),
          on: flight.flies.drops[i].on ?? d.nodes.join('+'),
          end: ascent.end,
        }));
      });
      for (const drop of drops) {
        if (!Number.isFinite(drop.at) || drop.at >= drop.end - 1) {
          console.log(`  --   ${drop.on}: does not leave on the record's run (${drop.at})`);
          continue;
        }
        const after = (drop.under ? [0.1, 1, 3] : [0.1, 2, 10, 30]).filter((dt) => drop.at + dt < drop.end);
        const times = [...(drop.at > 0.2 ? [drop.at - 0.1] : []), ...after.map((dt) => drop.at + dt)];
        const gaps = [];
        for (const t of times) {
          await at(t);
          const seen = await page.evaluate(
            ({ drop, t }) => {
              const { stage } = window.sr;
              const ascent = stage.show.ascent;
              const main = stage.main;
              /** Every object of a name on the vehicle that is drawn (its own visible flag: a level not drawn now is the level's). */
              const onVehicle = (name) => {
                const out = [];
                main.traverse((o) => o.name === name && out.push(o.visible));
                return out;
              };
              const pieces = (name) => stage.debris.filter((d) => d.node.name === name);
              // what has not left yet is on the vehicle and is no piece
              const early = ascent.drops
                .flatMap((d, j) => (j !== drop.i && d.at > t + 1e-6 ? d.nodes : []))
                .filter((name) => pieces(name).length || onVehicle(name).some((v) => !v));
              if (t < drop.at)
                return {
                  before: true,
                  attached: drop.nodes.every((name) => !pieces(name).length && onVehicle(name).length && onVehicle(name).every(Boolean)),
                  early,
                };
              const point = (d) => main.position.clone().setFromMatrixPosition(d.holder.matrix.clone().multiply(d.rel.clone().invert()));
              const shown = drop.nodes.map((name) => pieces(name).find((d) => d.holder.visible));
              return {
                before: false,
                // (on the vehicle at no level: the full level's own node is the piece, and every coarser level's is hidden)
                left: drop.nodes.filter((name) => onVehicle(name).some(Boolean)),
                missing: drop.nodes.filter((_, k) => !shown[k]),
                gap: shown[0] ? point(shown[0]).distanceTo(main.position) : null,
                down: t >= ascent.duration,
                // (the same, along the vehicle's long axis, its +Y, and off it)
                ...(shown[0] &&
                  (() => {
                    const d = point(shown[0]).sub(main.position);
                    const axis = main.up.clone().set(0, 1, 0).applyQuaternion(main.getWorldQuaternion(main.quaternion.clone()));
                    const along = d.dot(axis);
                    return { along, across: d.sub(axis.multiplyScalar(along)).length() };
                  })()),
                early,
              };
            },
            { drop, t },
          );
          if (seen.before)
            check(
              seen.attached && !seen.early.length,
              `${drop.on} on the vehicle at T+${t.toFixed(1)}, before it leaves${seen.early.length ? `; gone too soon: ${seen.early}` : ''}`,
            );
          else {
            check(
              !seen.left.length && !seen.missing.length && !seen.early.length,
              `${drop.on} at T+${t.toFixed(1)}: off the vehicle${seen.left.length ? ` (still on it: ${seen.left})` : ''}, drawn${seen.missing.length ? ` (not drawn: ${seen.missing})` : ''}${seen.early.length ? `; gone too soon: ${seen.early}` : ''}`,
            );
            if (seen.gap !== null) gaps.push({ gap: seen.gap, along: seen.along, across: seen.across, down: seen.down });
          }
        }
        // It is farther from where it was on the vehicle at every look than at the one before. Or, where the vehicle is
        // overtaking it (a tower let go ahead of a stack still under thrust: it was ahead of its place at the look before and has
        // fallen back since), it is farther off the vehicle's axis than at the look before, and clear of the vehicle, `CLEAR`
        // off its axis. What is let go once the vehicle is down (a hatch blown afloat) lies where it fell: no nearer than it was
        const away = gaps.every((g, k) => {
          if (k === 0) return g.gap >= 0;
          const was = gaps[k - 1];
          if (g.gap > was.gap + 0.1) return true;
          if (g.down && was.down) return g.gap >= was.gap - 0.05;
          return was.along > 0 && g.along < was.along && g.across > was.across + 0.1 && g.across >= CLEAR;
        });
        check(
          gaps.length === after.length && away,
          `${drop.on} moves away from the vehicle: ${gaps.map((g) => `${g.gap.toFixed(2)} (${g.along.toFixed(1)} along, ${g.across.toFixed(1)} off)`).join(' → ')} m`,
        );
      }
      check(!errors.length, `${flight.id}: no errors on the page${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
    } finally {
      await close();
    }
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.log(`\n${failures.length} failed:\n${failures.join('\n')}`);
  process.exit(1);
}
