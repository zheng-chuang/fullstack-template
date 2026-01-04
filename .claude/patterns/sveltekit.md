# SvelteKit Patterns

## 1. Environment Variables

### Server-side (Private)

```typescript
// src/lib/server/api.ts
import { env } from '$env/dynamic/private';

const BACKEND_URL = env.BACKEND_URL || 'http://localhost:8000';
```

### Client-side (Public)

```typescript
// Only PUBLIC_ prefixed vars are exposed to client
import { env } from '$env/dynamic/public';

const apiUrl = env.PUBLIC_API_URL;
```

## 2. Server Hooks

```typescript
// src/hooks.server.ts
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  // Get token from cookie
  const token = event.cookies.get('token');

  if (token) {
    try {
      const user = await fetchUser(token);
      event.locals.user = user;
    } catch {
      event.cookies.delete('token', { path: '/' });
      event.locals.user = null;
    }
  } else {
    event.locals.user = null;
  }

  return resolve(event);
};
```

## 3. API Proxy Pattern

```typescript
// src/routes/api/[...path]/+server.ts
import { env } from '$env/dynamic/private';
import type { RequestHandler } from './$types';

const BACKEND_URL = env.BACKEND_URL || 'http://localhost:8000';

export const GET: RequestHandler = async ({ params, request, cookies }) => {
  const token = cookies.get('token');

  const response = await fetch(`${BACKEND_URL}/api/${params.path}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  });
};

export const POST: RequestHandler = async ({ params, request, cookies }) => {
  const token = cookies.get('token');
  const body = await request.json();

  const response = await fetch(`${BACKEND_URL}/api/${params.path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  });
};
```

## 4. Page Load Functions

### Server-side Data Loading

```typescript
// src/routes/dashboard/+page.server.ts
import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user) {
    throw redirect(302, '/login');
  }

  const token = cookies.get('token');
  const data = await fetchDashboardData(token);

  return {
    user: locals.user,
    dashboard: data,
  };
};
```

### Form Actions

```typescript
// src/routes/login/+page.server.ts
import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const formData = await request.formData();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const { access_token } = await login(email, password);

      cookies.set('token', access_token, {
        path: '/',
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      throw redirect(302, '/');
    } catch (error) {
      return fail(400, { email, error: 'Invalid credentials' });
    }
  },
};
```

## 5. Protected Routes

```typescript
// src/routes/(protected)/+layout.server.ts
import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: LayoutServerLoad = async ({ locals }) => {
  if (!locals.user) {
    throw redirect(302, '/login');
  }

  return {
    user: locals.user,
  };
};
```
