# Frontend Regression Checklist (`Assets.UI`)

> Generated from the pre-refactor codebase so every screen, route, API call, toast, validation, and UI state transition can be verified as identical before and after the refactor.
> Note: The frontend folder in this repository is `Assets.UI/`.

## Auth, Session & Navigation Guards

- **Guest visiting `/login` while unauthenticated**: `guestGuard` allows access; renders `AssetTrack` sign-in card with Email and Password inputs and Show/Hide password toggle.
- **Guest visiting protected route (e.g. `/dashboard`, `/assets`) while unauthenticated or expired**: `authGuard` reads `authService.isLoggedIn()` (checks `assets_auth_token`, `assets_auth_user`, `assets_auth_expires_utc` > now) and redirects to `/login`.
- **Authenticated user visiting `/login`**: `guestGuard` redirects to `/dashboard`.
- **Login submit with invalid/empty form**: marks all controls touched; shows `'Email is required.'`, `'Enter a valid email address.'`, or `'Password is required.'` under fields; no HTTP call.
- **Login submit with valid form**: disables button (`Signing in...`), calls `POST /api/auth/login` with `{ email, password }`; on success persists `assets_auth_token`, `assets_auth_expires_utc`, `assets_auth_user` to `localStorage`, shows toast `'Signed in successfully'`, navigates to `/dashboard`.
- **Login submit failure (401/400)**: re-enables button, renders server message banner (`role="alert"`, fallback `'Invalid email or password.'`) and field errors if returned; no extra login toast.
- **Logout button click in topbar**: clears `assets_auth_*` keys from `localStorage`, resets user/token signals to `null`, and navigates to `/login`.
- **401 HTTP response on any non-login endpoint**: `errorInterceptor` shows error toast `'Session expired'` and calls `authService.logout(true)` (clears session and redirects to `/login`).
- **403 HTTP response on any endpoint**: `errorInterceptor` shows error toast `"You don't have permission for this action"`.
- **Network error (`status === 0`)**: `errorInterceptor` shows error toast `'Cannot reach the server'`.
- **Role-based sidebar visibility**: SuperAdmin sees `Dashboard`, `Assets`, `Assignments`, `Categories`, `Employees`, `Users`; Admin does **not** see `Users`.
- **Admin navigating manually to `/users`**: `roleGuard('SuperAdmin')` shows error toast `"You don't have permission for this action"` and redirects to `/dashboard`.
- **Unknown route (`**`)**: renders `NotFoundComponent` (`404 Page not found`) with `'Back to dashboard'` link to `/dashboard`.
- **Mobile navigation drawer**: hamburger button opens sidebar drawer (`mobileMenuOpen`), backdrop or X button or clicking nav link closes it.

## Dashboard (`/dashboard`)

- **Initial load / Refresh button click**: shows card/table skeletons (`loading`), calls `GET /api/dashboard/summary`; on success renders 7 KPI cards, 6 cost cards, doughnut & bar charts, category breakdown table, warranty status list, top departments bars, recently assigned, recently collected with damage, and recent activity feed.
- **Dashboard load failure**: shows error panel with message (fallback `'Failed to load dashboard summary.'`) and `'Try again'` button that retries `GET /api/dashboard/summary`.
- **KPI / Cost / Category / Warranty drilldown links**: clicking `Under repair`, `Damaged`, `Retired`, or `Employees holding` opens `app-dashboard-details-dialog` scoped to the active category & workspace scope; other KPI/cost/category/warranty links navigate to `/assets`.
- **Add asset CTA button in header**: opens `app-asset-form-modal` (`'Add asset'` in Zest scope, `'Add client asset'` in Client scope); saving closes modal and reloads `GET /api/dashboard/summary` without navigating away.

## Workspace Scope & Clients (`/clients`, `/clients/:id`)

- **Default scope on fresh open/reload**: sidebar switcher defaults to `'Zest - Assets'` (`Company`) and top bar shows `'Zest assets'` chip; not persisted to `localStorage`.
- **Workspace switcher (`Zest - Assets` | `Client - Assets`)**: keyboard navigable (`ArrowUp`, `ArrowDown`, `Enter`, `Space`, `Escape`, click outside); switching to Client scope shows `Clients` nav item (`Client assets` label for `/assets`) and updates top bar chip to `'Client assets'`. Switching back from `/clients*` navigates to `/dashboard`.
- **Client Dashboard (`scope=Client`)**: displays `Total clients` + `Total client assets` count cards, hides all cost cards and `Total cost` columns, renders `Assets by client` table linking to `/clients/:id` and `/assets?clientId=...`.
- **Clients list (`/clients`)**: entering switches scope to `Client`; supports search, active filter, modal create/edit (read-only generated `CLI-n` code, toast with generated code), and confirm-dialog deactivation (surfaces API error if client still has assigned assets).
- **Client detail (`/clients/:id`)**: shows client info card, count tiles, client's assets table, Edit client modal, and `'Add client asset'` button opening `app-asset-form-modal` with the client preselected.
- **Client asset form & detail**: in Client scope, requires Client selector, hides Cost field (defaults to 0), renames Purchase date label to `'Received date'`, generates `CLT-{CODE}-{00001}` tag, and displays Client link (no Cost) on hero card; opening an asset detail page auto-switches scope to match the asset owner.
- **Employee detail Owner column**: `Currently holding` and `Past assets` include both Zest and client assets with an `Owner` badge (`'Zest'` or client name).

## Categories (`/categories`)

- **Initial load**: shows table skeleton, calls `GET /api/categories?page=1&pageSize=20&sortBy=name&sortDirection=asc`; renders rows or empty state (`'No categories found'`).
- **Search input / Status dropdown (`all` | `true` | `false`)**: debounced 300ms on search, immediate on status dropdown, resets `page = 1`, calls `GET /api/categories` with `search` and `isActive`.
- **Pagination (`page`, `pageSize`)**: updates page/pageSize and calls `GET /api/categories`.
- **Load failure**: shows error toast (fallback `'Failed to load categories.'`).
- **Click `New category` -> Create modal**: opens `app-category-form-modal` (`'New category'`), fields empty, `requiresSerialNumber = true`, `isActive = true`.
- **Category modal field builder**: `Add field` adds row; blurring Label auto-suggests camelCase Key if empty; Up/Down moves row; Remove deletes row; changing Type to `'select'` reveals comma-separated options input; duplicate keys or missing select options show inline alert without calling API.
- **Create category submit**: validates required fields (`Name is required.`, `Code is required.`, min 2 chars, max 20 code), calls `POST /api/categories` with trimmed `name`, uppercased `code`, `description || null`, `requiresSerialNumber`, `fieldTemplateJson`; on success shows toast `'Category created successfully.'`, closes modal, reloads `GET /api/categories`.
- **Click `Edit` -> Edit modal**: opens `app-category-form-modal` (`'Edit category'`) pre-populated with category values + fields + `Active` checkbox; on submit calls `PUT /api/categories/{id}`; on success shows toast `'Category updated successfully.'`, closes modal, reloads `GET /api/categories`.
- **Category modal API error**: keeps modal open, shows field errors or top alert (`'Failed to save category.'`), re-enables button.
- **Click `Deactivate` -> Confirm dialog -> Confirm**: opens `ConfirmDialogComponent`; confirming calls `DELETE /api/categories/{id}`, shows toast `message || 'Category deactivated.'`, closes dialog, reloads `GET /api/categories` (or error toast `'Failed to deactivate category.'` keeping loading false).

## Employees (`/employees`, `/employees/:id`)

- **Initial load (`/employees`)**: shows table skeleton, calls `GET /api/employees?page=1&pageSize=20&sortBy=fullname&sortDirection=asc`; renders table or empty state (`'No employees found'`).
- **Search / Department filter / Status dropdown / Clear filters**: search and department debounce 300ms, active filter immediate, reset `page = 1`, call `GET /api/employees` with `search`, `department`, `isActive`.
- **Pagination**: updates `page` / `pageSize` and calls `GET /api/employees`.
- **Row click or `View` button**: navigates to `/employees/{id}`.
- **Click `New employee` -> Create modal**: opens `app-employee-form-modal` (`'New employee'`, subtitle noting auto-generated `EMP-1` code); submitting calls `POST /api/employees` (no `employeeCode` sent); on success shows toast ``Employee ${saved.employeeCode} created``, closes modal, reloads list.
- **Click `Edit` (on list or detail) -> Edit modal**: opens `app-employee-form-modal` (`'Edit employee'`) displaying read-only `employeeCode` + `Active` checkbox; submitting calls `PUT /api/employees/{id}`; on success shows toast `'Employee updated successfully.'`, closes modal, reloads list or detail overview.
- **Employee modal validation/API error**: shows `'This field is required.'`, `'Enter a valid email address.'`, etc., or keeps modal open on error showing server field errors / alert banner (`'Failed to save employee.'`).
- **Click `Deactivate` -> Confirm dialog -> Confirm**: calls `DELETE /api/employees/{id}`; on success closes dialog, shows toast `message || 'Employee deactivated.'`, reloads list; on error (e.g. employee holds active assets) closes dialog and shows error toast (fallback `'Failed to deactivate employee.'`).
- **Employee Detail (`/employees/:id`)**: calls `GET /api/employees/{id}/assets`; renders employee card, total value held, `Currently holding` table (asset links + cost), `Past assets` table (returned dates + damage notes); invalid ID or API error shows red error card with `'Return to employees'` link.

## Assets List (`/assets`)

- **Initial load & URL query-string sync**: reads `isAssigned` (`'true'` -> `assigned` tab, `'false'` -> `unassigned` tab), `search`, `categoryId`, `status`, `condition`, `warrantyExpiringInDays`, `page`, `pageSize`, `sortBy`, `sortDirection` from route `queryParamMap`; loads `GET /api/categories?page=1&pageSize=100&sortBy=name&sortDirection=asc` for dropdown and `GET /api/assets` with filter params.
- **Switching tabs (`All` / `Assigned` / `Unassigned`)**: updates `isAssigned` query param (`replaceUrl: true`), resets `page = 1`, calls `GET /api/assets`.
- **Filters (`search`, `categoryId`, `status`, `condition`, `warrantyExpiringInDays`)**: search and warranty days debounce 300ms; selects apply immediately; all reset `page = 1`, sync URL query params, and call `GET /api/assets`.
- **Sorting (`Asset`, `Name`, `Status`, `Cost` headers)**: toggles `asc`/`desc`, resets `page = 1`, syncs `sortBy` & `sortDirection` to URL, calls `GET /api/assets`.
- **Clear filters button**: resets tabs and all filter controls, preserves sort, updates URL, calls `GET /api/assets`.
- **Pagination**: updates `page` / `pageSize` in URL and calls `GET /api/assets`.
- **Add asset CTA buttons (header & empty state)**: open `app-asset-form-modal` (`'Add asset'`); saving closes modal and reloads `GET /api/assets` keeping current filters/tab/page without navigating away.
- **Add asset modal dirty close**: pressing Esc, clicking backdrop, X, or Cancel when form or image is dirty prompts `Discard changes?` confirm dialog; confirming closes modal, discarding edits; cancelling keeps edits open.
- **Row actions**: clicking row or `View` navigates to `/assets/{id}`; clicking `Edit` (hidden when `status === 'Retired'`) navigates to `/assets/{id}/edit`; thumbnail image loads `{apiBaseUrl}{imagePath}` when present.

## Asset Form (`/assets/new`, `/assets/:id/edit`)

- **Create mode (`/assets/new`) initial load**: calls `GET /api/categories?page=1&pageSize=100&isActive=true&sortBy=name&sortDirection=asc`; defaults `purchaseDate` to today, `cost = 0`, `currentCondition = 'New'`.
- **Category change in create mode**: toggles `Serial number` required star & validator based on `requiresSerialNumber`; rebuilds dynamic `specs` FormGroup (`text`, `number`, `date`, `select`, `boolean`) matching category's `fields`.
- **Edit mode (`/assets/:id/edit`) initial load**: loads active categories + `GET /api/assets/{id}`; if asset is `Retired` shows warning toast `'Retired assets cannot be edited.'` and redirects to `/assets/{id}`; if asset's category is inactive, fetches `GET /api/categories/{categoryId}` so specs still render; disables Category dropdown (`categoryId`); populates form + specs; marks form pristine.
- **Image upload in create mode**: selecting/dropping valid JPG/JPEG/PNG/WebP `<= 2 MB` shows local preview and stores pending `File`; invalid type/size shows inline validation error in `app-image-upload`. Clicking Remove clears local preview.
- **Image upload/replace in edit mode**: selecting/dropping valid image immediately calls `POST /api/assets/{id}/image` (`multipart/form-data`, `file`); on success updates `loadedAsset`, clears local preview, shows toast `'Asset image updated.'`; on failure clears preview and shows error toast (fallback `'Failed to upload image.'`).
- **Image remove in edit mode**: clicking Remove opens confirm dialog (`'Remove asset image'`); confirming calls `DELETE /api/assets/{id}/image`; on success updates `loadedAsset`, shows toast `'Asset image removed.'`; on failure shows error toast (fallback `'Failed to remove image.'`).
- **Form validation**: checks required fields, `cost >= 0.01` (`'Cost must be greater than 0.'`), `warrantyExpiryDate >= purchaseDate` (`'Warranty expiry date cannot be before purchase date.'`), required spec fields.
- **Create submit**: calls `POST /api/assets`; if no pending image -> shows toast ``Asset ${created.assetTag} created.`` and navigates to `/assets/${created.id}`; if pending image -> calls `POST /api/assets/{id}/image` -> on upload success shows ``Asset ${created.assetTag} created with image.`` or on upload failure shows warning toast ``Asset ${created.assetTag} created, but the image upload failed.``, then navigates to `/assets/${created.id}`.
- **Edit submit**: calls `PUT /api/assets/{id}` (including `rowVersion`); on success shows toast `'Asset updated successfully.'` and navigates to `/assets/${updated.id}`.
- **Submit error (400/409 concurrency)**: re-enables submit button, shows `formError` alert and field-level `serverErrors`.
- **Unsaved changes guard (`unsavedChangesGuard`)**: leaving `/assets/new` or `/assets/:id/edit` with dirty unsaved form prompts `window.confirm('You have unsaved changes. Leave this page anyway?')`.

## Asset Detail, Timeline & Lifecycle Modals (`/assets/:id`)

- **Initial load / reload**: clears loading state, calls `GET /api/assets/{id}`, then loads `GET /api/categories/{categoryId}/field-template`, `GET /api/assets/{id}/history?page=1&pageSize=100`, and `GET /api/assets/{id}/assignments?page=1&pageSize=10`. Invalid ID or error shows red card with `'Return to assets'`.
- **Role/status-dependent header buttons**:
  - `Available`: shows `Assign`, `Send to repair`, `Edit`, `Retire`, `Delete`.
  - `Assigned`: shows `Collect`, `Edit`.
  - `UnderRepair`: shows `Mark repaired`, `Edit`, `Retire`.
  - `Retired`: hides `Assign`, `Collect`, `Send to repair`, `Mark repaired`, `Edit`, `Retire`, `Delete`.
- **Hero card & Specs & Current holder**: displays photo (or placeholder), tag/status/condition badges, cost, purchase/warranty + expiry status badge (`Expired` / `Expires today` / `Expires in Xd` / `Xd left`), notes, specs table with template labels, and Current holder card (or `'Not assigned'`).
- **Timeline tab (`Timeline` active by default)**: renders `app-timeline` with quick stat tiles (`In service for`, `Times assigned`, `Utilization`, `Damage reports`), proportional lifecycle bar with hover tooltips, filter chips (`All`, `Assignments`, `Repairs`, `Damage`) with counts, and month-grouped event cards (`Latest`, `Held for`, initials, timestamps).
- **Assignments tab**: switches tab to show asset assignment history table + pagination (`onAssignmentsPageChange`, `onAssignmentsPageSizeChange`).
- **Assign modal (`app-assign-asset-modal`)**: loads `GET /api/employees/dropdown` on init (`SearchableSelectComponent` filters client-side by code/name/dept/email); defaults `assignedOn` to now, `conditionAtIssue` to asset's `currentCondition`; validates non-future `assignedOn`; submitting calls `POST /api/assignments/assign`; on success shows toast `'Asset assigned successfully.'`, closes modal, reloads asset detail + history + assignments.
- **Collect modal (`app-collect-asset-modal`)**: displays current holder + logged-in user (`Collected by`) + live resulting status hint (`'Asset will become Available'` vs `'Asset will move to Under repair'`); checking `Damage or issue found` requires `damageNotes` and auto-switches `New`/`Good` condition to `'MinorDamage'`; validates `returnedOn >= assignedOn`, not future, and damaged != `New`/`Good`; submitting calls `POST /api/assignments/{currentAssignment.id}/return`; on success shows toast `'Asset collected successfully.'`, closes modal, reloads all asset detail data.
- **Send to repair modal (`app-send-to-repair-modal`)**: validates required `reason` (max 500); calls `POST /api/assets/{id}/send-to-repair`; on success shows toast `'Asset sent to repair.'`, closes modal, reloads all asset detail data.
- **Mark repaired modal (`app-mark-repaired-modal`)**: condition select (`New` | `Good`) + optional `notes`; calls `POST /api/assets/{id}/mark-repaired`; on success shows toast `'Asset marked as repaired.'`, closes modal, reloads all asset detail data.
- **Retire modal (`app-retire-asset-modal`)**: shows warning banner + required `reason` (max 500); calls `POST /api/assets/{id}/retire`; on success shows toast `'Asset retired.'`, closes modal, reloads all asset detail data.
- **Delete confirm dialog**: clicking `Delete` -> confirm calls `DELETE /api/assets/{id}`; on success closes dialog, shows toast `message || 'Asset deleted.'`, navigates to `/assets`; on failure closes dialog and shows error toast (fallback `'Failed to delete asset.'`).

## Assignments History (`/assignments`)

- **Initial load**: calls `GET /api/employees/dropdown` (for employee filter `SearchableSelectComponent`) and `GET /api/assignments?page=1&pageSize=20&sortBy=assignedon&sortDirection=desc`.
- **Filters (`search`, `status` [`all`/`active`/`returned`], `employeeId`, `fromDate`, `toDate`, `Clear filters`)**: search debounces 300ms; others apply immediately; resets `page = 1` and calls `GET /api/assignments`.
- **Row navigation & links**: clicking row navigates to `/assets/{assetId}`; clicking employee link navigates to `/employees/{employeeId}`.
- **Pagination**: updates `page` / `pageSize` and calls `GET /api/assignments`.

## Users (`/users`, SuperAdmin Only)

- **Initial load**: calls `GET /api/users?page=1&pageSize=20&sortBy=fullname&sortDirection=asc`; renders user table (`Name`, `Email`, `Role`, `Status`, `Last login`, `Actions`) or empty state (`'No users found'`).
- **Search / Pagination**: search debounces 300ms, resets `page = 1`, calls `GET /api/users`; pagination reloads page.
- **Click `New user` -> Create modal (`app-user-create-modal`)**: validates `fullName`, `email`, `password` (min 8 chars); submits `role: 'Admin'` via `POST /api/users`; on success shows toast `'Admin user created.'`, closes modal, reloads users; on failure keeps modal open with error alert/field errors.
- **Click `Edit` -> Edit modal (`app-user-edit-modal`)**: edits `fullName` + `isActive` (preserves `role`); calls `PUT /api/users/{id}`; on success shows toast `'User updated.'`, closes modal, reloads users; on failure keeps modal open (e.g. last active SuperAdmin error).
- **Click `Reset password` -> Reset modal (`app-user-reset-password-modal`)**: validates `newPassword` (min 8 chars); calls `POST /api/users/{id}/reset-password`; on success shows toast `message || 'Password reset successfully.'`, closes modal.
- **Click `Deactivate` -> Confirm dialog -> Confirm**: calls `DELETE /api/users/{id}`; on success closes dialog, shows toast `message || 'User deactivated.'`, reloads users; on failure closes dialog and shows error toast (fallback `'Failed to deactivate user.'`).
