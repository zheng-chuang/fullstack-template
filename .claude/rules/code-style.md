# Code Style Guide

## 0. Tailwind CSS

Prefer native classes over arbitrary values:

```css
/* Correct - use native classes */
w-45      /* 180px */
w-60      /* 240px */
p-4       /* 16px */

/* Avoid - arbitrary values */
w-[180px]
w-[240px]
p-[16px]
```

Width conversion: `w-{n}` = `n * 4px`
- `w-45` = 180px
- `w-60` = 240px
- `w-80` = 320px

## 1. Python (Backend)

### 1.1 datetime.utcnow() is Deprecated

```python
# Correct - use timezone-aware UTC time
from datetime import datetime, timezone

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

# In models
created_at: datetime = Field(default_factory=utc_now)

# Wrong - deprecated
datetime.utcnow()  # DeprecationWarning
```

### 1.2 Code Style

- Follow PEP 8
- Use type hints
- Use sync functions (not async) with SQLModel Session
- Use Pydantic v2 for models
- Use `Decimal` for monetary amounts

```python
# Good
from decimal import Decimal
from typing import Optional
from sqlmodel import Session

def get_item(item_id: int, session: Session) -> Item:
    ...

# Bad
async def get_item(item_id):
    ...
```

## 2. TypeScript (Frontend)

- Strict mode (`strict: true`)
- Prefer `interface` for type definitions
- Components use PascalCase
- Files use kebab-case
- Avoid `any` type

```typescript
// Good
interface User {
  id: number;
  email: string;
  username: string;
}

// Bad
type User = {
  id: any;
  email: any;
}
```

## 3. Git Commit Convention

Use semantic commit messages:

```
feat: add user authentication
fix: correct calculation precision issue
style: adjust card component styling
refactor: restructure API routes
docs: update README
chore: upgrade dependencies
test: add unit tests
```

## 4. Dependency Management

### Python (uv)

```bash
uv add fastapi           # Add dependency
uv add --dev pytest      # Add dev dependency
uv sync                  # Sync dependencies
uv run uvicorn app.main:app --reload  # Run
```

### Frontend (npm)

```bash
cd web && npm install
cd web && npm run dev
cd web && npm run check
```

### shadcn-svelte

```bash
cd web && npx shadcn-svelte@latest add button
cd web && npx shadcn-svelte@latest add card
cd web && npx shadcn-svelte@latest add dialog
```
