# AssetTrack

AssetTrack is a full-stack asset management system for tracking company and client assets, employees, assignments, repairs, warranties, costs, and operational activity.

The repository contains an Angular 21 client and an ASP.NET Core 10 API backed by SQL Server and Entity Framework Core.

## Features

- Role-based authentication with SuperAdmin and Admin access
- Dashboard with asset counts, costs, charts, warranty alerts, and recent activity
- Company and client asset scopes
- Asset categories with dynamic specification fields
- Asset lifecycle management: available, assigned, under repair, and retired
- Assign and collect workflows with employee assignment history
- Asset repair, damage, retirement, and delete workflows
- Asset image uploads and local static-file storage
- Employee and client management
- SuperAdmin-only user management
- Consistent paged API responses and validation errors
- Swagger/OpenAPI documentation in development

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | Angular 21, TypeScript 5.9, Tailwind CSS 4, NgRx 21 |
| Backend | ASP.NET Core 10, C#, FluentValidation |
| Data | Entity Framework Core 10, SQL Server |
| Authentication | JWT Bearer authentication, BCrypt password hashes |
| API Documentation | Swagger / OpenAPI |
| Charts | Chart.js with ng2-charts |

## Repository Structure

```text
Assets.Api/             ASP.NET Core API, controllers, validators, middleware
Assets.Common/          Shared constants, exceptions, helpers, and API responses
Assets.Domain/          Entities, enums, DTOs, mappings, and interfaces
Assets.Infrastructure/  EF Core DbContext, migrations, repositories, and services
Assets.UI/              Angular client
docs/                   Architecture and frontend regression documentation
AssetsManagement.slnx   Solution entry point
```

For detailed architecture documentation, see:

- [Architecture overview](docs/ARCHITECTURE_OVERVIEW.md)
- [Frontend architecture](docs/FRONTEND_ARCHITECTURE.md)
- [Frontend regression checklist](docs/FRONTEND_REGRESSION_CHECKLIST.md)

## Prerequisites

- .NET 10 SDK
- SQL Server or SQL Server Express
- Node.js 22 or later
- npm 11 or later

## Configuration

The API configuration is in `Assets.Api/appsettings.json`.

Configure these values for your environment:

- `ConnectionStrings:DefaultConnection` - SQL Server connection string
- `Jwt:Issuer` - JWT issuer
- `Jwt:Audience` - JWT audience
- `Jwt:SecretKey` - JWT signing secret
- `Cors:AllowedOrigins` - frontend origins
- `Seed:*` - development seed user names, emails, and passwords

For local development, the default API CORS origin is `http://localhost:4200`.

The default SQL Server connection targets `localhost\SQLEXPRESS`. Override it with an environment variable when needed:

```bash
export ConnectionStrings__DefaultConnection='Server=localhost;Database=AssetsManagement;User Id=<user>;Password=<password>;TrustServerCertificate=True'
export Jwt__SecretKey='<a-long-random-secret>'
```

On Windows, SQL Server Integrated Security can be used instead:

```text
Server=localhost\SQLEXPRESS;Database=AssetsManagement;Trusted_Connection=True;TrustServerCertificate=True;
```

Use .NET user secrets or environment variables for real credentials and signing secrets; do not commit them.

The frontend API base URL is configured in `Assets.UI/src/environments/environment.ts`:

```text
https://localhost:7149
```

## Run the Application

### 1. Restore and run the API

From the repository root:

```bash
dotnet restore AssetsManagement.slnx
dotnet run --project Assets.Api/Assets.Api.csproj --launch-profile https
```

The API runs by default at:

- API: `https://localhost:7149`
- HTTP profile: `http://localhost:5186`
- Swagger UI: `https://localhost:7149/swagger`
- Health check: `https://localhost:7149/health`

In the `Development` environment, startup automatically:

1. Applies pending EF Core migrations.
2. Seeds users, categories, employees, assets, and related sample data when the database is empty.
3. Creates `Assets.Api/wwwroot/uploads/assets` for image storage.

Development seed credentials are read from the `Seed` section in `Assets.Api/appsettings.json`. Change or replace these values before using the application outside local development.

### 2. Install and run the frontend

In a second terminal:

```bash
cd Assets.UI
npm install
npm start
```

Open `http://localhost:4200`.

## Build and Test

Build the complete solution:

```bash
dotnet build AssetsManagement.slnx
```

Build the Angular client:

```bash
cd Assets.UI
npm run build
```

Run Angular tests:

```bash
cd Assets.UI
npm test
```

## API and Data Behavior

- API responses use the shared `ApiResponse<T>` and `PagedResult<T>` models.
- Controllers do not expose database entities directly.
- FluentValidation runs request validation before controller actions.
- Domain and HTTP exceptions are converted to consistent JSON responses by global middleware.
- Asset assignment and collection updates run in database transactions.
- Soft-delete filters prevent inactive records from appearing in normal queries.
- Audit fields are populated from the EF Core save path and current authenticated user context.
- Asset images are stored under `Assets.Api/wwwroot/uploads/assets` and exposed as static files.

## Development Notes

- Keep frontend state changes in NgRx actions, reducers, effects, and selectors.
- API calls belong in typed `Assets.UI/src/app/core/api/*Api` services; effects invoke them.
- Use Angular signals and `OnPush` change detection for component rendering.
- Keep new backend modules aligned with the Common -> Domain -> Infrastructure -> API dependency direction.
- Review [the frontend regression checklist](docs/FRONTEND_REGRESSION_CHECKLIST.md) after UI changes.
