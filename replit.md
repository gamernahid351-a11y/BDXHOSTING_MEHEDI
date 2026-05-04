# Workspace

## Overview

**NXT Hosting** — A Telegram bot hosting admin panel for Bangladeshi users. Admins manage users, packages (priced in ৳ Taka), and running bot instances from a dark control panel dashboard.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite (port 5173, proxy at /)
- **UI**: Tailwind CSS, shadcn/ui, Framer Motion

## Artifacts

- **Bot Hosting Panel** (`artifacts/bot-hosting`) — Admin frontend at `/` (port 5173)
- **API Server** (`artifacts/api-server`) — Express backend at `/api` (port 8080)

## Pages

- `/` — Dashboard: stats (users, running bots, revenue in ৳, packages), recent users
- `/packages` — Package management (name, ৳ price, bot slots, active status)
- `/users` — User management (assign packages, view slot usage, expiry)
- `/bots` — Bot instances (start/stop, view status, edit contact DM)
- `/settings` — Admin settings (site name, contact DM, support contact, announcements)

## DB Schema (`lib/db/src/schema/`)

- `packages` — Hosting packages with ৳ pricing and bot slot limits
- `users` — Users with roles (admin/user), assigned packages, and expiry
- `bots` — Bot instances with status (running/stopped/error), token, contact DM
- `settings` — Global admin settings (contact DM, announcements, etc.)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Notes

- After running codegen, fix `lib/api-zod/src/index.ts` to only export from `./generated/api` (orval regenerates it with wrong exports)
- Port 5173 used for frontend (must be a supported Replit port)
- Prices displayed with ৳ symbol throughout the UI
