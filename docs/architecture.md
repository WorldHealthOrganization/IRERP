# Frontend Architecture

**Project:** IRERP (Integrated Research Ethics Review Platform), frontend

This document describes how the frontend is built: tech stack, data flow, code layout, routing and authentication. For running and deploying it, see [deployment.md](./deployment.md) and [configuration.md](./configuration.md).

---

## 1. Executive Summary & Tech Stack

### 1.1 Purpose

IRERP-FE is a full-featured **single-page application (SPA)** that serves as the frontend gateway for a national-level Integrated Research Ethics Review Platform. It enables researchers, IRC (Institutional Review Committee) administrators, and platform super-admins to register, submit protocols, manage meetings, conduct monitoring visits, generate analytics, and administer the entire ethics review lifecycle — all through a responsive, i18n-enabled browser interface.

### 1.2 Core Tech Stack

| Layer               | Technology                       | Version |
| ------------------- | -------------------------------- | ------- |
| **Framework**       | React (with JSX)                 | ^18.3.1 |
| **Language**        | TypeScript (strict mode)         | ~5.6.2  |
| **Build Tool**      | Vite                             | ^6.0.1  |
| **Bundler Plugin**  | SWC (`@vitejs/plugin-react-swc`) | ^3.5.0  |
| **Package Manager** | Yarn (classic)                   | 1.22.22 |
| **Runtime**         | Node.js                          | >=22    |

**State Management (3-tier):**

- **Global (Redux):** `@reduxjs/toolkit` ^2.6.1 — 9 slices for user, IRC, protocol, form, follow-up, renewal, branding, platform, and app-wide state
- **Server State (React Query):** `@tanstack/react-query` ^5.62.3 — caching, background refetch, optimistic updates for all API data
- **Local/Context:** `React.createContext` + `useReducer` (Immer) — auth tokens, user session, pre-auth layout state

**UI & Styling:**

- **Component Library:** `@mantine/core` ^7.17.3, `@mantine/hooks` ^7.17.3
- **Mantine Extensions:** Carousel, Charts, Dates, Dropzone, Form, Modals, Notifications, Tiptap (rich text)
- **Utility-first CSS:** Tailwind CSS v3.4.16
- **PostCSS:** `postcss-preset-mantine` + `postcss-simple-vars` + Autoprefixer
- **Icons:** `@tabler/icons-react` ^3.24.0
- **Animation:** Framer Motion ^12.23.25
- **Charts:** Recharts 2 + `@mantine/charts` ^7.17.4

**Forms & Validation:**

- **Form Library:** `@mantine/form` ^7.15.0 (uncontrolled mode, Zod resolver)
- **Validation:** Zod ^3.23.8 (47+ schema files in `src/validations/`)

**Internationalization:**

- **i18n Engine:** i18next + react-i18next (24.x / 15.x)
- **Translation Files:** YAML-based in `src/lang/en/` (6 namespaces: base, config, users, dashboard, ircEn, protocolEn)

**Routing:**

- **Router:** `react-router-dom` ^7.0.2 (`createBrowserRouter`)
- **Lazy Loading:** All page-level components via `React.lazy()` + `Suspense`

**Testing:**

- **Framework:** Vitest ^3.2.4
- **DOM Emulation:** jsdom ^25.0.1
- **Rendering:** `@testing-library/react` ^16.1.0
- **Events:** `@testing-library/user-event`
- **Coverage:** `@vitest/coverage-v8`

**Data Grid:**

- `@tanstack/react-table` ^8.20.5 (custom Table component in `src/components/Table/`)

**Rich Text Editor:**

- Tiptap ^2.11.7 (StarterKit, Highlight, Link, Placeholder, Table, Underline, Superscript, Subscript, TextAlign)

### 1.3 Architecture Pattern

**Component-Driven SPA (Monolithic SPA)** — Single-page application with client-side rendering (CSR). No SSR/SSG. The `dist/` directory produced by Vite is served as a static bundle behind Nginx. Communication with the backend occurs exclusively over **REST API** (JSON). The frontend is entirely decoupled from the backend — it consumes APIs from `VITE_API_URL` (e.g., `https://api.example.org/api/v1`).

---

## 2. System Architecture & Data Flow

### 2.1 Frontend-to-Backend Integration

```
[Browser] ── CSR SPA ──> [Nginx] ──> [index.html + /assets/*]
                │
                ├── REST API (JSON) ──> [Django Backend /api/v1/*]
                │       └── Axios (via `cax` wrapper)
                │           ├── Request Interceptor (attach Bearer JWT)
                │           ├── Response Interceptor (401 → token refresh → retry)
                │           └── Global error normalization (500 → "Server Error")
                │
                ├── reCAPTCHA v3 ──> Google
                └── WebSockets: Not used
```

**API Layer** (`src/libs/cax.ts`):

- **Axios instance factory** — creates per-request instances with dynamic `baseURL`
- **Request Interceptor:** Reads access token from `localStorage` (`__APP__.tokenKey = 'irerp_access'`), checks expiration via JWT payload decoding, attaches `Authorization: Bearer <token>` header
- **Response Interceptor:** On 401, queues concurrent failed requests, attempts silent token refresh via `POST /auth/refresh/`, retries original request. On refresh failure or expired refresh token, clears storage and redirects to `/get-started`
- **Error Normalization:** Non-401 errors with no response body or 500s are normalized to `{ error: 'Server Error' }`

**API Response Contract:**

```typescript
interface IResponse<T> {
  code: number;
  data: T;
  message: string;
  error: IResponseError | null;
}
interface IListReponse<T> {
  code: number;
  data: {
    results: T[];
    next: string | null;
    previous: string | null;
    count: number;
  };
  message: string;
  error: IResponseError | null;
}
```

### 2.2 Component Architecture

The application follows a **Layout → Page → Feature → UI Component** hierarchy:

```
App (entry)
 └─ GlobalProviders (MantineProvider, Redux, React Query, i18n)
     └─ RouterProvider (createBrowserRouter)
         ├── ProvidersWithRouter (ModalsProvider + app settings fetch)
         │   ├── GuestLayout (public header/footer)
         │   │   └── Guest pages (Home, ExploreRegistries, Announcements, FAQ, About, Contact, CMS)
         │   ├── PreAuthWrapper → PreAuthLayout
         │   │   └── Pre-auth pages (Login, Register, ForgotPassword, VerifyUser, etc.)
         │   ├── AuthWrapper → AuthLayout (AppShell + Sidebar + Header)
         │   │   └── Auth pages (Dashboard, Protocols, IRCs, Meetings, Settings, etc.)
         │   └── IRC routes (AuthLayout)
         └── ErrorElements (catch-all error boundary)
```

**Reusable UI Component Categories (`src/components/`):**

- **Form/** — Form field generators and layout helpers
- **Table/** — `@tanstack/react-table`-based data table with sorting, filtering, pagination
- **Modals/** — Delete confirmation (`modalsProvider.tsx`), status update (`statusModal.tsx`)
- **List/** — Generic list components
- **Loader/** — `CustomLoader` (spinner/overlay used as Suspense fallback)
- **Tabs/** — Tab navigation components
- **ViewComponents/** — Read-only display components
- **IRC/** — IRC-specific reusable blocks
- **ProtocolTable/** — Protocol listing with status badges
- **comment/** — Threaded comment system (supports nesting, configurable via `__COMMENT_NESTING__`)

**Higher-Order Components (`src/hocs/`):**

- `withError/` — Error boundary HOC
- `withForm/` — Form-level error handling HOC

### 2.3 State Management & Data Flow

The project uses a **3-tier state architecture**:

| State Type       | Tool                               | Scope                                                                            | Persistence                                                     |
| ---------------- | ---------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Server State** | TanStack React Query               | API data (users, IRCs, protocols, meetings, settings)                            | In-memory cache + `gcTime`                                      |
| **Global State** | Redux Toolkit                      | Auth tokens, user profile, IRC data, form drafts, protocol form, platform config | In-memory (Redux store)                                         |
| **Auth Session** | React Context + useReducer (Immer) | Access token, refresh token, user object                                         | `localStorage` (via `@mantine/hooks/useLocalStorage`) + Context |
| **Local State**  | `useState` / `useReducer`          | UI state (modals, toggles, form fields)                                          | Component scope                                                 |

**Data Flow Pattern:**

```
User Action → Component → React Query Mutation / Redux Action
                                │
                                ▼
                          API Call (cax)
                                │
                                ▼
                   ┌──── Response ────┐
                   ▼                   ▼
           Query Cache Update    Redux Slice Update
           (auto refetch)        (state.profile, etc.)
                   │                   │
                   ▼                   ▼
              UI Re-render         UI Re-render
```

**Redux Slice Breakdown (9 slices):**

| Slice      | File                | Key State                                                                                                        |
| ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `user`     | `user.slice.ts`     | Current user profile                                                                                             |
| `irc`      | `irc.slice.ts`      | User's IRCs, pending/draft/active IRC                                                                            |
| `userForm` | `userform.slice.ts` | User registration/profile form (personal, professional, education)                                               |
| `ircForm`  | `ircForm.slice.ts`  | IRC registration wizard form (profile, details, research, organogram, documents)                                 |
| `protocol` | `protocol.slice.ts` | Protocol submission form (about, team, methodology, ethics, implementation, budget, documents, payment, routing) |
| `branding` | `branding.slice.ts` | Platform branding data                                                                                           |
| `renewal`  | `renewal.slice.ts`  | IRC renewal data                                                                                                 |
| `followup` | `followup.slice.ts` | Protocol follow-up fields (pending, fixed, already-fixed)                                                        |
| `app`      | `app.slice.ts`      | Platform-level config (country, nationality, code)                                                               |

**Cross-cutting:**

- `useUserQuery` hook — fetches user profile on mount, dispatches to Redux `setProfile`, sets `staleTime: Infinity` (manual invalidation only)
- `useMyIrcs` hook — fetches user's IRC memberships into Redux
- `useFetch` hook — generic React Query wrapper for CRUD operations with typed `onSuccess`/`onError` callbacks
- `useGlobalState` hook — access auth context (tokens, login/logout methods)
- `useAutoLogout` hook — monitors user activity, auto-logout after 1-hour inactivity

---

## 3. Directory Structure & Code Organization

### 3.1 Source Tree (`src/`)

```
src/
├── App.tsx                      # Root component: <GlobalProviders><RouterProvider /></>
├── main.tsx                     # Entry point: ReactDOM.createRoot + StrictMode
├── router.tsx                   # All route definitions (createBrowserRouter)
├── route-names.ts               # Named route constants (all path strings)
├── theme.tsx                    # Mantine theme: breakpoints, colors, typography, component themes
├── index.css                    # Tailwind directives + global styles
├── vite-env.d.ts                # Vite env type declarations
│
├── assets/                      # Static images (logos, icons, placeholders, illustrations)
│
├── components/                  # Reusable UI components
│   ├── Form/                    # Form field wrappers and helpers
│   ├── Table/                   # TanStack Table-based data grid
│   ├── Modals/                  # Modal providers (delete, status)
│   ├── List/                    # List view components
│   ├── Loader/                  # Loading spinner / Suspense fallback
│   ├── Tabs/                    # Tab navigation panels
│   ├── ViewComponents/          # Read-only display atomic components
│   ├── IRC/                     # IRC-specific reusable components
│   ├── ProtocolTable/           # Protocol listing table
│   ├── comment/                 # Threaded comment/review system
│   ├── DiffComponent.tsx        # Text diff viewer (audit/comparison)
│   ├── ExpandableText/          # Truncated text with "Read more"
│   ├── HoverButton.tsx          # Hover-reveal action button
│   ├── MultiSelectWithCheckbox.tsx  # Multi-select dropdown with checkbox UI
│   ├── Navmenu.tsx              # Navigation menu component
│   ├── PrintWrapper.tsx         # React-to-Print wrapper
│   ├── ProtectedImage.tsx       # Authenticated image display (with auth header)
│   ├── Recaptcha.tsx            # Google reCAPTCHA v3 integration
│   ├── SearchInput.tsx          # Debounced search input
│   ├── SuspenseWrapper.tsx      # Lazy-load boundary wrapper
│   ├── TextEllipsis.tsx         # Text overflow ellipsis
│   ├── Translation.tsx          # i18n translation helper component
│   ├── UserProfile.tsx          # User profile card
│   ├── userSearch/              # User search autocomplete
│   └── ApplicantDetailsSidebarComp.tsx, DownloadCV.tsx, FileRejectionErrorAlert.tsx,
│       MantineFormWrapper.tsx, membershipValidations.tsx, ReadinessScore.tsx,
│       ProtocolPaymentSubmissionFeeAlert.tsx
│
├── configs/                     # Centralized configuration
│   ├── theme/                   # Mantine theme tokens
│   │   ├── COLORS.ts            # Color palette
│   │   ├── TYPOGRAPHY.ts        # Font sizes, line heights, font families
│   │   ├── SPACINGS.ts          # Spacing / sizing scale
│   │   ├── COMPONENT_THEMES.tsx # Per-component Mantine theme overrides
│   │   ├── button.tsx           # Button theme config
│   │   └── input.tsx            # Input theme config
│   ├── queries/                 # Query key factories and configurations
│   └── useFormCommonAttributes.tsx  # Shared form field attributes
│
├── constants/                   # Application-wide constants (protocol statuses, roles, etc.)
│
├── contexts/                    # React Context providers
│   ├── GlobalProviders.tsx      # Root provider composition (Mantine + Redux + React Query + i18n)
│   ├── GlobalState.tsx          # Auth session context (tokens, login/logout)
│   ├── PreAuthLayoutState.tsx   # Pre-auth layout state (footer content)
│   ├── ProvidersWithRouter.tsx  # Modals provider + app settings fetcher
│   └── RecaptchaProvider.tsx    # GoogleReCaptcha provider wrapper
│
├── data/                        # Static data files
│   ├── comments.ts              # Comment system config
│   ├── currencyCodes.json       # Currency code list
│   ├── dialCodes.json           # International dialing codes
│   ├── language.json            # Language list
│   ├── menu.tsx                 # Sidebar navigation menu structure
│   └── protocolReview.ts        # Protocol review step definitions
│
├── hocs/                        # Higher-order components
│   ├── withError/               # Error boundary wrapper
│   └── withForm/                # Form error handling wrapper
│
├── hooks/                       # Custom React hooks
│   ├── comments/                # Comment-related hooks
│   ├── useAppBrandingData.tsx   # Platform branding fetch
│   ├── useAppSettings.tsx       # App settings access
│   ├── useAutoLogout.tsx        # Inactivity-based auto-logout
│   ├── useDefaultCurrency.tsx   # Default currency resolver
│   ├── useDropdownOptions.tsx   # Dynamic dropdown option loader
│   ├── useFetch.tsx             # Generic typed API fetch hook
│   ├── useFilter.tsx            # Table/list filtering logic
│   ├── useGlobalState.tsx       # Auth context consumer
│   ├── useIrc.tsx               # Single IRC data fetcher
│   ├── useMyIrcs.tsx            # Current user's IRC list
│   ├── useOtpTimer.tsx          # OTP countdown timer
│   ├── usePreAuthLayout.tsx     # Pre-auth layout context consumer
│   ├── useRenderCount.tsx       # Dev utility — component render counter
│   └── useTranslation.tsx       # i18n translation hook wrapper
│
├── interface/                   # TypeScript interfaces
│   ├── api.interface.tsx        # IResponse<T>, IListReponse<T>, IResponseError
│   ├── comment.interface.tsx    # Comment system types
│   ├── dropdown.interface.tsx   # Dropdown option types
│   ├── fields.interface.ts      # Field configuration interfaces
│   ├── irc.interface.ts         # IRC-related interfaces
│   ├── paymentConfiguration.interface.tsx  # Payment config types
│   ├── protcolSettingsConfiguration.interface.tsx
│   ├── protocol.interface.ts    # Protocol form field interfaces
│   └── table.tsx                # Table component interfaces
│
├── lang/                        # i18n translation files
│   └── en/
│       ├── base.yaml            # Common/shared translations
│       ├── config.yaml          # Platform config translations
│       ├── dashboard.yaml       # Dashboard translations
│       ├── irc.yaml             # IRC-related translations
│       ├── protocol.yaml        # Protocol-related translations
│       └── users.yaml           # User management translations
│
├── layouts/                     # Page layout components
│   ├── auth/                    # Authenticated layout
│   │   ├── auth.layout.tsx      # Mantine AppShell (Header + Sidebar + Main)
│   │   ├── auth.wrapper.tsx     # Auth guard — validates token, checks profile completion
│   │   ├── Header.tsx           # Authenticated header (branding, user menu, notifications)
│   │   ├── Sidebar.tsx          # Navigation sidebar (role-based menu items)
│   │   ├── components/          # Layout-specific sub-components
│   │   ├── hooks/               # Layout-specific hooks
│   │   └── utils/               # Layout utilities
│   ├── guest/                   # Public layout
│   │   ├── guest.layout.tsx     # Guest page wrapper (header + footer + Outlet)
│   │   ├── Header.tsx           # Public header (logo, nav links, language selector)
│   │   └── Footer.tsx           # Public footer (legal links, copyright)
│   ├── preauth/                 # Pre-authentication layout
│   │   ├── preauth.layout.tsx   # Auth-flow layout (header + centered content + footer)
│   │   ├── preauth.wrapper.tsx  # Redirect to dashboard if already authenticated
│   │   └── preauth.footer.tsx   # Auth-flow footer
│   └── exploreRegistryLayout.tsx  # Registry explorer layout
│
├── libs/                        # Library configurations & wrappers
│   ├── cax.ts                   # Axios instance factory (JWT interceptor, token refresh)
│   ├── downloadAuthFile.ts      # Authenticated file download utility
│   ├── i18n.tsx                 # i18next initialization & resource loading
│   └── queryClient.tsx          # TanStack QueryClient singleton
│
├── pages/                       # Page-level components (route targets)
│   ├── index.tsx                # Root index page
│   ├── login.tsx                # Login page (email + password + reCAPTCHA)
│   ├── forgotPassword.tsx       # Forgot password flow
│   ├── checkEmail.tsx           # "Check your email" interstitial
│   ├── verifyUser.tsx           # User verification landing
│   ├── verifyPasswordReset.tsx  # Password reset verification
│   ├── errorElement.tsx         # Generic error display
│   ├── errorElements.tsx        # Error boundary fallback page
│   ├── home/                    # Landing/home page
│   ├── about/                   # About page
│   ├── announcements/           # Public announcements
│   ├── auth/                    # All authenticated pages
│   │   ├── dashboard/           # Role-based dashboards (superadmin, chairman, IRC member, health)
│   │   ├── users/               # User management, profile, complete/edit profile
│   │   ├── ircRegister/         # IRC registration wizard
│   │   ├── ircReview/           # IRC review (summary, details, research, membership, documents, visit)
│   │   ├── ircs/                # All IRCs listing
│   │   ├── protocols/           # Protocol submission, listing, assigned protocols
│   │   ├── protocolReview/      # Protocol review flow (including post-approval)
│   │   ├── meetings/            # Meeting scheduling, view full board review
│   │   ├── monitoringVisit/     # Monitoring visit scheduling & detail view
│   │   ├── trainings/           # Training management
│   │   ├── announcement/        # Authenticated announcement CRUD
│   │   ├── reportsAndAnalytics/ # Reports & analytics dashboards
│   │   ├── settings/            # All settings (platform, fields, protocols, notifications, CMS, users, audit)
│   │   ├── accountManagement.tsx
│   │   └── exploreRegistries/   # Authenticated registry explorer
│   ├── contact/                 # Contact form page
│   ├── cmsContentPage/          # CMS-driven content pages (terms, privacy)
│   ├── exploreRegistries/       # Public registry explorer (institutes, IRCs, members, researchers)
│   ├── faq/                     # FAQ page
│   ├── register/                # Registration flow (OTP verification, account verify, password set)
│   └── researchRegistry/        # Research registry page
│
├── queries/                     # React Query definitions
│   └── protocolQuery.ts         # Protocol-specific query definitions
│
├── redux/                       # Redux store
│   ├── store.ts                 # configureStore with serializableCheck exceptions
│   ├── rootReducer.ts           # Combined reducer + RESET_STORE action
│   ├── initialStates.ts         # All initial state definitions (user, irc, forms, protocol, etc.)
│   └── slices/                  # Redux Toolkit slices
│       ├── app.slice.ts         # Platform-level state
│       ├── branding.slice.ts    # Branding/theme state
│       ├── followup.slice.ts    # Protocol follow-up fields
│       ├── irc.slice.ts         # IRC data state
│       ├── ircForm.slice.ts     # IRC registration form state
│       ├── protocol.slice.ts    # Protocol submission form state
│       ├── renewal.slice.ts     # IRC renewal state
│       ├── user.slice.ts        # User profile state
│       └── userform.slice.ts    # User registration/profile form state
│
├── tests/                       # Test files (49 subdirectories mirroring src structure)
│
├── utils/                       # Utility functions
│   ├── array.utils.ts           # Array helpers
│   ├── checkEditorContentEmpty.utils.ts  # Tiptap content emptiness check
│   ├── colors.utils.ts          # Color utility functions
│   ├── deepKeyCompare.ts        # Deep object key comparison
│   ├── files.utils.ts           # File handling utilities
│   ├── irc.utils.ts             # IRC-specific helpers
│   ├── normalizeCamelCase.ts    # String normalization
│   ├── normalizeKebabCase.ts
│   ├── normalizeSnakeCase.ts
│   ├── objectUtils.ts           # Object utilities (isEmpty, isSomeNull, etc.)
│   ├── protocol.utils.ts        # Protocol helpers
│   ├── queryGenerator.ts        # URL query string builder
│   ├── rolePermissions.ts       # RBAC helper (useRolePermission hook)
│   ├── route.utils.ts           # createRoutePath — dynamic route param injection
│   ├── spreadOnCondition.ts     # Conditional spread utility
│   ├── stringUtils.ts           # String helpers
│   ├── tableSortMapper.ts       # Table sort state to API param mapper
│   ├── toastError.tsx           # Error notification display (recursive error object unwrap)
│   ├── translation.ts           # Translation helper
│   ├── trycatch.ts              # Async error handler wrapper
│   ├── uploadFile.ts            # File upload helper
│   ├── validation.utils.ts      # Validation utilities
│   └── valueExtractor.ts        # Value extraction helper
│
└── validations/                 # Zod validation schemas (47 files)
    ├── auth.validation.tsx      # Login, registration, password schemas
    ├── user.validation.tsx      # User profile schemas
    ├── irc.validation.tsx       # IRC registration schemas
    ├── protocol/                # Protocol form section schemas
    ├── address.validation.tsx
    ├── meeting.validation.tsx
    ├── ... (42 more domain-specific schema files)
```

### 3.2 Directory Responsibility Summary

| Directory      | Responsibility                                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| `components/`  | Reusable, domain-agnostic UI components (forms, tables, modals, loaders, comments, etc.)                          |
| `configs/`     | Theme tokens (colors, typography, spacing), Mantine component overrides, query config                             |
| `constants/`   | Application-wide constants (IRCs roles, protocol statuses, pagination, file limits, regex)                        |
| `contexts/`    | React Context providers for global concerns (auth session, pre-auth layout, reCAPTCHA, root provider composition) |
| `data/`        | Static JSON/YAML datasets (menu structure, currency codes, dial codes, languages)                                 |
| `hocs/`        | Higher-order components for cross-cutting concerns (error boundaries, form error handling)                        |
| `hooks/`       | Custom React hooks encapsulating shared business logic (API fetching, auth, IRC data, filtering, timers)          |
| `interface/`   | TypeScript type and interface definitions for API contracts and domain models                                     |
| `lang/`        | i18n YAML translation files organized by domain namespace                                                         |
| `layouts/`     | Page-level layout shells (guest/public, pre-auth, authenticated with AppShell)                                    |
| `libs/`        | Third-party library initialization and wrappers (Axios/cax, i18n, React Query, file download)                     |
| `pages/`       | Route-level page components; each subdirectory represents a feature module                                        |
| `queries/`     | React Query query key factories and option definitions                                                            |
| `redux/`       | Redux store configuration, root reducer, initial states, and all slices                                           |
| `tests/`       | Unit and integration tests mirroring application structure                                                        |
| `utils/`       | Pure utility functions (string, array, object, files, routing, permissions, error toast)                          |
| `validations/` | Zod schemas for runtime form validation, one file per domain entity                                               |

---

## 4. Routing, Authentication & Security

### 4.1 Routing Mechanism

**Library:** `react-router-dom` v7 with `createBrowserRouter` (flat, data-aware router)

**Route Hierarchy:**

```
/createBrowserRouter
  └── /  (root path)
      ├── element: <ProvidersWithRouter />   # (ModalsProvider + app settings)
      ├── errorElement: <ErrorElements />
      │
      ├── [index]  → GuestLayout > Home                       # Landing page
      ├── guest/*  → GuestLayout (public header/footer)        # Public pages
      ├── pre-auth → PreAuthWrapper > PreAuthLayout            # Login/Register flow
      ├── /complete-profile/:step → AuthWrapper > PreAuthLayout  # Profile completion
      ├── /edit-profile/:step     → AuthLayout                  # Profile editing
      ├── /irc/*                  → AuthLayout                  # IRC registration
      ├── /auth/*                 → AuthLayout                  # All authenticated routes
      └── *                       → ErrorElements (404)
```

**Lazy Loading:**
Every page component is loaded via `React.lazy()`. The `Suspense` boundary with `CustomLoader` fallback is applied at the `GlobalProviders` level and at individual route level for protocol-heavy pages. This produces separate JS chunks per route page, reducing initial bundle size.

**Route Protection Strategy:**

| Guard                 | Mechanism                                                                                                                                    | File                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| **Pre-auth redirect** | `PreAuthWrapper.tsx` — checks `localStorage` for access token; redirects to `/auth/dashboard` if present                                     | `preauth.wrapper.tsx` |
| **Auth gate**         | `AuthWrapper.tsx` — checks token existence, validates user profile fetch, checks profile completion status via `/profiles/completion-check/` | `auth.wrapper.tsx`    |
| **Role-based access** | `useRolePermission` hook — checks user role against `__IRC_ROLES__` / `__ADDITIONAL_IRC_ROLES__` at component level                          | `rolePermissions.ts`  |

### 4.2 Authentication Flow

```
[GET STARTED] → Enter Email
       │
       ▼
[LOGIN] → Enter Password + reCAPTCHA v3
       │
       ├── POST /auth/token (email + password + recaptcha_token)
       │
       ├── Success → Response: { access, refresh, otp_enabled? }
       │   ├── otp_enabled? → [VERIFY OTP] → POST /auth/verify-otp/
       │   └── else → [DASHBOARD]
       │
       └── Store tokens:
           ├── localStorage.irerp_access   (JWT access token)
           ├── localStorage.irerp_refresh  (JWT refresh token)
           ├── GlobalState context (Immer useReducer)
           └── Redux? No — auth state lives in Context, not Redux
```

**Token Refresh Flow (cax response interceptor):**

```
Request → 401
   ↓
Is refresh already in progress?
   ├── Yes → Queue request → Wait for current refresh → Retry
   └── No →
       └── POST /auth/refresh/ { refresh: <refreshToken> }
           ├── Success → Update localStorage access token → Retry all queued
           └── Fail → Clear storage → Redirect to /get-started
```

**Session Management:**

- `useAutoLogout` hook monitors `click`, `mousemove`, `keydown`, `scroll`, `touchstart` events
- Sets `lastActivity` timestamp in `localStorage`
- After 1 hour of inactivity, clears all storage, dispatches `RESET_STORE` (resets all Redux slices), and navigates to `/`
- **Logout:** `setLogout()` in GlobalState → clears tokens from localStorage + Context; `RESET_STORE` Redux action resets all slices to initial state

**Registration Flow:**
Email → Check availability → Send OTP → Verify OTP → Create password → Verify account via email link → Complete profile (personal info → professional info → education & expertise)

### 4.3 Security Measures

| Concern                   | Implementation                                                                                                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **JWT Handling**          | Access & refresh tokens stored in `localStorage`. Access token attached to all requests via Axios request interceptor. Token expiration checked client-side by decoding JWT payload (`exp` claim).           |
| **Token Refresh**         | Silent refresh on 401; concurrent request queuing to avoid race conditions. Refresh token failure triggers full logout.                                                                                      |
| **XSS Prevention**        | React's built-in output encoding (JSX auto-escapes). i18next configured with `escapeValue: false` (React already safe). No `dangerouslySetInnerHTML` usage. Content Security Policy assumed at Nginx level.  |
| **CSRF**                  | Backend-managed; frontend does not handle CSRF tokens directly (Django REST framework handles via cookie/session if enabled).                                                                                |
| **reCAPTCHA v3**          | Login flow requires reCAPTCHA token validation via `POST /validate-recaptcha/` before submitting credentials. Backend verifies the token server-side. Token obtained via `react-google-recaptcha-v3`.        |
| **Route Protection**      | Client-side guards prevent unauthenticated access. Profile completion check prevents access to main app without completing profile.                                                                          |
| **Role-Based Access**     | `useRolePermission` hook checks user's IRC role (`admin`, `chairman`, `member`, `secretary`, `secretary_admin`, `super_admin`, `researcher`) against required roles. Menu items in sidebar filtered by role. |
| **Sensitive Data**        | No hardcoded secrets in frontend. API URL, reCAPTCHA key, and feature flags injected via Vite `__ENV__` global. Token keys configurable via `__APP__` constant.                                              |
| **Protected File Access** | `ProtectedImage.tsx` loads images with Authorization header for authenticated resources. `downloadAuthFile.ts` handles authenticated file downloads.                                                         |
| **Input Validation**      | All form inputs validated client-side using Zod schemas (`src/validations/`) before submission.                                                                                                              |

---

## 5. Build & Deployment

### 5.1 Production Build Pipeline

```
yarn dev    → Vite dev server (HMR, port 3000)    [Development]
yarn build  → vite build → dist/                    [Production]
```

**Build Pipeline Steps:**

1. Environment variables loaded via `loadEnv(mode, process.cwd(), '')` in `vite.config.ts`
2. `__ENV__` (runtime env vars) and `CONSTANTS` (app constants from `constants.ts`) injected as Vite `define` globals
3. `@vitejs/plugin-react-swc` compiles JSX/TSX (SWC-based, fast compilation)
4. `@modyfi/vite-plugin-yaml` imports YAML translation files as JS objects
5. `vite-plugin-eslint` with console warning rule
6. PostCSS processes: Tailwind CSS → `postcss-preset-mantine` → `postcss-simple-vars` → Autoprefixer
7. Output: `dist/` directory (fully static, no server runtime)

**Build Artifacts:**

- TypeScript compiled to ES2020 modules
- CSS extracted and minified (Tailwind + Mantine + custom)
- Chunk splitting per route (code-split via `React.lazy()`)
- Asset hashing for cache busting
- Source maps (excluded in production)

### 5.2 Deployment

`dist/` is a set of static files. Serve it from any static web server or CDN, with a fallback to `index.html` for client-side routes. See [deployment.md](./deployment.md).

### 5.3 Environment Configuration

All build-time settings are `VITE_*` environment variables. The full list, with defaults, is in [configuration.md](./configuration.md).
