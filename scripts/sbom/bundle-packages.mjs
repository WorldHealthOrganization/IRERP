#!/usr/bin/env node
// Lists the npm packages whose code ends up in the production bundle, and
// compares them with the runtime SBOM.
//
//   node bundle-packages.mjs <project-dir> <dist-dir> <runtime.cdx.json> <out.json>
//
// Needs a build made with source maps (`vite build --sourcemap`). Every source
// path inside node_modules is mapped back to the package.json that owns it.

import fs from 'node:fs';
import path from 'node:path';

const [projectDir, distDir, runtimeSbom, outFile] = process.argv.slice(2);
if (!outFile) {
  console.error(
    'usage: bundle-packages.mjs <project-dir> <dist-dir> <runtime.cdx.json> <out.json>',
  );
  process.exit(2);
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function* mapFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* mapFiles(full);
    else if (entry.name.endsWith('.js.map')) yield full;
  }
}

const ownerCache = new Map();
function owningPackage(file) {
  let dir = path.dirname(file);
  while (dir.includes(`${path.sep}node_modules${path.sep}`)) {
    if (ownerCache.has(dir)) return ownerCache.get(dir);
    const manifest = path.join(dir, 'package.json');
    if (fs.existsSync(manifest)) {
      const meta = readJson(manifest);
      // Some packages ship nested package.json files with only "type" or
      // "sideEffects"; keep walking until one has a name and version.
      if (meta.name && meta.version) {
        const id = `${meta.name}@${meta.version}`;
        ownerCache.set(dir, id);
        return id;
      }
    }
    dir = path.dirname(dir);
  }
  return undefined;
}

const bundled = new Set();
for (const mapFile of mapFiles(distDir)) {
  const map = readJson(mapFile);
  const base = path.resolve(path.dirname(mapFile), map.sourceRoot || '');
  for (const source of map.sources || []) {
    if (!source.includes('node_modules/')) continue;
    // Vite/Rollup write source paths relative to the map file.
    const resolved = path.resolve(base, source);
    const local = resolved.includes(`${path.sep}node_modules${path.sep}`)
      ? resolved
      : path.join(projectDir, source.slice(source.indexOf('node_modules/')));
    const id = owningPackage(local);
    if (id) bundled.add(id);
  }
}

const sbom = readJson(runtimeSbom);
const fullName = (c) => (c.group ? `${c.group}/${c.name}` : c.name);
const runtime = new Set(
  sbom.components.map((c) => `${fullName(c)}@${c.version}`),
);

const bundledList = [...bundled].sort();
const missingFromRuntime = bundledList.filter((id) => !runtime.has(id));
const runtimeNotBundled = [...runtime].filter((id) => !bundled.has(id)).sort();

fs.writeFileSync(
  outFile,
  `${JSON.stringify({ bundled: bundledList, missingFromRuntime, runtimeNotBundled }, null, 2)}\n`,
);
console.log(
  `bundled ${bundledList.length}, runtime SBOM ${runtime.size}, ` +
    `bundled but missing from runtime SBOM ${missingFromRuntime.length}, ` +
    `in runtime SBOM but not bundled ${runtimeNotBundled.length}`,
);
if (missingFromRuntime.length) {
  console.log(`missing from runtime SBOM: ${missingFromRuntime.join(', ')}`);
}
process.exitCode = missingFromRuntime.length ? 1 : 0;
