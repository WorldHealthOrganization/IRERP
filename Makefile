# --- SBOM (see scripts/sbom/README.md) -----------------------------------------
# make sbom                    SBOM for the current HEAD
# make sbom REF=v0.2.19        SBOM for a tag, branch or commit
# make sbom REF=v0.2.19 SBOM_VERSION=2   reissue a corrected SBOM for a release
# make sbom-offline REF=...    same, without npm-registry lookups
# make sbom-clean              delete generated SBOMs (sbom/)
# make sbom-verify DIR=sbom/spdx/0.2.19   check signatures and checksums of a signed SBOM
# make sbom-signing-key        one-time: create the release signing key (see scripts/sbom/README.md)
REF ?= HEAD
SBOM_VERSION ?= 1
PUBKEY ?= scripts/sbom/cosign.pub
SIGNING_DIR ?= $(HOME)/.config/irerp-sbom-signing
COSIGN_IMAGE := ghcr.io/sigstore/cosign/cosign:v2.6.5@sha256:ad281047f85c5e1fc6ffbc30c2b55be3b07b4032bef715a12122ce5829619aca

.PHONY: sbom sbom-offline sbom-clean sbom-verify sbom-signing-key

sbom:
	SBOM_DOC_VERSION=$(SBOM_VERSION) scripts/sbom/generate.sh $(REF)

sbom-offline:
	SBOM_OFFLINE=1 SBOM_DOC_VERSION=$(SBOM_VERSION) scripts/sbom/generate.sh $(REF)

sbom-clean:
	rm -rf sbom

sbom-verify:
	@test -n "$(DIR)" || { echo "usage: make sbom-verify DIR=sbom/spdx/<version>"; exit 2; }
	@cd "$(DIR)" && sha256sum -c --quiet SHA256SUMS && echo "checksums OK"
	@for sig in "$(DIR)"/*.sig; do \
	  base64 -d "$$sig" | openssl dgst -sha256 -verify "$(PUBKEY)" \
	    -signature /dev/stdin "$${sig%.sig}" >/dev/null || { echo "BAD: $$sig"; exit 1; }; \
	  echo "signature OK: $${sig%.sig}"; \
	done

sbom-signing-key:
	@test ! -e "$(SIGNING_DIR)/cosign.key" || { echo "$(SIGNING_DIR)/cosign.key already exists"; exit 1; }
	@install -m 700 -d "$(SIGNING_DIR)"
	docker run --rm -it -u "$$(id -u):$$(id -g)" -v "$(SIGNING_DIR):/w" -w /w $(COSIGN_IMAGE) generate-key-pair
	cp "$(SIGNING_DIR)/cosign.pub" scripts/sbom/cosign.pub
	@echo
	@echo "Next:"
	@echo "  gh secret set COSIGN_PRIVATE_KEY < $(SIGNING_DIR)/cosign.key"
	@echo "  gh secret set COSIGN_PASSWORD          # paste the password you just chose"
	@echo "  git add scripts/sbom/cosign.pub        # commit the public key"
	@echo "Keep $(SIGNING_DIR)/cosign.key and the password in the team password manager."
