#!/usr/bin/env node
// Builds the human-readable outputs from the SBOM run and applies the release
// gate.
//
//   node report.mjs <spdx-dir> <cyclonedx-dir> <work-dir> <project-dir> <accepted-findings.json>
//
// Reads <cyclonedx-dir>/irerp-fe.source.cdx.json,
// <spdx-dir>/reports/{bundle-check,osv,sbomqs}.json and <work-dir>/{stats,run}.json
// Writes <spdx-dir>/reports/irerp-fe.components.csv (for Legal) and
// <spdx-dir>/SUMMARY.md
//
// Release gate (exit code 1 when it fails):
// - any malicious package (OSV "MAL-" advisory), always;
// - any critical or high vulnerability (CVSS >= 7, or no score) in a runtime
//   package, unless it's listed in accepted-findings.json with a reason.

import fs from 'node:fs';
import path from 'node:path';

const [outDir, cdxDir, workDir, projectDir, acceptedFile] =
  process.argv.slice(2);
if (!acceptedFile) {
  console.error(
    'usage: report.mjs <spdx-dir> <cyclonedx-dir> <work-dir> <project-dir> <accepted-findings.json>',
  );
  process.exit(2);
}
const read = (name, dir = outDir) =>
  JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
const readOptional = (name, fallback) => {
  try {
    return read(path.join('reports', name));
  } catch {
    return fallback;
  }
};

const source = read('irerp-fe.source.cdx.json', cdxDir);
const stats = read('stats.json', workDir);
const run = read('run.json', workDir);
const bundle = readOptional('bundle-check.json', null);
const osv = readOptional('osv.json', { results: [] });
const sbomqs = readOptional('sbomqs.json', null);
const pkg = JSON.parse(
  fs.readFileSync(path.join(projectDir, 'package.json'), 'utf8'),
);
let accepted = [];
try {
  accepted = JSON.parse(fs.readFileSync(acceptedFile, 'utf8')).accepted || [];
} catch {
  /* no accepted findings file */
}

const fullName = (c) => (c.group ? `${c.group}/${c.name}` : c.name);
const direct = new Set([
  ...Object.keys(pkg.dependencies || {}),
  ...Object.keys(pkg.devDependencies || {}),
]);
const licenceText = (c) =>
  (c.licenses || [])
    .map((l) => l.expression || l.license?.id || l.license?.name)
    .filter(Boolean)
    .join(' AND ');
const prop = (c, name) =>
  (c.properties || []).find((p) => p.name === name)?.value;

// Licences that need more than keeping the MIT-style notice.
const NOTICE_LICENCES =
  /\b(OFL|CC-BY|Apache-2\.0|Python-2\.0|BlueOak|Artistic)/;
const COPYLEFT = /\b(A?GPL|LGPL|MPL|EPL|CDDL|EUPL|CC-BY-SA|OSL|SSPL)/;

// --- Vulnerabilities ---------------------------------------------------------
const vulns = [];
for (const result of osv.results || []) {
  for (const p of result.packages || []) {
    for (const v of p.vulnerabilities || []) {
      const group = (p.groups || []).find((g) => g.ids.includes(v.id));
      const score = Number.parseFloat(group?.max_severity);
      vulns.push({
        id: v.id,
        aliases: v.aliases || [],
        name: p.package.name,
        version: p.package.version,
        cvss: Number.isNaN(score) ? null : score,
        summary: v.summary || '',
      });
    }
  }
}
const byComponent = new Map();
for (const v of vulns) {
  const key = `${v.name}@${v.version}`;
  byComponent.set(key, [...(byComponent.get(key) || []), v]);
}
const runtimeIds = new Set(
  source.components
    .filter((c) => c.scope === 'required')
    .map((c) => `${fullName(c)}@${c.version}`),
);
const isAccepted = (v) =>
  accepted.some(
    (a) =>
      [v.id, ...v.aliases].includes(a.id) &&
      (!a.package || a.package === v.name) &&
      a.reason,
  );
const malware = vulns.filter(
  (v) => v.id.startsWith('MAL-') || v.aliases.some((a) => a.startsWith('MAL-')),
);
const blocking = vulns.filter(
  (v) =>
    !v.id.startsWith('MAL-') &&
    runtimeIds.has(`${v.name}@${v.version}`) &&
    (v.cvss === null || v.cvss >= 7) &&
    !isAccepted(v),
);
const gatePassed = malware.length === 0 && blocking.length === 0;

// --- CSV for Legal -----------------------------------------------------------
const csvCell = (value) => {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const header = [
  'Name',
  'Version',
  'purl',
  'Scope',
  'Direct or transitive',
  'Licence (declared)',
  'Supplier / author',
  'Source repository',
  'Download URL',
  'SHA-512',
  'Known vulnerabilities',
  'Flags',
];
const rows = source.components
  .slice()
  .sort((a, b) => fullName(a).localeCompare(fullName(b)))
  .map((c) => {
    const name = fullName(c);
    const licence = licenceText(c);
    const vs = byComponent.get(`${name}@${c.version}`) || [];
    const flags = [];
    if (!licence) flags.push('licence unknown');
    else if (c.licenses?.some((l) => l.license?.name))
      flags.push('licence not an SPDX ID');
    if (licence && COPYLEFT.test(licence)) flags.push('copyleft licence');
    if (licence && NOTICE_LICENCES.test(licence))
      flags.push('notice or attribution required');
    if (prop(c, 'irerp:scope:source') === 'found-in-bundle')
      flags.push('devDependency shipped in bundle');
    if (vs.some((v) => v.id.startsWith('MAL-')))
      flags.push('MALICIOUS PACKAGE');
    return [
      name,
      c.version,
      c.purl,
      c.scope === 'required' ? 'runtime' : 'dev/build only',
      direct.has(name) ? 'direct' : 'transitive',
      licence || 'UNKNOWN',
      c.supplier?.name || c.authors?.[0]?.name || '',
      c.externalReferences?.find((r) => r.type === 'vcs')?.url || '',
      c.externalReferences?.find((r) => r.type === 'distribution')?.url || '',
      c.hashes?.find((h) => h.alg === 'SHA-512')?.content || '',
      vs
        .map((v) => `${v.id}${v.cvss !== null ? ` (CVSS ${v.cvss})` : ''}`)
        .join('; '),
      flags.join('; '),
    ];
  });
fs.writeFileSync(
  path.join(outDir, 'reports', 'irerp-fe.components.csv'),
  `${[header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n')}\n`,
);

// --- Summary -----------------------------------------------------------------
const licenceRows = Object.entries(stats.licenceCounts)
  .sort((a, b) => b[1] - a[1])
  .map(([l, n]) => `| ${l} | ${n} |`)
  .join('\n');
const flagged = rows.filter((r) => r[11]);
const profiles = sbomqs?.files?.[0]?.profiles || [];
const q = sbomqs?.files?.[0];
const lines = [
  `# SBOM summary: irerp-fe ${run.version}`,
  '',
  `| | |`,
  `|---|---|`,
  `| Source | \`${run.ref}\` @ \`${run.commit}\` |`,
  `| Generated | ${run.generatedAt} |`,
  `| SBOM version | ${source.version || 1} |`,
  `| SPDX licence list | ${stats.licenceListVersion || 'not recorded (offline run)'} |`,
  `| Release gate | **${gatePassed ? 'PASSED' : 'FAILED'}** |`,
  '',
  '## Contents',
  '',
  `| | Count |`,
  `|---|---|`,
  `| Components (all, from \`yarn.lock\`) | ${stats.components} |`,
  `| Runtime (can reach the browser bundle) | ${stats.runtime} |`,
  `| Dev / build only | ${stats.devOnly} |`,
  `| With SHA-512 hash | ${stats.withHash} |`,
  `| With a declared licence | ${stats.withLicence} |`,
  `| With a supplier (author, repository owner or npm maintainer) | ${stats.withSupplier} |`,
  `| With a download URL (from \`yarn.lock\`) | ${stats.withDownload} |`,
  '',
  '## Files',
  '',
  '| File | What it is |',
  '|---|---|',
  '| **`irerp-fe.spdx.json`** | **SPDX 2.3 (primary): every package in the lockfile, runtime and dev/build** |',
  '| **`irerp-fe.runtime.spdx.json`** | **SPDX 2.3 (primary): runtime packages only** |',
  '| `reports/irerp-fe.components.csv` | Spreadsheet for Legal and programme staff |',
  '| `reports/osv.json`, `reports/sbomqs.json`, `reports/bundle-check.json` | Raw scan results |',
  '| `SHA256SUMS`, `tools.txt` | Checksums of every file in this directory; tool versions and image digests |',
  '',
  `CycloneDX 1.6 versions with the same content (secondary format) are in \`sbom/cyclonedx/${run.version}/\`.`,
  '',
  '## Security',
  '',
  'Scanned with OSV-Scanner against `irerp-fe.spdx.json`.',
  '',
  `- Malicious packages (OSV \`MAL-\` advisories): **${malware.length}**`,
  `- Known vulnerabilities, all packages: **${vulns.length}**`,
  `- Blocking (critical/high, runtime, not accepted): **${blocking.length}**`,
  ...vulns.map(
    (v) =>
      `  - ${v.id} in \`${v.name}@${v.version}\`${v.cvss !== null ? `, CVSS ${v.cvss}` : ''}${runtimeIds.has(`${v.name}@${v.version}`) ? ', runtime' : ', dev only'}${isAccepted(v) ? ', accepted' : ''}: ${v.summary}`,
  ),
  '',
  '## Bundle check',
  '',
  bundle
    ? `${bundle.bundled.length} packages have code in \`dist/\`. Bundled but missing from the runtime SBOM: **${bundle.missingFromRuntime.length}**. Listed as runtime but not bundled (types, Node-only code, CSS/fonts, tree-shaken): ${bundle.runtimeNotBundled.length}.`
    : 'Not run.',
  '',
  '## Quality (sbomqs, `irerp-fe.spdx.json`)',
  '',
  q
    ? `Overall **${q.sbom_quality_score.toFixed(1)}/10 (${q.grade})**.`
    : 'Not run.',
  '',
  ...(profiles.length
    ? [
        '| Profile | Score |',
        '|---|---|',
        ...profiles.map(
          (p) => `| ${p.profile} | ${p.score.toFixed(1)} (${p.grade}) |`,
        ),
        '',
      ]
    : []),
  'Licences are recorded as **declared** by each package. They become "concluded" only after a human licence review.',
  '',
  '## Licences (declared)',
  '',
  '| Licence | Packages |',
  '|---|---|',
  licenceRows,
  '',
  `## Flagged components (${flagged.length})`,
  '',
  '| Package | Scope | Licence | Flags |',
  '|---|---|---|---|',
  ...flagged.map(
    (r) => `| \`${r[0]}@${r[1]}\` | ${r[3]} | ${r[5]} | ${r[11]} |`,
  ),
  '',
];
fs.writeFileSync(path.join(outDir, 'SUMMARY.md'), lines.join('\n'));

console.log(
  `gate ${gatePassed ? 'PASSED' : 'FAILED'}: malware ${malware.length}, ` +
    `blocking vulnerabilities ${blocking.length}, all vulnerabilities ${vulns.length}, ` +
    `flagged components ${flagged.length}`,
);
process.exitCode = gatePassed ? 0 : 1;
