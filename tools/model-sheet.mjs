// The models' contact sheet: every committed model's three levels of detail drawn side by side from five directions, a
// PNG a model, and an index.html that shows them all with their triangles and the audit's findings, so that a person can
// look over the whole catalogue in a minute. The models are drawn in a page of their own (tools/sheet/), loaded as the
// viewer loads them (GLTFLoader, Draco from public/draco), in a plain studio light.
//   node tools/model-sheet.mjs                          every model, as drawn and with its back faces red
//   node tools/model-sheet.mjs 'mr-3|vostok-1'          the models whose path matches
//   --out <dir>        where the pictures and index.html go (default node_modules/.sheet/)
//   --mode <list>      the rows, of drawn, back, findings (default drawn,back; with --audit, findings too)
//   --audit <json>     model-audit.mjs's --json: the nodes each finding names painted magenta, a mark at each depth
//                      fight, and the findings listed beside the picture
//   --shard <i/n>      every n-th model from the i-th (shards write to one --out; index.html is made from all that is there)
//   --tile <px>        a view's side (default 220)
//   --pages <n>        pages drawing at once in the one browser (default 3)
// The page is served by the repo's Vite: SR_URL if it is set, else a server of its own on a free port, stopped at the end.
// A model's picture: a row per mode; across, the full level, lod1 and lod2, each from four sides 18 degrees up and from
// above, all framed on the full level's box.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer as freePort } from 'node:net';
import { join, relative, resolve } from 'node:path';
import { flag, launch, open, opt } from './browser.mjs';
import { models } from './model-audit.mjs';

const root = join(import.meta.dirname, '..');
const args = process.argv.slice(2);
const outDir = resolve(opt(args, '--out', join(root, 'node_modules/.sheet')));
const auditFile = opt(args, '--audit', null);
const [part, parts] = opt(args, '--shard', '0/1').split('/').map(Number);
const tile = Number(opt(args, '--tile', '220'));
const pages = Number(opt(args, '--pages', '3'));
const modes = opt(args, '--mode', auditFile ? 'drawn,back,findings' : 'drawn,back').split(',');
const keep = flag(args, '--keep-server');
const match = args[0] ? new RegExp(args[0]) : null;
for (const m of modes) if (!['drawn', 'back', 'findings'].includes(m)) throw new Error(`no mode ${m}: drawn, back or findings`);

/** The audit's findings by model file (public/models/...). */
const audit = new Map(auditFile ? JSON.parse(readFileSync(auditFile, 'utf8')).map((r) => [r.file, r.findings]) : []);
/** What a model's picture and record are called: its path under public/models with its slashes made double underscores. */
const stem = (file) =>
  relative('public/models', file)
    .replace(/\.glb$/, '')
    .replaceAll('/', '__');

const todo = models(match).filter((_, i) => i % parts === part);
if (!todo.length) throw new Error(`no model matches ${match ?? ''}`);
mkdirSync(outDir, { recursive: true });

/** A port nothing is listening on. */
const port = () =>
  new Promise((done) => {
    const s = freePort().listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => done(port));
    });
  });

let server = null;
let base = process.env.SR_URL;
if (!base) {
  const { createServer } = await import('vite');
  const p = await port();
  server = await createServer({
    root,
    configFile: join(root, 'vite.config.ts'),
    logLevel: 'warn',
    server: { host: '127.0.0.1', port: p, strictPort: true },
  });
  await server.listen();
  base = `http://127.0.0.1:${p}/`;
}
base = base.replace(/\/?$/, '/');

const t0 = performance.now();
const browser = await launch();
let done = 0;
let failed = 0;
try {
  const queue = [...todo];
  const work = async () => {
    const { page, errors, close } = await open(browser, `${base}tools/sheet/index.html`, {
      wait: () => window.sheet?.ready,
      timeout: 120000,
    });
    while (queue.length) {
      const m = queue.shift();
      const findings = audit.get(m.file) ?? [];
      const levels = m.levels.map((l) => (existsSync(join(root, l)) ? base + relative('public', l) : null));
      const rowsHere = modes.filter((x) => x !== 'findings' || findings.length);
      const record = { file: m.file, name: relative('public/models', m.file), findings, modes: rowsHere };
      try {
        errors.length = 0;
        const r = await page.evaluate((a) => window.sheet.render(a), { levels, modes: rowsHere, findings, tile });
        writeFileSync(join(outDir, `${stem(m.file)}.png`), Buffer.from(r.png.split(',')[1], 'base64'));
        Object.assign(record, { triangles: r.triangles, ms: r.ms, errors: [...r.errors, ...errors] });
      } catch (e) {
        failed++;
        record.errors = [String(e?.message ?? e).split('\n')[0], ...errors];
      }
      writeFileSync(join(outDir, `${stem(m.file)}.json`), JSON.stringify(record));
      done++;
      const secs = ((performance.now() - t0) / 1000).toFixed(0);
      console.log(
        '[' +
          done +
          '/' +
          todo.length +
          ' ' +
          secs +
          ' s] ' +
          record.name +
          '  ' +
          (record.triangles ?? []).join('/') +
          ' tris  ' +
          (record.ms ?? '-') +
          ' ms' +
          (record.errors?.length ? `  ERROR ${record.errors.join('; ')}` : ''),
      );
    }
    await close();
  };
  await Promise.all(Array.from({ length: Math.min(pages, todo.length) }, work));
} finally {
  await browser.close();
  if (server && !keep) await server.close();
}
writeIndex();
console.log(
  done +
    ' models in ' +
    ((performance.now() - t0) / 1000).toFixed(1) +
    ' s' +
    (failed ? `, ${failed} failed` : '') +
    ': ' +
    join(outDir, 'index.html'),
);
process.exitCode = failed ? 1 : 0;

/** index.html from every model's record in the folder (so that shards run apart make one index). */
function writeIndex() {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const short = (f) => {
    const d = f.detail;
    if (f.kind === 'z-fight')
      return (
        d.pair.join(' / ') +
        ' (' +
        d.materials.join(' / ') +
        '), gap ' +
        d.gap.toExponential(1) +
        ' m, ' +
        d.samples +
        ' samples, at ' +
        d.at.join(', ')
      );
    if (f.kind === 'winding')
      return (
        d.node +
        ': ' +
        ['turned', 'insideOut', 'backlit']
          .filter((k) => d[k])
          .map((k) => `${k} ${d[k]} (${d[`${k}Area`]} m²)`)
          .join(', ')
      );
    if (f.kind === 'see-through') return `${d.material} ${d.mode} alpha ${d.alpha} on ${d.nodes.join(', ')}`;
    return typeof d === 'string' ? d : JSON.stringify(d);
  };
  const records = readdirSync(outDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(join(outDir, f), 'utf8')))
    .sort((a, b) => a.name.localeCompare(b.name));
  const level = ['full', 'lod1', 'lod2'];
  const body = records
    .map((r) => {
      const kinds = {};
      for (const f of r.findings) kinds[f.kind] = (kinds[f.kind] ?? 0) + 1;
      const head =
        Object.entries(kinds)
          .map(([k, n]) => `${k} ${n}`)
          .join(', ') || 'no findings';
      const list = r.findings.map((f) => `<li><b>${esc(f.kind)}</b> ${level[f.level]}: ${esc(short(f))}</li>`).join('');
      const errs = r.errors?.length ? `<p class="err">${r.errors.map(esc).join('<br>')}</p>` : '';
      return (
        '<section data-name="' +
        esc(r.name) +
        '" data-findings="' +
        r.findings.length +
        '"><h2 id="' +
        esc(r.name) +
        '">' +
        esc(r.name) +
        ' <small>' +
        (r.triangles ?? []).map((t, i) => `${level[i]} ${(t ?? '-').toLocaleString('en')}`).join(' · ') +
        '</small></h2>' +
        errs +
        '<a href="' +
        esc(stem(r.file)) +
        '.png"><img loading="lazy" src="' +
        esc(stem(r.file)) +
        '.png" alt="' +
        esc(r.name) +
        '"></a>' +
        (r.findings.length ? `<details><summary>${esc(head)}</summary><ul>${list}</ul></details>` : `<p class="ok">${head}</p>`) +
        '</section>'
      );
    })
    .join('\n');
  const page =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Model sheet</title><style>' +
    'body{margin:0;padding:12px 20px;background:#111316;color:#ddd;font:14px system-ui,sans-serif}' +
    'h1{font-size:18px}h2{font-size:15px;margin:18px 0 4px}small{color:#9aa;font-weight:normal}' +
    'img{width:100%;display:block;image-rendering:auto}section{border-top:1px solid #333;padding-bottom:6px}' +
    '.err{color:#f66}.ok{color:#7b7;margin:2px 0}summary{color:#f8f;cursor:pointer}li{margin:2px 0;font-size:13px}' +
    '#bar{position:sticky;top:0;background:#111316;padding:6px 0;z-index:1}input[type=text]{width:320px}' +
    '</style></head><body><div id="bar"><b>' +
    records.length +
    ' models</b> &nbsp; <input type="text" id="q" placeholder="filter by path (regex)"> ' +
    '<label><input type="checkbox" id="f"> only with findings</label></div>\n' +
    body +
    '\n<script>const q=document.getElementById("q"),f=document.getElementById("f");const go=()=>{let re;try{re=new RegExp(q.value)}catch{return}' +
    'for(const s of document.querySelectorAll("section"))s.hidden=!re.test(s.dataset.name)||(f.checked&&s.dataset.findings==="0")};q.oninput=go;f.onchange=go;</script></body></html>\n';
  writeFileSync(join(outDir, 'index.html'), page);
}
