# SBOM generation

Produces the Software Bill of Materials (SBOM) package for a release: SPDX files, a spreadsheet for licence review, vulnerability and malware scan results, and a quality score.

**The SBOM format is SPDX 2.3** (Software Package Data Exchange; ISO/IEC 5962 covers SPDX 2.2.1, which 2.3 extends compatibly). CycloneDX 1.6 files with the same content are also produced, as a secondary format for security tools.

```bash
make sbom                    # current HEAD
make sbom REF=v0.2.19        # a release tag (or any branch or commit)
make sbom REF=v0.2.19 SBOM_VERSION=2   # reissue a corrected SBOM for a release
make sbom-offline REF=...    # without npm-registry lookups
make sbom-clean              # delete sbom/
make sbom-verify DIR=sbom/spdx/0.2.19   # check signatures of a signed SBOM (see Signed releases)
make sbom-signing-key        # one-time: create the release signing key
```

`make sbom` runs `scripts/sbom/generate.sh [ref]`, which you can also call directly.

**Needs:** git and Docker. All tools run in containers pinned by digest; nothing is installed into the project. About 3 GB of free disk for scratch space (`~/.cache/irerp-sbom`) and a few minutes.

The script exits with an error if a file fails validation or the **release gate** fails.

## Output (git-ignored)

SPDX and CycloneDX go into separate trees. **`sbom/spdx/<version>/` is the deliverable**; `sbom/cyclonedx/<version>/` is kept for security tools that prefer CycloneDX. Each tree has its own `tools.txt` and `SHA256SUMS`, so either can be handed over on its own.

```
sbom/
├── spdx/<version>/                    SPDX 2.3, the primary format
│   ├── irerp-fe.spdx.json             every package in yarn.lock, marked runtime or dev/build, with licences, hashes and relationships
│   ├── irerp-fe.runtime.spdx.json     only the packages that can reach the browser bundle
│   ├── SUMMARY.md                     readable summary: counts, gate result, vulnerabilities, quality, licences, flagged packages
│   ├── reports/
│   │   ├── irerp-fe.components.csv    spreadsheet for Legal: scope, licence, supplier, repository, hash, vulnerabilities, flags
│   │   ├── osv.json                   OSV-Scanner results (vulnerabilities and malicious-package advisories)
│   │   ├── sbomqs.json                quality and compliance scores (NTIA, BSI TR-03183-2, …)
│   │   └── bundle-check.json          packages found in the built bundle compared with the runtime SBOM
│   ├── tools.txt                      tool versions and image digests used
│   └── SHA256SUMS                     checksums of every file in this tree
└── cyclonedx/<version>/               CycloneDX 1.6, secondary
    ├── irerp-fe.source.cdx.json       same content as spdx/<version>/irerp-fe.spdx.json
    ├── irerp-fe.runtime.cdx.json      same content as spdx/<version>/irerp-fe.runtime.spdx.json
    ├── tools.txt
    └── SHA256SUMS
```

Check a tree with `sha256sum -c SHA256SUMS` inside it.

The version folder is `<version>` when the ref is the matching `v<version>` tag, otherwise `<version>+<commit>`.

## What the script does

1. Exports the ref with `git archive` into a clean folder (no local files, no `.git`).
2. `yarn install --frozen-lockfile --ignore-scripts` (package install scripts don't run).
3. **cdxgen** reads the lockfile and writes an intermediate CycloneDX file with SHA-512 hashes and the dependency graph.
4. **`enrich.mjs`** fixes what cdxgen gets wrong or leaves out for this project:
   - **Runtime vs dev.** Yarn 1 lockfiles don't mark dev-only packages, and cdxgen's split is wrong. The script marks as runtime everything reachable from `package.json` `dependencies` through the dependency graph.
   - **Licences** from each installed package's `package.json`, as SPDX IDs where valid, marked _declared_. Packages not installed on Linux (platform binaries for other systems) are looked up on the npm registry.
   - **Licence list:** licence IDs are checked against a pinned release of the official SPDX License List (downloaded and verified by SHA-256); its version is recorded in the SPDX `licenseListVersion` field.
   - **Download location:** the exact tarball URL from `yarn.lock` (SPDX `downloadLocation`, CycloneDX `distribution` reference).
   - **SBOM version and tool version:** `SBOM_VERSION` (default 1) is the version of this SBOM for the release; raise it when reissuing a corrected SBOM. The scripts themselves are recorded as the tool `irerp-sbom` with the git commit that last changed them. Together with the generation context they go in the SPDX creator comment, since SPDX 2.3 has no fields for them.
   - **Supplier and author:** Young Minds Creation Pvt. Ltd. for the SBOM and the project. The project's copyright is recorded as `Copyright (c) 2024-2026 World Health Organization`, the owner named in `LICENSE` (override with `SBOM_COPYRIGHT`). For each package: its author; if it names none, the owner of its source repository; otherwise its first npm maintainer. npm's `Name <email> (url)` strings are split, so SPDX gets `Person: Name (email)` as its specification requires. The source is recorded in `irerp:supplier:source`, and the same value fills SPDX `PackageSupplier` and `PackageOriginator` (the CISA "component producer").
   - The project's own licence, git commit and ref; data licence CC0-1.0; completeness declared (the lockfile lists every package).
5. **Bundle check:** builds with source maps and lists every package whose code is in `dist/`. Anything bundled but missing from the runtime SBOM (e.g. a devDependency imported by app code) is added as runtime and marked `irerp:scope:source=found-in-bundle`.
6. **`cdx-to-spdx.mjs`** writes the SPDX 2.3 files (full and runtime) from the enriched data, so SPDX and CycloneDX list exactly the same packages.
7. **Validates** both SPDX files with the official SPDX tools (`spdx-tools`) and both CycloneDX files (cyclonedx-cli).
8. **sbomqs** scores the SPDX SBOM's quality and NTIA/BSI compliance.
9. **OSV-Scanner** checks every package in the SPDX SBOM against OSV, including OpenSSF malicious-package advisories.
10. **`report.mjs`** writes `reports/irerp-fe.components.csv` and `SUMMARY.md`, and applies the release gate.

## Release gate

The release fails if:

- **any package is malicious** (an OSV `MAL-` advisory). This can't be overridden; or
- a **runtime** package has a **critical or high** vulnerability (CVSS 7 or more, or no score) that isn't accepted.

To accept a reviewed vulnerability, add it to [`accepted-findings.json`](accepted-findings.json) with a reason:

```json
{
  "accepted": [
    {
      "id": "GHSA-xxxx-xxxx-xxxx",
      "package": "some-package",
      "reason": "Only reachable from server-side code that the browser bundle doesn't include",
      "acceptedBy": "Name, role",
      "date": "2026-11-17"
    }
  ]
}
```

Vulnerabilities in dev/build-only packages and medium/low ones are reported but don't block a release.

## Limits

- Licences are what each package **declares**. A human review is needed before calling them _concluded_.
- The runtime SBOM is a **superset** of the bundle: it also lists type packages, Node-only code that the browser build drops, and CSS/font packages, which ship as assets rather than JavaScript.
- cdxgen runs from npm with its own dependencies resolved at install time; only its version is pinned.

## Signed releases

Pushing a tag `vX.Y.Z` runs the [Release workflow](../../.github/workflows/release.yml). It generates the SBOM for that tag, applies the release gate, signs every SBOM file and each `SHA256SUMS` with the team's cosign key, and publishes a GitHub Release with:

| Asset                                                                 | What it is                                                                      |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `irerp-fe-<v>.spdx.json`, `irerp-fe-<v>.runtime.spdx.json`            | SPDX 2.3 (primary), each with a `.sig`                                          |
| `irerp-fe-<v>.source.cdx.json`, `irerp-fe-<v>.runtime.cdx.json`       | CycloneDX 1.6, each with a `.sig`                                               |
| `irerp-fe-<v>-sbom-spdx.tar.gz`, `irerp-fe-<v>-sbom-cyclonedx.tar.gz` | The full output trees: reports, `SUMMARY.md`, `SHA256SUMS` and `SHA256SUMS.sig` |
| `irerp-fe-sbom-cosign.pub`                                            | The public key (the same as [`cosign.pub`](cosign.pub))                         |
| `SHA256SUMS`                                                          | Checksums of the assets                                                         |

The signatures are plain ECDSA P-256 / SHA-256 (cosign v2.6.5, `sign-blob --tlog-upload=false`). Nothing goes to the public Sigstore transparency log, which would reveal the private repository's name. Anyone can verify them with cosign or with OpenSSL alone. The commands are in each release's notes. Locally:

```bash
make sbom-verify DIR=sbom/spdx/0.2.19   # checksums and every .sig against scripts/sbom/cosign.pub
```

### One-time: create the signing key

```bash
make sbom-signing-key
```

This runs `cosign generate-key-pair` in the pinned cosign image and asks you for a password. It writes the key pair to `~/.config/irerp-sbom-signing/` (outside the repository) and copies the public key to `scripts/sbom/cosign.pub`. Then:

```bash
gh secret set COSIGN_PRIVATE_KEY < ~/.config/irerp-sbom-signing/cosign.key
gh secret set COSIGN_PASSWORD
git add scripts/sbom/cosign.pub   # commit it: clients verify against it
```

Keep `cosign.key` and its password in the team password manager. The Release workflow checks every new signature against the committed `cosign.pub`, so a mismatched secret fails the run instead of publishing signatures nobody can verify. To rotate the key, run the target again (after moving the old key away), update both secrets and commit the new `cosign.pub`. Releases signed earlier keep verifying with the public key attached to them.
