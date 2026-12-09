<!-- markdownlint-disable MD033 MD034 MD036 MD060 -->
<h1 align="center">Cars Management</h1>

<p align="center">
  Manage cars, brands, owners and accessories, with login and roles.<br>
  A full-stack portfolio project built with Spring Boot, Angular and PostgreSQL.
</p>

<p align="center">
  <a href="https://cars-management-drab.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-2ea44f"></a>
  <a href="https://github.com/pitercoding/cars-management/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/pitercoding/cars-management/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">
  <img alt="Java 21" src="https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white">
  <img alt="Spring Boot" src="https://img.shields.io/badge/Spring_Boot-4-6DB33F?logo=springboot&logoColor=white">
  <img alt="Spring Security" src="https://img.shields.io/badge/Spring_Security-JWT-6DB33F?logo=springsecurity&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white">
  <img alt="Flyway" src="https://img.shields.io/badge/Flyway-CC0200?logo=flyway&logoColor=white">
  <img alt="Angular" src="https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white">
  <img alt="GitHub Actions" src="https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white">
  <img alt="Render" src="https://img.shields.io/badge/Render-46E3B7?logo=render&logoColor=black">
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white">
  <img alt="Neon" src="https://img.shields.io/badge/Neon-00E599?logo=neon&logoColor=black">
</p>

---

## What is Cars Management?

Cars Management is a web application for a small car registry. You can create, edit and delete **cars, brands, owners and accessories**, link them together (a car has a brand, an optional owner and any number of accessories), and manage the **users** who can sign in. Administrators manage users; every signed-in user manages the car data.

It was built to show how I design and ship a complete application: a secured REST API with validation and a versioned database, a responsive Angular client, automated tests, CI and a live deployment on free plans.

## Try it online

| | Link |
|---|---|
| **App** | https://cars-management-drab.vercel.app |
| **API documentation (Swagger)** | https://cars-management-co0d.onrender.com/swagger-ui.html |
| **API health check** | https://cars-management-co0d.onrender.com/health |

**Demo account:** open the app and press **Use demo account** on the login page, or type the credentials yourself:

| Username | Password |
|---|---|
| `demo` | `demo-access-2026` |

**Good to know before you open it**

- **The first request can take up to 2 minutes.** The backend runs on a free plan that sleeps after about 15 minutes without traffic. The login page shows a "Waking up the server" notice while it starts, and wakes the server up while you type. After that it responds in milliseconds.
- **The demo account is shared.** Everyone who uses it sees and changes the same data, and its password cannot be changed. It has the standard role, so it can manage cars, brands, owners and accessories but not users. All data is fictional, so please do not enter personal information.

## Screenshots

| Login | Cars list, paginated |
|---|---|
| ![Login page with the demo account filled in](docs/screenshots/login.png) | ![Cars list showing the first of three pages](docs/screenshots/cars-list.png) |

| Car details | Car form |
|---|---|
| ![A car expanded to show its owner and accessories](docs/screenshots/car-details.png) | ![Form to edit a car](docs/screenshots/car-form.png) |

| Brands | Owners |
|---|---|
| ![Brands list, page 1 of 2](docs/screenshots/brands-list.png) | ![Owners list, page 1 of 2](docs/screenshots/owners-list.png) |

| Users (admin only) | API documentation (Swagger UI) |
|---|---|
| ![Users list, visible to administrators](docs/screenshots/users-list.png) | ![Swagger UI of the API](docs/screenshots/api-docs.png) |

| On a phone: list | On a phone: menu |
|---|---|
| ![Cars list on a phone](docs/screenshots/mobile-cars.png) | ![Navigation menu on a phone](docs/screenshots/mobile-menu.png) |

## Features

**For the user**

- Sign in with a username and password. The session expires after one hour.
- Create, edit and delete cars, brands, owners and accessories.
- A car has a brand, an optional owner and any number of accessories. The list expands to show the owner and the accessories of each car.
- Administrators also create, edit and delete users and choose their role.
- Every user can change their own password.
- Clear feedback: loading and empty states, field-level validation messages, readable error dialogs, and a notice when the server is waking up.
- Every list is paginated (10 per page) with Previous and Next buttons and a total count.
- Responsive layout that works on phones, tablets and desktops. On a phone the cars table keeps the name, the brand and large action buttons on screen, and moves the model and the year into the details.
- Accessibility basics: a skip link, labelled forms and tables, keyboard-friendly controls and page titles that change with each screen.

**For the engineer**

- REST API built around request and response DTOs, with Bean Validation and a single JSON error format (400, 401, 403, 404, 405, 409, 415, 429, 500), including the errors raised by the framework itself (bad parameter types, unreadable JSON, unknown routes).
- Authentication with JWT and BCrypt; role-based access (`ADMIN` and `STANDARD_USER`) enforced on the server and mirrored in the UI.
- Brute-force protection: after 5 failed logins in a minute, the client address is answered with `429` and a `Retry-After` header.
- Optional server-side pagination (`?page=&size=`) on the cars, brands, owners, accessories and users listings, ordered by id, with the page size limited to 100.
- Versioned database schema with Flyway; Hibernate only validates it.
- Queries tuned against the N+1 problem, covered by a test that counts the SQL statements.
- Interactive API documentation (OpenAPI / Swagger UI) that describes every operation, its parameters and its error responses.
- Security response headers on the frontend (`nosniff`, frame denial, referrer and permissions policies), and `noindex` so the demo stays out of search results.
- 111 backend tests (unit and integration tests against a real PostgreSQL) and 187 frontend tests.
- GitHub Actions CI with lint, format check, build and tests, and Dependabot for weekly dependency updates. The `main` branch is protected: changes arrive through pull requests with passing checks.
- Docker images for the backend and frontend, and Docker Compose to run the whole stack locally with one command.

## Business rules

- Roles: `ADMIN` manages users and everything else; `STANDARD_USER` manages cars, brands, owners and accessories.
- A new user gets one of the two roles only; any other value is rejected.
- Passwords have 4 to 72 characters and are stored hashed (BCrypt). Changing your own password requires the current one.
- Failed logins are counted per client address: the sixth attempt within 60 seconds is refused with `429`, and a successful login clears the count.
- The demo account is created only when `DEMO_PASSWORD` is set, always with the standard role, and the API refuses to change its password.
- A car has exactly one brand, at most one owner and any number of accessories. An owner can have at most one car.
- A car that still has an owner or accessories cannot be deleted (the API answers `400` and the screen explains why). A brand, owner or accessory that is still used by a car cannot be deleted either (`409`).
- The form accepts manufacture years from 1886 up to the current year, and the API refuses a Jeep Compass older than 2006.
- Brand tax IDs, owner driver's licenses, accessory names and usernames are unique.

## Architecture

```mermaid
flowchart LR
    User([Browser]) -->|HTTPS| Web["Angular app<br/>(Vercel)"]
    Web -->|REST / JSON + JWT| Api["Spring Boot API<br/>(Render, Docker)"]
    Api -->|JDBC + SSL| Db[("PostgreSQL<br/>(Neon)")]
```

- **Frontend:** Angular standalone components with lazy-loaded routes. Functional route guards (`authGuard`, `adminGuard`, `loginGuard`) protect the screens, and an HTTP interceptor adds the token to API requests and turns network and gateway errors into readable messages.
- **Backend:** layered Spring Boot application: `controller` (REST), `service` (business rules and transactions), `repository` (Spring Data JPA), `dto` (API models) and `exception` (global error handling). A JWT filter authenticates each request.
- **Database:** PostgreSQL. The schema is created and changed only by Flyway migrations.

### Tech stack

| Area | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 4 (Web MVC, Data JPA, Validation, Security), JWT (jjwt), Flyway, springdoc-openapi, Maven |
| Database | PostgreSQL |
| Frontend | Angular 22, TypeScript, RxJS, SCSS, MDB Angular UI Kit, SweetAlert2 |
| Tests | JUnit 5, Mockito, Spring MockMvc, JaCoCo, Karma and Jasmine |
| Quality | ESLint (with the Angular accessibility rules), Prettier, Dependabot |
| DevOps | Docker (multi-stage images), Docker Compose, GitHub Actions |
| Hosting | Render (API), Vercel (frontend), Neon (database) |

### Project structure

```text
cars-management/
├─ backend/                       Spring Boot API
│  ├─ src/main/java/com/cars/backend/
│  │  ├─ auth/                    Login, users, roles and their DTOs
│  │  ├─ config/                  Security, JWT, login rate limit, CORS, OpenAPI, admin and demo seeders
│  │  ├─ controller/              REST endpoints for cars, brands, owners, accessories
│  │  ├─ dto/  entity/            API models and JPA entities
│  │  ├─ exception/               Global error handling
│  │  └─ repository/  service/    Spring Data and business rules
│  ├─ src/main/resources/db/migration/   Flyway migrations
│  ├─ src/test/                   Unit and integration tests
│  └─ Dockerfile
├─ frontend/                      Angular app
│  ├─ src/app/
│  │  ├─ auth/                    Guards, interceptor, login and user services and screens
│  │  ├─ components/              Cars, brands, owners, accessories and the layout (menu, login)
│  │  ├─ models/  services/       TypeScript models and HTTP services
│  │  └─ shared/                  Form helpers, table states and the pagination state and pager
│  ├─ src/environments/           API URL and demo account per environment
│  ├─ Dockerfile  nginx.conf
│  └─ vercel.json                 Single-page-app routing and response headers on Vercel
├─ docs/screenshots/              Images used in this README
├─ .github/                       CI workflow, Dependabot, issue and pull request templates
├─ compose.yaml                   Local stack: PostgreSQL, backend and frontend
└─ .env.example                   Variables read by compose.yaml
```

## Run it locally

### Requirements

- Docker Desktop (to run everything with one command, or just the database)
- Java 21 and Node.js 22 (only if you run the backend and the frontend outside Docker)

```bash
git clone https://github.com/pitercoding/cars-management.git
cd cars-management
```

### Option A: everything with Docker Compose

```bash
# 1. Create your .env from the example and fill in the values
cp .env.example .env

# 2. Build and start PostgreSQL, the backend and the frontend
docker compose up -d --build
```

Open http://localhost:4200 and sign in with the `ADMIN_USERNAME` and `ADMIN_PASSWORD` you wrote in `.env`. The API runs at http://localhost:8080 (Swagger UI at http://localhost:8080/swagger-ui.html).

The `.env` file explains each variable. Generate a database password with `openssl rand -hex 16` and the JWT secret with `openssl rand -base64 32`. To get the demo account locally, set `DEMO_PASSWORD=demo-access-2026`, the value the login button uses.

After the first build, `docker compose up -d` is enough unless you changed the code (then add `--build`). Stop with `docker compose down` (the data is kept; add `-v` to delete it).

You can also start only some parts:

```bash
docker compose up -d postgres                  # only the database
docker compose up -d --build postgres backend  # database and API, run the frontend with ng serve
```

### Option B: run each part separately (best for development)

**1. Database:** `docker compose up -d postgres` (PostgreSQL on port **5433**, which avoids a clash with a PostgreSQL installed on your machine).

**2. Backend:** create the file `backend/config/application-dev.properties` (it is gitignored) with your own values:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5433/cars_management
spring.datasource.username=<DB_USERNAME from .env>
spring.datasource.password=<DB_PASSWORD from .env>
jwt.secret=<a base64 key of at least 32 bytes>
```

Then start it. The first start creates the tables and, if you set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in the environment, the admin user:

```bash
cd backend
export ADMIN_USERNAME=admin ADMIN_PASSWORD=<choose one>
./mvnw spring-boot:run
```

On Windows PowerShell, set the variables with `$env:ADMIN_USERNAME = "admin"` and run `.\mvnw.cmd spring-boot:run`. Check http://localhost:8080/health (it answers `ok`).

**3. Frontend:**

```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200. In development the app calls the API at `http://localhost:8080`.

### Run the tests

```bash
# Frontend: lint, format check and unit tests in headless Chrome
cd frontend
npm run lint
npm run format:check
npx ng test --watch=false --browsers=ChromeHeadless

# Backend: unit and integration tests (they need an empty PostgreSQL, see below)
cd backend
./mvnw verify
```

The backend integration tests **delete all rows of every table before each test**, so never point them at a database that holds data you care about. Use a throwaway one:

```bash
docker run -d --rm --name cars-test-db -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=cars_management -p 35432:5432 postgres:17

cd backend
SPRING_PROFILES_ACTIVE=prod \
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:35432/cars_management \
SPRING_DATASOURCE_USERNAME=postgres SPRING_DATASOURCE_PASSWORD=postgres \
JWT_SECRET=$(openssl rand -base64 32) ./mvnw verify

docker stop cars-test-db
```

If Karma cannot find Chrome, set `CHROME_BIN` to the Chrome executable path first.

### Backend configuration

| Variable | Description | Default |
|---|---|---|
| `SPRING_DATASOURCE_URL` | JDBC URL, for example `jdbc:postgresql://<host>/<db>?sslmode=require` | required in `prod` |
| `SPRING_DATASOURCE_USERNAME` | Database user | required in `prod` |
| `SPRING_DATASOURCE_PASSWORD` | Database password | required in `prod` |
| `JWT_SECRET` | Base64 signing key, at least 32 bytes | required in `prod` |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Administrator created on the first start if it does not exist | none (no admin is created) |
| `DEMO_USERNAME`, `DEMO_PASSWORD` | Optional demo account (standard role, cannot change its password) | `demo` / none (off) |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins, comma separated | the Vercel URL in `prod` |
| `PORT` | HTTP port | `8080` |
| `SPRING_PROFILES_ACTIVE` | `dev` (default) or `prod` (quieter logs, everything from the environment) | `dev` |

The variables read by `compose.yaml` (`DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `DB_PORT` and the ones above) are listed in `.env.example`. The frontend API URL and the demo account shown on the login page are set in `frontend/src/environments/`.

### Troubleshooting

- **`password authentication failed` or `connection refused`:** another PostgreSQL may be using the port. The Compose database uses `5433`. Check the URL, the user and that `docker ps` shows `cars-management-postgres`.
- **Port 8080 already in use:** stop the other process, or run the API on another port with `PORT=8081` and update the `SERVER` value in `frontend/src/environments/environment.development.ts`.
- **The login says the server is waking up:** that is expected on the hosted demo. Locally it means the backend is not running or `CORS_ALLOWED_ORIGINS` does not include the frontend origin.
- **The Docker build looks stuck on the first run:** the first build downloads the Maven and npm dependencies and can take a few minutes.

## API

Interactive documentation: [`/swagger-ui.html`](https://cars-management-co0d.onrender.com/swagger-ui.html) (OpenAPI spec at `/v3/api-docs`). Every endpoint except `/api/login`, `/health` and the documentation requires a JWT in the `Authorization: Bearer <token>` header. User management also requires the `ADMIN` role.

| Resource | Base path | Endpoints |
|---|---|---|
| Auth | `/api/login` | `POST /` (public, returns a JWT) |
| Cars | `/api/cars` | `POST /`, `GET /`, `GET /?page=&size=` (paginated), `GET /{id}`, `PUT /{id}`, `DELETE /{id}`, `GET /findByName`, `GET /findByBrand`, `GET /findByManufactureYearGreaterThan` |
| Brands | `/api/brands` | `POST /`, `GET /`, `GET /?page=&size=` (paginated), `GET /{id}`, `PUT /{id}`, `DELETE /{id}` |
| Owners | `/api/owners` | `POST /`, `GET /`, `GET /?page=&size=` (paginated), `GET /{id}`, `PUT /{id}`, `DELETE /{id}`, `GET /available` (owners without a car) |
| Accessories | `/api/accessories` | `POST /`, `GET /`, `GET /?page=&size=` (paginated), `GET /{id}`, `PUT /{id}`, `DELETE /{id}` |
| Users | `/api/users` | `POST /`, `GET /`, `GET /?page=&size=` (paginated), `GET /{id}`, `PUT /{id}`, `DELETE /{id}` (admin only), `PUT /me/password` (any signed-in user) |
| Health | `/health` | `GET /` (public) |

Example: sign in, then list the cars.

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"demo-access-2026"}')

curl http://localhost:8080/api/cars -H "Authorization: Bearer $TOKEN"
```

Without `page`, a listing returns every record as an array. With `page` (zero-based) it returns one page, ordered by id, and `size` defaults to 10 (maximum 100):

```json
{
  "content": [ { "id": 11, "name": "Kia", "taxIdentificationNumber": "BR-100241" } ],
  "page": { "size": 10, "number": 1, "totalElements": 16, "totalPages": 2 }
}
```

Errors always use the same JSON format:

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "This car cannot be deleted because it has related data: owner or accessories",
  "timestamp": "2026-11-30T11:00:00"
}
```

| Status | Meaning |
|---|---|
| `400` | Invalid request (missing or unreadable field, wrong parameter type, wrong current password, a car that still has an owner or accessories) |
| `401` | Missing, invalid or expired token, or wrong login |
| `403` | The user's role does not allow this action (or the demo account tried to change its password) |
| `404` | The record or the route does not exist |
| `405` | The HTTP method is not allowed on this route |
| `409` | A unique constraint or a relation blocks the action (duplicate value, record still used by a car) |
| `415` | The request body is not JSON |
| `429` | Too many failed logins from the same address; wait for the number of seconds in `Retry-After` |
| `500` | Unexpected error (details are logged on the server, not returned) |

## Database

Flyway runs the migrations in `backend/src/main/resources/db/migration` when the application starts. `V1__init.sql` creates the whole schema:

| Table | Content |
|---|---|
| `brand` | Brands, with a unique tax identification number |
| `owner` | Owners, with a unique driver's license |
| `accessory` | Accessories |
| `car` | Cars, linked to one brand and, optionally, one owner |
| `car_accessory` | Join table of the many-to-many relation between cars and accessories |
| `users` | Users with a unique username, a hashed password and a role |

To change the schema, add a new migration; never edit one that was already applied.

## Quality: tests and CI

- **Backend:** unit tests for the services and the seeders; integration tests that run the whole stack (security filters, controllers, services and a real PostgreSQL) through MockMvc, covering authentication, roles, validation, the error format, pagination, the login rate limit, unique constraints and the demo account; and a test that counts SQL statements to keep the list endpoints free of the N+1 problem. JaCoCo produces the coverage report.
- **Frontend:** unit tests for the services (HTTP contract), the guards, the interceptor, the login flow, the menu, the forms, the list screens and the shared pagination.
- **OpenAPI:** tests check that the generated specification documents the error responses, the security scheme and the pagination parameters.
- **GitHub Actions** (`.github/workflows/ci.yml`) runs on every pull request and push to `main`: the backend build and tests against a PostgreSQL service, and the frontend lint, format check, build and tests, plus a dependency audit. The workflow has read-only permissions and generates a throwaway JWT secret at run time.
- **Dependabot** opens weekly pull requests for Maven, npm, the Docker base images and the GitHub Actions versions, grouped to keep them few.
- Issue and pull request templates keep contributions consistent.

## Deployment

| Part | Service | Notes |
|---|---|---|
| Frontend | [Vercel](https://vercel.com) | Root directory `frontend`. `frontend/vercel.json` sends every route to the single-page app. |
| Backend | [Render](https://render.com) | Docker web service built from `backend/Dockerfile`, free plan, health check on `/health`. The image runs as a non-root user and has a container health check. |
| Database | [Neon](https://neon.com) | Managed PostgreSQL. Flyway creates the schema on the first start. |

Environment variables set on Render: `SPRING_PROFILES_ACTIVE=prod`, `SPRING_DATASOURCE_URL` (format `jdbc:postgresql://<host>/<database>?sslmode=require`), `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DEMO_PASSWORD` and `CORS_ALLOWED_ORIGINS` (the exact URL of the Vercel site). No secret is stored in the repository.

To deploy your own copy: create the Neon database, create the Render service from the repository with the variables above, set `SERVER` in `frontend/src/environments/environment.prod.ts` to the Render URL, and import the repository on Vercel with `frontend` as the root directory.

**Free plan limits:** the Render service sleeps after about 15 minutes without traffic and needs 1 to 2 minutes to wake up. The Neon database also suspends when idle and wakes up in a few seconds. Limits can change, so check each provider's pricing page.

## Limitations and ideas

This is a portfolio demo, so some choices are intentional:

- **No self-registration.** Accounts are created by an administrator, and visitors use the shared demo account. A real product would add sign-up with email verification.
- The JWT lasts one hour and there is no refresh token: the user signs in again when it expires.
- The login rate limit is kept in memory, per client address: it resets when the backend restarts and is not shared between several instances. A deployment with more than one instance would need a shared store.
- The lists are paginated but not searchable or sortable from the screens (the API has a few search endpoints for cars).
- The demo data is shared by everyone who uses the demo account.

Possible next steps: search and sorting in the lists, refresh tokens, a shared rate-limit store, audit of changes, and moving the frontend tests from Karma to Vitest.

## License

This project is licensed under the **MIT License**.

## Author

**Piter Gomes** — Computer Science Student & Full-Stack Developer

[Email](mailto:piterg.bio@gmail.com) | [LinkedIn](https://www.linkedin.com/in/piter-gomes-4a39281a1/) | [GitHub](https://github.com/pitercoding) | [Portfolio](https://portfolio-pitergomes.vercel.app/)
