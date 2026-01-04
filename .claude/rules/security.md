# Security Guidelines

## 1. Authentication

### JWT Token Storage

```typescript
// Correct - httpOnly cookie (set by server)
// Token is automatically sent with requests

// Wrong - localStorage (XSS vulnerable)
localStorage.setItem('token', token);
```

### Password Hashing

```python
# Always use bcrypt
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)
```

## 2. Input Validation

### Backend - Pydantic

```python
from pydantic import BaseModel, EmailStr, constr

class UserCreate(BaseModel):
    email: EmailStr
    password: constr(min_length=8)
```

### Frontend - Zod

```typescript
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
```

## 3. API Security

### CORS Configuration

```python
# Only allow specific origins in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Rate Limiting

Consider adding rate limiting for:
- Login endpoints
- Registration endpoints
- API endpoints

## 4. Environment Variables

```bash
# Never commit .env files
# Use .env.example as template

# Required in production
SECRET_KEY=<random-32-char-string>
DATABASE_URL=<production-database-url>
```

## 5. SQL Injection Prevention

```python
# SQLModel/SQLAlchemy handles parameterization
# Never use string formatting for queries

# Good
statement = select(User).where(User.email == email)

# Bad - SQL injection risk
query = f"SELECT * FROM users WHERE email = '{email}'"
```

## 6. XSS Prevention

- Svelte auto-escapes by default
- Use `{@html}` only with sanitized content
- Validate and sanitize user input

```svelte
<!-- Safe - auto-escaped -->
<p>{userInput}</p>

<!-- Dangerous - only use with trusted/sanitized content -->
{@html sanitizedHtml}
```
