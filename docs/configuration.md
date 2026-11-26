# Configuration

The frontend is configured at **build time** with `VITE_*` environment variables. Vite reads them from `.env.<mode>.local` files or from the shell environment when you run `yarn dev` or `yarn build`, and bakes them into the bundle. Changing a value means rebuilding.

Start from the example file:

```bash
cp .env.example .env.development.local   # for yarn dev
cp .env.example .env.production.local    # for yarn build
```

`.env*.local` files are git-ignored. Never commit real values.

> Everything in these variables ends up in JavaScript that every visitor downloads. Only put public values here (URLs, public site keys, display text). Never put secrets in a `VITE_*` variable.

Most branding (portal name, logos, colours, organisation name, platform description) is **not** set here. It is managed by administrators in the running app under **Platform Settings → Branding**, and served by the backend.

## Core settings

| Variable                       | Required | Default in `.env.example`      | Purpose                                                                                                 |
| ------------------------------ | -------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`                 | **Yes**  | `http://localhost:8000/api/v1` | Base URL of the IRERP backend API                                                                       |
| `VITE_LOCALE`                  | No       | `np`                           | Fallback country code (ISO 3166-1 alpha-2, e.g. `np`), used when the backend's system country isn't set |
| `VITE_DATE_FORMAT`             | No       | `"MMM D, YYYY"`                | Date display format ([dayjs format](https://day.js.org/docs/en/display/format))                         |
| `VITE_LANGUAGE_SELECT_FEATURE` | No       | `0`                            | Show the language switcher: `0` hidden, `1` shown                                                       |
| `VITE_PI_ID`                   | No       | `36`                           | Backend role ID for "Principal Investigator". Must match your backend data                              |
| `VITE_STUDENT_RESEARCHER_ID`   | No       | `39`                           | Backend role ID for "Student Researcher". Must match your backend data                                  |

## reCAPTCHA (optional)

| Variable                  | Default | Purpose                                                 |
| ------------------------- | ------- | ------------------------------------------------------- |
| `VITE_RECAPTCHA_SITE_KEY` | empty   | Google reCAPTCHA v3 site key. Empty turns reCAPTCHA off |

When a key is set, the login page loads Google reCAPTCHA v3 and sends the token to the backend (`/validate-recaptcha/`). reCAPTCHA is a **closed, third-party Google service** with its own terms; leave the key empty if your deployment can't use it. If you turn it on here, turn on the matching check in the backend as well, since the frontend alone can't enforce it.

## Branding not covered by Platform Settings (optional)

Anything left empty is hidden.

| Variable                       | Shown in            | Purpose                                                          |
| ------------------------------ | ------------------- | ---------------------------------------------------------------- |
| `VITE_BRAND_ABOUT_URL`         | Footer, Quick Links | "About &lt;organisation&gt;" link                                |
| `VITE_BRAND_SUPPORTED_BY_NAME` | Footer              | Name of the supporting partner (used as the logo's alt text)     |
| `VITE_BRAND_SUPPORTED_BY_LOGO` | Footer              | Partner logo: a URL, or a path to a file you put under `public/` |
| `VITE_BRAND_DEVELOPED_BY_NAME` | Footer              | Name of the developer (alt text)                                 |
| `VITE_BRAND_DEVELOPED_BY_LOGO` | Footer              | Developer logo: a URL or a path under `public/`                  |

To use your own logo file, put it in `public/branding/` and reference it by path:

```env
VITE_BRAND_SUPPORTED_BY_NAME=Example Health Agency
VITE_BRAND_SUPPORTED_BY_LOGO=/branding/example-health-agency.svg
```

## Contact Us page (optional)

Empty fields are hidden.

| Variable                     | Purpose                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `VITE_CONTACT_ADDRESS`       | Postal address                                                                                                    |
| `VITE_CONTACT_PHONE`         | Phone number                                                                                                      |
| `VITE_CONTACT_EMAIL`         | Email address                                                                                                     |
| `VITE_CONTACT_MAP_EMBED_URL` | URL for an embedded map, e.g. an OpenStreetMap or Google Maps "embed" link. Loading it contacts that map provider |
