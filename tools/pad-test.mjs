// node tools/pad-test.mjs [url] [--flight <id>] [--width 390] [--part 1/4]
import assert from 'node:assert/strict';
import { flights } from '../missions/index.ts';
import { timeAt } from '../src/world/sequence.ts';
import { launch, open, opt, url } from './browser.mjs';

const args = process.argv.slice(2);
const only = opt(args, '--flight', null);
const width = Number(opt(args, '--width', 1280));
const [part, count] = opt(args, '--part', '1/1').split('/').map(Number);
const sites = flights.filter((f) => f.site && (!only || f.id === only)).filter((_, i) => i % count === part - 1);
assert.ok(sites.length, 'No launch sites selected');
const browser = await launch();
const failed = [];
try {
  for (const flight of sites) {
    const pad = flight.models.find((m) => m.id === 'pad');
    const keys = pad.sequence ?? [];
    const { page, errors, close } = await open(browser, `${url(args)}#${flight.id}/site/pad`, {
      context: {
        viewport: { width, height: width === 820 ? 1080 : width === 390 ? 844 : 800 },
        hasTouch: width < 960,
        deviceScaleFactor: 1,
      },
      timeout: 180000,
    });
    try {
      if (width < 960 && keys.length) {
        await page.locator('#ui .handle-open').tap();
        const view = page.locator('#ui [data-tab="View"]');
        if ((await view.getAttribute('aria-selected')) !== 'true') await view.tap();
        await page.locator('#ui .pad-events').waitFor({ state: 'visible' });
        await page.locator('#ui .pad-events').tap({ trial: true });
      }
      const stops = [0, 0.005, 0.25, 0.5, 0.999, 1, 0.75, 0.009, 0].map((value) => [value, timeAt(keys, value)]);
      await page.evaluate(
        ({ keys, stops }) => {
          const { clock, stage } = window.sr;
          const slider = document.querySelector('#ui .explode input');
          const events = document.querySelector('#ui .pad-events');
          function check(ok, what) {
            if (!ok) throw new Error(what);
          }
          check(stage.defs[stage.current].id === 'pad', 'wrong model');
          if (!keys.length) {
            check(events.hidden && slider.closest('.explode').hidden, 'static pad shows a slider');
            return;
          }
          check(clock.t === keys[0].at && slider.valueAsNumber === 0, `opens at ${clock.t}`);
          check(events.options.length === keys.length, 'missing event');
          for (const el of [slider, events]) {
            const r = el.getBoundingClientRect();
            check(
              r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
              `controls out of view: ${JSON.stringify(r)}`,
            );
          }
          for (const [v, at] of stops) {
            slider.value = String(v);
            slider.dispatchEvent(new Event('input', { bubbles: true }));
            check(!clock.running && Math.abs(clock.t - at) < 1e-6, `slider ${v} expected ${at} got ${clock.t}`);
            const i = keys.findLastIndex((k) => k.at <= at);
            check(events.selectedIndex === i, `wrong event at ${at}`);
          }
          for (const [i, key] of keys.entries()) {
            events.selectedIndex = i;
            events.dispatchEvent(new Event('change', { bubbles: true }));
            check(
              !clock.running && clock.t === key.at && Math.abs(slider.valueAsNumber - key.slider) <= 0.000501,
              `event ${i} did not seek to ${key.at}`,
            );
            check(slider.getAttribute('aria-valuetext')?.endsWith(key.event), `wrong description at ${key.at}`);
          }
        },
        { keys, stops },
      );
      assert.deepEqual(errors, []);
      process.stdout.write(`ok ${flight.id} ${keys.length} events\n`);
    } catch (error) {
      failed.push(flight.id);
      process.stderr.write(`FAIL ${flight.id} ${error.message}\n`);
    } finally {
      await close();
    }
  }
} finally {
  await browser.close();
}
assert.deepEqual(failed, []);
