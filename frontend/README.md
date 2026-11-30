# Frontend

Angular 22 client of Cars Management. See the [main README](../README.md) for the whole project, the screenshots and how to run the full stack.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Development server at http://localhost:4200 (calls the API at the `SERVER` value of `src/environments/environment.development.ts`) |
| `npm run build` | Production build into `dist/` |
| `npx ng test --watch=false --browsers=ChromeHeadless` | Unit tests once, in headless Chrome |
| `npm run lint` | ESLint, including the Angular template accessibility rules |
| `npm run format` / `npm run format:check` | Prettier, write or only check |

## Environments

`src/environments/` holds one file per environment (`environment.ts`, `environment.development.ts`, `environment.prod.ts`). Each one has the API URL (`SERVER`) and the public demo account shown on the login page (`DEMO_ACCOUNT`, which must match `DEMO_USERNAME` and `DEMO_PASSWORD` on the backend). The production build replaces `environment.ts` with `environment.prod.ts`.

## Structure

```text
src/app/
├─ auth/         Guards, HTTP interceptor, login and user services, user screens
├─ components/   Cars, brands, owners, accessories and the layout (login, menu, main content)
├─ models/       TypeScript models
├─ services/     HTTP services
└─ shared/       Form helpers (validation, field errors, table states)
```
