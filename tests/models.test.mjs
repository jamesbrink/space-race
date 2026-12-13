// Every model the page can draw, at every level of detail, held to what a model must be (tools/model-audit.mjs;
// rendering.md, "What every model is held to"): no two faces fighting for depth, no face turned over or piece inside
// out, nothing see-through but glass, every level there and each coarser one lighter and the same size. The files are
// the committed GLBs, so whatever wrote them (a build, an older build, a hand) answers here. The models are audited
// a pool of workers at a time; SR_PART deals them to CI's runners (part.mjs).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { test } from 'node:test';
import { Worker } from 'node:worker_threads';
import { BASELINE, models } from '../tools/model-audit.mjs';
import { part } from './part.mjs';

const all = part(models());
/** Findings still allowed a model while the catalogue is put right (tools/model-audit-baseline.json: only goes down). */
const allowed = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};

/** Audit every model on a pool of workers; resolves each model's result in the order given. */
async function auditAll(list) {
  const out = new Array(list.length);
  const size = Math.max(1, Math.min(availableParallelism() - 1, 8, list.length));
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      const worker = new Worker(new URL('../tools/model-audit.mjs', import.meta.url), { workerData: { audit: true } });
      try {
        while (next < list.length) {
          const i = next++;
          out[i] = await new Promise((resolve, reject) => {
            worker.once('message', resolve);
            worker.once('error', reject);
            worker.postMessage(list[i]);
          });
        }
      } finally {
        await worker.terminate();
      }
    }),
  );
  return out;
}

const said = (f) => `level ${f.level} ${f.kind}: ${JSON.stringify(f.detail)}`;

test('every model at every level passes the audit', { timeout: 60 * 60 * 1000 }, async (t) => {
  assert.ok(all.length > 0, 'no models found');
  for (const r of await auditAll(all))
    await t.test(r.file, () =>
      assert.ok(
        r.findings.length <= (allowed[r.file] ?? 0),
        `${r.findings.length} findings, ${allowed[r.file] ?? 0} allowed:\n${r.findings.map(said).join('\n')}\n` +
          `${r.file}: run node tools/model-audit.mjs '${r.file.replace(/^public\/models\//, '')}' to see it`,
      ),
    );
});
