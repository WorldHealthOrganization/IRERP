#!/usr/bin/env node
// Writes an SPDX 2.3 JSON document from the enriched CycloneDX SBOM, so both
// formats list exactly the same packages, versions, hashes, licences and
// dependency relationships.
//
//   node cdx-to-spdx.mjs <in.cdx.json> <out.spdx.json>
//
// (cyclonedx-cli's converter drops relationships, package scopes and
// non-SPDX licence names, and produces invalid SPDX IDs for npm packages.)

import fs from 'node:fs';

const [inFile, outFile] = process.argv.slice(2);
if (!outFile) {
  console.error('usage: cdx-to-spdx.mjs <in.cdx.json> <out.spdx.json>');
  process.exit(2);
}

const bom = JSON.parse(fs.readFileSync(inFile, 'utf8'));
const meta = bom.metadata;
const root = meta.component;
const fullName = (c) => (c.group ? `${c.group}/${c.name}` : c.name);

// SPDX IDs may only contain letters, digits, "." and "-".
const usedIds = new Set();
function spdxId(text) {
  const base = `SPDXRef-${text.replace(/[^A-Za-z0-9.-]+/g, '-').replace(/-+/g, '-')}`;
  let id = base;
  for (let n = 2; usedIds.has(id); n += 1) id = `${base}-${n}`;
  usedIds.add(id);
  return id;
}

// Non-SPDX licence names become LicenseRef-… with an extracted-text entry.
const extracted = new Map();
function licenceRef(name) {
  if (!extracted.has(name)) {
    extracted.set(name, `LicenseRef-${name.replace(/[^A-Za-z0-9.-]+/g, '-')}`);
  }
  return extracted.get(name);
}
function declaredLicence(c) {
  const parts = (c.licenses || []).map((l) => {
    if (l.expression) return l.expression;
    if (l.license?.id) return l.license.id;
    if (l.license?.name) return licenceRef(l.license.name);
    return undefined;
  });
  const valid = parts.filter(Boolean);
  if (!valid.length) return 'NOASSERTION';
  return valid.length === 1
    ? valid[0]
    : valid.map((p) => `(${p})`).join(' AND ');
}

const HASH_ALG = {
  'SHA-1': 'SHA1',
  'SHA-256': 'SHA256',
  'SHA-384': 'SHA384',
  'SHA-512': 'SHA512',
  MD5: 'MD5',
};
const supplier = meta.supplier?.name;
const metaProp = (name) =>
  (meta.properties || []).find((p) => p.name === name)?.value;
const prop = (c, name) =>
  (c.properties || []).find((p) => p.name === name)?.value;

// SPDX 2.3 clause 7.5/7.6: "Person: name (email)" or "Organization: name
// (email)". The name must not be a website and must not contain parentheses.
const ORG_NAME =
  /\b(team|foundation|inc|llc|ltd|limited|gmbh|corp|corporation|company|contributors|authors|developers|maintainers|project|community|organi[sz]ation|labs?|group)\b\.?/i;
function spdxEntity(entity, kind) {
  const name = (entity?.name || '')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[<>()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!name) return undefined;
  const email = entity.email || entity.contact?.find((x) => x.email)?.email;
  const type = kind || (ORG_NAME.test(name) ? 'Organization' : 'Person');
  return `${type}: ${name}${email ? ` (${email})` : ''}`;
}

function toPackage(c, id) {
  const pkg = {
    SPDXID: id,
    name: fullName(c),
    versionInfo: c.version,
    downloadLocation:
      c.externalReferences?.find((r) => r.type === 'distribution')?.url ||
      'NOASSERTION',
    filesAnalyzed: false,
    licenseConcluded: 'NOASSERTION',
    licenseDeclared: declaredLicence(c),
    copyrightText: c.copyright || 'NOASSERTION',
    primaryPackagePurpose: c === root ? 'APPLICATION' : 'LIBRARY',
  };
  const checksums = (c.hashes || [])
    .filter((h) => HASH_ALG[h.alg])
    .map((h) => ({ algorithm: HASH_ALG[h.alg], checksumValue: h.content }));
  if (checksums.length) pkg.checksums = checksums;
  // SPDX "supplier" carries the NTIA supplier; "originator" the component
  // producer (CISA 2026): the author, or else the same repository owner / npm
  // maintainer used as supplier.
  const supplierKind = {
    'repository-owner': 'Organization',
    'npm-maintainer': 'Person',
  }[prop(c, 'irerp:supplier:source')];
  pkg.supplier =
    c === root && supplier
      ? `Organization: ${supplier}`
      : spdxEntity(c.supplier, supplierKind) || 'NOASSERTION';
  const originator = c.authors?.[0] ? spdxEntity(c.authors[0]) : undefined;
  if (originator) pkg.originator = originator;
  else if (pkg.supplier !== 'NOASSERTION') pkg.originator = pkg.supplier;
  const vcs = c.externalReferences?.find((r) => r.type === 'vcs');
  const site = c.externalReferences?.find((r) => r.type === 'website');
  if (site) pkg.homepage = site.url;
  if (vcs) pkg.sourceInfo = `Source repository: ${vcs.url}`;
  if (c.description) pkg.description = c.description;
  const comments = [];
  if (c.scope === 'required') {
    comments.push('Scope: runtime (can reach the browser bundle)');
  } else if (c.scope === 'optional') {
    comments.push('Scope: dev/build only (not shipped to browsers)');
  }
  const hashNote = prop(c, 'irerp:hash');
  if (hashNote) comments.push(`Hash: ${hashNote}`);
  if (comments.length) pkg.comment = comments.join('. ');
  if (c.purl) {
    pkg.externalRefs = [
      {
        referenceCategory: 'PACKAGE-MANAGER',
        referenceType: 'purl',
        referenceLocator: c.purl,
      },
    ];
  }
  return pkg;
}

const idByRef = new Map();
const rootId = spdxId(`${fullName(root)}-${root.version}`);
idByRef.set(root['bom-ref'], rootId);
const packages = [toPackage(root, rootId)];
for (const c of bom.components || []) {
  const id = spdxId(`npm-${fullName(c)}-${c.version}`);
  idByRef.set(c['bom-ref'], id);
  packages.push(toPackage(c, id));
}

const relationships = [
  {
    spdxElementId: 'SPDXRef-DOCUMENT',
    relationshipType: 'DESCRIBES',
    relatedSpdxElement: rootId,
  },
];
for (const dep of bom.dependencies || []) {
  const from = idByRef.get(dep.ref);
  if (!from) continue;
  for (const ref of dep.dependsOn || []) {
    const to = idByRef.get(ref);
    if (to) {
      relationships.push({
        spdxElementId: from,
        relationshipType: 'DEPENDS_ON',
        relatedSpdxElement: to,
      });
    }
  }
}

// Scope in SPDX's own terms: every package is either a runtime or a
// development dependency of the project.
for (const c of bom.components || []) {
  const id = idByRef.get(c['bom-ref']);
  if (!id || !c.scope) continue;
  relationships.push({
    spdxElementId: id,
    relationshipType:
      c.scope === 'required' ? 'RUNTIME_DEPENDENCY_OF' : 'DEV_DEPENDENCY_OF',
    relatedSpdxElement: rootId,
  });
}

const tools = (meta.tools?.components || []).map(
  (t) => `Tool: ${t.name}-${t.version || 'unknown'}`,
);

// CISA 2026 asks for the generation context and an SBOM version; SPDX 2.3 has
// no fields for them, so they go in the creator comment.
const CONTEXT = {
  'pre-build':
    'before build (source SBOM: yarn.lock and the installed packages, with the runtime/dev split checked against a production build)',
  build:
    'build (packages that can reach the production bundle, checked against a production build made from the same commit)',
};
const phase = meta.lifecycles?.[0]?.phase;
const commit = prop(root, 'irerp:git:commit');
const creatorComment = [
  `SBOM version: ${bom.version || 1}.`,
  phase && `Generation context: ${CONTEXT[phase] || phase}.`,
  commit && `Source commit: ${commit}.`,
  'Licences are as declared by each package (licenseDeclared); none has been concluded by a licence review yet.',
]
  .filter(Boolean)
  .join(' ');
// SPDX 2.3 clause 6.7: "M.N" (the list's release tags are "M.N.P").
const licenceListVersion = metaProp('irerp:spdx:licenseListVersion')
  ?.split('.')
  .slice(0, 2)
  .join('.');
const doc = {
  spdxVersion: 'SPDX-2.3',
  dataLicense: 'CC0-1.0',
  SPDXID: 'SPDXRef-DOCUMENT',
  name: `${fullName(root)}-${root.version}`,
  documentNamespace: `https://spdx.org/spdxdocs/${fullName(root)}-${root.version}-${(bom.serialNumber || '').replace('urn:uuid:', '') || crypto.randomUUID()}`,
  creationInfo: {
    created: (meta.timestamp || new Date().toISOString()).replace(
      /\.\d+Z$/,
      'Z',
    ),
    creators: [...(supplier ? [`Organization: ${supplier}`] : []), ...tools],
    comment: creatorComment,
    ...(licenceListVersion && { licenseListVersion: licenceListVersion }),
  },
  documentDescribes: [rootId],
  packages,
  relationships,
};
if (extracted.size) {
  doc.hasExtractedLicensingInfos = [...extracted].map(([name, licenseId]) => ({
    licenseId,
    name,
    extractedText: `The package declares the licence "${name}", which is not an SPDX licence identifier.`,
  }));
}

fs.writeFileSync(outFile, `${JSON.stringify(doc, null, 2)}\n`);
console.log(
  `SPDX: ${packages.length} packages, ${relationships.length} relationships`,
);
