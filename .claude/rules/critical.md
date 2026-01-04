# Critical Rules (Must Read)

> These are lessons learned from real issues. Follow them strictly!

## 1. Command Execution Directory

```bash
# Correct - frontend commands must be in web directory
cd web && npm run check
cd web && npm run dev

# Wrong - don't run npm in project root
npm run check  # Error: no package.json
```

## 2. SSR Page Data Pattern

```svelte
<script lang="ts">
  let { data } = $props();

  // Initialize with SSR data (warning expected, this is correct)
  let items = $state(data.items);

  // Must use $effect to sync on navigation
  $effect(() => {
    items = data.items;
  });

  // Auto-refresh (5s interval)
  $effect(() => {
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  });
</script>
```

## 3. SSR Authentication Check

```svelte
// Correct - derive from SSR data
const isAuthenticated = $derived(!!data.user);

// Wrong - store is empty during SSR
{#if auth.isAuthenticated}  // Page won't render!
```

## 4. Post-Login/Register Navigation

```typescript
// Correct - must invalidateAll to refresh SSR data
await auth.login(email, password);
await invalidateAll();  // Refresh +layout.server.ts
goto('/');

// Wrong - direct navigation won't update page
await auth.login(email, password);
goto('/');  // data.user is still null!
```

## 5. shadcn-svelte Component Imports

```svelte
// Card, Dialog, Form, Table, Select use namespace imports
import * as Card from '$lib/components/ui/card/index.js';
import * as Form from '$lib/components/ui/form/index.js';
import * as Dialog from '$lib/components/ui/dialog/index.js';
import * as Table from '$lib/components/ui/table/index.js';
import * as Select from '$lib/components/ui/select/index.js';

// Simple components from unified entry
import { Button, Input, Label } from '$lib/components/ui';
```

Component naming with namespace:
- `<Table>` -> `<Table.Root>`
- `<TableHeader>` -> `<Table.Header>`
- `<TableRow>` -> `<Table.Row>`
- `<TableCell>` -> `<Table.Cell>`

## 6. API Proxy Architecture

```
Browser -> SvelteKit (/api/[...path]) -> FastAPI (localhost:8000)
```

- Frontend `api.ts` uses relative paths `/api/...`
- JWT Token stored in httpOnly Cookie
- No CORS handling needed

## 7. Database Migration (Model Rename)

SQLModel's `create_all()` only creates new tables, won't rename or migrate:

```python
# If you rename Journal to Note
class Note(SQLModel, table=True):
    __tablename__ = "notes"  # Creates new empty table!
```

**Manual migration required**:

```bash
# Check table structure
sqlite3 app.db ".schema notes"
sqlite3 app.db ".schema journals"

# Manual migration (preserve data)
sqlite3 app.db "DROP TABLE notes; ALTER TABLE journals RENAME TO notes;"
```

## 8. Avoid SSR fetch warnings in $effect

Ensure `browser` check comes after dependency access:

```svelte
// Correct - access dependency first, then check browser
$effect(() => {
  const period = selectedPeriod;  // Establish dependency tracking
  if (!browser) return;           // Early return for SSR
  fetchData(period);              // Actual fetch
});

// Wrong - function call has implicit dependency
$effect(() => {
  if (!browser) return;
  const { start, end } = getDateRange();  // Dependency after browser check
  api.getData(start, end);  // SSR warning
});
```
