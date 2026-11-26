# Security Policy

## Supported Versions

Security fixes are made on the `develop` branch and shipped in the next release.
Only the latest release receives security updates.

| Version        | Supported |
| -------------- | --------- |
| Latest release | ✅        |
| Older releases | ❌        |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues,
discussions, or pull requests.**

Report them privately through GitHub's
[private vulnerability reporting](https://github.com/ym-nepal/irerp-frontend/security/advisories/new)
("Security" tab → "Report a vulnerability"), or by email to
**support-irerp@youngminds.com.np**.

Please include as much of the following as you can:

- The type of issue (e.g. XSS, authentication bypass, sensitive data exposure)
- The affected file(s), route(s), or component(s)
- Steps to reproduce, or a proof of concept
- The impact, and how an attacker could exploit it
- The commit or release you tested against

### What to expect

- We will acknowledge your report within **5 business days**.
- We will keep you informed while we investigate and work on a fix.
- Once a fix is released, we will publish a GitHub Security Advisory and credit
  you, unless you prefer to remain anonymous.

Please give us reasonable time to release a fix before disclosing the issue publicly.

## Scope

This repository is the IRERP **frontend**. Vulnerabilities in the backend API or
in a specific deployment should still be reported through the channel above; we
will route them to the right team.

Out of scope:

- Vulnerabilities in third-party dependencies that are already publicly known
  (these are tracked by Dependabot, though a report showing they are exploitable
  in this application is welcome)
- Findings that require a compromised user device or browser
- Missing security headers or other server configuration on deployments we do
  not operate

## Dependency Updates

Dependencies are monitored with Dependabot (see `.github/dependabot.yml`).
Security updates are opened as pull requests and must pass the PR checks
(lint, type check, tests, and build) before they are merged.
