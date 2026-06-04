# SRS Candle Backend — Agent Guide

## Monorepo layout

NestJS monorepo (`nest-cli.json`). Two apps + one lib:

| Path | Purpose | Entry | Port |
|---|---|---|---|
| `apps/user-api/` | Customer API (Swagger `/api/docs`) | `main.ts` | `PORT` from `.env` (default 8000) |
| `apps/admin-api/` | Admin API (Swagger `/api/docs`) | `main.ts` | `PORT` from `.env` (default 3000) |
| `libs/lib/` | Shared library | `index.ts` | — |

Path alias: `y/lib` → `libs/lib/src` (tsconfig + jest `moduleNameMapper`).

## Stack

NestJS 11, Mongoose 9, MongoDB, Swagger (`@nestjs/swagger`), class-validator, bcrypt, ConfigService.

## Commands

```bash
npm run build          # nest build (webpack)
npm run start          # nest start
npm run start:dev      # nest start --watch
npm run start:prod     # node dist/apps/user-api/main
npm run format         # prettier --write apps/**/*.ts libs/**/*.ts
npm run lint           # eslint with --fix (flat config)
npm test               # jest  — matches *.spec.ts
npm run test:cov       # jest --coverage
npm run test:e2e       # jest with apps/user-api/test/jest-e2e.json
```

Run a single unit test: `npx jest -- <path>`.

## Linting & formatting

- **ESLint**: `eslint.config.mjs` (flat config) is the active config. `.eslintrc.js` is stale.
- `@typescript-eslint/no-explicit-any` is **off** in the flat config (despite `.cursor/rules/` saying otherwise).
- `unused-imports/no-unused-imports: error` — delete unused imports on save.
- `prettier/prettier` with `endOfLine: auto`.
- Prettier: singleQuote, trailingComma all, printWidth 100, tabWidth 2.

## Architecture conventions (from `.agents/rules/backend-pattern.md`)

- One NestJS module per feature (`user/`, `auth/`, etc.).
- **Controllers**: HTTP routing + input validation only.
- **Services**: business logic + DB access. Always return `Promise<T>` for async methods.
- **Schemas**: Mongoose with `@Schema()`, `@Prop()`, `SchemaFactory.createForClass`. Enable `virtuals: true` in schema options.
- **DTOs**: `class-validator` decorators for input validation.
- Use NestJS `HttpException` subclasses (`NotFoundException`, `BadRequestException`, etc.).
- Custom `exceptionFactory` in `common/utils/` formats validation errors as `{ errors: { field: message } }`.
- Global `ValidationPipe` with `whitelist: true, forbidNonWhitelisted: true, transform: true`.
- `User.password` has `select: false` — use `.select('+password')` explicitly to query.
- **Naming mismatch:** `.agents/rules/` says use underscores for schema fields (e.g., `first_name`), but `user.schema.ts` uses camelCase (`name`, `email`). Follow camelCase — the codebase wins.
- **Relationships:** Use `type: Schema.Types.ObjectId, ref: 'CollectionName'` (from the rule file) when linking schemas (e.g., an Order referencing a User). No examples exist yet in code.

## Package layout

| Package | Modules | Location |
|---|---|---|
| `apps/user-api` | `user/` (CRUD at `/users`), `UserProductModule` (public GET `/products`), `AppModule` | app-specific |
| `apps/admin-api` | `product-size/` (CRUD at `/product-sizes`, admin-only), `AdminProductModule` (CRUD at `/products`, admin-only), `AdminApiModule` | app-specific |
| `libs/lib` (`y/lib`) | `auth/` (register + login, JWT, guards, decorators), `common/` (exceptionFactory, ValidationException), `product/` (service + schema shared across apps) | shared across apps |

## Environment

Requires `.env`:
```
MONGODB_URI=mongodb://localhost:27017/srs_candle
PORT=8000          # user-api
ADMIN_PORT=8001    # admin-api
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```
