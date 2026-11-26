#!/usr/bin/env bash
# Generates the SBOM package for a git ref (default: HEAD).
#
#   scripts/sbom/generate.sh [git-ref]
#
# Output (git-ignored), see scripts/sbom/README.md:
#   sbom/spdx/<version>/       SPDX 2.3 SBOMs, reports and SUMMARY.md (the deliverable)
#   sbom/cyclonedx/<version>/  CycloneDX 1.6 SBOMs (secondary)
# Needs: git, Docker. Everything else runs in pinned container images.
#
# Environment:
#   SBOM_WORK_DIR   scratch space (default ~/.cache/irerp-sbom; needs ~3 GB on disk)
#   SBOM_OUT_DIR    where results go (default ./sbom)
#   SBOM_OFFLINE=1  skip npm-registry lookups for packages that aren't installed
#   SBOM_SUPPLIER   organisation named as author/supplier (default Young Minds Creation Pvt. Ltd.)
#   SBOM_DOC_VERSION  version of this SBOM for the release (default 1; raise it when
#                   reissuing a corrected SBOM for the same release)
set -euo pipefail

REF="${1:-HEAD}"
REPO_DIR="$(git rev-parse --show-toplevel)"
TOOLS_DIR="$REPO_DIR/scripts/sbom"
WORK="${SBOM_WORK_DIR:-$HOME/.cache/irerp-sbom}"
OUT_ROOT="${SBOM_OUT_DIR:-$REPO_DIR/sbom}"

# --- Pinned tools (versions at least two weeks old when chosen) ----------------
NODE_IMAGE="node:22-bookworm-slim@sha256:e9f565d32859f0cbfb52125eafe8be39390f24dac302dc3cdf566e8ba3ab21ee"
PYTHON_IMAGE="python:3.12-slim@sha256:5e2bdb1b0d542d5039cffb8181c65930093949194a65c365dfb1b0fe13a4fa5b"
CDX_CLI_IMAGE="cyclonedx/cyclonedx-cli:0.33.1@sha256:252c2e26f468c25fea1e63ecde1bc3198ad6e9dbb57f5ed3236bddcb2281b3a7"
OSV_IMAGE="ghcr.io/google/osv-scanner:v2.7.0@sha256:4f3b7e2c64b9d38a5febc5a7e4a3dfef1d1362f726dea7a2ef4762b46469fcd0"
SBOMQS_IMAGE="ghcr.io/interlynk-io/sbomqs:v2.1.3@sha256:fc5c9999caf95bbea0d0647a1f0944a61822596a0b11790494ffd78ec600b3b5"
CDXGEN_VERSION="12.9.0"
SPDX_TOOLS_VERSION="0.8.3"

step() { printf '\n==> %s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

command -v docker >/dev/null || die "Docker is required"
COMMIT="$(git -C "$REPO_DIR" rev-parse --verify "$REF^{commit}")" || die "unknown ref: $REF"
SHORT="${COMMIT:0:9}"
VERSION="$(git -C "$REPO_DIR" show "$COMMIT:package.json" | sed -n 's/^  "version": "\(.*\)",$/\1/p')"
[ -n "$VERSION" ] || die "could not read version from package.json at $REF"
# A tag that matches the version gets a clean label; anything else is marked.
if [ "$(git -C "$REPO_DIR" tag --points-at "$COMMIT" | grep -cx "v$VERSION")" = 1 ]; then
  LABEL="$VERSION"
else
  LABEL="$VERSION+$SHORT"
fi
SPDX_OUT="$OUT_ROOT/spdx/$LABEL"
CDX_OUT="$OUT_ROOT/cyclonedx/$LABEL"

U="$(id -u):$(id -g)"
SRC="$WORK/src"
CACHE="$WORK/cache"
RAW="$WORK/raw"
run_node() { docker run --rm -u "$U" -e HOME=/cache -e npm_config_cache=/cache/npm \
  -e npm_config_update_notifier=false -e YARN_CACHE_FOLDER=/cache/yarn \
  -v "$CACHE:/cache" -v "$SRC:/src" -v "$SPDX_OUT:/spdx" -v "$CDX_OUT:/cdx" -v "$RAW:/raw" \
  -v "$TOOLS_DIR:/tools:ro" -w /src "$@"; }

step "SBOM for irerp-fe $LABEL ($REF @ $SHORT)"
rm -rf "$SRC" "$RAW" "$SPDX_OUT" "$CDX_OUT"
mkdir -p "$SRC" "$CACHE" "$RAW" "$SPDX_OUT/reports" "$CDX_OUT"

step "Export a clean copy of $REF"
git -C "$REPO_DIR" archive "$COMMIT" | tar -x -C "$SRC"

step "Install dependencies (frozen lockfile, install scripts disabled)"
run_node "$NODE_IMAGE" yarn install --frozen-lockfile --ignore-scripts --non-interactive --silent

step "Generate CycloneDX with cdxgen $CDXGEN_VERSION"
run_node -e FETCH_LICENSE=false "$NODE_IMAGE" npx -y "@cyclonedx/cdxgen@$CDXGEN_VERSION" \
  -t js --spec-version 1.6 --lifecycle pre-build --no-recurse \
  --project-name irerp-fe --project-version "$VERSION" -o /raw/cdxgen.cdx.json /src

# Version of these scripts, recorded in the SBOM as a tool: the last commit that
# changed scripts/sbom, marked "-modified" if the checkout has local changes.
TOOL_VERSION="$(git -C "$REPO_DIR" log -1 --format=%h -- scripts/sbom)"
git -C "$REPO_DIR" diff --quiet HEAD -- scripts/sbom || TOOL_VERSION="${TOOL_VERSION:-unknown}-modified"
ENRICH_ENV=(-e "SBOM_COMMIT=$COMMIT" -e "SBOM_SOURCE_REF=$REF" -e "SBOM_OFFLINE=${SBOM_OFFLINE:-0}"
  -e "SBOM_TOOL_VERSION=${TOOL_VERSION:-unknown}" -e "SBOM_DOC_VERSION=${SBOM_DOC_VERSION:-1}")
[ -n "${SBOM_SUPPLIER:-}" ] && ENRICH_ENV+=(-e "SBOM_SUPPLIER=$SBOM_SUPPLIER")
enrich() {
  run_node "${ENRICH_ENV[@]}" -e "SBOM_EXTRA_RUNTIME=${1:-}" "$NODE_IMAGE" node /tools/enrich.mjs \
    /src /raw/cdxgen.cdx.json /cdx/irerp-fe.source.cdx.json /cdx/irerp-fe.runtime.cdx.json /raw/stats.json
}

step "Enrich: scope, licences, supplier, metadata"
enrich ""

step "Build with source maps and check what is bundled"
run_node -e NODE_OPTIONS=--max-old-space-size=3072 "$NODE_IMAGE" \
  node node_modules/vite/bin/vite.js build --sourcemap --outDir /raw/dist --emptyOutDir --logLevel warn
if ! run_node "$NODE_IMAGE" node /tools/bundle-packages.mjs /src /raw/dist /cdx/irerp-fe.runtime.cdx.json /spdx/reports/bundle-check.json; then
  EXTRA="$(run_node "$NODE_IMAGE" node -e 'process.stdout.write(require("/spdx/reports/bundle-check.json").missingFromRuntime.join(","))')"
  step "Adding bundled packages the graph missed: $EXTRA"
  enrich "$EXTRA"
  run_node "$NODE_IMAGE" node /tools/bundle-packages.mjs /src /raw/dist /cdx/irerp-fe.runtime.cdx.json /spdx/reports/bundle-check.json \
    || die "bundle check still fails after adding bundled packages"
fi

# SPDX 2.3 is the primary deliverable; CycloneDX 1.6 is kept as a secondary
# format for security tools.
step "Write SPDX 2.3 (primary format)"
run_node "$NODE_IMAGE" node /tools/cdx-to-spdx.mjs /cdx/irerp-fe.source.cdx.json /spdx/irerp-fe.spdx.json
run_node "$NODE_IMAGE" node /tools/cdx-to-spdx.mjs /cdx/irerp-fe.runtime.cdx.json /spdx/irerp-fe.runtime.spdx.json

step "Validate"
docker run --rm -u "$U" -e HOME=/cache -e PIP_CACHE_DIR=/cache/pip -e PIP_DISABLE_PIP_VERSION_CHECK=1 \
  -v "$CACHE:/cache" -v "$SPDX_OUT:/spdx" "$PYTHON_IMAGE" sh -c \
  "pip install -q --user --no-warn-script-location spdx-tools==$SPDX_TOOLS_VERSION" \
  || die "could not install spdx-tools"
for f in irerp-fe.spdx.json irerp-fe.runtime.spdx.json; do
  docker run --rm -u "$U" -e HOME=/cache -v "$CACHE:/cache" -v "$SPDX_OUT:/spdx" "$PYTHON_IMAGE" \
    /cache/.local/bin/pyspdxtools -i "/spdx/$f" || die "$f fails SPDX 2.3 validation"
  echo "$f: valid SPDX 2.3"
done
for f in source runtime; do
  docker run --rm -v "$CDX_OUT:/cdx" "$CDX_CLI_IMAGE" validate \
    --input-file "/cdx/irerp-fe.$f.cdx.json" --input-version v1_6 --fail-on-errors >/dev/null \
    || die "irerp-fe.$f.cdx.json fails CycloneDX 1.6 schema validation"
  echo "irerp-fe.$f.cdx.json: valid CycloneDX 1.6"
done

step "Score quality of the SPDX SBOM (sbomqs)"
docker run --rm -v "$SPDX_OUT:/spdx" "$SBOMQS_IMAGE" score --json /spdx/irerp-fe.spdx.json > "$SPDX_OUT/reports/sbomqs.json"

step "Scan the SPDX SBOM for vulnerabilities and malicious packages (OSV-Scanner)"
# OSV-Scanner recognises SPDX files by their ".spdx.json" name.
cp "$SPDX_OUT/irerp-fe.spdx.json" "$RAW/scan.spdx.json"
set +e
docker run --rm -u "$U" -v "$RAW:/raw" -v "$SPDX_OUT:/spdx" "$OSV_IMAGE" \
  scan source -L /raw/scan.spdx.json --format json --output /spdx/reports/osv.json >/dev/null 2>"$RAW/osv.log"
OSV_RC=$?
set -e
# 0 = nothing found, 1 = vulnerabilities found; anything else is a scanner error.
[ "$OSV_RC" -le 1 ] || { cat "$RAW/osv.log" >&2; die "OSV-Scanner failed (exit $OSV_RC)"; }

step "Write report and apply the release gate"
cat > "$RAW/run.json" <<EOF
{"version": "$LABEL", "ref": "$REF", "commit": "$COMMIT", "generatedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"}
EOF
set +e
run_node "$NODE_IMAGE" node /tools/report.mjs /spdx /cdx /raw /src /tools/accepted-findings.json
GATE_RC=$?
set -e

TOOLS_TXT="$RAW/tools.txt"
{
  echo "irerp-fe SBOM $LABEL — $REF @ $COMMIT — $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "cdxgen          npm @cyclonedx/cdxgen@$CDXGEN_VERSION (run in $NODE_IMAGE)"
  echo "spdx-tools      PyPI spdx-tools==$SPDX_TOOLS_VERSION (run in $PYTHON_IMAGE)"
  echo "cyclonedx-cli   $CDX_CLI_IMAGE"
  echo "osv-scanner     $OSV_IMAGE"
  echo "sbomqs          $SBOMQS_IMAGE"
  echo "irerp-sbom      scripts/sbom/ at $TOOL_VERSION (checkout $(git -C "$REPO_DIR" rev-parse --short HEAD))"
  echo "licence list    SPDX License List (version recorded in the SBOM; see scripts/sbom/enrich.mjs)"
} > "$TOOLS_TXT"
# Each tree is self-contained: its own tool list and checksums.
for dir in "$SPDX_OUT" "$CDX_OUT"; do
  cp "$TOOLS_TXT" "$dir/tools.txt"
  (cd "$dir" && find . -type f ! -name SHA256SUMS -printf '%P\n' | LC_ALL=C sort | xargs -d '\n' sha256sum -- > SHA256SUMS)
done

step "Done"
for dir in "$SPDX_OUT" "$CDX_OUT"; do
  echo "${dir#"$REPO_DIR"/}/"
  (cd "$dir" && find . -type f -printf '  %P\n' | LC_ALL=C sort)
done
if [ "$GATE_RC" -ne 0 ]; then
  echo "Release gate FAILED. See $SPDX_OUT/SUMMARY.md" >&2
  exit 1
fi
