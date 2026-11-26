# Deployment

The frontend builds to a folder of static files (`dist/`). There is no server-side code: any static web server or CDN can host it. It needs a running **IRERP backend** to talk to.

## 1. Requirements

| Tool          | Version                                             |
| ------------- | --------------------------------------------------- |
| Node.js       | 22 or later                                         |
| Yarn          | 1.22.22 (classic). With Corepack: `corepack enable` |
| IRERP backend | A running instance reachable from users' browsers   |

## 2. Get the code

Deploy from a release tag, not from a branch.

```bash
git clone <repository-url> irerp-fe
cd irerp-fe
git checkout tags/vX.Y.Z
```

## 3. Install dependencies

```bash
yarn install --frozen-lockfile
```

`--frozen-lockfile` installs exactly the versions in `yarn.lock` and fails if `package.json` and the lockfile disagree. Always use it for builds you deploy.

## 4. Configure

```bash
cp .env.example .env.production.local
```

Set at least `VITE_API_URL`. See [configuration.md](./configuration.md) for every option, including reCAPTCHA and branding. You can also pass the variables through the shell or your CI system instead of a file.

## 5. Check and build

```bash
yarn lint          # ESLint (fails on errors or on new warnings)
yarn typecheck     # TypeScript
yarn test:ci       # Vitest, single run
yarn build         # writes dist/
```

`yarn build` does **not** type-check or run tests, so run those first. The build needs a few GB of memory; the full type check and test suite need more.

Output:

```
dist/
├── index.html
├── favicon.ico, robots.txt, branding/ …   # copied from public/
└── assets/
    ├── index-[hash].js
    ├── index-[hash].css
    └── …                                   # route chunks, images, fonts
```

## 6. Serve

Copy the contents of `dist/` to your web server's document root. Two settings matter:

- **SPA fallback.** The app uses client-side routing, so any path that isn't a real file must return `index.html`. Without it, refreshing a page like `/auth/dashboard` gives a 404.
- **Caching.** Files in `assets/` have content hashes in their names and can be cached forever. `index.html` must not be cached, or users keep loading old bundles after a release.

Example for nginx:

```nginx
server {
    listen 80;
    server_name portal.example.org;
    root /var/www/irerp;

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    location / {
        add_header Cache-Control "no-cache";
        try_files $uri $uri/ /index.html;
    }
}
```

Serve the site over HTTPS in production, and make sure the backend allows requests from the frontend's origin (CORS).

## 7. Verify

After deploying:

- [ ] The home page loads with no errors in the browser console
- [ ] Refreshing a deep link (e.g. `/auth/dashboard`) still loads the app
- [ ] API requests go to the `VITE_API_URL` you configured
- [ ] Logging in works end to end
- [ ] If reCAPTCHA is configured, it loads without errors
- [ ] The footer and Contact Us page show your own branding and details
