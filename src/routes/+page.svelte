<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		MapPin,
		Camera,
		CheckCircle,
		Trophy,
		Users,
		ChevronRight,
		Map,
		ShieldCheck,
		ClipboardList
	} from '@lucide/svelte';
</script>

<!-- Navigation -->
<nav
	class="fixed top-0 right-0 left-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md"
>
	<div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
		<div class="flex items-center gap-2">
			<div
				class="flex h-8 w-8 items-center justify-center rounded-md bg-primary font-bold text-primary-foreground"
			>
				M
			</div>
			<span class="font-semibold tracking-tight text-foreground">Maastricht Has Fallen</span>
		</div>

		<div class="hidden items-center gap-6 md:flex">
			<a
				href="#hoe-werkt-het"
				class="text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				Hoe werkt het
			</a>
			<a
				href="#features"
				class="text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				Features
			</a>
			<a
				href="#leaderboard"
				class="text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				Leaderboard
			</a>
		</div>

		<div class="flex items-center gap-3">
			<Button variant="ghost" size="sm" href="/auth/login">Log in</Button>
			<Button size="sm" href="/auth/login">Doe mee</Button>
		</div>
	</div>
</nav>

<!-- Hero -->
<section
	class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-16 text-center"
>
	<!-- Background grid -->
	<div
		class="pointer-events-none absolute inset-0 opacity-[0.04]"
		style="background-image: linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px); background-size: 64px 64px;"
	></div>

	<!-- Subtle glow -->
	<div
		class="pointer-events-none absolute top-1/3 left-1/2 h-125 w-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-primary/10 to-transparent blur-3xl"
	></div>

	<Badge variant="secondary" class="mb-6 gap-1.5 px-4 py-1.5 text-xs">
		<MapPin class="h-3 w-3" />
		Exclusief voor Scouting Lommel
	</Badge>

	<h1 class="max-w-4xl text-5xl leading-tight font-bold tracking-tight text-foreground md:text-7xl">
		De stad is gevallen.
		<span class="mt-1 block text-muted-foreground">Verover haar terug.</span>
	</h1>

	<p class="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
		Maastricht Has Fallen is een stadsspel voor Scouting Lommel. Trek de stad in, voltooi opdrachten
		in verschillende zones, maak een foto als bewijs en klim het klassement.
	</p>

	<div class="mt-10 flex flex-wrap items-center justify-center gap-4">
		<Button size="lg" href="/auth/login" class="gap-2 px-8">
			Log in met je scoutingaccount
			<ChevronRight class="h-4 w-4" />
		</Button>
		<Button size="lg" variant="outline" href="#hoe-werkt-het" class="px-8">Hoe werkt het?</Button>
	</div>

	<p class="mt-5 text-xs text-muted-foreground">
		Enkel toegankelijk met een <span class="font-medium text-foreground">@scoutinglommel.be</span> account.
	</p>

	<!-- Stats -->
	<div class="mt-20 grid grid-cols-3 gap-8 md:gap-20">
		{#each [{ value: 'Zones', label: 'Verspreid over de stad' }, { value: 'Opdrachten', label: 'In elke zone' }, { value: 'Leaderboard', label: 'Op basis van goedkeuringen' }] as stat}
			<div class="text-center">
				<p class="text-xl font-bold text-foreground">{stat.value}</p>
				<p class="mt-1 text-sm text-muted-foreground">{stat.label}</p>
			</div>
		{/each}
	</div>
</section>

<Separator />

<!-- How it works -->
<section id="hoe-werkt-het" class="px-6 py-24">
	<div class="mx-auto max-w-5xl">
		<div class="mb-16 text-center">
			<Badge variant="outline" class="mb-4">Hoe werkt het?</Badge>
			<h2 class="text-4xl font-bold tracking-tight text-foreground">Van opdracht tot punten</h2>
			<p class="mt-4 text-lg text-muted-foreground">Zo speel je mee met Maastricht Has Fallen.</p>
		</div>

		<div class="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
			{#each [{ step: '01', icon: ShieldCheck, title: 'Log in', description: 'Gebruik je @scoutinglommel.be account om in te loggen. Geen account? Dit had je al lang in orde moeten maken.' }, { step: '02', icon: Map, title: 'Kies een zone', description: 'De stad is opgedeeld in zones. Elke zone heeft eigen opdrachten die je ter plaatse moet uitvoeren.' }, { step: '03', icon: Camera, title: 'Voer de opdracht uit', description: 'Voltooi de opdracht en dien hem in met een foto als bewijs en je GPS-locatie.' }, { step: '04', icon: Trophy, title: 'Scoor punten', description: 'Een admin keurt je inzending goed of af. Goedgekeurde opdrachten leveren punten op voor het klassement.' }] as item}
				<div class="relative">
					<div class="mb-4 flex items-center gap-3">
						<div
							class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-border bg-background text-xs font-bold text-muted-foreground"
						>
							{item.step}
						</div>
						<div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
							<item.icon class="h-5 w-5 text-foreground" />
						</div>
					</div>
					<h3 class="mb-2 font-semibold text-foreground">{item.title}</h3>
					<p class="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<Separator />

<!-- Features -->
<section id="features" class="px-6 py-24">
	<div class="mx-auto max-w-6xl">
		<div class="mb-16 text-center">
			<Badge variant="outline" class="mb-4">Features</Badge>
			<h2 class="text-4xl font-bold tracking-tight text-foreground">Alles in één platform</h2>
			<p class="mt-4 text-lg text-muted-foreground">
				Wat je kan verwachten van Maastricht Has Fallen.
			</p>
		</div>

		<div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each [{ icon: Map, title: 'Zones door de stad', description: 'Maastricht is opgedeeld in verschillende zones. Verken elke hoek van de stad en ontdek de opdrachten die er wachten.', badge: null }, { icon: ClipboardList, title: 'Opdrachten indienen', description: 'Dien een voltooide opdracht in via het platform. Voeg een foto toe als bewijs — je GPS-locatie wordt automatisch meegestuurd.', badge: null }, { icon: Camera, title: 'Foto als bewijs', description: 'Elke inzending heeft een foto nodig. Zo weten de admins dat je echt ter plaatse bent geweest.', badge: null }, { icon: CheckCircle, title: 'Admin goedkeuring', description: 'Admins beoordelen elke inzending en keuren ze goed of af. Zo blijft het spel eerlijk voor iedereen.', badge: null }, { icon: Trophy, title: 'Leaderboard', description: 'Op basis van goedgekeurde opdrachten wordt een klassement bijgehouden. Wie staat er bovenaan?', badge: null }, { icon: Users, title: 'Teams', description: 'Speel samen in een team. Teamwerk loont — opdrachten kunnen samen worden uitgevoerd.', badge: null }] as feature}
				<Card.Root
					class="border-border/50 transition-all duration-200 hover:border-border hover:shadow-sm"
				>
					<Card.Header class="pb-3">
						<div class="mb-3 flex items-center justify-between">
							<div
								class="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground"
							>
								<feature.icon class="h-5 w-5" />
							</div>
							{#if feature.badge}
								<Badge variant="secondary" class="text-xs">{feature.badge}</Badge>
							{/if}
						</div>
						<Card.Title class="text-base">{feature.title}</Card.Title>
					</Card.Header>
					<Card.Content>
						<p class="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>
	</div>
</section>

<Separator />

<!-- CTA -->
<section class="px-6 py-24">
	<div class="mx-auto max-w-2xl text-center">
		<div class="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
			<MapPin class="h-8 w-8 text-foreground" />
		</div>
		<h2 class="text-4xl font-bold tracking-tight text-foreground">
			Klaar om de stad in te trekken?
		</h2>
		<p class="mt-4 text-lg text-muted-foreground">
			Log in met je Scouting Lommel account en begin meteen aan je eerste opdracht.
		</p>
		<div class="mt-8 flex flex-wrap items-center justify-center gap-4">
			<Button size="lg" href="/auth/login" class="gap-2 px-10">
				Log in met scoutingaccount
				<ChevronRight class="h-4 w-4" />
			</Button>
		</div>
		<p class="mt-4 text-xs text-muted-foreground">
			Enkel toegankelijk met een <span class="font-medium text-foreground">@scoutinglommel.be</span> e-mailadres.
		</p>
	</div>
</section>

<!-- Footer -->
<footer class="border-t border-border/40 px-6 py-10">
	<div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
		<div class="flex items-center gap-2">
			<div
				class="flex h-6 w-6 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground"
			>
				M
			</div>
			<span class="text-sm text-muted-foreground">Maastricht Has Fallen</span>
		</div>
		<p class="text-xs text-muted-foreground">© 2025 Scouting Lommel. Alle rechten voorbehouden.</p>
		<div class="flex gap-4">
			<a
				href="mailto:info@scoutinglommel.be"
				class="text-xs text-muted-foreground transition-colors hover:text-foreground"
			>
				Contact
			</a>
		</div>
	</div>
</footer>
