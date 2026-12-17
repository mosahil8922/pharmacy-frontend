# Pharmacy Management

Angular frontend for the pharmacy management system. Screens use static sample data. There is no API client and no database code yet.

## Run

```bash
npm start
```

Open `http://localhost:4200/`.

## Production build

```bash
npm run build
```

## Layout

- `src/app/core` — app shell, navigation, and shared models used by the shell
- `src/app/shared` — reusable UI (stat card, section card, status badge)
- `src/app/features` — lazy-loaded screens

Dashboard is the only working feature. The other sidebar links open a placeholder. To add a module, create a feature folder with a routes file, a service, and a mock, then register the loader in `src/app/app.routes.ts`.

## Stack

Angular 21, TypeScript, Bootstrap 5, SCSS, and Lucide icons (`@lucide/angular`).
