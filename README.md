# NodeJS Code Test

## Description

You've been handed over this project from the previous developer, who had to move to another project. He just started working on this, but couldn't complete all the business requirements. The project is about having a REST API that would serve a frontend app for selling audio tracks. Your job is to finish this API according to the requirements that are grouped in 2 levels. While **Level 1 is required** to consider this code test ready for review, at least part of Level 2 is recommended when attempting to showcase more in-depth knowledge usually associated with senior positions.

Before going through both levels' requirements, it's worth mentioning two things:

1. Project's tech stack is based on [NestJS](https://nestjs.com/) and [Postgres](https://www.postgresql.org/).

2. The data model behind this API is already defined and can be described with this ER diagram:

![ER diagram](./er-diagram.png)

## For reviewers

Short guide for checking this submission against the code test.

### What was delivered

| Area | Notes |
|------|--------|
| **Level 1** | `POST /auth/signup`, `POST /auth/login` (JWT field `accessToken`), password rules on signup, migration + default password for pre-seeded employees, JWT-protected `GET /tracks`, OpenAPI (Swagger) at `/api`, unit + e2e tests. |
| **Level 2** | Optimized `GET /customers/:id/tracks` and `GET /customers/pdf`; committed Artillery **`before.json`** and **`after.json`** (compare `http.response_time.median`); production-oriented [`Dockerfile`](./Dockerfile). |

### Quick local verification

1. `npm install` and `npx prisma generate`
2. `docker compose up -d`, then `npx db-migrate up` and `npm run db:seed` (use DB password from `.env` when prompted)
3. `npm run test` and `npm run test:e2e`
4. `npm run start:dev` — open **http://localhost:3000/api** (Authorize with `Bearer <accessToken>` from login)

### Level 2: optimizations and benchmarks

- **`GET /customers/pdf`:** In-memory cache of the generated PDF (static customer list + font); first request pays generation cost, later requests reuse bytes.
- **`GET /customers/:id/tracks`:** Loads tracks via `InvoiceLine` filtered by customer instead of a deep `Customer` → `Invoice` → `InvoiceLine` graph; `ParseIntPipe` on `:id`.
- **Load reports:** `before.json` = baseline, `after.json` = after changes. View charts: `npx artillery report before.json -o before.html` (same for `after.json`). No horizontal scaling or external services - optimizations are in-app only.

### Docker

```bash
docker build -t audio-shop .
docker run --rm -p 3000:3000 --env-file .env audio-shop
```

- Postgres must be reachable from the container (e.g. `host.docker.internal` in `DATABASE_URL` on Docker Desktop when DB runs on the host).
- In `.env`, **`DATABASE_URL` must not be wrapped in quotes** when using `--env-file`, or Docker can pass the quotes into the process and Prisma will reject the URL.
- Image uses **Node 18 on Debian Bullseye (slim)** because **Prisma 3** ships engines for **OpenSSL 1.1**; Debian Bookworm (OpenSSL 3) does not match those binaries without upgrading Prisma.

### Seeded employee (for manual / e2e checks)

After migrations, Chinook seed includes employee **`andrew@chinookcorp.com`** with default password **`Default1!`** (see migration SQL under `migrations/`).

## Requirements

### Level 1

1. Create a `signup` endpoint for employees.
2. Create a `login` endpoint for the employees. For the credentials they will use `email` and `password`. The password should have at least 6 characters, where one is in uppercase and one is a special character. A successful request should return a JWT token. For the existing employees in the DB set a default password by your choice.
3. Create an endpoint for retrieving a list of all tracks. This endpoint should be only available to registered employees.
4. Document all these three endpoints by using OpenAPI specifications and expose the documentation on a public endpoint.
5. Write e2e and unit tests for these endpoints.
6. The code you'll write should be idiomatic NestJS.
7. Maintain a clean and readable git commit history.

### Level 2

The API already has these two endpoints:

- `GET /customers/{:id}/tracks`
- `GET /customers/pdf` (returns a list of all customers in pdf)

1. However we're not satisfied with their response times and would like you to optimize the endpoints:

   1.1 To benchmark optimization efforts, we've included a load test tool [artillery](https://www.artillery.io/). It's already configured to simulate a desired app load for both endpoints. It's important to **commit load test reports before and after the optimization** (we're expecting `before.json` and `after.json` to be committed) so we can easily see the difference in the response times. We'll focus on `http.response_time.median` metric.
   1.2 Optimization should **not** be done by scaling the app horizontally (i.e. using pm2) or using third party services.

2. After you're done with the optimizations, we'd also like you to improve [Dockerfile](./Dockerfile) to be ready for production.

## ORM & DB migrations

The project uses [Prisma ORM](https://www.prisma.io/), which is configured to introspect the DB schema and then build a typed DB client upon the introspected schema. This affects db migration flow you might be used to, therefore we've decided to describe the flow in a more detailed way:

1. For changing DB schema, we've included a db migration framework [db-migrate](https://db-migrate.readthedocs.io/en/latest/) that is already configured to use local database and expects migrations files in plain `sql`.

Here are the basic commands:

```bash
# Create a new migration file
$ npx db-migrate create <migration_name>

# Apply the schema changes
$ npx db-migrate up

# Revert the schema changes
$ npx db-migrate down
```

2. After you're done with the schema changes, introspect the schema and build the db client:

```bash
# Introspect the db schema
$ npx prisma db pull

# Build the db client
$ npx prisma generate
```

If `prisma db pull` fails against your Postgres version, update `prisma/schema.prisma` to match the applied SQL migrations, then run `npx prisma generate`.

## Installation

Please read these instructions carefully.

Make sure you have installed the latest NodeJS version, Docker, Docker Compose. You would also need to have [pg_restore](https://www.postgresql.org/docs/9.2/app-pgrestore.html) available on your PATH and ports `3000` and `5432` are not already in use.

1. Install the packages and spin up a postgres database

```bash
$ npm install
$ npx prisma generate
$ docker compose up -d
```

2. Create the tables and seed the db with real data

```bash
# You'll be asked to enter a DB password. Look for it in .env (POSTGRES_PASSWORD).
$ npm run db:seed
```

3. Run the load test
   This step is required for Level 2, but we recommend doing it regardless of you're going to do Level 2 or not. As mentioned in Level 2 requirements, you'll need to commit `before.json` and `after.json` load test report in order to benchmark the optimization efforts. This step will generate `before.json`.

```bash
# run the app
$ npm run start:dev

# run load test and generate the report
npm run test:load -- -o before.json
```

## Environment variables

Configuration is supplied via `.env` at the repo root. It is **not** listed in `.gitignore`, so it can be committed to make local setup and test review straightforward. For a real deployment, replace placeholder values with proper secrets and avoid committing production credentials.

Typical entries:

| Variable | Purpose |
|----------|---------|
| `POSTGRES_*` | Credentials and database name for the Docker Postgres service (see `docker-compose.yml`). |
| `DATABASE_URL` | Connection string for Prisma; must match the running database. |
| `JWT_SECRET` | Secret key for signing employee JWTs (use a long random value outside of demos). |
| `JWT_EXPIRES_IN` | Optional token lifetime (e.g. `7d`, `1h`); wired when login is implemented. |

After running `db-migrate up` for the employee password migration, rows already present in `Employee` from the seed dump use the default password **`Default1!`** (documented in the migration SQL). New employees created via signup will use the password they choose.

Password complexity (minimum length, one uppercase letter, one special character) is enforced on **`POST /auth/signup`** when a password is first set. **`POST /auth/login`** accepts any non-empty password string and checks it against the stored bcrypt hash (including the seeded default for existing employees).

## Running the app

```bash
# make sure the required services are running
$ docker compose up -d

# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

OpenAPI (Swagger UI) is served at **`http://localhost:3000/api`** while the app is running. Use **`POST /auth/login`** to obtain a JWT, then **Authorize** in Swagger with `Bearer <accessToken>`. Protected routes include **`GET /tracks`** (list all tracks).

## Test

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov

# load tests — app must be running on localhost:3000
$ npm run test:load -- -o after.json
```

## Credits

The data model and the data itself was taken from [chinook-database](https://github.com/lerocha/chinook-database).

## License

See the license [file](./LICENCE).
