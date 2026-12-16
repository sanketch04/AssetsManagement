# Architecture Overview — Asset Management System (`AssetTrack`)

Full-stack architecture connecting the Angular 21 + NgRx UI (`Assets.UI/`) to the ASP.NET Core 10 + EF Core Web API (`Assets.Api/`, `Assets.Domain/`, `Assets.Infrastructure/`, `Assets.Common/`).

## Feature-to-Layer Mapping

| Feature | Angular Page (`Assets.UI`) | NgRx Slice (`state/`) | API Endpoints (`Assets.Api`) | Controller | Backend Service (`Assets.Infrastructure`) | Repository (`Assets.Infrastructure`) | Entity / Table |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Auth** | `features/auth/pages/login` | `core/state/auth` (root) | `POST /api/auth/login`, `GET /api/auth/me` | `AuthController` | `AuthService`, `JwtTokenGenerator` | `IUserRepository` / `UserRepository` | `User` (`Users`) |
| **Scope** | `layout/shell` switcher & topbar chip | `core/state/scope` (root, `Company` / `Client`) | Scope query parameter (`scope=Company|Client`) on `/dashboard`, `/assets`, `/assignments` | — | — | `AssetQueryExtensions.WhereInScope` | `Assets.ClientId` (`NULL` = Zest, non-null = Client) |
| **Dashboard** | `features/dashboard/pages/dashboard` | `features/dashboard/state` | `GET /api/dashboard/summary?scope=...` | `DashboardController` | `DashboardService` | `IDashboardRepository` / `DashboardRepository` | Grouped queries over `Assets`, `Clients`, `Categories`, `Employees`, `AssetAssignments`, `AssetHistories` |
| **Clients** | `features/clients/pages/clients-list`, `client-detail` | `features/clients/state` | `GET/POST/PUT/DELETE /api/clients`, `GET /api/clients/dropdown` | `ClientsController` | `ClientService` | `IClientRepository` / `ClientRepository`, `IAssetRepository` | `Client` (`Clients`), `Asset` (`Assets`) |
| **Categories** | `features/categories/pages/categories` | `features/categories/state` | `GET/POST/PUT/DELETE /api/categories`, `GET /api/categories/{id}/field-template` | `CategoriesController` | `CategoryService` | `ICategoryRepository` / `CategoryRepository` | `Category` (`Categories`) |
| **Employees** | `features/employees/pages/employees-list`, `employee-detail` | `features/employees/state` | `GET/POST/PUT/DELETE /api/employees`, `GET /api/employees/dropdown`, `GET /api/employees/search?q=`, `GET /api/employees/{id}/assets` | `EmployeesController` | `EmployeeService` | `IEmployeeRepository` / `EmployeeRepository` | `Employee` (`Employees`) |
| **Assets** | `features/assets/pages/assets-list`, `asset-form`, `asset-detail` | `features/assets/state` | `GET/POST/PUT/DELETE /api/assets`, `POST /api/assets/{id}/retire`, `send-to-repair`, `mark-repaired`, `POST/DELETE /api/assets/{id}/image`, `GET /api/assets/{id}/history`, `/assignments` | `AssetsController` | `AssetService`, `AssetSpecValidator`, `LocalImageStorageService` | `IAssetRepository`, `ICategoryRepository`, `IAssignmentRepository`, `IAssetHistoryRepository` | `Asset` (`Assets`), `AssetHistory` (`AssetHistories`), `AssetAssignment` (`AssetAssignments`) |
| **Assignments** | `features/assignments/pages/assignments` + Assign/Collect dialogs | `features/assignments/state` | `GET /api/assignments`, `POST /api/assignments/assign`, `POST /api/assignments/{id}/return` | `AssignmentsController` | `AssignmentService` | `IAssignmentRepository`, `IAssetRepository`, `IEmployeeRepository`, `IAssetHistoryRepository` | `AssetAssignment` (`AssetAssignments`), `Asset` (`Assets`), `AssetHistory` (`AssetHistories`) |
| **Users** (SuperAdmin) | `features/users/pages/users` | `features/users/state` | `GET/POST/PUT/DELETE /api/users`, `POST /api/users/{id}/reset-password` | `UsersController` | `UserService` | `IUserRepository` / `UserRepository` | `User` (`Users`) |

---

## Backend Solution Structure

Dependency flow: `Assets.Common` <- `Assets.Domain` <- `Assets.Infrastructure` <- `Assets.Api`

- **`Assets.Common`** (no project dependencies)
  - `Constants/`: shared constants (`RoleNames`, `AppMessages`, `ClaimTypesCustom`, `ConfigSectionNames`).
  - `Exceptions/`: domain exception hierarchy (`NotFoundException` -> 404, `BusinessRuleException` -> 400, `ConflictException` -> 409, `ForbiddenOperationException` -> 403).
  - `Responses/`: unified wrappers `ApiResponse<T>`, `PagedResult<T>`, and `PagedRequest`.
  - `Helpers/`: `IClock` and `SystemClock` for deterministic UTC time handling.

- **`Assets.Domain`** (depends on `Assets.Common`)
  - `Entities/`: EF Core domain models (`BaseEntity`, `User`, `Employee`, `Client`, `Category`, `Asset`, `AssetAssignment`, `AssetHistory`).
  - `Enums/`: `UserRole`, `AssetStatus`, `AssetCondition`, `AssetHistoryEventType`, `AssetScope`.
  - `Interfaces/`: contracts for repositories (`IGenericRepository<T>`, module repositories including `IClientRepository`, `IUnitOfWork`) and services (`IAuthService`, `IAssetService`, `IAssignmentService`, `ICategoryService`, `IClientService`, `IEmployeeService`, `IDashboardService`, `IUserService`, `IImageStorageService`, `IJwtTokenGenerator`, `ICurrentUserService`).
  - `Dtos/`: request/response contracts grouped per module (controllers never expose entities).
  - `Mappings/`: AutoMapper 14 profiles (`AssetProfile`, `AssignmentProfile`, `CategoryProfile`, `ClientProfile`, `EmployeeProfile`, `UserProfile`).

- **`Assets.Infrastructure`** (depends on `Assets.Domain`, `Assets.Common`)
  - `Data/`: `AssetsDbContext` (audit field interceptor logic on `SaveChanges`, global soft-delete filters, Fluent API) and `AssetsModelRelationships` (indexes, filtered unique constraint on active `AssetAssignment`, delete behaviors), plus `Data/Seed/DbSeeder.cs` and EF `Migrations/`.
  - `Repositories/`: `GenericRepository<T>`, specialized query repositories with `AsNoTracking()` projections and grouped dashboard SQL queries (`DashboardRepository`), and `UnitOfWork` (wrapping explicit EF transactions via `ExecuteInTransactionAsync`).
  - `Services/`: all business rule enforcement, asset tag/employee code retry generation, spec JSON validation (`AssetSpecValidator`), transactional assign/collect updates + append-only history logging, SuperAdmin-only guards, and BCrypt + JWT issuance.
  - `DependencyInjection.cs`: `AddInfrastructure(...)` wiring EF Core SQL Server, repositories, services, options, and clock.

- **`Assets.Api`** (depends on `Assets.Infrastructure`, `Assets.Domain`, `Assets.Common`)
  - `Controllers/`: thin `[ApiController]` endpoints protected by `[Authorize]` and role policies returning `ApiResponse<T>`.
  - `Validators/` + `Filters/`: FluentValidation request validators enforced by `ValidationActionFilter`.
  - `Middleware/`: `GlobalExceptionMiddleware` mapping domain/validation exceptions into consistent JSON error responses.
  - `Extensions/`: modular registration for JWT Bearer authentication (`AuthenticationExtensions`), CORS (`CorsExtensions`), and Swagger (`SwaggerExtensions`).
  - `Services/`: `CurrentUserService` (reads user ID & role claims from JWT) and `LocalImageStorageService` (writes GUID-named asset images under `wwwroot/uploads/assets/`).
  - `Program.cs`: minimal host setup including static file serving (`UseStaticFiles`), exception middleware, `/health` endpoint, and development database seeding.

---

## End-to-End Trace: Assigning an Asset

Following a single operation from button click in Angular down to SQL Server and back to the UI:

1. **User Interaction (`AssetDetailComponent` & `AssignAssetModalComponent`):**
   - On `/assets/:id`, the user clicks **Assign**, opening `<app-assign-asset-modal>`. On component init, `AssignAssetModalComponent` has dispatched `AssignmentsActions.loadEmployeeDropdown({ notifyOnError: true })`, populating `SearchableSelectComponent` via `GET /api/employees/dropdown`.
   - The user selects an active employee, picks date/condition/remarks, and submits. `AssignAssetModalComponent` validates inputs locally and dispatches `AssignmentsActions.assignAsset({ request })`.
2. **NgRx Effect (`AssignmentsEffects.assignAsset$`):**
   - Intercepts `AssignmentsActions.assignAsset` with `exhaustMap` (ignoring duplicate clicks while pending) and invokes `AssignmentsApi.assign(request)`.
3. **HTTP Request & Auth (`AssignmentsApi` -> `authInterceptor` -> ASP.NET Core Pipeline):**
   - `AssignmentsApi` sends `POST {apiBaseUrl}/api/assignments/assign` with JSON `{ assetId, employeeId, assignedOn, conditionAtIssue, remarks }`.
   - `authInterceptor` attaches `Authorization: Bearer <token>`.
   - On the server, JWT authentication populates `CurrentUserService`, `[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]` permits Admin/SuperAdmin, and `ValidationActionFilter` runs `AssignAssetValidator`.
4. **Controller & Service (`AssignmentsController.AssignAsync` -> `AssignmentService.AssignAsync`):**
   - Controller forwards the validated DTO to `IAssignmentService.AssignAsync`.
   - `AssignmentService` checks business rules: asset exists and has `Status == AssetStatus.Available` with no active assignment, employee exists and `IsActive`, and `AssignedOn` is not in the future. Actor user ID and name are read strictly from `ICurrentUserService` (JWT claims), never from the request body.
5. **Transaction & Persistence (`UnitOfWork.ExecuteInTransactionAsync` -> SQL Server):**
   - Inside one database transaction, EF Core inserts the new `AssetAssignment` row (`ReturnedOn = null`), updates `Asset.Status = AssetStatus.Assigned` + `CurrentCondition`, and inserts an append-only `AssetHistory` row (`EventType = Assigned`, description `"Assigned to X by Y"`).
   - `AssetsDbContext` automatically populates `CreatedOn` / `CreatedByUserId` / `ModifiedOn` / `ModifiedByUserId` on `SaveChangesAsync`. SQL Server's filtered unique index on `AssetAssignments (AssetId) WHERE ReturnedOn IS NULL` guarantees concurrency safety.
6. **HTTP Response -> NgRx Reducer -> UI Refresh:**
   - `AssignmentsController` returns HTTP `201 Created` wrapping `ApiResponse<AssetAssignmentDto>`.
   - `AssignmentsApi` unwraps `res.data`.
   - `AssignmentsEffects` triggers `ToastService.success('Asset assigned successfully.')` and dispatches `AssignmentsActions.assignAssetSuccess({ assignment })`.
   - `assignmentsFeature` sets `operationStatus = 'succeeded'`.
   - `AssignAssetModalComponent` reacts via `effect()`, resets `operationStatus` to `'idle'`, closes the modal, and notifies `AssetDetailComponent`, which dispatches `AssetsActions.loadAssetDetail` + `loadAssetAssignments` to render the updated `Assigned` badge, `Current holder` card, and timeline event.
