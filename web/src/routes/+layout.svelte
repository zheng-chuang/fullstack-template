<script lang="ts">
	import '../app.css';
	let { children, data } = $props();
</script>

<svelte:head>
	<title>Fullstack Template</title>
</svelte:head>

<div class="min-h-screen bg-background">
	<header class="border-b">
		<div class="container mx-auto flex h-14 items-center px-4">
			<a href="/" class="font-semibold">Fullstack Template</a>
			<nav class="ml-auto flex items-center gap-4">
				{#if data.user}
					<span class="text-sm text-muted-foreground">{data.user.username}</span>
					<a href="/logout" class="text-sm hover:underline">Logout</a>
				{:else}
					<a href="/login" class="text-sm hover:underline">Login</a>
					<a href="/register" class="text-sm hover:underline">Register</a>
				{/if}
			</nav>
		</div>
	</header>
	<main class="container mx-auto px-4 py-8">
		{@render children()}
	</main>
</div>
