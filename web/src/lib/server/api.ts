/**
 * Server-side API utilities
 * Used in +page.server.ts and hooks.server.ts
 */

import { env } from '$env/dynamic/private';

const BACKEND_URL = env.BACKEND_URL || 'http://localhost:8000';

interface FetchOptions {
	method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
	body?: unknown;
	headers?: Record<string, string>;
	token?: string;
}

export async function serverFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
	const { method = 'GET', body, headers = {}, token } = options;

	const config: RequestInit = {
		method,
		headers: {
			'Content-Type': 'application/json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...headers
		}
	};

	if (body) {
		config.body = JSON.stringify(body);
	}

	const response = await fetch(`${BACKEND_URL}/api${endpoint}`, config);

	if (!response.ok) {
		const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
		throw new Error(error.detail || `HTTP ${response.status}`);
	}

	return response.json();
}
