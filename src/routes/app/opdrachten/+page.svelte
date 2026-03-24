<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { MapPin, ClipboardList } from '@lucide/svelte';

	type Opdracht = {
		id: number;
		title: string;
		description: string;
		points: number;
		zone: number;
		createdAt: Date;
	};

	let { data }: { data: { opdrachten: Opdracht[] } } = $props();

	const groupedZones = $derived(
		[1, 2, 3, 4]
			.map((z) => ({
				zone: z,
				items: data.opdrachten.filter((o) => o.zone === z)
			}))
			.filter((g) => g.items.length > 0)
	);
</script>

<svelte:head>
	<title>Opdrachten — Maastricht Has Fallen</title>
</svelte:head>

<div class="min-h-screen px-4 py-8 md:px-6 md:py-12">
	<div class="mx-auto max-w-4xl">
		<!-- Header -->
		<div class="mb-8">
			<div class="mb-2 flex items-center gap-2">
				<MapPin class="h-4 w-4 text-muted-foreground" />
				<span class="text-sm text-muted-foreground">Maastricht</span>
			</div>
			<h1 class="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Opdrachten</h1>
			<p class="mt-2 text-sm text-muted-foreground md:text-base">
				Kies een opdracht, trek de stad in en dien je bewijs in.
			</p>
		</div>

		<!-- Empty state -->
		{#if data.opdrachten.length === 0}
			<Card.Root class="border-dashed border-border/50">
				<Card.Content class="flex flex-col items-center justify-center py-16 text-center">
					<div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
						<ClipboardList class="h-7 w-7 text-muted-foreground" />
					</div>
					<Badge variant="secondary" class="mb-4">Binnenkort beschikbaar</Badge>
					<h2 class="text-lg font-semibold text-foreground">Nog geen opdrachten</h2>
					<p class="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
						De opdrachten worden momenteel klaargezet. Kom later terug om te beginnen met spelen.
					</p>
				</Card.Content>
			</Card.Root>

			<!-- Grouped by zone -->
		{:else}
			<div class="space-y-8 md:space-y-10">
				{#each groupedZones as { zone, items } (zone)}
					<section>
						<!-- Zone header -->
						<div class="mb-4 flex items-center gap-3">
							<div class="flex items-center gap-2">
								<MapPin class="h-4 w-4 text-muted-foreground" />
								<h2 class="text-base font-semibold text-foreground md:text-lg">Zone {zone}</h2>
							</div>
							<Badge variant="secondary">
								{items.length}
								{items.length === 1 ? 'opdracht' : 'opdrachten'}
							</Badge>
						</div>

						<!-- Cards -->
						<div class="grid gap-4 md:grid-cols-2 md:gap-5">
							{#each items as item (item.id)}
								<Card.Root class="flex flex-col border-border/50">
									<Card.Header class="pb-2">
										<Card.Title class="line-clamp-2 text-base leading-snug">
											{item.title}
										</Card.Title>
									</Card.Header>
									<Card.Content class="flex flex-1 flex-col gap-3 pt-0">
										<p class="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
											{item.description}
										</p>
										<div class="mt-auto">
											<Badge variant="secondary" class="text-xs">{item.points} punten</Badge>
										</div>
									</Card.Content>
								</Card.Root>
							{/each}
						</div>
					</section>
				{/each}
			</div>
		{/if}
	</div>
</div>
