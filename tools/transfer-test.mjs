// A closed visit never offers entry. Every open passage moves the eyes along its clear axis and back.
import assert from 'node:assert/strict';
import { launch, open, opt, url } from './browser.mjs';

const args = process.argv.slice(2);
const shots = opt(args, '--shots', null);
const browser = await launch();
try {
  for (const [route, canEnter] of [
    ['ussr/soyuz/soyuz-10/gallery/station', false],
    ['ussr/soyuz/soyuz-11/gallery/station', true],
    ['usa/skylab/skylab-1/gallery/interior', true],
  ]) {
    for (const [width, height] of [
      [1280, 800],
      [390, 844],
      [820, 1080],
    ]) {
      const { page, errors, close } = await open(browser, url(args) + '#' + route, {
        viewport: [width, height],
        wait: 'gallery',
        timeout: 180000,
      });
      try {
        await page.waitForFunction(() => document.body.classList.contains('gallery-settled'));
        const board = page.locator('#gallery [data-sit]');
        assert.equal(await board.count(), Number(canEnter));
        if (!canEnter) continue;
        await page.keyboard.press('c');
        const slider = page.locator('#gallery .passage input');
        await slider.waitFor({ timeout: 10000 });
        await page.waitForTimeout(1800);
        const box = await slider.boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= height);
        const eye = () => page.evaluate(() => window.sr.gallery.stage.camera.position.toArray());
        const start = await eye();
        await page.keyboard.down('w');
        await page.waitForFunction(() => document.querySelector('.passage input').valueAsNumber > 0.5);
        await page.keyboard.up('w');
        const at = Number(await slider.inputValue());
        await page.keyboard.down('s');
        await page.waitForFunction((d) => document.querySelector('.passage input').valueAsNumber < d, at);
        await page.keyboard.up('s');
        for (const f of [0, 0.58, 1]) {
          await slider.click({ position: { x: 1 + f * (box.width - 2), y: box.height / 2 } });
          await page.waitForTimeout(700);
          const distance = Number(await slider.inputValue());
          if (f === 1) assert.equal(distance, Number(await slider.getAttribute('max')));
          if (f === 0) assert.equal(distance, 0);
          const moved = Math.hypot(...(await eye()).map((x, i) => x - start[i]));
          assert.ok(Math.abs(moved - distance) < 0.025, `${route} ${width}: moved ${moved} expected ${distance}`);
          if (shots) await page.screenshot({ path: `${shots}/${route.split('/')[2]}-${width}-${f}.jpg` });
        }
        await page.locator('#gallery [data-unseat]').click();
        await slider.waitFor({ state: 'hidden' });
        assert.deepEqual(errors, []);
        console.info(route, width, 'pass');
      } finally {
        await close();
      }
    }
  }
} finally {
  await browser.close();
}
