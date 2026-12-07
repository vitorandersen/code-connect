# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

pnpm workspace (`pnpm-workspace.yaml` → `apps/*`) with two independent apps that share no code yet:

- `apps/web` — React 19 + Vite 8 + TypeScript SPA (package name `web`).
- `apps/api` — NestJS 12 backend (package name `api`). It has its own `apps/api/CLAUDE.md` → `AGENTS.md` with NestJS-specific guidance (ESM-only rules, Vitest, first-party Nest packages, NestJS Observe telemetry); read it before working in the API.

The API listens on `PORT`, default **3001** (`apps/api/src/main.ts`); Vite's dev server uses 5173 and proxies `/api/*` to the API (prefix stripped, see `apps/web/vite.config.ts`), so the API needs no CORS in dev. Swagger UI is at `http://localhost:3001/docs`, the OpenAPI JSON at `/docs-json`.

## Commands

Run from the repo root (always use pnpm, not npm):

```bash
pnpm install
pnpm dev              # web (vite) + api (nest start --watch) in parallel
pnpm dev:web          # web only
pnpm dev:api          # api only
pnpm build            # build all apps (web: tsc -b && vite build; api: nest build)
pnpm lint             # oxlint in every app
pnpm test:api         # api unit tests (vitest run)
pnpm test:web         # web component + accessibility tests (vitest run)
```

Any app script can be run through the filter aliases: `pnpm api <script>` / `pnpm web <script>`, e.g.

```bash
pnpm api test:e2e                         # api e2e tests (test/*.e2e-spec.ts)
pnpm api test src/app.controller.spec.ts  # single test file
pnpm api test -t "should return"          # tests matching a name
pnpm api test:watch
pnpm api format                           # prettier on src/ and test/
```

## Database (`apps/api`)

PostgreSQL runs in Docker (`compose.yaml` at the repo root, data in the named volume `postgres-data`, so it survives `docker compose down`; `down -v` erases it). The API reaches it with Drizzle ORM through `@nestjs/drizzle`; services inject the database with `@InjectDrizzle()` and the `Database` type from `src/database/database.ts`.

```bash
docker compose up -d       # start Postgres (localhost:5432, user/password/db: codeconnect)
pnpm api db:migrate        # apply the SQL migrations in apps/api/drizzle/
pnpm api db:generate       # after changing src/database/schema.ts: write a new migration, commit it
pnpm api db:studio         # browse the data
pnpm api db:seed           # demo users, posts, likes and comments (idempotent)
```

- `DATABASE_URL` sets the connection; outside production it defaults to the Compose database (`src/database/database.config.ts`).
- Columns are camelCase in TypeScript and snake_case in Postgres (`casing: 'snake_case'`).
- Never edit an applied migration; generate a new one.
- The seed (`src/database/seed.ts`) logs in as `julio@codeconnect.dev` (or marcia, gabriel_luz, marcela.lins, ana) with password `codeconnect123`. Six seeded posts use the images in `apps/web/public/thumbnails/`; the rest have `thumbnailUrl: null` and show the web placeholder.
- Post search is Postgres full-text search: `posts.search_vector` is a generated `tsvector` (Portuguese-stemmed title/body plus unstemmed text and code), and `GET /posts?q=` ANDs each word as a prefix.
- Public routes that personalize their answer (e.g. `likedByMe`) use `OptionalAuthGuard` + `@OptionalUser()`: a missing or invalid token means anonymous, never 401.
- Tests don't need Docker: `createTestDatabase()` (`src/database/testing.ts`) gives each test an in-memory PGlite with the migrations applied. E2e tests swap it in with `.overrideProvider(getDrizzleToken())`.

## Frontend (`apps/web`)

### Atomic design

Components live in `src/components/`, organized by atomic level:

- `atoms/` — smallest UI building blocks with no dependency on other components (Button, Input, Label, Icon).
- `molecules/` — small groups of atoms with one purpose (FormField = Label + Input + error text, SearchBar).
- `organisms/` — larger sections composed of molecules/atoms (Header, PostCard list, LoginForm).
- `templates/` — page layouts that arrange organisms and receive content via props/children; no data fetching.
- `pages/` — templates filled with real data; the only level that fetches data or reads routing/global state.

A component may only import from its own level or lower levels, never higher. One component per folder, e.g. `atoms/Button/Button.tsx` + `Button.test.tsx` + `index.ts`.

### API client

`src/api/` holds the HTTP layer (not a component level):

- `http.ts`: an axios instance, `baseURL` = `VITE_API_URL` or `/api`. It sends the JWT as `Authorization: Bearer`, and on a 401 (except `POST /sessions`) it clears the token and goes to `#/login`.
- `auth.ts`, `posts.ts`: one function per endpoint.
- `tokenStorage.ts`: localStorage with "Lembrar-me", sessionStorage without.
- `errors.ts`: `getErrorMessage` turns an error into a Portuguese message.

Only `pages/` call it, and tests mock it with `vi.mock('…/api/auth')`.

Request/response types come from the API's Swagger spec, not hand-written DTO copies:

- `src/api/schema.d.ts` is generated and committed; `src/api/types.ts` aliases it.
- After changing an API DTO, run `pnpm dev:api`, then `pnpm web api:types`.
- That script runs openapi-typescript through `pnpm dlx` with TypeScript 5, because openapi-typescript needs the TS 5 compiler API.

Routing is a hash switch in `App.tsx` over `parseRoute` (`src/routes.ts`): `#/` (feed) and `#/posts/:id` are public; `#/login` and `#/cadastro` send a logged-in user to `#/`; anything else goes to `#/`. Visitors can read everything; liking and commenting need a login, and the menu shows "Login" instead of "Sair".

### Styling

Use Tailwind CSS utility classes for all styling (Tailwind v4 via the `@tailwindcss/vite` plugin). Don't add new `.css` files or CSS modules for component styles. The only stylesheet is `src/index.css`, which holds the Tailwind theme (`@theme`) and base `body` styles. The design source of truth is the CodeConnect Figma file.

- **Colors:** never write hex/rgb values or arbitrary colors (`text-[#e1e1e1]`) in classes. `src/index.css` defines two layers:
  - the **palette**, named after the Figma color styles: `grafite`, `cinza-escuro`, `cinza-medio`, `cinza-claro`, `offwhite`, `verde-destaque`, `verde-petroleo`;
  - **semantic tokens** that point at the palette with `var(...)`: `page`, `surface`, `foreground`, `muted`, `divider`, `decoration`, `primary`, `on-primary`, `field`, `on-field`, `field-placeholder`, `subtle`, `frame`, `on-frame`, `chip`, `on-chip`.
  - On the gray `frame` panel (comments) the green focus ring is too faint: use `outline-on-frame` there.

  Components use only the semantic tokens (`bg-surface`, `text-foreground`, not `text-offwhite` or `text-white`). A new color goes into the palette first, then gets a semantic token. Express transparency with opacity modifiers (`hover:bg-primary/85`, `text-decoration/30`) instead of new hex values.
- **Font sizes:** use Tailwind's default type scale (`text-xs` … `text-3xl`), never arbitrary sizes (`text-[15px]`). Map each Figma size to the nearest token: 12.5→`text-xs`, 15→`text-sm`, 18→`text-lg`, 22→`text-xl`, 31→`text-3xl`. When a size is exactly between two tokens, keep the one already used for that role.
- Prefer the default spacing/size scale (`h-13`, `max-w-80`) over arbitrary values too; arbitrary values are a last resort for layout-only cases (e.g. `left-[7%]`).

### Accessibility — WCAG 2.2 level AA

Every page and component must meet WCAG 2.2 AA:

- **Semantics:**
  - Use native elements (`button`, `a`, `label`, `main`, `h1`…). Each page has exactly one `h1` inside a `main` landmark.
  - Every input has a visible `<label>` (use `FormField`) and a valid `autoComplete` value.
  - Decorative images/SVGs get `alt=""` or `aria-hidden="true"`.
  - Don't put readable text inside elements whose children are presentational (e.g. `role="separator"`).
- **Errors (3.3.1):** invalid fields get `aria-invalid` and point at their message with `aria-describedby`; the message is rendered with `role="alert"`.
- **Page title (2.4.2):** each page sets its own tab title. React 19 hoists `<title>` into `<head>`, and `AuthTemplate` renders `<title>{title} | CODE CONNECT</title>`.
- **Keyboard (2.1.1, 2.4.7):** every interactive element is reachable with Tab and shows a visible focus style (`focus-visible:outline-2 … outline-primary`).
- **Contrast:**
  - 4.5:1 for text (3:1 for ≥ 24px or ≥ 18.66px bold), 1.4.3;
  - 3:1 for component boundaries, states and focus indicators, 1.4.11.
  - Several theme pairs sit near the limit (e.g. `muted` on `surface` = 4.81:1), so check `src/test/contrast.test.ts` before changing a color.

Automated checks live in `src/test/`:

- `a11y.test.tsx` runs axe-core (WCAG A/AA tags, via `findA11yViolations` in `src/test/a11y.ts`) on every page, in its initial and error states, plus checks for title, landmarks, headings and keyboard reach;
- `contrast.test.ts` applies the WCAG contrast formula to the theme tokens, because jsdom can't compute colors and axe skips `color-contrast` there.

When adding a page, add it to the `pages` list in `a11y.test.tsx`. When a component uses a new foreground/background pairing, add it to `contrast.test.ts`.

jsdom can't check target size (2.5.8), reflow/zoom (1.4.4, 1.4.10) or focus not obscured (2.4.11); verify those in the browser.

### Tests

Every component must have a test file next to it (`Component.test.tsx`) covering its essential use: it renders with its required props, and its main interaction or variant works (e.g. a button calls `onClick`, a form field shows its error). Use Vitest + React Testing Library + `@testing-library/user-event`, querying by role/label/text rather than class names or test ids.

Vitest runs in `jsdom` with `@testing-library/jest-dom` (`src/test/setup.ts`); run with `pnpm test:web`. Note that Vitest stubs `.css` imports (even `?raw`), so tests that need a stylesheet's text read it with `node:fs`.

## Backend (`apps/api`) — REST

All HTTP endpoints must follow REST principles:

- **Resources, not actions:** URLs name resources with plural nouns in kebab-case (`/users`, `/users/:id`, `/users/:id/posts`). No verbs in paths (`/getUsers`, `/users/:id/delete` are wrong). Nest maps a resource to a controller: `@Controller('users')`.
- **HTTP methods carry the semantics:**
  - `GET` reads (safe, no side effects) — collection or single item.
  - `POST` creates on the collection.
  - `PUT` replaces the whole resource; `PATCH` partially updates it.
  - `DELETE` removes it.
  - `GET`, `PUT` and `DELETE` must be idempotent.
- **Status codes:** `200` OK for reads/updates with a body; `201 Created` on `POST`, with a `Location` header pointing at the new resource and the created resource in the body; `204 No Content` for `DELETE` (and updates that return no body); `400` invalid input; `401` unauthenticated; `403` forbidden; `404` resource not found; `409` conflict (e.g. duplicate); `422` well-formed but semantically invalid; `500` only for unexpected errors. Use Nest's built-in exceptions (`NotFoundException`, `ConflictException`, …) and `@HttpCode()` rather than building responses by hand.
- **Representations:** JSON in and out, `camelCase` fields. Return the resource itself, not wrappers like `{ success: true, data }`. Errors use one consistent shape across the API (Nest's default `{ statusCode, message, error }`).
- **Collections:** filtering, sorting and pagination go in query parameters (`GET /posts?author=42&sort=-createdAt&page=2&limit=20`), never in the path or body. Paginated responses include pagination metadata (total, page, limit).
- **Nesting:** at most one level of nesting (`/users/:id/posts`); deeper relations get their own top-level resource.
- **Stateless:** every request carries everything needed to process it (e.g. auth token in the `Authorization` header); no server-side session state between requests.
- **Validation:** validate path params, query and body at the boundary (see the validation notes in `apps/api/AGENTS.md`) and return `400` for invalid input.
- **Versioning:** if a breaking change to an existing endpoint is needed, version via URI (`/v1/...`, Nest `enableVersioning`) instead of changing the contract in place.

## Git — Conventional Commits

Both apps use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short imperative description>

[optional body]

[optional footer(s)]
```

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **Scope:** the app touched — `web` or `api` (e.g. `feat(web): add Button atom`, `fix(api): return 404 for unknown user`). Omit the scope for repo-wide changes (`chore: update pnpm lockfile`). A commit that touches both apps for unrelated reasons should be split.
- **Breaking changes:** add `!` after the type/scope (`feat(api)!: rename /user to /users`) and a `BREAKING CHANGE:` footer explaining the migration.
- Description in lowercase, imperative mood, no trailing period, ≤ 72 characters for the header line.

## Conventions

- Both apps are ESM (`"type": "module"`). In the API, relative imports must end in `.js` and tests use `vi.fn()` (Vitest, globals enabled), not Jest.
- Linting is oxlint, not ESLint. API lint is type-aware (`oxlint --type-aware`) and treats `no-floating-promises` as an error; web enables the react/typescript/oxc plugins.
- Line endings are normalized to LF via the root `.gitattributes` (CRLF only for `.bat`/`.cmd`/`.ps1`). Development happens on Windows, so keep new files LF.
