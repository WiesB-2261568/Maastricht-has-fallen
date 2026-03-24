<script lang="ts">
	import type { Snippet } from 'svelte';
	import { signOut } from '$lib/auth-client';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import {
		ShieldCheck,
		LogOut,
		LayoutDashboard,
		ArrowLeft,
		ClipboardList,
		Menu,
		X,
		Inbox
	} from '@lucide/svelte';
	import { page } from '$app/state';

	type PageData = {
		user: { id: string; name: string; email: string; image?: string | null };
	};

	let { data, children }: { data: PageData; children: Snippet } = $props();

	let mobileMenuOpen = $state(false);

	const navItems = [
		{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
		{ href: '/admin/opdrachten', label: 'Opdrachten', icon: ClipboardList, exact: false },
		{ href: '/admin/inzendingen', label: 'Inzendingen', icon: Inbox, exact: false }
	];

	function isActive(href: string, exact: boolean) {
		return exact ? page.url.pathname === href : page.url.pathname.startsWith(href);
	}

	async function handleSignOut() {
		await signOut({
			fetchOptions: {
				onSuccess: () => {
					window.location.href = '/';
				}
			}
		});
	}
</script>

<div class="flex min-h-screen flex-col">
	<header class="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
		<div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
			<!-- Logo + admin badge -->
			<div class="flex items-center gap-3">
				<a href="/admin" class="flex items-center gap-2">
					<div
						class="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
					>
						M
					</div>
					<span class="hidden text-sm font-semibold tracking-tight text-foreground sm:block">
						Maastricht Has Fallen
					</span>
				</a>
				<Badge variant="secondary" class="gap-1 text-xs">
					<ShieldCheck class="h-3 w-3" />
					Admin
				</Badge>
			</div>

			<!-- Desktop nav -->
			<nav class="hidden items-center gap-1 md:flex">
				{#each navItems as item}
					<a
						href={item.href}
						class="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors
						{isActive(item.href, item.exact)
							? 'bg-accent font-medium text-accent-foreground'
							: 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'}"
					>
						<item.icon class="h-4 w-4" />
						{item.label}
					</a>
				{/each}
			</nav>

			<!-- Right side -->
			<div class="flex items-center gap-2">
				<!-- Back to app (desktop) -->
				<Button
					variant="ghost"
					size="sm"
					href="/app/opdrachten"
					class="hidden gap-2 text-muted-foreground hover:text-foreground md:flex"
				>
					<ArrowLeft class="h-4 w-4" />
					Terug naar app
				</Button>

				<Separator orientation="vertical" class="hidden h-5 md:block" />

				<!-- User info (desktop) -->
				<div class="hidden items-center gap-2 md:flex">
					{#if data.user?.image}
						<img
							src={data.user.image}
							alt={data.user.name}
							referrerpolicy="no-referrer"
							class="h-7 w-7 rounded-full object-cover"
						/>
					{:else}
						<div
							class="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground"
						>
							{data.user?.name?.charAt(0).toUpperCase() ?? '?'}
						</div>
					{/if}
					<span class="max-w-32 truncate text-sm text-muted-foreground">
						{data.user?.name}
					</span>
				</div>

				<Separator orientation="vertical" class="hidden h-5 md:block" />

				<!-- Logout (desktop) -->
				<Button
					variant="ghost"
					size="sm"
					onclick={handleSignOut}
					class="hidden gap-2 text-muted-foreground hover:text-foreground md:flex"
				>
					<LogOut class="h-4 w-4" />
					Uitloggen
				</Button>

				<!-- Mobile menu toggle -->
				<Button
					variant="ghost"
					size="sm"
					onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
					class="md:hidden"
					aria-label="Menu"
				>
					{#if mobileMenuOpen}
						<X class="h-5 w-5" />
					{:else}
						<Menu class="h-5 w-5" />
					{/if}
				</Button>
			</div>
		</div>

		<!-- Mobile menu -->
		{#if mobileMenuOpen}
			<div class="border-t border-border/40 bg-background px-4 py-3 md:hidden">
				<!-- User info -->
				<div class="flex items-center gap-3 pb-3">
					{#if data.user?.image}
						<img
							src={data.user.image}
							alt={data.user.name}
							referrerpolicy="no-referrer"
							class="h-8 w-8 rounded-full object-cover"
						/>
					{:else}
						<div
							class="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium text-foreground"
						>
							{data.user?.name?.charAt(0).toUpperCase() ?? '?'}
						</div>
					{/if}
					<div class="flex flex-col">
						<span class="text-sm font-medium text-foreground">{data.user?.name}</span>
						<span class="text-xs text-muted-foreground">{data.user?.email}</span>
					</div>
				</div>

				<Separator class="mb-3" />

				<nav class="flex flex-col gap-1">
					{#each navItems as item}
						<a
							href={item.href}
							onclick={() => (mobileMenuOpen = false)}
							class="flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors
							{isActive(item.href, item.exact)
								? 'bg-accent font-medium text-accent-foreground'
								: 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'}"
						>
							<item.icon class="h-4 w-4" />
							{item.label}
						</a>
					{/each}

					<Separator class="my-1" />

					<a
						href="/app/opdrachten"
						onclick={() => (mobileMenuOpen = false)}
						class="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
					>
						<ArrowLeft class="h-4 w-4" />
						Terug naar app
					</a>

					<button
						onclick={handleSignOut}
						class="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
					>
						<LogOut class="h-4 w-4" />
						Uitloggen
					</button>
				</nav>
			</div>
		{/if}
	</header>

	<main class="flex-1">
		{@render children()}
	</main>

	<footer class="border-t border-border/40 px-6 py-6">
		<div class="mx-auto flex max-w-6xl items-center justify-between">
			<span class="text-xs text-muted-foreground">Maastricht Has Fallen — Admin paneel</span>
			<p class="text-xs text-muted-foreground">© 2025</p>
		</div>
	</footer>
</div>
