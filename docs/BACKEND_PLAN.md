# Backend Implementation Plan — IT & Company Asset Management System

## 1. Inspection Findings & Conflicts with Existing Code

1. **Project Naming (`Assets.Infrastructure` vs `Assets.Infracture`)**
   - On disk, the existing project folder and file are spelled **`Assets.Infrastructure/Assets.Infrastructure.csproj`** (not `Assets.Infracture`).
   - Per your instruction (*"Follow what already exists. Do not rename them."*), the plan keeps the existing **`Assets.Infrastructure`** name as-is.
2. **Solution File (`AssetsManagement.slnx`)**
   - `AssetsManagement.slnx` currently contains only `<Solution />` with no projects registered, and none of the four `.csproj` files have `<ProjectReference>` links yet.
   - Phase 1 will register all projects in `AssetsManagement.slnx` and wire the reference chain:
     `Assets.Common` ← `Assets.Domain` ← `Assets.Infrastructure` ← `Assets.Api`.
3. **Existing Template Files & Config**
   - `Assets.Api` targets `net10.0` with `Nullable=enable` and `ImplicitUsings=enable` across all four projects.
   - `Assets.Api/appsettings.json` already contains a SQL Server connection string (`Server=localhost\SQLEXPRESS;Database=AssetsManagement;Trusted_Connection=True;TrustServerCertificate=True;`). We will preserve `ConnectionStrings:DefaultConnection` (with a clear placeholder/local SQLEXPRESS value as you configure it) and add `Jwt`, `Cors`, and `Seed` sections.
   - Template `WeatherForecast.cs` and `Controllers/WeatherForecastController.cs` will be removed when adding the real controllers.
4. **AutoMapper Version & Licensing (Decision Needed)**
   - **AutoMapper 14.0.0** (MIT license, free, no license key required) targets `net8.0`, runs cleanly on `.NET 10`, includes built-in DI (`AddAutoMapper`), and is already present in your local NuGet cache.
   - **AutoMapper 15+ (e.g. 16.2.0)** requires either an **RPL-1.5** open-source reciprocal license or a **paid commercial license key** (`LicenseKey` configuration).
   - **Planned choice**: Use **AutoMapper `14.0.0`** (MIT, no license key). Please confirm if you want `14.0.0` or if you have a commercial key for `16.x`.
5. **OpenAPI / Swagger UI Choice**
   - `Assets.Api` currently has `Microsoft.AspNetCore.OpenApi` (`10.0.16`).
   - **Planned choice**: Add **Swashbuckle.AspNetCore `10.2.3`** (natively targets `net10.0`, MIT-licensed, cached locally) to serve Swagger UI at `/swagger` with a standard JWT **Authorize** Bearer button. (Alternatively, we can use `Scalar.AspNetCore` over the existing `Microsoft.AspNetCore.OpenApi` if you prefer Scalar.)
6. **Optional Features & Assumptions**
   - **Login rate-limiting / lockout**: Skipped in the prototype to keep testing/demo flows predictable; can be added later with ASP.NET Core's built-in `AddRateLimiter` middleware without schema changes.
   - **Unit tests**: Will add an xUnit project (`Assets.Tests`) in Phase 8 covering core business rules (assign, return/damage, user-role restrictions) if time/scope permits.
   - **Enum storage**: Stored as `string` in SQL Server (via EF Core `.HasConversion<string>()` with max lengths) for readability in database queries and migrations, and serialized as strings in JSON API responses.
   - **Soft delete & `AssetHistory`**: `BaseEntity` includes `IsDeleted` with EF Core global query filters on soft-deletable entities (`User`, `Employee`, `Category`, `Asset`, `AssetAssignment`). `AssetHistory` is append-only (does not use soft delete; only Add and Read are exposed).

---

## 2. Final Folder Tree per Project

```text
AssetsManagement.slnx
docs/
  BACKEND_PLAN.md
  api-walkthrough.http

Assets.Common/
  Assets.Common.csproj
  Constants/
    AppMessages.cs
    AssetTagPrefixes.cs
    ClaimTypesCustom.cs
    PaginationDefaults.cs
    RoleNames.cs
    ValidationMessages.cs
  Exceptions/
    BusinessRuleException.cs
    ConflictException.cs
    ForbiddenOperationException.cs
    NotFoundException.cs
  Helpers/
    IClock.cs
    SystemClock.cs
  Responses/
    ApiResponse.cs
    PagedRequest.cs
    PagedResult.cs

Assets.Domain/
  Assets.Domain.csproj              (references Assets.Common, AutoMapper 14.0.0)
  Dtos/
    Assets/
      AssetDetailDto.cs
      AssetFilterRequest.cs
      AssetListDto.cs
      AssetRepairRequestDto.cs
      AssetRetireRequestDto.cs
      CreateAssetDto.cs
      UpdateAssetDto.cs
    Assignments/
      AssignAssetDto.cs
      AssetAssignmentDto.cs
      AssignmentFilterRequest.cs
      ReturnAssetDto.cs
    Auth/
      AuthResponseDto.cs
      CurrentUserDto.cs
      LoginRequestDto.cs
    Categories/
      CategoryDto.cs
      CategoryFieldDefinitionDto.cs
      CreateCategoryDto.cs
      UpdateCategoryDto.cs
    Dashboard/
      DashboardSummaryDto.cs
    Employees/
      CreateEmployeeDto.cs
      EmployeeAssetOverviewDto.cs
      EmployeeDto.cs
      EmployeeLookupDto.cs
      UpdateEmployeeDto.cs
    History/
      AssetHistoryDto.cs
    Users/
      CreateUserDto.cs
      ResetPasswordDto.cs
      UpdateUserDto.cs
      UserDto.cs
  Entities/
    Asset.cs
    AssetAssignment.cs
    AssetHistory.cs
    BaseEntity.cs
    Category.cs
    Employee.cs
    User.cs
  Enums/
    AssetCondition.cs
    AssetHistoryEventType.cs
    AssetStatus.cs
    UserRole.cs
  Interfaces/
    Repositories/
      IAssetHistoryRepository.cs
      IAssetRepository.cs
      IAssignmentRepository.cs
      ICategoryRepository.cs
      IDashboardRepository.cs
      IEmployeeRepository.cs
      IGenericRepository.cs
      IUnitOfWork.cs
      IUserRepository.cs
    Services/
      IAssetService.cs
      IAssignmentService.cs
      IAuthService.cs
      ICategoryService.cs
      ICurrentUserService.cs
      IDashboardService.cs
      IEmployeeService.cs
      IJwtTokenGenerator.cs
      IUserService.cs
  Mappings/
    AssetProfile.cs
    AssignmentProfile.cs
    CategoryProfile.cs
    EmployeeProfile.cs
    HistoryProfile.cs
    UserProfile.cs

Assets.Infrastructure/
  Assets.Infrastructure.csproj      (references Assets.Domain, EF Core 10 SqlServer/Design, BCrypt.Net-Next, Microsoft.IdentityModel.Tokens / System.IdentityModel.Tokens.Jwt)
  Data/
    AssetsDbContext.cs
    Configurations/
      AssetAssignmentConfiguration.cs
      AssetConfiguration.cs
      AssetHistoryConfiguration.cs
      CategoryConfiguration.cs
      EmployeeConfiguration.cs
      UserConfiguration.cs
    Seed/
      DbSeeder.cs
  Migrations/
    <InitialMigration>.cs
  Repositories/
    AssetHistoryRepository.cs
    AssetRepository.cs
    AssignmentRepository.cs
    CategoryRepository.cs
    DashboardRepository.cs
    EmployeeRepository.cs
    GenericRepository.cs
    UnitOfWork.cs
    UserRepository.cs
  Services/
    AssetService.cs
    AssignmentService.cs
    AuthService.cs
    CategoryService.cs
    DashboardService.cs
    EmployeeService.cs
    JwtTokenGenerator.cs
    UserService.cs
  DependencyInjection.cs

Assets.Api/
  Assets.Api.csproj                 (references Assets.Infrastructure, FluentValidation.DependencyInjectionExtensions, Swashbuckle.AspNetCore, JwtBearer)
  Controllers/
    AssetsController.cs
    AssignmentsController.cs
    AuthController.cs
    CategoriesController.cs
    DashboardController.cs
    EmployeesController.cs
    UsersController.cs
  Extensions/
    AuthenticationExtensions.cs
    CorsExtensions.cs
    SwaggerExtensions.cs
  Middleware/
    GlobalExceptionMiddleware.cs
  Services/
    CurrentUserService.cs
  Validators/
    Assets/ (Create, Update, Retire, Repair validators)
    Assignments/ (Assign, Return validators)
    Auth/ (Login validator)
    Categories/ (Create, Update, FieldDefinition validators)
    Employees/ (Create, Update validators)
    Users/ (Create, Update, ResetPassword validators)
  Program.cs
  appsettings.json
  appsettings.Development.json

Assets.Tests/                       (optional xUnit project for core business rules)
  Assets.Tests.csproj
  Services/
    AssignmentServiceTests.cs
    UserServiceTests.cs
```

---

## 3. Domain Entities & Key Database Constraints

| Entity | Base / Audit | Key Properties | Indexes & Constraints |
| :--- | :--- | :--- | :--- |
| `BaseEntity` | — | `Id` (int PK), `CreatedOn`, `CreatedByUserId`, `ModifiedOn`, `ModifiedByUserId`, `IsDeleted` | Global query filter `!IsDeleted` on inheriting entities |
| `User` | `BaseEntity` | `FullName`, `Email`, `PasswordHash`, `Role` (`UserRole`), `IsActive`, `LastLoginOn` | Unique index on `Email` (`WHERE IsDeleted = 0`) |
| `Employee` | `BaseEntity` | `EmployeeCode`, `FullName`, `Email`, `Phone`, `Department`, `Designation`, `IsActive` | Unique indexes on `EmployeeCode` and `Email` (`WHERE IsDeleted = 0`) |
| `Category` | `BaseEntity` | `Name`, `Code`, `Description`, `RequiresSerialNumber`, `FieldTemplateJson`, `IsActive` | Unique indexes on `Name` and `Code` (`WHERE IsDeleted = 0`) |
| `Asset` | `BaseEntity` | `AssetTag`, `SerialNumber?`, `Name`, `Brand`, `Model`, `CategoryId` (FK), `PurchaseDate`, `Cost` (`decimal(18,2)`), `WarrantyExpiryDate?`, `Location`, `Status` (`AssetStatus`), `CurrentCondition` (`AssetCondition`), `SpecsJson`, `Notes?`, `RowVersion` (`byte[]`, concurrency token) | Unique index on `AssetTag`; filtered unique index on `SerialNumber` (`WHERE SerialNumber IS NOT NULL AND IsDeleted = 0`) |
| `AssetAssignment` | `BaseEntity` | `AssetId` (FK), `EmployeeId` (FK), `AssignedByUserId` (FK), `AssignedOn`, `ConditionAtIssue`, `IssueRemarks?`, `ReturnedOn?`, `CollectedByUserId?` (FK), `ConditionAtReturn?`, `HasDamage`, `DamageNotes?`, `ReturnRemarks?`, computed `IsActive => ReturnedOn == null` | Index `(AssetId, ReturnedOn)`; **filtered unique index on `AssetId` (`WHERE ReturnedOn IS NULL AND IsDeleted = 0`)** enforcing at most one active assignment per asset |
| `AssetHistory` | Append-only (no `BaseEntity` soft-delete/modify) | `Id`, `AssetId` (FK), `EventType` (`AssetHistoryEventType`), `Description`, `EmployeeId?` (FK), `AssignmentId?` (FK), `PerformedByUserId` (FK), `EventOn` | Composite index `(AssetId, EventOn DESC)`. Repository exposes Add & Read only. |

**Concurrency-safe Asset Tag Generation**:
- Generated inside `AssetService` using the category's `Code` (e.g., `AST-LAP-00001`), querying the highest existing numeric suffix for that prefix (including soft-deleted rows via `IgnoreQueryFilters()` so tags are never reused), and using a retry/transaction guard against unique constraint collision (`AssetTag` unique index) on concurrent inserts.

---

## 4. API Endpoint List

All routes are prefixed with `/api` (except `/health`) and return `ApiResponse<T>` (with `PagedResult<T>` for lists).

| Group | Method & Route | Purpose | Access |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /health` | ASP.NET Core HealthChecks endpoint | Anonymous |
| **Auth** | `POST /api/auth/login` | Authenticate user, update `LastLoginOn`, return JWT + user info | Anonymous |
| | `GET /api/auth/me` | Get logged-in user profile from JWT/DB | SuperAdmin, Admin |
| **Dashboard** | `GET /api/dashboard/summary` | Grouped KPI totals, category/status charts, warranty alerts, top departments, recent activity | SuperAdmin, Admin |
| **Categories** | `GET /api/categories` | Paged list of categories (search, active filter) | SuperAdmin, Admin |
| | `GET /api/categories/{id}` | Category details | SuperAdmin, Admin |
| | `GET /api/categories/{id}/field-template` | Parsed dynamic spec field definitions for a category | SuperAdmin, Admin |
| | `POST /api/categories` | Create category with field template JSON | SuperAdmin, Admin |
| | `PUT /api/categories/{id}` | Update category details & field template | SuperAdmin, Admin |
| | `DELETE /api/categories/{id}` | Deactivate category (`IsActive = false`) | SuperAdmin, Admin |
| **Employees** | `GET /api/employees` | Paged list of employees (search, department, active filter) | SuperAdmin, Admin |
| | `GET /api/employees/search?q=` | Top 10 active employees matching name, code, or email | SuperAdmin, Admin |
| | `GET /api/employees/{id}` | Employee details | SuperAdmin, Admin |
| | `GET /api/employees/{id}/assets` | Currently held + past assets for employee | SuperAdmin, Admin |
| | `POST /api/employees` | Create employee | SuperAdmin, Admin |
| | `PUT /api/employees/{id}` | Update employee (cannot deactivate while holding active assets) | SuperAdmin, Admin |
| | `DELETE /api/employees/{id}` | Deactivate / soft-delete employee (blocked if holding active assets) | SuperAdmin, Admin |
| **Assets** | `GET /api/assets` | Paged list with filters (`categoryId`, `status`, `condition`, `search`, `warrantyExpiringInDays`, `assignedEmployeeId`) | SuperAdmin, Admin |
| | `GET /api/assets/{id}` | Full asset detail including current holder & parsed specs | SuperAdmin, Admin |
| | `POST /api/assets` | Create asset (auto-tag, serial uniqueness/requirement, spec template validation, history log) | SuperAdmin, Admin |
| | `PUT /api/assets/{id}` | Update asset (blocked if Retired; category locked if assignment history exists; history log) | SuperAdmin, Admin |
| | `DELETE /api/assets/{id}` | Soft delete asset (blocked if Assigned) | SuperAdmin, Admin |
| | `POST /api/assets/{id}/retire` | Retire asset (blocked if Assigned; history log) | SuperAdmin, Admin |
| | `POST /api/assets/{id}/send-to-repair` | Available → UnderRepair with reason + history log | SuperAdmin, Admin |
| | `POST /api/assets/{id}/mark-repaired` | UnderRepair → Available with condition + history log | SuperAdmin, Admin |
| | `GET /api/assets/{id}/history` | Paged or full timeline, newest first | SuperAdmin, Admin |
| | `GET /api/assets/{id}/assignments` | Assignment cycles for the asset (paged) | SuperAdmin, Admin |
| **Assignments** | `GET /api/assignments` | Paged list (active/returned, employeeId, assetId, date range) | SuperAdmin, Admin |
| | `POST /api/assignments/assign` | Issue Available asset to active Employee (single transaction + history) | SuperAdmin, Admin |
| | `POST /api/assignments/{id}/return` | Collect active assignment, handle damage/repair status (single transaction + history) | SuperAdmin, Admin |
| **Users** | `GET /api/users` | Paged list of system users | **SuperAdmin only** |
| | `GET /api/users/{id}` | Get user details | **SuperAdmin only** |
| | `POST /api/users` | Create Admin user (cannot create SuperAdmin) | **SuperAdmin only** |
| | `PUT /api/users/{id}` | Update Admin user (protects last active SuperAdmin) | **SuperAdmin only** |
| | `DELETE /api/users/{id}` | Deactivate/soft-delete user (protects last active SuperAdmin) | **SuperAdmin only** |
| | `POST /api/users/{id}/reset-password` | Reset user password | **SuperAdmin only** |

*(Note: `[Authorize(Roles = RoleNames.SuperAdmin)]` + explicit `ICurrentUserService` checks inside `UserService` ensure Admin always receives `403 Forbidden` on any Users operation, including self-edit.)*

---

## 5. Build Phases (Build & Verify After Each)

1. **Phase 1 — Foundation**: Configure `.slnx` and project references; implement `Assets.Common` (constants, custom exceptions, responses, `IClock`), `Assets.Domain` (entities, enums, repository/service interfaces, base DTOs), `AssetsDbContext` (audit interceptor/`SaveChanges` override, global query filters), Fluent API entity configurations, and create the initial EF Core migration.
2. **Phase 2 — Repositories, UoW, DI & Seed**: Implement `GenericRepository<T>`, module repositories, `UnitOfWork`, `AddInfrastructure`, and idempotent `DbSeeder` (1 SuperAdmin from config, 1 Admin, 14 categories with field templates, 20 employees, 30 realistic assets with matching assignments/history).
3. **Phase 3 — Auth & Users**: Implement `JwtTokenGenerator`, `CurrentUserService`, `AuthService`, `UserService` (enforcing SuperAdmin-only rules, last-SuperAdmin guard, no SuperAdmin creation via API, inactive login rejection), `AuthController`, `UsersController`.
4. **Phase 4 — Categories & Employees**: Implement `CategoryService` (including `FieldTemplateJson` parsing/validation), `EmployeeService` (unique code/email, autocomplete search, active-asset deactivation guard), AutoMapper profiles, and controllers.
5. **Phase 5 — Assets**: Implement `AssetService` (concurrent-safe tag generation, serial checks, JSON spec validation against category template, edit/category/retire/delete guards, repair transitions, history logging) and `AssetsController`.
6. **Phase 6 — Assignments**: Implement `AssignmentService` (`AssignAsync` and `ReturnAsync` in a single `UnitOfWork` transaction, `ReturnedOn >= AssignedOn`, `HasDamage` rules, status/condition updates, `Assigned`/`Collected`/`DamageReported` history entries) and `AssignmentsController`.
7. **Phase 7 — Dashboard**: Implement grouped SQL/EF Core queries in `DashboardRepository`, `DashboardService`, and `DashboardController` (`GET /api/dashboard/summary`).
8. **Phase 8 — Production Polish & Walkthrough**: Add `GlobalExceptionMiddleware`, FluentValidation validators for all request DTOs (with automatic validation filter/pipeline), JWT/Swagger/CORS extensions, `/health` endpoint, `docs/api-walkthrough.http`, optional xUnit rule tests, and final review against Sections 3 and 5.
