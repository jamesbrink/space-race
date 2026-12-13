// Every flight's site with its models put together as the page stands them (tools/site-audit.mjs): no face of one model
// fights for depth with a face of another (a vehicle's base on its launcher, a pad's slab in its place's). SR_PART deals
// the flights to CI's runners (part.mjs), beside tests/models.test.mjs in the models job.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flights } from '../missions/index.ts';
import { auditSite } from '../tools/site-audit.mjs';
import { part } from './part.mjs';

const sited = part(flights.filter((f) => f.site));

for (const flight of sited)
  test(`${flight.id}: no two of its site's models fight for depth`, { timeout: 10 * 60 * 1000 }, async () => {
    const r = await auditSite(flight);
    assert.deepEqual(
      r.findings.map(
        (f) =>
          `${f.models.join(' / ')}: ${f.nodes.join(' / ')} (${f.materials.join(' / ')}) ${(f.gap * 1000).toFixed(3)} mm at ${f.at.join(', ')}`,
      ),
      [],
      `run node tools/site-audit.mjs '${flight.id}'`,
    );
  });
