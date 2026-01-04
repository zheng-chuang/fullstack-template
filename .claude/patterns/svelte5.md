# Svelte 5 Patterns

## 1. Runes Basics

### $state - Reactive State

```svelte
<script lang="ts">
  let count = $state(0);
  let items = $state<string[]>([]);

  function increment() {
    count++;
  }

  function addItem(item: string) {
    items.push(item);  // Direct mutation works
  }
</script>
```

### $derived - Computed Values

```svelte
<script lang="ts">
  let items = $state<Item[]>([]);

  // Simple derived
  const total = $derived(items.length);

  // Complex derived
  const filteredItems = $derived(
    items.filter(item => item.active)
  );
</script>
```

### $effect - Side Effects

```svelte
<script lang="ts">
  let searchTerm = $state('');

  // Runs when dependencies change
  $effect(() => {
    console.log('Search term changed:', searchTerm);
  });

  // With cleanup
  $effect(() => {
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  });
</script>
```

## 2. SSR Data Synchronization

```svelte
<script lang="ts">
  let { data } = $props();

  // Initialize with SSR data
  let items = $state(data.items);

  // CRITICAL: Sync on navigation
  $effect(() => {
    items = data.items;
  });

  // Auth check from SSR data
  const isAuthenticated = $derived(!!data.user);
</script>
```

## 3. Props Pattern

```svelte
<script lang="ts">
  interface Props {
    title: string;
    count?: number;
    onUpdate?: (value: number) => void;
  }

  let { title, count = 0, onUpdate }: Props = $props();
</script>
```

## 4. Snippets (Replacing Slots)

```svelte
<!-- Parent.svelte -->
<script lang="ts">
  import Child from './Child.svelte';
</script>

<Child>
  {#snippet header()}
    <h1>Header Content</h1>
  {/snippet}

  {#snippet content(item)}
    <p>{item.name}</p>
  {/snippet}
</Child>

<!-- Child.svelte -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    header: Snippet;
    content: Snippet<[{ name: string }]>;
  }

  let { header, content }: Props = $props();
</script>

<div>
  {@render header()}
  {@render content({ name: 'Example' })}
</div>
```

## 5. Event Handling

```svelte
<script lang="ts">
  interface Props {
    onclick?: (e: MouseEvent) => void;
  }

  let { onclick }: Props = $props();
</script>

<button {onclick}>Click me</button>
```

## 6. Two-way Binding with $bindable

```svelte
<!-- Input.svelte -->
<script lang="ts">
  interface Props {
    value: string;
  }

  let { value = $bindable() }: Props = $props();
</script>

<input bind:value />

<!-- Usage -->
<script lang="ts">
  let name = $state('');
</script>

<Input bind:value={name} />
```

## 7. Browser Check in $effect

```svelte
<script lang="ts">
  import { browser } from '$app/environment';

  // Correct - access dependencies before browser check
  $effect(() => {
    const currentValue = someReactiveValue;
    if (!browser) return;

    // Client-side only code
    fetchData(currentValue);
  });
</script>
```
