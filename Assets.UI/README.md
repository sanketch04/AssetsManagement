# AssetTrack UI (`Assets.UI`)

Angular + Tailwind CSS frontend for the Asset Management System.

## Prerequisites

- Node.js 22+ and npm 11+
- Running backend API (`Assets.Api`) on `https://localhost:7149`

## Install & Run

```bash
npm install
npm start
```

The app runs on `http://localhost:4200` (already permitted in the backend CORS settings).

## Production Build

```bash
npm run build
```

## Environment Settings

Configured in `src/environments/environment.ts`:

- `apiBaseUrl`: `https://localhost:7149`
- `currency`: `INR`
- `locale`: `en-IN`

## Seeded Login Credentials

From `Assets.Api/appsettings.json`:

- **SuperAdmin**: `superadmin@gmail.com` / `SuperAdmin@123`
- **Admin**: `admin@gmail.com` / `Sanket@123`
