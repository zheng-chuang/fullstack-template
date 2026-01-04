<script lang="ts">
	let { data } = $props();
</script>

<div class="mx-auto max-w-2xl text-center">
	<h1 class="text-4xl font-bold tracking-tight">Welcome to Fullstack Template</h1>
	<p class="mt-4 text-lg text-muted-foreground">
		A modern full-stack application template with FastAPI + SvelteKit
	</p>

	{#if data.user}
		<p class="mt-8 text-lg">
			Hello, <span class="font-semibold">{data.user.username}</span>!
		</p>
	{:else}
		<div class="mt-8 flex justify-center gap-4">
			<a
				href="/login"
				class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
			>
				Login
			</a>
			<a
				href="/register"
				class="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
			>
				Register
			</a>
		</div>
	{/if}
</div>

<section class="mt-16">
	<h2 class="text-2xl font-semibold">Tech Stack</h2>
	<div class="mt-6 grid gap-4 sm:grid-cols-2">
		<div class="rounded-lg border p-4">
			<h3 class="font-semibold">Backend</h3>
			<ul class="mt-2 text-sm text-muted-foreground">
				<li>FastAPI</li>
				<li>SQLModel + SQLite</li>
				<li>JWT Authentication</li>
				<li>uv (package manager)</li>
			</ul>
		</div>
		<div class="rounded-lg border p-4">
			<h3 class="font-semibold">Frontend</h3>
			<ul class="mt-2 text-sm text-muted-foreground">
				<li>SvelteKit (SSR)</li>
				<li>Tailwind CSS</li>
				<li>shadcn-svelte</li>
				<li>superforms + Zod</li>
			</ul>
		</div>
	</div>
</section>
