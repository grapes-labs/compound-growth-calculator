# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start development server
npm run build     # Type-check and build for production (tsc -b && vite build)
npm run lint      # Run ESLint
npm run preview   # Preview production build locally
```

**Test framework:** Vitest. Run `npm test` (single pass) or `npm run test:watch` (interactive). Test files live alongside source as `*.test.ts`.

## Design System & Coding Conventions

Read `.claude/SKILL.md` before writing any component. It specifies the Tailwind dark theme, teal/emerald accent palette, Recharts usage, `Intl.NumberFormat` rules, and TypeScript interface conventions.

## Architecture

**Purpose:** Compound interest and investment simulator. Users enter an initial lump sum, monthly/annual contributions, expected annual return rate, and time horizon — the app renders a year-by-year breakdown with interactive charts showing contributions vs. compounded interest earned.

**Tech stack:** React 19, TypeScript 5.9, Vite, Tailwind CSS v4 (via `@tailwindcss/vite`), React Router v7.

**Entry point chain:** `index.html` → `src/main.tsx` (mounts with `BrowserRouter`) → `src/App.tsx` (route definitions).

**Directory conventions (currently empty, ready for implementation):**
- `src/components/` — reusable UI components
- `src/pages/` — route-level page components
- `src/hooks/` — custom React hooks
- `src/utils/` — pure helper functions (compound interest calculations, formatters)

**TypeScript:** Strict mode is on. `noUnusedLocals`, `noUnusedParameters`, and `noUncheckedSideEffectImports` are enforced. The project uses two tsconfig files (`tsconfig.app.json` for `src/`, `tsconfig.node.json` for `vite.config.ts`).
