# Fullstack Template - Claude Code Project Config

## Project Overview

Full-stack application template with FastAPI backend and SvelteKit frontend.

## Documentation Index

### Development Rules (`rules/`)

| File | Content | Priority |
|------|------|--------|
| [critical.md](./rules/critical.md) | Critical rules (must read) | High |
| [code-style.md](./rules/code-style.md) | Code style guide | Medium |
| [security.md](./rules/security.md) | Security guidelines | Medium |

### Code Patterns (`patterns/`)

| File | Content |
|------|------|
| [sveltekit.md](./patterns/sveltekit.md) | Environment, hooks, API proxy |
| [svelte5.md](./patterns/svelte5.md) | Runes, SSR data sync |
| [shadcn.md](./patterns/shadcn.md) | shadcn-svelte components |
| [fastapi.md](./patterns/fastapi.md) | Session, JWT, external API |

## Tech Stack

| Layer | Technology |
|------|------|
| Backend | FastAPI + SQLModel + uv |
| Frontend | SvelteKit (SSR) + shadcn-svelte + superforms |
| Styling | Tailwind CSS |
| Languages | Python 3.11+ / TypeScript 5+ |

## Quick Commands

```bash
# Backend
uv run uvicorn app.main:app --reload

# Frontend (must be in web directory)
cd web && npm run dev
cd web && npm run check
```

## Core Guidelines

### SSR Data Pattern

```svelte
<script lang="ts">
  let { data } = $props();

  // Initialize with SSR data
  let items = $state(data.items);

  // Sync on navigation
  $effect(() => {
    items = data.items;
  });
</script>
```

### SSR Authentication

```svelte
// Correct - derive from SSR data
const isAuthenticated = $derived(!!data.user);

// Wrong - store is empty during SSR
{#if auth.isAuthenticated}  // Won't render!
```

### Post-Login Navigation

```typescript
// Correct - must invalidateAll before navigation
await auth.login(email, password);
await invalidateAll();
goto('/');

// Wrong - page won't update
await auth.login(email, password);
goto('/');  // data.user is still null!
```

## Important Notes

1. **Frontend commands must run in `web/` directory**
2. **Use `$derived(!!data.user)` for SSR auth**, not stores
3. **Must `await invalidateAll()` after login** before navigation
