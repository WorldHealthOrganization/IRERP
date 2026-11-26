#!/usr/bin/env node
// Post-processes the CycloneDX SBOM written by cdxgen.
//
//   node enrich.mjs <project-dir> <in.cdx.json> <source-out.cdx.json> <runtime-out.cdx.json> <stats-out.json>
//
// - Scope: Yarn 1 lockfiles don't mark dev-only packages, and cdxgen gets the
//   split wrong. Recompute it: everything reachable from package.json
//   "dependencies" through the dependency graph is `required` (runtime); the
//   rest is `optional` (build, test and lint tooling only).
// - Licences: read from each installed package's package.json in node_modules.
//   Checked against a pinned release of the SPDX licence list: valid SPDX IDs
//   become `license.id`, compound ones `expression`, anything else
//   `license.name`.
// - Authors and suppliers: npm "Name <email> (url)" strings are split into
//   name, email and URL.
// - Download location: the exact tarball URL from yarn.lock.
// - Metadata: author, supplier, tool version, SBOM version, and the project's
//   own licence and commit.
// - Writes the full (source) SBOM and a runtime-only SBOM.
//
// Uses only Node's standard library so it runs from a clean checkout.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const [projectDir, inFile, sourceOut, runtimeOut, statsOut] =
  process.argv.slice(2);
if (!statsOut) {
  console.error(
    'usage: enrich.mjs <project-dir> <in> <source-out> <runtime-out> <stats-out>',
  );
  process.exit(2);
}

const SUPPLIER = process.env.SBOM_SUPPLIER || 'Young Minds Creation Pvt. Ltd.';
const COMMIT = process.env.SBOM_COMMIT || '';
const SOURCE_REF = process.env.SBOM_SOURCE_REF || '';
// The project's copyright owner (see LICENSE); the supplier above develops it.
const COPYRIGHT_NOTE =
  process.env.SBOM_COPYRIGHT || 'Copyright (c) 2024-2026 World Health Organization';
// Version of these scripts (git commit), recorded as an SBOM tool.
const TOOL_VERSION = process.env.SBOM_TOOL_VERSION || 'unknown';
// Version of the SBOM document for this release: 1 for the first SBOM of a
// release, higher when a corrected SBOM is issued for the same release.
const DOC_VERSION = Number.parseInt(process.env.SBOM_DOC_VERSION || '1', 10);
if (!(DOC_VERSION >= 1)) {
  console.error('SBOM_DOC_VERSION must be a whole number of 1 or more');
  process.exit(2);
}
const OFFLINE = process.env.SBOM_OFFLINE === '1';

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const bom = readJson(inFile);
const pkg = readJson(path.join(projectDir, 'package.json'));
const nodeModules = path.join(projectDir, 'node_modules');

// --- SPDX licence list ---------------------------------------------------------
// A pinned release of the official list, checked by SHA-256, so the SBOM can
// say which list version its licence IDs were checked against. Offline (or if
// the download fails) it falls back to the spdx-license-ids package and records
// no list version.
const LICENCE_LIST_VERSION = '3.29.0';
const LICENCE_LIST_SHA256 = {
  licenses: '47d1cc681abe31166b342b6cc4aab13a6ba8ea5c48794697fe3bf8b1dbaf509a',
  exceptions:
    '59ee7c150de521d635cbf9367b8cf543b8da6781ea3ac1c073d305524f84ada2',
};
let spdxIds = new Set();
let licenceListVersion;
async function loadLicenceList() {
  const ids = [];
  for (const [file, sha256] of Object.entries(LICENCE_LIST_SHA256)) {
    const url = `https://raw.githubusercontent.com/spdx/license-list-data/v${LICENCE_LIST_VERSION}/json/${file}.json`;
    let body;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      body = Buffer.from(await res.arrayBuffer());
    } catch (error) {
      console.warn(`could not download ${url} (${error.message})`);
      return false;
    }
    // A different file under a pinned tag means tampering: stop.
    if (createHash('sha256').update(body).digest('hex') !== sha256) {
      console.error(`${url} does not match its pinned SHA-256`);
      process.exit(1);
    }
    const data = JSON.parse(body);
    ids.push(
      ...(data.licenses || []).map((l) => l.licenseId),
      ...(data.exceptions || []).map((e) => e.licenseExceptionId),
    );
  }
  spdxIds = new Set(ids);
  licenceListVersion = LICENCE_LIST_VERSION;
  return true;
}
if (OFFLINE || !(await loadLicenceList())) {
  try {
    const dir = path.join(nodeModules, 'spdx-license-ids');
    spdxIds = new Set([
      ...readJson(path.join(dir, 'index.json')),
      ...readJson(path.join(dir, 'deprecated.json')),
    ]);
    console.warn('licences checked against spdx-license-ids (offline)');
  } catch {
    console.warn('no SPDX licence list available: licences kept as names');
  }
}

// --- Download locations from yarn.lock -----------------------------------------
// "name@version" -> the tarball URL yarn installed. The name comes from the
// URL, so npm aliases ("foo@npm:bar@^1") map to the real package.
const downloads = new Map();
try {
  const lock = fs.readFileSync(path.join(projectDir, 'yarn.lock'), 'utf8');
  for (const block of lock.split(/\n\s*\n/)) {
    const version = block.match(/^\s+version "([^"]+)"/m)?.[1];
    const resolved = block.match(/^\s+resolved "([^"]+)"/m)?.[1];
    if (!version || !resolved) continue;
    const url = resolved.replace(/#.*$/, '');
    const name = new URL(url).pathname
      .split('/-/')[0]
      .replace(/^\//, '')
      .replace(/%2f/gi, '/');
    if (name) downloads.set(`${decodeURIComponent(name)}@${version}`, url);
  }
} catch (error) {
  console.warn(
    `could not read download URLs from yarn.lock (${error.message})`,
  );
}

// npm "people" fields: "Name <email> (url)" strings or {name, email, url}.
// SPDX and CycloneDX keep the name, email and URL in separate places.
function httpUrl(value) {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
function parsePerson(value) {
  let name;
  let email;
  let url;
  if (typeof value === 'string') {
    email = value.match(/<([^>]*)>/)?.[1];
    url = value.match(/\(([^)]*)\)/)?.[1] || value.match(/https?:\/\/\S+/)?.[0];
    name = value.replace(/<[^>]*>/g, ' ').replace(/\([^)]*\)/g, ' ');
  } else if (value && typeof value === 'object') {
    ({ name, email, url } = value);
  }
  name =
    typeof name === 'string'
      ? name
          .replace(/https?:\/\/\S+/g, ' ')
          .replace(/[<>()]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      : '';
  if (!name) return undefined;
  email =
    typeof email === 'string' &&
    /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/.test(email.trim())
      ? email.trim()
      : undefined;
  return { name, email, url: httpUrl(url) };
}
const contactOf = (p) => ({ name: p.name, ...(p.email && { email: p.email }) });
const entityOf = (p) => ({
  name: p.name,
  ...(p.url && { url: [p.url] }),
  ...(p.email && { contact: [contactOf(p)] }),
});

// --- Index installed packages: "name@version" -> package.json ---------------
const installed = new Map();
function indexDir(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith('@')) {
      indexDir(full);
      continue;
    }
    try {
      const meta = readJson(path.join(full, 'package.json'));
      if (meta.name && meta.version) {
        installed.set(`${meta.name}@${meta.version}`, meta);
      }
    } catch {
      /* not a package */
    }
    indexDir(path.join(full, 'node_modules'));
  }
}
indexDir(nodeModules);

function licenseOf(meta) {
  if (!meta) return undefined;
  let value = meta.license ?? meta.licenses;
  if (Array.isArray(value)) {
    const types = value.map((l) => (typeof l === 'string' ? l : l?.type));
    value = types.filter(Boolean).join(' OR ');
  } else if (value && typeof value === 'object') {
    value = value.type;
  }
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function toCdxLicenses(value) {
  if (!value) return undefined;
  const clean = value.replace(/^\((.*)\)$/, '$1');
  // "declared": what the package says about itself. Licences become
  // "concluded" only after a human review (Legal), which this script can't do.
  if (spdxIds.has(clean)) {
    return [{ license: { id: clean, acknowledgement: 'declared' } }];
  }
  if (/\s(OR|AND|WITH)\s/.test(value)) {
    const parts = value.replace(/[()]/g, ' ').split(/\s+(?:OR|AND|WITH)\s+/);
    if (parts.every((p) => spdxIds.has(p.trim()))) {
      return [{ expression: value, acknowledgement: 'declared' }];
    }
  }
  return [{ license: { name: value, acknowledgement: 'declared' } }];
}

const fullName = (c) => (c.group ? `${c.group}/${c.name}` : c.name);

// Package metadata URLs come in many shapes ("github:user/repo",
// "git@github.com:user/repo.git", "git+https://…"). Return a valid URL or
// undefined, so a malformed one can't make the SBOM fail schema validation.
function normaliseUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  let url = value.trim().replace(/^git\+/, '');
  const shorthand = url.match(/^(github|gitlab|bitbucket):(.+)$/);
  if (shorthand) {
    const host = {
      github: 'github.com',
      gitlab: 'gitlab.com',
      bitbucket: 'bitbucket.org',
    };
    url = `https://${host[shorthand[1]]}/${shorthand[2]}`;
  } else if (/^[\w.-]+\/[\w.-]+$/.test(url)) {
    url = `https://github.com/${url}`;
  }
  url = url.replace(/^git@([^:]+):/, 'https://$1/');
  url = url.replace(/^(https?:\/\/[^/:]+):(?!\d+\/)/, '$1/');
  try {
    const parsed = new URL(url);
    return ['http:', 'https:', 'git:', 'ssh:'].includes(parsed.protocol)
      ? parsed.href
      : undefined;
  } catch {
    return undefined;
  }
}

// --- Scope from the dependency graph ----------------------------------------
const edges = new Map(
  (bom.dependencies || []).map((d) => [d.ref, d.dependsOn || []]),
);
const refByName = new Map();
for (const c of bom.components || []) {
  const list = refByName.get(fullName(c)) || [];
  list.push(c['bom-ref']);
  refByName.set(fullName(c), list);
}
const runtimeRoots = Object.keys(pkg.dependencies || {}).flatMap(
  (name) => refByName.get(name) || [],
);
// Packages the bundle check found in dist/ but the graph walk did not reach
// (e.g. a devDependency imported by app code): "name@version,name@version".
const bundledExtras = (process.env.SBOM_EXTRA_RUNTIME || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const extraRefs = new Set(
  (bom.components || [])
    .filter((c) => bundledExtras.includes(`${fullName(c)}@${c.version}`))
    .map((c) => c['bom-ref']),
);
runtimeRoots.push(...extraRefs);

const runtime = new Set();
const queue = [...runtimeRoots];
while (queue.length) {
  const ref = queue.pop();
  if (runtime.has(ref)) continue;
  runtime.add(ref);
  for (const next of edges.get(ref) || []) queue.push(next);
}

// --- Packages that aren't installed here -------------------------------------
// Platform-specific binaries for other operating systems (esbuild, rollup, swc,
// fsevents) are in the lockfile but not in node_modules. Read their published
// metadata from the npm registry instead. Set SBOM_OFFLINE=1 to skip.
const fromRegistry = new Map();
if (!OFFLINE) {
  const missing = (bom.components || []).filter(
    (c) => !installed.has(`${fullName(c)}@${c.version}`),
  );
  for (const c of missing) {
    const name = fullName(c);
    const url = `https://registry.npmjs.org/${name.replace('/', '%2F')}/${c.version}`;
    try {
      const res = await fetch(url);
      if (res.ok) fromRegistry.set(`${name}@${c.version}`, await res.json());
    } catch {
      /* offline or not found: stays unknown */
    }
  }
}

// --- Components --------------------------------------------------------------
const unknownLicence = [];
const noSupplier = [];
const licenceCounts = {};
for (const c of bom.components || []) {
  c.scope = runtime.has(c['bom-ref']) ? 'required' : 'optional';
  if (extraRefs.has(c['bom-ref'])) {
    c.properties = [
      ...(c.properties || []),
      { name: 'irerp:scope:source', value: 'found-in-bundle' },
    ];
  }

  const key = `${fullName(c)}@${c.version}`;
  const registryMeta = fromRegistry.get(key);
  const meta = installed.get(key) || registryMeta;
  if (registryMeta) {
    c.properties = [
      ...(c.properties || []),
      { name: 'irerp:metadata:source', value: 'npm-registry' },
    ];
  }
  const licence = licenseOf(meta);
  const cdx = toCdxLicenses(licence);
  if (cdx) {
    c.licenses = cdx;
  } else {
    delete c.licenses;
    unknownLicence.push(`${fullName(c)}@${c.version}`);
  }
  const licenceKey = licence || 'UNKNOWN';
  licenceCounts[licenceKey] = (licenceCounts[licenceKey] || 0) + 1;

  const download = downloads.get(key);
  if (download) {
    c.externalReferences = [
      ...(c.externalReferences || []).filter((r) => r.type !== 'distribution'),
      { type: 'distribution', url: download },
    ];
  }

  if (meta) {
    const author = parsePerson(meta.author);
    if (author && !c.author && !c.authors) c.authors = [contactOf(author)];
    // npm has no separate "supplier"; the package author is the producer.
    if (author && !c.supplier) c.supplier = entityOf(author);
    const repo = normaliseUrl(
      typeof meta.repository === 'string'
        ? meta.repository
        : meta.repository?.url,
    );
    const homepage = normaliseUrl(meta.homepage);
    const refs = (c.externalReferences || []).filter((r) =>
      normaliseUrl(r.url),
    );
    if (repo && !refs.some((r) => r.type === 'vcs')) {
      refs.push({ type: 'vcs', url: repo });
    }
    if (homepage && !refs.some((r) => r.type === 'website')) {
      refs.push({ type: 'website', url: homepage });
    }
    if (refs.length) c.externalReferences = refs;
  }

  // Supplier (an NTIA minimum element). In order: the package's author, the
  // owner of its source repository, then its first npm maintainer. Each
  // fallback is labelled so a reader can tell how it was found.
  if (!c.supplier) {
    const supplier = await supplierFallback(c);
    if (supplier) {
      c.supplier = supplier.entity;
      c.properties = [
        ...(c.properties || []),
        { name: 'irerp:supplier:source', value: supplier.source },
      ];
    } else {
      noSupplier.push(key);
    }
  } else {
    c.properties = [
      ...(c.properties || []),
      { name: 'irerp:supplier:source', value: 'package-author' },
    ];
  }
}

async function supplierFallback(c) {
  const vcs = c.externalReferences?.find((r) => r.type === 'vcs')?.url;
  const owner = vcs?.match(
    /^https?:\/\/(github\.com|gitlab\.com|bitbucket\.org)\/([^/]+)\//,
  );
  if (owner) {
    return {
      source: 'repository-owner',
      entity: { name: owner[2], url: [`https://${owner[1]}/${owner[2]}`] },
    };
  }
  if (OFFLINE) return undefined;
  const name = fullName(c);
  try {
    const res = await fetch(
      `https://registry.npmjs.org/${name.replace('/', '%2F')}/${c.version}`,
    );
    if (!res.ok) return undefined;
    const doc = await res.json();
    const maintainer = parsePerson(doc.maintainers?.[0] || doc._npmUser);
    if (maintainer) {
      return {
        source: 'npm-maintainer',
        entity: entityOf({
          ...maintainer,
          url: `https://www.npmjs.com/~${encodeURIComponent(maintainer.name)}`,
        }),
      };
    }
  } catch {
    /* offline: stays unknown */
  }
  return undefined;
}

// --- Metadata ----------------------------------------------------------------
const meta = bom.metadata;
const org = { name: SUPPLIER };
bom.version = DOC_VERSION;
meta.authors = [org];
// The scripts that enrich, convert and check the SBOM are a tool too.
meta.tools = meta.tools || {};
meta.tools.components = [
  ...(meta.tools.components || []).filter((t) => t.name !== 'irerp-sbom'),
  {
    type: 'application',
    name: 'irerp-sbom',
    version: TOOL_VERSION,
    supplier: org,
    description:
      'scripts/sbom in the irerp-fe repository: enrichment, SPDX conversion, bundle check and report',
  },
];
meta.properties = [
  ...(meta.properties || []).filter((p) => !p.name.startsWith('irerp:')),
  ...(licenceListVersion
    ? [{ name: 'irerp:spdx:licenseListVersion', value: licenceListVersion }]
    : []),
];
meta.supplier = org;
meta.manufacturer = org;
const root = meta.component;
root.supplier = org;
root.copyright = COPYRIGHT_NOTE;
const rootLicence = toCdxLicenses(pkg.license);
if (rootLicence) root.licenses = rootLicence;
if (pkg.description) root.description = pkg.description;
root.properties = [
  ...(root.properties || []).filter((p) => !p.name.startsWith('irerp:')),
  ...(COMMIT ? [{ name: 'irerp:git:commit', value: COMMIT }] : []),
  ...(SOURCE_REF ? [{ name: 'irerp:git:ref', value: SOURCE_REF }] : []),
  // CISA asks for a hash of the target component, or a statement that it is
  // unknown. This SBOM is made from source, before any build exists.
  {
    name: 'irerp:hash',
    value:
      'unknown: the SBOM is generated from source before the build, so there is no built artifact to hash',
  },
];

// The SBOM document itself is published under CC0-1.0 (as SPDX documents are).
meta.licenses = [{ license: { id: 'CC0-1.0' } }];

// The component list and graph come from the lockfile, which lists every npm
// package, so both are declared complete.
function compositionsFor(doc) {
  const refs = [
    doc.metadata.component['bom-ref'],
    ...doc.components.map((c) => c['bom-ref']),
  ];
  return [{ aggregate: 'complete', assemblies: refs, dependencies: refs }];
}

function write(file, data) {
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

// Full SBOM: everything in the lockfile.
meta.lifecycles = [{ phase: 'pre-build' }];
bom.compositions = compositionsFor(bom);
write(sourceOut, bom);

// Runtime SBOM: only packages reachable from "dependencies".
const runtimeBom = structuredClone(bom);
runtimeBom.serialNumber = `urn:uuid:${crypto.randomUUID()}`;
runtimeBom.metadata.lifecycles = [{ phase: 'build' }];
runtimeBom.components = runtimeBom.components.filter(
  (c) => c.scope === 'required',
);
const keep = new Set([root['bom-ref'], ...runtime]);
runtimeBom.dependencies = (runtimeBom.dependencies || [])
  .filter((d) => keep.has(d.ref))
  .map((d) => ({
    ...d,
    dependsOn: (d.ref === root['bom-ref']
      ? runtimeRoots
      : d.dependsOn || []
    ).filter((r) => keep.has(r)),
  }));
runtimeBom.compositions = compositionsFor(runtimeBom);
write(runtimeOut, runtimeBom);

write(statsOut, {
  components: bom.components.length,
  runtime: runtimeBom.components.length,
  devOnly: bom.components.length - runtimeBom.components.length,
  withHash: bom.components.filter((c) => c.hashes?.length).length,
  withLicence: bom.components.length - unknownLicence.length,
  withDownload: bom.components.filter((c) =>
    c.externalReferences?.some((r) => r.type === 'distribution'),
  ).length,
  licenceListVersion: licenceListVersion || null,
  unknownLicence,
  withSupplier: bom.components.length - noSupplier.length,
  noSupplier,
  licenceCounts,
});
console.log(
  `components ${bom.components.length}, runtime ${runtimeBom.components.length}, ` +
    `unknown licence ${unknownLicence.length}`,
);
