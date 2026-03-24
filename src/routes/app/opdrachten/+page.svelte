<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { ClipboardList, MapPin, Construction } from '@lucide/svelte';
</script>

<svelte:head>
	<title>Opdrachten — Maastricht Has Fallen</title>
</svelte:head>

<div class="min-h-screen px-6 py-12">
	<div class="mx-auto max-w-4xl">
		<!-- Header -->
		<div class="mb-10">
			<div class="mb-2 flex items-center gap-2">
				<MapPin class="h-4 w-4 text-muted-foreground" />
				<span class="text-sm text-muted-foreground">Maastricht</span>
			</div>
			<h1 class="text-3xl font-bold tracking-tight text-foreground">Opdrachten</h1>
			<p class="mt-2 text-muted-foreground">
				Kies een opdracht, trek de stad in en dien je bewijs in.
			</p>
		</div>

		<!-- Placeholder state -->
		<Card.Root class="border-dashed border-border/50">
			<Card.Content class="flex flex-col items-center justify-center py-20 text-center">
				<div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
					<Construction class="h-8 w-8 text-muted-foreground" />
				</div>
				<Badge variant="secondary" class="mb-4">Binnenkort beschikbaar</Badge>
				<h2 class="text-xl font-semibold text-foreground">Opdrachten komen eraan</h2>
				<p class="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
					De opdrachten worden momenteel klaargezet door de admins. Kom later terug om te beginnen
					met spelen.
				</p>
				<div class="mt-6 flex gap-3">
					<Button variant="outline" href="/" size="sm">Terug naar home</Button>
				</div>
			</Card.Content>
		</Card.Root>

		<!-- Future: mission cards will go here -->
		<div class="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
			{#each Array(3) as _}
				<Card.Root class="border-border/40 opacity-40">
					<Card.Header class="pb-3">
						<div class="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
							<ClipboardList class="h-5 w-5 text-muted-foreground" />
						</div>
						<div class="h-4 w-32 rounded bg-muted"></div>
					</Card.Header>
					<Card.Content class="space-y-2">
						<div class="h-3 w-full rounded bg-muted"></div>
						<div class="h-3 w-4/5 rounded bg-muted"></div>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>
	</div>
</div>
