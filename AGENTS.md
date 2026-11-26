# Agent Instructions for IRERP Frontend

Guidelines for AI agents working in this codebase.

## Project Overview

- **Framework**: React 18 + TypeScript + Vite | **UI**: Mantine v7 | **State**: Redux Toolkit + React Query
- **Forms**: React Hook Form + Zod | **Routing**: React Router DOM v7 | **i18n**: i18next + react-i18next
- **Testing**: Vitest + Testing Library | **Package Manager**: Yarn (v1.22.22)

## Build/Lint/Test Commands

```bash
yarn dev; yarn build; yarn preview
yarn lint; yarn lint:fix; yarn lint:report; yarn format
yarn test; yarn test:ui; yarn coverage; yarn vitest run
yarn vitest run src/tests/viewProfile.test.tsx
yarn commit
```

**Lint warning cap:** `yarn lint` runs with `--max-warnings` (see `package.json`). The existing
`react-hooks/exhaustive-deps` warnings are an accepted baseline and are NOT to be mass-fixed:
adding every missing dependency can turn a run-once effect into a loop. Do not add new warnings
(fix them, or annotate a deliberate omission with `eslint-disable-next-line` and the reason).
If you fix existing ones, lower the cap to the new total.

## Test Patterns

- Test files in `src/tests/` and `__test__/`, naming: `*.test.tsx` or `*.test.ts`
- Use `data-testid` for element selection | Wrap with `TestProvider` for full context
- Use `@testing-library/user-event` (not `fireEvent`)

## Code Style Guidelines

### TypeScript & Imports

- Strict mode in `tsconfig.app.json` | Define interfaces for API responses
- Use Zod for runtime validation (schemas in `src/validations/`) | Use `ID` type for IDs
- Order: React/core → External libs → Internal → Relative

### Naming Conventions

| Type             | Convention           | Example            |
| ---------------- | -------------------- | ------------------ |
| Components       | PascalCase           | `ProfileAvatar`    |
| Hooks            | camelCase + `use`    | `useUserQuery`     |
| Utils            | camelCase            | `toastError`       |
| Schemas          | camelCase + `Schema` | `userFormSchema`   |
| Types/Interfaces | PascalCase           | `TUser`            |
| Redux Slices     | kebab-case           | `user.slice.ts`    |
| Files            | kebab-case           | `view-profile.tsx` |
| Constants        | SCREAMING_SNAKE      | `MAX_FILE_SIZE`    |

### Component Patterns

- Use `React.FC<Props>` or function declarations (not arrow functions)
- Destructure props in function signature | Use `data-testid` for tests

### API Layer

- Use `cax` wrapper (handles token refresh) | Typed with `IResponse<T>`
- Error handling via `toastError` utility

### Redux

- Slices in `src/redux/slices/` | Use `@reduxjs/toolkit`
- Initial states in `src/redux/initialStates.ts`

### Forms

- Use `@mantine/form` with Zod resolver | Schemas in `src/validations/`
- Error messages via i18n: `t('key')`

### i18n

- Translation files in `src/lang/` | Use `t('path.to.key')` (no hardcoded)

### Error Handling

```tsx
import toastError from '@utils/toastError';
try {
  /* code */
} catch (error) {
  toastError(error as IResponseError | undefined);
}
```

### Styling

- Tailwind CSS utilities + Mantine components
- Custom colors in `src/utils/colors.utils.ts` | Theme in `src/theme.tsx`

## Testing Guidelines

```tsx
describe('ComponentName', () => {
  it('should render', () => {
    render(<Component />);
    expect(screen.getByTestId('id')).toBeInTheDocument();
  });
  it('should handle interaction', async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button'));
  });
});
```

## Project Structure

```
src/
├── components/   # Reusable UI (Form/, List/, Modal/, profile/)
├── configs/      # Configuration | hooks/        # Custom hooks
├── interface/    # TypeScript interfaces | lang/         # i18n translations
├── libs/         # Libraries (axios, i18n, query client) | pages/        # Page components
├── queries/      # React Query definitions | redux/        # Redux store and slices
├── tests/        # Test files | utils/        # Utility functions
└── validations/  # Zod schemas
```

## Pre-commit Hooks

- Husky for pre-commit | Lint-staged runs ESLint + Prettier | Commitizen for conventional commits

## Key Dependencies

| Category  | Library                       |
| --------- | ----------------------------- |
| UI        | Mantine v7, Tailwind CSS      |
| Forms     | React Hook Form, Zod          |
| Data      | TanStack Query, Redux Toolkit |
| i18n      | i18next, react-i18next        |
| Tables    | TanStack Table                |
| Rich Text | Tiptap                        |
| Charts    | Recharts, @mantine/charts     |
| Icons     | Tabler Icons                  |

## Environment Variables

- `__ENV__` for env vars | `__APP__` for app config
- API: `VITE_API_URL` | ReCaptcha: `VITE_RECAPTCHA_SITE_KEY`
- Token keys: `__APP__.tokenKey`, `__APP__.refreshTokenKey`

## Path Aliases

| Alias            | Path                  |
| ---------------- | --------------------- |
| `@components/*`  | `./src/components/*`  |
| `@hooks/*`       | `./src/hooks/*`       |
| `@utils/*`       | `./src/utils/*`       |
| `@validations/*` | `./src/validations/*` |
| `@/*`            | `./src/*`             |

## Mantine Usage

- Wrap app with `MantineProvider` + custom theme
- Use built-in hooks: `useDisclosure`, `useLocalStorage`
- Modals via `@mantine/modals` | Notifications via `@mantine/notifications`
