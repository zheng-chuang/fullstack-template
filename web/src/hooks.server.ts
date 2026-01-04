import type { Handle } from '@sveltejs/kit';
import { serverFetch } from '$lib/server/api';

export const handle: Handle = async ({ event, resolve }) => {
	// Get token from cookie
	const token = event.cookies.get('token');

	if (token) {
		try {
			const user = await serverFetch<{ id: number; email: string; username: string }>(
				'/auth/me',
				{ token }
			);
			event.locals.user = user;
		} catch {
			// Invalid token, clear it
			event.cookies.delete('token', { path: '/' });
			event.locals.user = null;
		}
	} else {
		event.locals.user = null;
	}

	return resolve(event);
};
