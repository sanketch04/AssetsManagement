# Frontend Architecture (`Assets.UI`)

Angular 21 + Tailwind CSS standalone frontend using **NgRx Store + Effects** for API state management and Angular Signals + `OnPush` change detection for rendering.

> Note: The frontend project folder in this repository is `Assets.UI/`.

## Folder Map

Every directory under `Assets.UI/src/app/` has a single clear responsibility:

```text
Assets.UI/src/app/
  app.config.ts                  Root providers: Router, HttpClient interceptors, root NgRx auth store, runtime checks, dev-only StoreDevtools
  app.routes.ts                  Top-level route table lazy-loading each feature's `<feature>.routes.ts`
  app.ts / app.html              Root component hosting `<router-outlet />` and global `<app-toast-container />`

  core/
    api/                         Thin typed HTTP wrappers (`*Api`) around `HttpClient` — ONLY effects inject these
    guards/                      Functional route guards (`authGuard`, `guestGuard`, `roleGuard`, `unsavedChangesGuard`)
    interceptors/                `authInterceptor` (Bearer JWT header) and `errorInterceptor` (global 401/403/network handling)
    models/                      TypeScript DTO interfaces and enums split per domain module, re-exported via `index.ts`
    services/                    Global singleton facades: `AuthService` (backed by root auth store) and `ToastService`
    state/auth/                  Root NgRx `auth` slice (actions, reducer, effects, selectors, localStorage helper)

  layout/
    shell/                       Authenticated application chrome (`ShellComponent`, `.html`, `shell.config.ts`)

  shared/
    components/<name>/           Reusable presentational UI widgets (`modal`, `confirm-dialog`, `pagination`, `searchable-select`, `timeline`, `image-upload`, badges, etc.)
    pipes/                       Display formatting pipes (`money`, `localDate`, `localDateTime`)
    utils/                       Pure helpers (`date.util.ts`, `error.util.ts`, `http-params.util.ts`)

  features/<feature>/            Self-contained domain modules (`auth`, `dashboard`, `categories`, `employees`, `assets`, `assignments`, `users`)
    <feature>.routes.ts          Lazy child routes providing `provideState(...)` and `provideEffects(...)` for the feature
    pages/<page>/                Routed container screens (`<name>.component.ts/.html`, plus `.config.ts`/`.util.ts` when needed)
    dialogs/<dialog>/            Modal dialogs for writes (`<name>.component.ts/.html/.config.ts/.util.ts`)
    components/<part>/           Feature-local presentational child components (inputs/outputs only; no store or API access)
    state/                       Feature NgRx slice (`<feature>.actions.ts`, `.reducer.ts`, `.effects.ts`, `.selectors.ts`)
```

## State & Data Flow

All server data flows in one unidirectional loop through NgRx. Components never inject `*Api` services or subscribe to HTTP calls; they dispatch actions and read signals via `store.selectSignal(...)`.

```text
  Component (Page / Dialog)
     │  1. store.dispatch(FeatureActions.doWork(...))
     ▼
  NgRx Actions + Effects (`features/<feature>/state/<feature>.effects.ts`)
     │  2. switchMap (reads) / exhaustMap (writes) -> *Api HTTP call
     ▼
  Core API Service (`core/api/<module>.api.ts`)
     │  3. HTTP response or error -> extractApiError(...)
     ▼
  Success / Failure Action (`Do Work Success` / `Do Work Failure`)
     │  4a. Effects run side effects (toast notifications, navigation)
     │  4b. Reducer updates immutable state synchronously
     ▼
  Selectors (`<feature>.selectors.ts`)
     │  5. Signal updates via store.selectSignal(...)
     ▼
  Component Template (`OnPush` updates automatically)
```

### What Lives in the Store vs. Locally in Components

- **In NgRx store:** API lists and filter queries, active detail payloads, dashboard summary, lookup dropdowns, loading flags, operation statuses (`'idle' | 'pending' | 'succeeded' | 'failed'`), and parsed API errors (`ParsedApiError`).
- **Local to components:** modal open/close flags, active tab selection (`Timeline` vs `Assignments`), Reactive Form controls, client-side validation messages, and debounced search `Subject` triggers before dispatching load actions.

### Dialog Mutation Pattern

All create/update/action modals and confirmation dialogs share one consistent `OperationStatus` lifecycle (`'idle' | 'pending' | 'succeeded' | 'failed'`):

1. Opening a modal dispatches the feature's `Reset * Status` action and resets the Reactive Form.
2. Submitting dispatches the write action (`exhaustMap` in the effect prevents double submission).
3. `submitting` is derived from `status === 'pending'`; field-level errors and alerts come from the stored `ParsedApiError`.
4. On failure, `status` becomes `'failed'`, keeping the dialog open and re-enabling the submit button.
5. On success, the effect shows the success toast, the reducer sets `status = 'succeeded'`, and a reactive `effect()` in the modal closes/emits completion and resets status back to `'idle'`. The parent page refreshes the data cleanly.

### Runtime Checks & DevTools

In [app.config.ts](file:///c:/Users/HP/source/repos/AssetsManagement/Assets.UI/src/app/app.config.ts), NgRx runtime checks (`strictStateImmutability`, `strictActionImmutability`, `strictStateSerializability`, `strictActionTypeUniqueness`) and `@ngrx/store-devtools` are enabled in development mode (`isDevMode()`). `strictActionSerializability` is set to `false` because asset image uploads pass a browser `File` object through NgRx actions, and `strictActionWithinNgZone` is set to `false` because Angular 21 runs in zoneless mode without `zone.js`.

## Auth, Toasts & Error Handling

- **Auth & Session (`core/state/auth/` + `AuthService`):** Root `auth` state hydrates from `localStorage` (`assets_auth_token`, `assets_auth_expires_utc`, `assets_auth_user`) on startup, checking `expiresAtUtc` via `parseUtc`. Guards (`authGuard`, `guestGuard`, `roleGuard`) and interceptors inject [auth.service.ts](file:///c:/Users/HP/source/repos/AssetsManagement/Assets.UI/src/app/core/services/auth.service.ts), which exposes signal selectors and dispatches `AuthActions`.
- **Global HTTP Errors ([error.interceptor.ts](file:///c:/Users/HP/source/repos/AssetsManagement/Assets.UI/src/app/core/interceptors/error.interceptor.ts)):**
  - `401` (non-login URLs) -> shows `'Session expired'` toast and dispatches `AuthService.logout(true)`.
  - `403` -> shows `"You don't have permission for this action"` toast.
  - `0` (network failure) -> shows `'Cannot reach the server'` toast.
- **Specific Toasts & Validation Errors:** Feature effects trigger exact success/failure toasts via [toast.service.ts](file:///c:/Users/HP/source/repos/AssetsManagement/Assets.UI/src/app/core/services/toast.service.ts) and normalize ASP.NET / FluentValidation error payloads using `extractApiError(...)` in [error.util.ts](file:///c:/Users/HP/source/repos/AssetsManagement/Assets.UI/src/app/shared/utils/error.util.ts) so field-level errors render beneath inputs via `getFieldError(...)`.

## How to Add a New Screen or Feature (Example: `categories`)

1. **Models & API:** Add DTO interfaces under `core/models/<feature>.model.ts` (export from `index.ts`) and create `core/api/<feature>.api.ts` wrapping `HttpClient`.
2. **State files (`features/<feature>/state/`):**
   - `<feature>.actions.ts`: define `createActionGroup` actions (`Load X`, `Load X Success`, `Load X Failure`, write actions, `Reset Save Status`).
   - `<feature>.reducer.ts`: create `createFeature` with immutable `createReducer` state handlers (`paged`, `loading`, `saveStatus: 'idle'`, `saveError: null`).
   - `<feature>.effects.ts`: inject `Actions`, `<Feature>Api`, `ToastService`; use `switchMap` for reads and `exhaustMap` for writes + `extractApiError` on errors.
   - `<feature>.selectors.ts`: export `select*` selectors from `<feature>Feature`.
3. **UI components:**
   - Routed page under `features/<feature>/pages/<page>/<page>.component.(ts|html)` injecting `Store`, dispatching actions, reading `store.selectSignal(...)`.
   - Keep pure presentational sub-sections in `features/<feature>/components/` and modals in `features/<feature>/dialogs/`.
   - Extract any static constants/maps into `<name>.config.ts` and pure functions into `<name>.util.ts`. No inline `template:` or `styles:`.
4. **Lazy routing:** Add `features/<feature>/<feature>.routes.ts` providing `provideState(<feature>Feature)` and `provideEffects(<Feature>Effects)`, then mount via `loadChildren` in `app.routes.ts`.

## Naming & Code Conventions

- One class/concern per file; file-scoped organization with `// #region Fields`, `Constructor`, `Public Methods`, `Private Methods` (or `Effects` in NgRx effects classes).
- Kebab-case folders for every component (`<name>.component.ts`, `<name>.component.html`, and `<name>.component.css` only when non-Tailwind CSS is required).
- State files start with a 2–3 line file header comment and follow `<feature>.actions.ts`, `.reducer.ts`, `.effects.ts`, `.selectors.ts`.
- Strict TypeScript with zero `any`, `inject()` DI, Angular Signals, `OnPush`, and control flow (`@if`, `@for`, `@switch`).
