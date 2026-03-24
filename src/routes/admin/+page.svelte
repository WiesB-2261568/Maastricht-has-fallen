<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import {
		ShieldCheck,
		ClipboardList,
		Users,
		Trophy,
		Settings,
		Construction
	} from '@lucide/svelte';
</script>

<svelte:head>
	<title>Admin — Maastricht Has Fallen</title>
</svelte:head>

<div class="min-h-screen px-6 py-12">
	<div class="mx-auto max-w-6xl">
		<!-- Header -->
		<div class="mb-10">
			<div class="mb-2 flex items-center gap-2">
				<ShieldCheck class="h-4 w-4 text-muted-foreground" />
				<span class="text-sm text-muted-foreground">Beheer</span>
			</div>
			<h1 class="text-3xl font-bold tracking-tight text-foreground">Admin paneel</h1>
			<p class="mt-2 text-muted-foreground">
				Beheer opdrachten, teams en spelers van Maastricht Has Fallen.
			</p>
		</div>

		<!-- Feature cards -->
		<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each [{ icon: ClipboardList, title: 'Opdrachten beheren', description: 'Bekijk ingediende opdrachten en keur ze goed of af.', badge: 'Binnenkort' }, { icon: Users, title: 'Teams & spelers', description: 'Bekijk alle teams en leden die deelnemen aan het spel.', badge: 'Binnenkort' }, { icon: Trophy, title: 'Leaderboard beheren', description: 'Bekijk en beheer het klassement van alle teams.', badge: 'Binnenkort' }, { icon: Settings, title: 'Instellingen', description: 'Configureer het spel, seizoenen en andere instellingen.', badge: 'Binnenkort' }] as item}
				<Card.Root class="border-border/50 opacity-60">
					<Card.Header class="pb-3">
						<div class="mb-3 flex items-center justify-between">
							<div class="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
								<item.icon class="h-5 w-5 text-muted-foreground" />
							</div>
							<Badge variant="secondary" class="text-xs">{item.badge}</Badge>
						</div>
						<Card.Title class="text-base">{item.title}</Card.Title>
					</Card.Header>
					<Card.Content>
						<p class="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>

		<!-- Coming soon notice -->
		<Card.Root class="mt-10 border-dashed border-border/50">
			<Card.Content class="flex flex-col items-center justify-center py-16 text-center">
				<div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
					<Construction class="h-7 w-7 text-muted-foreground" />
				</div>
				<Badge variant="outline" class="mb-4">In ontwikkeling</Badge>
				<h2 class="text-lg font-semibold text-foreground">Functionaliteit komt eraan</h2>
				<p class="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
					Het admin paneel wordt momenteel uitgewerkt. De bovenstaande secties worden stap voor stap
					toegevoegd.
				</p>
			</Card.Content>
		</Card.Root>
	</div>
</div>
