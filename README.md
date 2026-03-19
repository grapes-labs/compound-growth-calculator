# Compound Growth

**Compound Growth** is an interactive compound interest and regular investing simulator that lets you visualise how your money grows over time. Enter an initial lump sum, set a monthly or annual contribution, choose an expected annual return rate and a time horizon, and the app instantly renders a year-by-year breakdown alongside an interactive chart — showing the split between your contributions and the interest earned through compounding. Whether you're planning for retirement, saving for a house deposit, or simply exploring how small differences in return rate or saving frequency can dramatically change outcomes, Compound Growth gives you a clear, intuitive picture of the power of time and consistency in investing.

## Tech Stack

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)

## Project Structure

```
src/
  components/   # Reusable UI components
  pages/        # Route-level page components
  hooks/        # Custom React hooks
  utils/        # Pure helper functions (compound interest calculations, formatters, etc.)
```

## Getting Started

```bash
npm install
npm run dev       # start dev server
npm run build     # type-check + production build
npm run lint      # ESLint
npm test          # Vitest (single pass)
```

## Deployment

Configured for Vercel. `vercel.json` sets the build command, output directory, and SPA rewrites.

```bash
vercel --prod
```

---

## Claude Code Setup

### GitHub MCP Server

`.mcp.json` registers the official GitHub MCP server so Claude Code can interact with issues, PRs, and releases without leaving the editor.

#### 1. Create a GitHub Personal Access Token

1. Go to **GitHub → Settings → Developer settings → Personal access tokens**.
2. Grant at minimum: `repo` (read + write) and `read:user`.
3. Copy the token.

#### 2. Expose the token

`.mcp.json` reads `GITHUB_TOKEN` from the environment and passes it to the server as `GITHUB_PERSONAL_ACCESS_TOKEN`. Set it in **one** of:

**Option A — shell profile (global)**

```bash
# ~/.bashrc or ~/.zshrc
export GITHUB_TOKEN="ghp_your_token_here"
```

**Option B — project local settings (gitignored, per-project)**

Add to `.claude/settings.local.json`:

```json
{
  "env": {
    "GITHUB_TOKEN": "ghp_your_token_here"
  }
}
```

> **Never put the raw token in `.mcp.json`** — that file is committed to git.

#### 3. Approve the server

On first open, Claude Code will prompt you to approve the `github` MCP server. Click **Allow**. Verify with `/mcp` — `github` should show as connected.

---

### Auto-commit After Build

`.claude/settings.json` wires a `PostToolUse` hook to `.claude/hooks/post-build-commit.mjs`. After every successful `npm run build`, the hook detects Vite's `✓ built in` marker and injects a prompt into Claude's context instructing it to review `git diff`, stage changed files, and write a descriptive commit — automatically, in the same session.

Failed builds and non-build commands are ignored silently.
