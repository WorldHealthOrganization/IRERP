# Contributing

Thank you for helping improve IRERP. Bug reports, fixes, documentation and ideas are all welcome.

- **Questions and help:** see [SUPPORT.md](SUPPORT.md).
- **Security problems:** don't open a public issue. Follow [SECURITY.md](SECURITY.md).
- **Behaviour:** everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

For anything bigger than a small fix, open an issue first to describe the problem or idea. That avoids two people building the same thing, or work that doesn't fit the project.

## Development setup

Requirements: **Node.js 22+**, **Yarn 1.22** (`corepack enable`), and a running IRERP backend.

```bash
git clone <your-fork-url> irerp-fe
cd irerp-fe
yarn install --frozen-lockfile
cp .env.example .env.development.local   # set VITE_API_URL to your backend
yarn dev
```

All settings are described in [docs/configuration.md](docs/configuration.md). The project layout is described in [docs/architecture.md](docs/architecture.md), and coding conventions are in [AGENTS.md](AGENTS.md).

## Licence of contributions

IRERP is released under the [Apache License 2.0](LICENSE), © World Health Organization. Under section 5 of the licence, any contribution you submit (for example a pull request) is licensed under the same Apache License 2.0 unless you explicitly state otherwise. No separate contributor agreement or commit sign-off is needed.

Only contribute work you wrote yourself or have the right to submit. If you add a file under a different licence (for example an image or a vendored file), say so in the pull request and add its copyright and licence to [REUSE.toml](REUSE.toml).

## Branches and pull requests

1. Branch from `develop`: `feat/<short-name>`, `fix/<short-name>` or `chore/<short-name>`.
2. Keep each pull request to one change, with tests.
3. Open the pull request against `develop` and fill in the template.
4. The **CI** workflow must pass: lint, type check, tests and build.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) and are checked by commitlint when you commit. `yarn commit` walks you through writing one.

```
feat(protocols): allow saving a draft without attachments
fix(login): show the backend error message on failure
```

## Checks to run before pushing

```bash
yarn format      # Prettier (also runs on commit)
yarn lint        # ESLint
yarn typecheck   # TypeScript
yarn test:ci     # Vitest, single run
```

Useful extras: `yarn test` (watch mode), `yarn test:ui` (browser UI) and `yarn coverage`.

### Lint warning cap

`yarn lint` fails when there are more warnings than the cap set by `--max-warnings` in `package.json`. The existing warnings, almost all `react-hooks/exhaustive-deps`, are an accepted baseline; the cap stops new ones from being added.

- **A new warning fails CI.** Fix it, or, if leaving a dependency out is deliberate (for example an effect that must run only once), add `// eslint-disable-next-line react-hooks/exhaustive-deps` with a comment saying why.
- **If you fix existing warnings, lower the cap** to the new total, which `yarn lint` prints.
- **Don't "fix" a warning in working code by adding every dependency.** That can turn a run-once effect into a loop or an extra request. Change a hook's dependencies only when you understand each one, with a test.

## Tests

- Tests live in `src/tests/` and are named `*.test.ts` or `*.test.tsx`.
- Wrap components in `TestProvider`, select elements with `data-testid` or roles, and use `@testing-library/user-event` for interactions.
- New features and bug fixes need tests.

## Translations

UI text goes in the YAML files under `src/lang/en/` and is used through `t('path.to.key')`. Don't hardcode user-facing text. To add a language, add a folder under `src/lang/` and register it in `src/libs/i18n.tsx`.

## Releases

Maintainers cut releases from `main` with `yarn release`, which updates the version and `CHANGELOG.md` from the commit messages.
