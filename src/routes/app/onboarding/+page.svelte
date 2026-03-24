<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Users, Plus, LogIn, AlertCircle, Loader2 } from '@lucide/svelte';

	let { form } = $props();

	let mode = $state<'create' | 'join'>('create');
	let loading = $state(false);
</script>

<svelte:head>
	<title>Welkom — Maastricht Has Fallen</title>
</svelte:head>

<div class="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-12">
	<div class="w-full max-w-md">
		<!-- Header -->
		<div class="mb-8 text-center">
			<div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
				<Users class="h-7 w-7 text-foreground" />
			</div>
			<h1 class="text-2xl font-bold tracking-tight text-foreground">Kies je team</h1>
			<p class="mt-2 text-sm text-muted-foreground">
				Voordat je kan beginnen moet je een team aanmaken of bij een bestaand team aansluiten.
			</p>
		</div>

		<!-- Mode toggle -->
		<div class="mb-6 flex rounded-lg border border-border bg-muted p-1">
			<button
				type="button"
				onclick={() => (mode = 'create')}
				class="flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all
				{mode === 'create'
					? 'bg-background text-foreground shadow-sm'
					: 'text-muted-foreground hover:text-foreground'}"
			>
				<Plus class="h-4 w-4" />
				Team aanmaken
			</button>
			<button
				type="button"
				onclick={() => (mode = 'join')}
				class="flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all
				{mode === 'join'
					? 'bg-background text-foreground shadow-sm'
					: 'text-muted-foreground hover:text-foreground'}"
			>
				<LogIn class="h-4 w-4" />
				Team joinen
			</button>
		</div>

		<!-- Create team -->
		{#if mode === 'create'}
			<Card.Root class="border-border/60">
				<Card.Header class="pb-4">
					<Card.Title class="text-base">Nieuw team aanmaken</Card.Title>
					<Card.Description>
						Maak een team aan en deel de code met je teamgenoten zodat zij kunnen joinen.
					</Card.Description>
				</Card.Header>
				<Card.Content>
					<form
						method="POST"
						action="?/create"
						use:enhance={() => {
							loading = true;
							return async ({ update }) => {
								await update();
								loading = false;
							};
						}}
						class="flex flex-col gap-4"
					>
						{#if form?.action === 'create' && form?.error}
							<div
								class="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
							>
								<AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
								<span>{form.error}</span>
							</div>
						{/if}

						<div class="flex flex-col gap-2">
							<Label for="team-name">Teamnaam</Label>
							<Input
								id="team-name"
								name="name"
								placeholder="bijv. De Veroveraars"
								maxlength={32}
								required
								autocomplete="off"
							/>
							<p class="text-xs text-muted-foreground">Tussen 2 en 32 tekens.</p>
						</div>

						<Button type="submit" class="w-full gap-2" disabled={loading}>
							{#if loading}
								<Loader2 class="h-4 w-4 animate-spin" />
								Even geduld...
							{:else}
								<Plus class="h-4 w-4" />
								Team aanmaken
							{/if}
						</Button>
					</form>
				</Card.Content>
			</Card.Root>
		{/if}

		<!-- Join team -->
		{#if mode === 'join'}
			<Card.Root class="border-border/60">
				<Card.Header class="pb-4">
					<Card.Title class="text-base">Aansluiten bij een team</Card.Title>
					<Card.Description>
						Voer de 6-letterige code in die je van je teamleider hebt gekregen.
					</Card.Description>
				</Card.Header>
				<Card.Content>
					<form
						method="POST"
						action="?/join"
						use:enhance={() => {
							loading = true;
							return async ({ update }) => {
								await update();
								loading = false;
							};
						}}
						class="flex flex-col gap-4"
					>
						{#if form?.action === 'join' && form?.error}
							<div
								class="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
							>
								<AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
								<span>{form.error}</span>
							</div>
						{/if}

						<div class="flex flex-col gap-2">
							<Label for="team-code">Teamcode</Label>
							<Input
								id="team-code"
								name="code"
								placeholder="bijv. AB3C7D"
								maxlength={6}
								required
								autocomplete="off"
								class="font-mono tracking-widest uppercase"
								oninput={(e) => {
									const el = e.currentTarget as HTMLInputElement;
									el.value = el.value.toUpperCase();
								}}
							/>
							<p class="text-xs text-muted-foreground">
								Vraag de code op bij de leider van het team.
							</p>
						</div>

						<Button type="submit" class="w-full gap-2" disabled={loading}>
							{#if loading}
								<Loader2 class="h-4 w-4 animate-spin" />
								Even geduld...
							{:else}
								<LogIn class="h-4 w-4" />
								Aansluiten
							{/if}
						</Button>
					</form>
				</Card.Content>
			</Card.Root>
		{/if}

		<!-- Info -->
		<div
			class="mt-6 flex items-start gap-2 rounded-lg bg-muted px-3 py-3 text-xs text-muted-foreground"
		>
			<Badge variant="outline" class="mt-0.5 shrink-0 text-xs">Tip</Badge>
			<span>
				Je teamleider krijgt na het aanmaken een unieke code. Deel deze code met je teamgenoten
				zodat zij ook kunnen meedoen.
			</span>
		</div>
	</div>
</div>
