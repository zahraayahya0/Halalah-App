# هللة – للوعي المالي

منصة تعليمية تفاعلية عربية تُعلّم الأطفال والعائلات مفاهيم المال والادخار والميزانية والاستثمار بأسلوب ممتع.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/halla-app run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, Wouter routing
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Language: Arabic (RTL), IBM Plex Sans Arabic

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — database tables (modules, lessons, quizzes, quiz_questions, tips)
- `artifacts/api-server/src/routes/` — API route handlers
- `artifacts/halla-app/src/` — React frontend (Arabic RTL)

## Product

**هللة** is a 6-module Arabic financial literacy platform featuring:
- 6 learning modules: Saving, Budgeting, Investing, Personal Spending, Needs vs Wants, Financial Decisions
- 11 interactive lessons with rich Arabic content
- 9 quizzes with instant feedback and explanations
- 12 daily financial tips
- Cute Saudi cartoon mascot "هللة" character throughout

## User Preferences

- Arabic RTL throughout — direction is a hard requirement
- IBM Plex Sans Arabic font
- Warm educational palette: emerald green, gold, creamy white
- Character name: هللة (female), future character: هلال (male)

## Gotchas

- All content is in Arabic; keep RTL (dir="rtl") on all pages
- Key points and quiz options are stored as JSON strings in DB columns
- Tips rotation is day-of-year based (deterministic, no DB state needed)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
