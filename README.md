# Fullstack Template

A full-stack application template optimized for development with Claude Code.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + SQLModel + uv |
| Frontend | SvelteKit (SSR) + shadcn-svelte + superforms |
| Styling | Tailwind CSS v4 |
| Languages | Python 3.11+ / TypeScript 5+ |
| Database | SQLite (development) |

## Project Structure

```
.
├── .claude/              # Claude Code configuration
│   ├── CLAUDE.md         # Project overview
│   ├── settings.local.json
│   ├── rules/            # Development rules
│   └── patterns/         # Code patterns
├── app/                  # FastAPI backend
│   ├── main.py
│   ├── database.py
│   ├── models/
│   ├── routers/
│   └── services/
├── web/                  # SvelteKit frontend
│   ├── src/
│   │   ├── lib/
│   │   └── routes/
│   └── package.json
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── pyproject.toml
```

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 20+
- [uv](https://github.com/astral-sh/uv) (Python package manager)

### Development

1. **Setup environment**

```bash
cp .env.example .env
```

2. **Backend**

```bash
# Install dependencies
uv sync

# Run development server
uv run uvicorn app.main:app --reload
```

3. **Frontend**

```bash
cd web

# Install dependencies
npm install

# Run development server
npm run dev
```

4. **Access the app**

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Docker Deployment

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

Access at http://localhost:3000

## Development with Claude Code

This template is optimized for development with Claude Code. The `.claude/` directory contains:

- **CLAUDE.md**: Project overview and quick reference
- **rules/**: Development rules and best practices
  - `critical.md`: Must-read critical rules
  - `code-style.md`: Code style guidelines
  - `security.md`: Security guidelines
- **patterns/**: Code patterns and examples
  - `fastapi.md`: Backend patterns
  - `sveltekit.md`: SvelteKit patterns
  - `svelte5.md`: Svelte 5 runes patterns
  - `shadcn.md`: UI component patterns

## Key Commands

```bash
# Backend
uv run uvicorn app.main:app --reload
uv add <package>
uv run pytest

# Frontend (must be in web/)
cd web && npm run dev
cd web && npm run check
cd web && npx shadcn-svelte@latest add <component>
```

## License

MIT
