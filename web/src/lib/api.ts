/**
 * Client-side API utilities
 * Uses relative paths - SvelteKit will proxy to backend
 */

interface FetchOptions {
	method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
	body?: unknown;
	headers?: Record<string, string>;
}

class ApiClient {
	private baseUrl = '/api';

	async fetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
		const { method = 'GET', body, headers = {} } = options;

		const config: RequestInit = {
			method,
			headers: {
				'Content-Type': 'application/json',
				...headers
			},
			credentials: 'include'
		};

		if (body) {
			config.body = JSON.stringify(body);
		}

		const response = await fetch(`${this.baseUrl}${endpoint}`, config);

		if (!response.ok) {
			const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
			throw new Error(error.detail || `HTTP ${response.status}`);
		}

		return response.json();
	}

	// Auth endpoints
	async login(email: string, password: string) {
		return this.fetch<{ access_token: string }>('/auth/login', {
			method: 'POST',
			body: { email, password, username: email }
		});
	}

	async register(email: string, username: string, password: string) {
		return this.fetch('/auth/register', {
			method: 'POST',
			body: { email, username, password }
		});
	}

	async getMe() {
		return this.fetch<{ id: number; email: string; username: string }>('/auth/me');
	}
}

export const api = new ApiClient();
