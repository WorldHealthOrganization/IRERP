# IRERP — Integrated Research Ethics Review Platform (Frontend)

The Integrated Research Ethics Review Platform (IRERP) is an open-source digital platform for managing, reviewing, overseeing and governing health research and research ethics processes. It lets research institutions, ethics committees, regulatory bodies, ministries of health, academic organizations and research governance authorities manage protocol submission, ethical review workflows, communication with investigators, decision tracking, monitoring and reporting in a secure, configurable digital environment.

IRERP was conceived and developed under the stewardship of the World Health Organization (WHO) and initially piloted in collaboration with the Nepal Health Research Council (NHRC).

### Key features

- **Research protocol management:** multi-step submission of new studies, amendments, renewals and post-approval reports, with documents and fees
- **Ethics review workflow:** reviewer assignment, conflict-of-interest declarations, comments, meetings and decisions
- **Research governance:** registration and oversight of ethics committees (IRCs), public registries of approved research and registered committees, monitoring visits
- **User management:** users, roles and permissions; platform branding and settings
- **Communication and notifications:** announcements, trainings, in-app conversations and e-mail notifications
- **Reporting and analytics:** dashboards, reports, protocol fees and reviewer payments
- English interface, translatable through i18next (`src/lang/`)

### Intended users

National research councils, research ethics committees, institutional review boards, ministries of health, academic institutions, research institutes, hospitals and health systems, and regional and international health organizations.

## Components

IRERP consists of two components:

- **Frontend** (this repository): the web application users work in. A React single-page application.
- **Backend** ([`ym-nepal/irerp-backend`](https://github.com/ym-nepal/irerp-backend)): the REST API, background jobs and database. Python, Django, Django REST Framework, PostgreSQL, Celery and Redis.

The frontend needs a running backend.

## How to run

### 1. Start the backend

Follow the backend's [quick start](https://github.com/ym-nepal/irerp-backend#quick-start-docker). It runs the API with Docker on <http://localhost:8000>, with interactive API documentation at <http://localhost:8000/api/swagger/>.

### 2. Create a test account

Create the first administrator account in the backend:

```bash
docker compose exec web python manage.py createsuperuser
```

Sign in to the frontend with that account. As administrator you can configure the platform (name, logos, contact details, workflow settings) and create further users. Researchers can also register themselves through the sign-up page. No shared demonstration accounts are provided.

### 3. Start the frontend

Requirements: **Node.js 22+** and **Yarn 1.22** (`corepack enable`).

```bash
yarn install --frozen-lockfile
cp .env.example .env.development.local   # then set VITE_API_URL, e.g. http://localhost:8000/api/v1
yarn dev                                  # http://localhost:3000
```

For a production build and server setup, see [docs/deployment.md](docs/deployment.md).

### Third-party services

The application works without any third-party service. Two optional ones can be turned on in [configuration](docs/configuration.md):

- **Google reCAPTCHA v3** on the login page (a closed Google service), when `VITE_RECAPTCHA_SITE_KEY` is set
- **An embedded map** on the Contact Us page, when `VITE_CONTACT_MAP_EMBED_URL` is set

## Documentation

| Guide                                                                     |                                                                                                                                                    |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Configuration](docs/configuration.md)                                    | All `VITE_*` settings: API URL, language, reCAPTCHA, branding, contact details                                                                     |
| [Deployment](docs/deployment.md)                                          | Building and serving the application in production                                                                                                 |
| [Architecture](docs/architecture.md)                                      | How the frontend code is organised (React 18, TypeScript, Vite, Mantine 7, Redux Toolkit, TanStack Query, React Router 7, i18next, Tiptap, Vitest) |
| [Backend documentation](https://github.com/ym-nepal/irerp-backend#readme) | Backend installation, configuration, deployment and API documentation                                                                              |

## How to contribute

Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before opening issues, feature requests or pull requests. CONTRIBUTING.md covers the development setup, coding conventions, tests and the pull request process. For questions, see [SUPPORT.md](SUPPORT.md).

## Additional information and links

- **Release notes:** [CHANGELOG.md](CHANGELOG.md) and the repository's GitHub Releases
- **Software Bill of Materials (SBOM):** each release includes signed SBOM files (SPDX 2.3 and CycloneDX 1.6) listing every third-party package with its version and licence, to support transparency about dependencies and licensing obligations
- **Third-party notices:** [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)

## Data governance

Implementing organizations remain responsible for data governance, privacy compliance, information security, records management, regulatory compliance and user administration. Deploying IRERP does not transfer responsibility for locally managed data to WHO.

## Security

Organizations deploying IRERP are responsible for secure configuration, identity and access management, backup and recovery, security patching, vulnerability management and incident response.

Please don't report security vulnerabilities in public issues. See [SECURITY.md](SECURITY.md) for how to report them privately.

## WHO name, emblem and branding

Nothing in this repository grants permission to use the name, acronym, emblem, logo, trademarks or other official identifiers of WHO. Modified implementations must not imply WHO endorsement unless specifically authorized in writing. See [NOTICE](NOTICE).

## Copyright

Copyright © 2024-2026 World Health Organization (WHO).

IRERP is originated and stewarded by WHO. Software engineering and technical implementation were undertaken by Young Minds Creation Pvt. Ltd. under contract with WHO.

## Terms of use and license agreement

IRERP is available under the [Apache License, Version 2.0](LICENSE). See [NOTICE](NOTICE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for licensing and attribution information. IRERP also includes external libraries that are available under a variety of licenses.

Some content is not covered by the Apache License: the landing-page photographs and the sample authority letter are © Nepal Health Research Council under [CC BY 4.0](LICENSES/CC-BY-4.0.txt), and the WHO, NHRC and Young Minds names and logos are not licensed for reuse. [REUSE.toml](REUSE.toml) lists the copyright and licence of every file.

From the Apache License, section 7 (Disclaimer of Warranty):

> Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

### Disclaimer

IRERP is provided on an AS IS basis under the Apache License, Version 2.0. The software is intended to support research administration, ethics review workflows and research governance processes. It does not replace scientific review, ethical review, regulatory review, institutional decision-making or professional judgment.

## Acknowledgements

WHO gratefully acknowledges the contributions of organizations and individuals that supported the conceptualization, development, piloting, implementation and refinement of IRERP. See [ACKNOWLEDGEMENTS.md](ACKNOWLEDGEMENTS.md).

## Contact information

IRERP is owned and stewarded by the **World Health Organization (WHO)**.

For technical support and questions about the software, contact the development team at **support-irerp@youngminds.com.np**. To report a security vulnerability, follow [SECURITY.md](SECURITY.md) instead.
