// Every flight's site with its models put together as the page stands them (tools/site-audit.mjs): no face of one model
// fights for depth with a face of another (a vehicle's base on its launcher, a pad's slab in its place's). SR_PART deals
// the flights to CI's runners (part.mjs), beside tests/models.test.mjs in the models job. tools/site-audit-baseline.json
// holds what a flight not yet put right is allowed: it only goes down, and is to be empty.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { flights } from '../missions/index.ts';
import { auditSite } from '../tools/site-audit.mjs';
import { part } from './part.mjs';

const sited = part(flights.filter((f) => f.site));
const baseline = join(import.meta.dirname, '../tools/site-audit-baseline.json');
const allowed = existsSync(baseline) ? JSON.parse(readFileSync(baseline, 'utf8')) : {};

for (const flight of sited)
  test(`${flight.id}: no two of its site's models fight for depth`, { timeout: 10 * 60 * 1000 }, async () => {
    const r = await auditSite(flight);
    const said = r.findings.map(
      (f) =>
        `${f.models.join(' / ')}: ${f.nodes.join(' / ')} (${f.materials.join(' / ')}) ${(f.gap * 1000).toFixed(3)} mm at ${f.at.join(', ')}`,
    );
    assert.ok(r.findings.length <= (allowed[flight.id] ?? 0), `${said.join('\n')}\nrun node tools/site-audit.mjs '${flight.id}'`);
  });
