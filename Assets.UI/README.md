# AssetTrack UI (`Assets.UI`)

Angular 21 + Tailwind CSS + NgRx frontend for the Asset Management System.

## Prerequisites

- Node.js 22+ and npm 11+
- Running backend API (`Assets.Api`) on `https://localhost:7149`

## Install, Run & Build

```bash
npm install
npm start          # http://localhost:4200 (permitted in backend CORS)
npm run build      # production bundle verification (ng build)
```

## Folder Overview (`src/app/`)

- `core/` — `api/` HTTP services, route `guards/`, HTTP `interceptors/` (JWT + global errors), split `models/`, `services/` (`AuthService` facade, `ToastService`), and root `state/auth/` NgRx slice.
- `layout/shell/` — Authenticated sidebar + topbar shell (`ShellComponent`).
- `shared/` — Separated reusable UI components (`components/`), formatting `pipes/`, and `utils/`.
- `features/` — Lazy-loaded domain modules (`auth`, `dashboard`, `categories`, `employees`, `assets`, `assignments`, `users`), each organized into `<feature>.routes.ts`, `pages/`, `dialogs/`, `components/`, and NgRx `state/` (`actions`, `reducer`, `effects`, `selectors`).

## Documentation

- [Frontend Architecture](../docs/FRONTEND_ARCHITECTURE.md) — folder map, NgRx data flow, error/toast handling, and guide for adding new screens/slices.
- [Full-Stack Architecture Overview](../docs/ARCHITECTURE_OVERVIEW.md) — end-to-end feature mapping across Angular, NgRx, ASP.NET Core, and SQL Server.
- [Frontend Regression Checklist](../docs/FRONTEND_REGRESSION_CHECKLIST.md) — screen-by-screen behavioral checklist.

## Environment Settings

Configured in `src/environments/environment.ts`:

- `apiBaseUrl`: `https://localhost:7149`
- `currency`: `INR`
- `locale`: `en-IN`

## Seeded Login Credentials

Development seed user names, email addresses, and passwords are read from the `Seed` section in `Assets.Api/appsettings.json`. Override these values through local configuration or environment variables and do not reuse development credentials outside local environments.
