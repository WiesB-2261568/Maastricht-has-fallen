<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Sheet from '$lib/components/ui/sheet/index.js';
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import {
		Plus,
		Trash2,
		ClipboardList,
		MapPin,
		Loader2,
		AlertCircle,
		Pencil
	} from '@lucide/svelte'; // Pencil toegevoegd

	type Opdracht = {
		id: number;
		title: string;
		description: string;
		points: number;
		zone: number;
		active: boolean;
		createdAt: Date;
		createdBy: string;
	};

	type FormResult =
		| {
				errors?: Record<string, string>;
				error?: string;
				values?: Record<string, string>;
		  }
		| null
		| undefined;

	let {
		data,
		form
	}: {
		data: { opdrachten: Opdracht[] };
		form: FormResult;
	} = $props();

	let sheetOpen = $state(false);
	let saving = $state(false);
	let deleting = $state(false);
	let selectedZone = $state(0);
	let editingOpdracht = $state<Opdracht | null>(null); // State voor het bewerken
	let deleteTarget = $state<{ id: number; title: string } | null>(null);
	let toggleForms = $state<Record<number, HTMLFormElement>>({});

	const groupedZones = $derived(
		[0, 1, 2, 3, 4, 5, 6]
			.map((z) => ({
				zone: z,
				items: data.opdrachten.filter((o) => o.zone === z)
			}))
			.filter((g) => g.items.length > 0)
	);

	$effect(() => {
		if (form?.errors) {
			sheetOpen = true;
		}
	});

	function openCreate() {
		editingOpdracht = null;
		selectedZone = 0;
		sheetOpen = true;
	}

	function openEdit(item: Opdracht) {
		editingOpdracht = item;
		selectedZone = item.zone;
		sheetOpen = true;
	}
</script>

<svelte:head>
	<title>Opdrachten — Admin</title>
</svelte:head>

<div class="min-h-screen px-4 py-8 md:px-6 md:py-12">
	<div class="mx-auto max-w-6xl">
		<div class="mb-8 flex items-center justify-between gap-3">
			<div class="min-w-0">
				<div class="mb-1 flex items-center gap-2">
					<ClipboardList class="h-4 w-4 shrink-0 text-muted-foreground" />
					<span class="text-sm text-muted-foreground">Beheer</span>
				</div>
				<h1 class="truncate text-2xl font-bold tracking-tight text-foreground md:text-3xl">
					Opdrachten
				</h1>
				<p class="mt-1 hidden text-sm text-muted-foreground sm:block">
					Beheer de opdrachten die teams kunnen uitvoeren.
				</p>
			</div>
			<Button onclick={openCreate} class="shrink-0 gap-2">
				<Plus class="h-4 w-4" />
				<span class="hidden sm:inline">Nieuwe opdracht</span>
			</Button>
		</div>

		{#if data.opdrachten.length === 0}
			<Card.Root class="border-dashed border-border/50">
				<Card.Content class="flex flex-col items-center justify-center py-12 text-center md:py-16">
					<div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
						<ClipboardList class="h-7 w-7 text-muted-foreground" />
					</div>
					<h2 class="text-lg font-semibold text-foreground">Nog geen opdrachten</h2>
					<p class="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
						Voeg je eerste opdracht toe via de knop rechtsboven.
					</p>
					<Button onclick={openCreate} class="mt-6 gap-2" variant="outline">
						<Plus class="h-4 w-4" />
						Nieuwe opdracht
					</Button>
				</Card.Content>
			</Card.Root>
		{:else}
			<div class="space-y-8 md:space-y-10">
				{#each groupedZones as { zone, items } (zone)}
					<section>
						<div class="mb-4 flex items-center gap-3">
							<div class="flex items-center gap-2">
								<MapPin class="h-4 w-4 text-muted-foreground" />
								<h2 class="text-base font-semibold text-foreground md:text-lg">
									{zone == 0 ? 'Alle zones' : `Zone ${zone}`}
								</h2>
							</div>
							<Badge variant="secondary">
								{items.length}
								{items.length === 1 ? 'opdracht' : 'opdrachten'}
							</Badge>
						</div>

						<div class="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
							{#each items as item (item.id)}
								<Card.Root
									class="flex flex-col border-border/50 transition-opacity {item.active
										? ''
										: 'opacity-50'}"
								>
									<Card.Header class="pb-2">
										<div class="flex items-start justify-between gap-2">
											<Card.Title class="line-clamp-2 text-base leading-snug">
												{item.title}
											</Card.Title>
											<div class="flex shrink-0 items-center gap-1">
												<button
													onclick={() => openEdit(item)}
													aria-label="Bewerk opdracht"
													class="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
												>
													<Pencil class="h-4 w-4" />
												</button>
												<button
													onclick={() => (deleteTarget = { id: item.id, title: item.title })}
													aria-label="Verwijder opdracht"
													class="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
												>
													<Trash2 class="h-4 w-4" />
												</button>
											</div>
										</div>
									</Card.Header>
									<Card.Content class="flex flex-1 flex-col gap-3 pt-0">
										<p class="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
											{item.description}
										</p>
										<div class="mt-auto flex items-center justify-between gap-2">
											<Badge variant="secondary" class="text-xs">{item.points} punten</Badge>
											<form
												method="POST"
												action="?/toggle"
												bind:this={toggleForms[item.id]}
												use:enhance={() => {
													return async ({ update }) => {
														await update({ reset: false });
													};
												}}
												class="flex items-center gap-2"
											>
												<input type="hidden" name="id" value={item.id} />
												<input type="hidden" name="active" value={item.active} />
												<div
													class="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground"
												>
													<span>{item.active ? 'Actief' : 'Inactief'}</span>
													<Switch
														checked={item.active}
														onCheckedChange={() => toggleForms[item.id]?.requestSubmit()}
													/>
												</div>
											</form>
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

<Sheet.Root open={sheetOpen} onOpenChange={(v: boolean) => (sheetOpen = v)}>
	<Sheet.Content side="right" class="flex w-full flex-col p-0 sm:max-w-md">
		<Sheet.Header class="shrink-0 border-b border-border/40 px-6 py-4">
			<Sheet.Title>{editingOpdracht ? 'Opdracht bewerken' : 'Nieuwe opdracht'}</Sheet.Title>
			<Sheet.Description>
				{editingOpdracht
					? 'Pas de details van de opdracht aan.'
					: 'Voeg een nieuwe opdracht toe aan het spel.'}
			</Sheet.Description>
		</Sheet.Header>

		<form
			method="POST"
			action={editingOpdracht ? '?/update' : '?/create'}
			class="flex flex-1 flex-col overflow-y-auto"
			use:enhance={() => {
				saving = true;
				return async ({ result, update }) => {
					saving = false;
					if (result.type === 'redirect') {
						sheetOpen = false;
						editingOpdracht = null;
						selectedZone = 0;
					}
					await update();
				};
			}}
		>
			<div class="flex flex-col gap-5 px-6 py-5">
				{#if form?.error}
					<div
						class="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
					>
						<AlertCircle class="h-4 w-4 shrink-0" />
						{form.error}
					</div>
				{/if}

				{#if editingOpdracht}
					<input type="hidden" name="id" value={editingOpdracht.id} />
				{/if}

				<div class="flex flex-col gap-1.5">
					<Label for="create-title">Titel</Label>
					<Input
						id="create-title"
						name="title"
						placeholder="Bijv. Foto bij de Vrijthof"
						value={form?.values?.title ?? editingOpdracht?.title ?? ''}
						class={form?.errors?.title ? 'border-destructive' : ''}
					/>
					{#if form?.errors?.title}
						<p class="text-xs text-destructive">{form.errors.title}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<Label for="create-description">Beschrijving</Label>
					<Textarea
						id="create-description"
						name="description"
						placeholder="Beschrijf de opdracht gedetailleerd..."
						rows={4}
						value={form?.values?.description ?? editingOpdracht?.description ?? ''}
						class={form?.errors?.description ? 'border-destructive' : ''}
					/>
					{#if form?.errors?.description}
						<p class="text-xs text-destructive">{form.errors.description}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<Label for="create-points">Punten</Label>
					<Input
						id="create-points"
						name="points"
						type="number"
						min={1}
						max={1000}
						placeholder="10"
						value={form?.values?.points ?? editingOpdracht?.points ?? '10'}
						class={form?.errors?.points ? 'border-destructive' : ''}
					/>
					{#if form?.errors?.points}
						<p class="text-xs text-destructive">{form.errors.points}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<Label>Zone</Label>
					<input type="hidden" name="zone" value={selectedZone} />
					<div class="grid grid-cols-4 gap-2">
						{#each [0, 1, 2, 3, 4, 5, 6] as z (z)}
							<button
								type="button"
								onclick={() => (selectedZone = z)}
								class="rounded-md border px-3 py-2.5 text-sm font-medium transition-colors
									{selectedZone === z
									? 'border-primary bg-primary text-primary-foreground'
									: 'border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground'}"
							>
								{z == 0 ? 'Alle zones' : `Zone ${z}`}
							</button>
						{/each}
					</div>
					{#if form?.errors?.zone}
						<p class="text-xs text-destructive">{form.errors.zone}</p>
					{/if}
				</div>
			</div>

			<div class="mt-auto shrink-0 border-t border-border/40 px-6 py-4">
				<div class="flex gap-2">
					<Button
						type="button"
						variant="outline"
						class="flex-1"
						onclick={() => {
							sheetOpen = false;
							editingOpdracht = null;
						}}
					>
						Annuleren
					</Button>
					<Button type="submit" class="flex-1 gap-2" disabled={saving}>
						{#if saving}
							<Loader2 class="h-4 w-4 animate-spin" />
							Opslaan...
						{:else if editingOpdracht}
							<Pencil class="h-4 w-4" />
							Bewerken
						{:else}
							<Plus class="h-4 w-4" />
							Toevoegen
						{/if}
					</Button>
				</div>
			</div>
		</form>
	</Sheet.Content>
</Sheet.Root>

<AlertDialog.Root
	open={deleteTarget !== null}
	onOpenChange={(v: boolean) => {
		if (!v) deleteTarget = null;
	}}
>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Opdracht verwijderen?</AlertDialog.Title>
			<AlertDialog.Description>
				Weet je zeker dat je
				<span class="font-semibold text-foreground">"{deleteTarget?.title}"</span>
				wilt verwijderen? Dit kan niet ongedaan worden gemaakt.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (deleteTarget = null)}>Annuleren</AlertDialog.Cancel>
			<form
				method="POST"
				action="?/delete"
				use:enhance={() => {
					deleting = true;
					return async ({ result, update }) => {
						deleting = false;
						if (result.type === 'redirect') deleteTarget = null;
						await update();
					};
				}}
			>
				<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
				<AlertDialog.Action
					type="submit"
					disabled={deleting}
					class="text-destructive-foreground gap-2 bg-destructive hover:bg-destructive/90"
				>
					{#if deleting}
						<Loader2 class="h-4 w-4 animate-spin" />
					{:else}
						<Trash2 class="h-4 w-4" />
					{/if}
					Verwijderen
				</AlertDialog.Action>
			</form>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
