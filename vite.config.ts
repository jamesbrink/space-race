import { createHash } from 'node:crypto';
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { flights as allFlights } from './missions/index.ts';
import { exhibit, lacks, PLACES } from './src/app/address.ts';

const VIRTUAL_CATALOG = 'virtual:flight-catalog';
const RESOLVED_CATALOG = `\0${VIRTUAL_CATALOG}`;

/**
 * Generates the lightweight flight summary catalog and per-flight dynamic import loaders from missions/index.ts so that
 * the front page and individual flight pages load only the flight they show instead of all 53 mission modules up front.
 */
function flightCatalogPlugin(): Plugin {
  const catalog = allFlights.map((f) => {
    const target = f.plan?.target;
    const targets = target && typeof target === 'object' && 'flight' in target && typeof target.flight === 'string' ? [target.flight] : [];
    return {
      id: f.id,
      callsign: f.callsign,
      designation: f.designation,
      nation: f.nation,
      launch: f.launch,
      crew: f.crew,
      docking: Boolean(f.docking),
      hasExhibit: Boolean(exhibit(f)),
      lacks: Object.fromEntries(PLACES.map((p) => [p, lacks(f, p)])),
      targets,
    };
  });
  const loaderLines = allFlights.map((f) => {
    const [nation, programme, flight] = f.id.split('/');
    const rel = `/missions/${nation}/${programme}/flights/${flight}/flight.ts`;
    return `  ${JSON.stringify(f.id)}: () => import(${JSON.stringify(rel)}),`;
  });
  const code = `export const CATALOG = ${JSON.stringify(catalog)};\nexport const LOADERS = {\n${loaderLines.join('\n')}\n};\n`;
  return {
    name: 'space-race-flight-catalog',
    resolveId(id) {
      if (id === VIRTUAL_CATALOG) return RESOLVED_CATALOG;
    },
    load(id) {
      if (id === RESOLVED_CATALOG) return code;
    },
  };
}

/** This checkout's own .claude folder, whichever checkout this is. */
const AGENTS = fileURLToPath(new URL('.claude/', import.meta.url));

/**
 * The simulator's stamp: a hash of the code a run flown by hand is flown again by (the simulator, the world it flies in,
 * the decks). A run kept by an older build is then not flown again by this one (deck/tape.ts `stampOf`). The dev server
 * takes it as it starts.
 */
const ROOT = fileURLToPath(new URL('./', import.meta.url));
const filesFor = (patterns: string[]) => globSync(patterns, { cwd: ROOT }).sort();
const digest = (files: string[]) => {
  const h = createHash('sha256');
  for (const f of files) h.update(f).update(readFileSync(ROOT + f));
  return h.digest('base64url').slice(0, 12);
};
const SIM_STAMP = digest(
  filesFor(['src/sim/**/*.ts', 'src/world/**/*.ts', 'src/deck/*.ts', 'src/types.ts', 'src/types/**/*.ts', 'src/measure.ts']),
);

// Escape queries use the full-detail pad geometry and these scene transforms.
const collisionCode = digest(filesFor(['src/app/session.ts', 'src/viewer/{explode,lod,runs,stage}.ts', 'src/viewer/onfoot/walk.ts']));
const PAD_STAMPS = Object.fromEntries(
  filesFor(['public/models/*/places/**/*.glb'])
    .filter((file) => !/\.lod\d+\.glb$/.test(file))
    .map((file) => [file.slice('public/'.length), `${collisionCode}.${digest([file])}`]),
);

// What a flight flown by hand can strike at its site, and with what hull (tools/collision-bake.mjs): a kept flight is not
// flown again on other shapes than it was flown on (deck/tape.ts `stampOf`).
const SOLID_STAMPS = Object.fromEntries(
  filesFor(['public/models/**/*.solid.bin']).map((file) => [file.slice('public/'.length), digest([file])]),
);

// GitHub Pages serves the site from /<repo>/; CI passes that in as BASE_PATH.
export default defineConfig({
  plugins: [flightCatalogPlugin()],
  base: process.env.BASE_PATH ?? '/',
  define: {
    'import.meta.env.SIM_STAMP': JSON.stringify(SIM_STAMP),
    'import.meta.env.PAD_STAMPS': JSON.stringify(PAD_STAMPS),
    'import.meta.env.SOLID_STAMPS': JSON.stringify(SOLID_STAMPS),
  },
  // (agents' worktrees live under .claude/ inside the repo: a file changed in one is not this server's, and reloading the
  // page for it broke a browser test half way through and would restart anyone's session. Only this checkout's own
  // .claude is left out: a worktree's whole path lies under the repo's, and a server run there must still see its files)
  server: { port: 5180, strictPort: false, watch: { ignored: [(path: string) => path.startsWith(AGENTS)] } },
  // One three, always. Every addon is named here, so the dev server bundles them together with three when it starts:
  // one it met only later (a new import while it was running) was bundled apart, against a second copy of three, and
  // three warned of "multiple instances" (which fails `pnpm test:flicker`). A new addon is added to this list.
  resolve: { dedupe: ['three'] },
  optimizeDeps: {
    include: [
      'three',
      'three-mesh-bvh',
      'three/addons/loaders/DRACOLoader.js',
      'three/addons/loaders/GLTFLoader.js',
      'three/addons/objects/Reflector.js',
      'three/addons/postprocessing/EffectComposer.js',
      'three/addons/postprocessing/OutlinePass.js',
      'three/addons/postprocessing/OutputPass.js',
      'three/addons/postprocessing/Pass.js',
      'three/addons/postprocessing/RenderPass.js',
      'three/addons/postprocessing/ShaderPass.js',
      'three/addons/postprocessing/UnrealBloomPass.js',
      'three/addons/utils/BufferGeometryUtils.js',
    ],
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules\/three(\/|$)/, priority: 30 },
            { name: 'viewer', test: /\/src\/viewer\/(?!tier\.ts|gl\.ts|programs\.ts|pictures\.ts)/, priority: 20 },
            { name: 'sim', test: /\/src\/(sim\/(?!flown\.ts)|world\/(?!time\.ts)|deck|sound)\//, priority: 15 },
            {
              name: 'ui',
              test: /\/src\/(ui\/(?!title\.ts|runmark\.ts|history\.ts|fullscreen\.ts)|app\/(session|home|runs|scope))/,
              priority: 14,
            },
            { name: 'cape', test: /\/missions\/usa\/places\/cape-canaveral\//, priority: 12 },
            { name: 'tyuratam', test: /\/missions\/ussr\/places\/tyuratam\//, priority: 12 },
          ],
        },
      },
    },
  },
});
