#!/usr/bin/env node
// Writes THIRD_PARTY_NOTICES.md: the copyright notices and licence texts of
// every third-party package the application ships, i.e. the runtime
// dependencies in package.json and everything they depend on.
//
//   node scripts/third-party-notices.mjs           write THIRD_PARTY_NOTICES.md
//   node scripts/third-party-notices.mjs --check   exit 1 if it is out of date
//
// Needs installed dependencies (yarn install). Packages are read from
// node_modules, so the result matches yarn.lock. Packages whose licence text
// is identical (apart from the copyright lines) are grouped, so each text
// appears once. The output has no date, so it only changes when the
// dependencies do.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'THIRD_PARTY_NOTICES.md');
const LICENCE_FILE = /^(licen[cs]e|copying)([.-].*)?$/i;

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

// Node's lookup: the nearest node_modules/<name> walking up from `fromDir`.
function resolvePackage(name, fromDir) {
  let dir = fromDir;
  for (;;) {
    const candidate = path.join(dir, 'node_modules', name);
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir || !parent.startsWith(ROOT)) return null;
    dir = parent;
  }
}

function licenceOf(pkg) {
  if (typeof pkg.license === 'string') return pkg.license;
  if (pkg.license?.type) return pkg.license.type;
  if (Array.isArray(pkg.licenses))
    return pkg.licenses.map((l) => l.type || l).join(' OR ');
  return 'UNKNOWN';
}

function repositoryOf(pkg) {
  const repo =
    typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url;
  if (!repo) return pkg.homepage || '';
  return repo
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^github:/, 'https://github.com/')
    .replace(/^([\w-]+\/[\w.-]+)$/, 'https://github.com/$1')
    .replace(/\.git$/, '');
}

// --- Collect the runtime dependency tree ----------------------------------------
const rootPkg = readJson(path.join(ROOT, 'package.json'));
const seen = new Map(); // "name@version" -> entry
// [name, directory it is required from, optional?]
const queue = Object.keys(rootPkg.dependencies || {}).map((name) => [
  name,
  ROOT,
  false,
]);
const missing = new Set();
while (queue.length) {
  const [name, fromDir, optional] = queue.shift();
  const dir = resolvePackage(name, fromDir);
  if (!dir) {
    // Optional dependencies (e.g. binaries for other platforms) may be absent.
    if (!optional) missing.add(name);
    continue;
  }
  const pkg = readJson(path.join(dir, 'package.json'));
  const key = `${pkg.name}@${pkg.version}`;
  if (seen.has(key)) continue;
  const licenceFiles = fs
    .readdirSync(dir)
    .filter((f) => LICENCE_FILE.test(f))
    .sort();
  let text = licenceFiles
    .map((f) =>
      fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n?/g, '\n').trim(),
    )
    .join('\n\n');
  // No licence file in the package: use the standard text of its declared
  // licence from LICENSES/ and name the package author as copyright holder.
  const standard = path.join(ROOT, 'LICENSES', `${licenceOf(pkg)}.txt`);
  if (!text && fs.existsSync(standard)) {
    const author =
      typeof pkg.author === 'string' ? pkg.author : pkg.author?.name;
    text = fs
      .readFileSync(standard, 'utf8')
      .trim()
      .replace(
        /^Copyright.*$/m,
        author ? `Copyright (c) ${author.replace(/\s*[<(].*$/, '')}` : '',
      );
  }
  seen.set(key, {
    name: pkg.name,
    version: pkg.version,
    licence: licenceOf(pkg),
    repository: repositoryOf(pkg),
    text,
  });
  const optionalDeps = Object.keys(pkg.optionalDependencies || {});
  for (const dep of Object.keys(pkg.dependencies || {}))
    queue.push([dep, dir, optionalDeps.includes(dep)]);
  for (const dep of optionalDeps) queue.push([dep, dir, true]);
}
if (missing.size) {
  console.error(
    `Not installed: ${[...missing].join(', ')}. Run yarn install first.`,
  );
  process.exit(2);
}
// --- Group by licence text --------------------------------------------------------
const copyrightLine = /^\s*(copyright\b|\(c\)|©)/i;
const groups = new Map(); // normalised body -> { body, packages: [] }
for (const entry of [...seen.values()].sort(
  (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
)) {
  const lines = entry.text.split('\n');
  entry.copyrights = [
    ...new Set(lines.filter((l) => copyrightLine.test(l)).map((l) => l.trim())),
  ];
  const body = lines
    .filter((l) => !copyrightLine.test(l))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const norm = body.replace(/\s+/g, ' ');
  const groupKey = body ? norm : `NO-TEXT:${entry.licence}`;
  if (!groups.has(groupKey))
    groups.set(groupKey, { body, licence: entry.licence, packages: [] });
  groups.get(groupKey).packages.push(entry);
}
const ordered = [...groups.values()].sort(
  (a, b) =>
    a.licence.localeCompare(b.licence) ||
    b.packages.length - a.packages.length ||
    a.packages[0].name.localeCompare(b.packages[0].name),
);

// --- Write ------------------------------------------------------------------------
const licenceCounts = {};
for (const e of seen.values())
  licenceCounts[e.licence] = (licenceCounts[e.licence] || 0) + 1;
const fence = (text) => {
  const ticks = '`'.repeat(
    Math.max(3, ...[...text.matchAll(/`+/g)].map((m) => m[0].length + 1)),
  );
  return `${ticks}text\n${text}\n${ticks}`;
};

const out = [
  '# Third-party notices',
  '',
  'This application includes the third-party open-source packages listed below. Each is distributed under its own licence; the copyright notices and licence texts are reproduced here as those licences require.',
  '',
  'Generated by `scripts/third-party-notices.mjs` from the runtime dependencies in `package.json` and `yarn.lock`. The Software Bill of Materials attached to each release lists the same packages in SPDX and CycloneDX formats.',
  '',
  `**${seen.size} packages:** ${Object.entries(licenceCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([l, n]) => `${l} (${n})`)
    .join(', ')}.`,
  '',
];
for (const group of ordered) {
  out.push(
    `## ${group.licence}: ${group.packages.length === 1 ? group.packages[0].name : `${group.packages.length} packages`}`,
    '',
  );
  for (const p of group.packages) {
    out.push(
      `- **${p.name}** ${p.version}${p.repository ? ` (${p.repository})` : ''}`,
    );
    for (const c of p.copyrights)
      out.push(`  - ${c.replace(/([*_`<>])/g, '\\$1')}`);
  }
  out.push('');
  out.push(
    group.body
      ? fence(group.body)
      : `_The package does not include a licence file. Licence: ${group.licence}._`,
    '',
  );
}
const result = `${out.join('\n').trimEnd()}\n`;

if (process.argv.includes('--check')) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (current !== result) {
    console.error(
      'THIRD_PARTY_NOTICES.md is out of date: run node scripts/third-party-notices.mjs',
    );
    process.exit(1);
  }
  console.log(`THIRD_PARTY_NOTICES.md is up to date (${seen.size} packages).`);
} else {
  fs.writeFileSync(OUT, result);
  console.log(
    `Wrote THIRD_PARTY_NOTICES.md: ${seen.size} packages in ${ordered.length} licence groups.`,
  );
}
