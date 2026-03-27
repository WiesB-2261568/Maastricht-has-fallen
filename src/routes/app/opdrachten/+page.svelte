<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Sheet from '$lib/components/ui/sheet/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		MapPin,
		ClipboardList,
		Camera,
		Navigation,
		CheckCircle2,
		Clock,
		XCircle,
		Loader2,
		AlertCircle,
		ImagePlus,
		Trophy,
		Info // Import the Info icon
	} from '@lucide/svelte';

	type Opdracht = {
		id: number;
		title: string;
		description: string;
		points: number;
		zone: number;
		createdAt: Date;
	};

	type Inzending = {
		id: number;
		opdrachtId: number;
		status: 'pending' | 'approved' | 'rejected';
		photoPath: string;
		latitude: number | null;
		longitude: number | null;
		note: string | null;
		submittedAt: Date;
	};

	let {
		data,
		form
	}: {
		data: { opdrachten: Opdracht[]; submissions: Inzending[]; teamPoints: number };
		form: { success?: boolean; opdrachtId?: number | null; error?: string } | null;
	} = $props();

	// Sheet/Modal state
	let submitTarget = $state<Opdracht | null>(null);
	let infoTarget = $state<Opdracht | null>(null); // State for assignment details modal
	let submitting = $state(false);
	let photoFiles = $state<File[]>([]);
	let photoPreviews = $state<string[]>([]);
	let photoError = $state<string | null>(null);
	let videoFile = $state<File | null>(null);
	let videoPreview = $state<string | null>(null);
	let videoError = $state<string | null>(null);
	let gpsCoords = $state<{ lat: number; lng: number } | null>(null);
	let gpsLoading = $state(false);
	let gpsError = $state<string | null>(null);
	let submitError = $state<string | null>(null);

	const groupedZones = $derived(
		[0, 1, 2, 3, 4, 5, 6]
			.map((z) => ({
				zone: z,
				items: data.opdrachten.filter((o) => o.zone === z)
			}))
			.filter((g) => g.items.length > 0)
	);

	function getSubmission(opdrachtId: number): Inzending | undefined {
		return data.submissions.find((s) => s.opdrachtId === opdrachtId);
	}

	function openSheet(item: Opdracht) {
		submitTarget = item;
		photoPreviews = [];
		photoError = null;
		videoPreview = null;
		videoError = null;
		gpsCoords = null;
		gpsError = null;
		submitError = null;
		requestGps();
	}

	function closeSheet() {
		submitTarget = null;
		photoFiles = [];
		photoPreviews = [];
		photoError = null;
		videoFile = null;
		videoPreview = null;
		videoError = null;
		gpsCoords = null;
		gpsError = null;
		submitError = null;
	}

	// Functions to open and close the assignment details modal
	function openInfo(item: Opdracht) {
		infoTarget = item;
	}

	function closeInfo() {
		infoTarget = null;
	}

	function handlePhotoChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const files = input.files;
		photoError = null;

		if (!files || files.length === 0) {
			photoFiles = [];
			photoPreviews = [];
			return;
		}

		if (files.length > 10) {
			photoError = "Je kunt maximaal 10 foto's uploaden.";
			input.value = '';
			photoFiles = [];
			photoPreviews = [];
			return;
		}

		// Check each file size
		for (let i = 0; i < files.length; i++) {
			if (files[i].size > 50 * 1024 * 1024) {
				photoError = 'Elke foto mag maximaal 50 MB zijn.';
				input.value = '';
				photoFiles = [];
				photoPreviews = [];
				return;
			}
		}

		// Store files in state
		photoFiles = Array.from(files);

		// Read all files and create previews
		const previews: string[] = [];
		let loadedCount = 0;

		for (let i = 0; i < files.length; i++) {
			const reader = new FileReader();
			reader.onload = (ev) => {
				previews[i] = ev.target?.result as string;
				loadedCount++;
				if (loadedCount === files.length) {
					photoPreviews = previews;
				}
			};
			reader.readAsDataURL(files[i]);
		}
	}

	function removePhoto(index: number) {
		photoFiles = photoFiles.filter((_, i) => i !== index);
		photoPreviews = photoPreviews.filter((_, i) => i !== index);
		// Clear the file input if no photos remain
		if (photoFiles.length === 0) {
			const input = document.getElementById('photo') as HTMLInputElement;
			if (input) input.value = '';
		}
	}

	function handleVideoChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		videoError = null;

		if (!file) {
			videoFile = null;
			videoPreview = null;
			return;
		}

		if (file.size > 500 * 1024 * 1024) {
			videoError = 'De video mag maximaal 500 MB zijn.';
			input.value = '';
			videoFile = null;
			videoPreview = null;
			return;
		}

		// Store file in state
		videoFile = file;

		const reader = new FileReader();
		reader.onload = (ev) => (videoPreview = ev.target?.result as string);
		reader.readAsDataURL(file);
	}

	function removeVideo() {
		videoFile = null;
		videoPreview = null;
		const input = document.getElementById('video') as HTMLInputElement;
		if (input) input.value = '';
	}

	function requestGps() {
		if (!navigator.geolocation) {
			gpsError = 'Jouw browser ondersteunt geen locatiebepaling.';
			return;
		}
		gpsLoading = true;
		gpsError = null;
		navigator.geolocation.getCurrentPosition(
			(pos) => {
				gpsCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
				gpsLoading = false;
			},
			() => {
				gpsError = 'Kon locatie niet ophalen. Controleer je browserinstellingen.';
				gpsLoading = false;
			},
			{ timeout: 10000, enableHighAccuracy: true }
		);
	}

	// Show error from server in sheet
	$effect(() => {
		if (form?.error && form?.opdrachtId !== undefined) {
			submitError = form.error;
			if (form.opdrachtId !== null) {
				const target = data.opdrachten.find((o) => o.id === form!.opdrachtId);
				if (target) submitTarget = target;
			}
		}
	});
</script>

<svelte:head>
	<title>Opdrachten — Maastricht Has Fallen</title>
</svelte:head>

<div class="min-h-screen px-4 py-8 md:px-6 md:py-12">
	<div class="mx-auto max-w-4xl">
		<div class="mb-8">
			<div class="mb-2 flex items-center gap-2">
				<MapPin class="h-4 w-4 text-muted-foreground" />
				<span class="text-sm text-muted-foreground">Maastricht</span>
			</div>
			<div class="flex items-center justify-between gap-4">
				<h1 class="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Opdrachten</h1>
				<Badge variant="secondary" class="shrink-0 gap-1.5 px-3 py-1.5 text-sm">
					<Trophy class="h-3.5 w-3.5" />
					{data.teamPoints} punten
				</Badge>
			</div>
			<p class="mt-2 text-sm text-muted-foreground md:text-base">
				Kies een opdracht, trek de stad in en dien je bewijs in.
			</p>
		</div>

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
		{:else}
			<div class="space-y-16 md:space-y-10">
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

						<div class="grid gap-4 md:grid-cols-2 md:gap-5">
							{#each items as item (item.id)}
								{@const submission = getSubmission(item.id)}
								<Card.Root
									class="flex flex-col border-border/50 transition-opacity {submission?.status ===
									'approved'
										? 'opacity-75'
										: ''}"
								>
									<Card.Header
										class="relative flex flex-row items-start justify-between space-y-0 pb-2"
									>
										<Card.Title class="line-clamp-2 text-base leading-snug">
											{item.title}
										</Card.Title>
										<Button
											variant="ghost"
											size="icon"
											class="h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground"
											onclick={() => openInfo(item)}
										>
											<Info class="h-4 w-4" />
											<span class="sr-only">Meer informatie</span>
										</Button>
									</Card.Header>
									<Card.Content class="flex flex-1 flex-col gap-3 pt-0">
										<p
											class="line-clamp-3 text-sm leading-relaxed text-muted-foreground"
											style="-webkit-mask-image: linear-gradient(to bottom, black 60%, transparent 100%); mask-image: linear-gradient(to bottom, black 60%, transparent 100%);"
										>
											{item.description}
										</p>

										<div class="mt-auto flex items-center justify-between gap-2">
											<Badge variant="secondary" class="text-xs">{item.points} punten</Badge>

											{#if submission?.status === 'approved'}
												<Badge
													class="gap-1.5 bg-green-500/15 text-green-700 hover:bg-green-500/15 dark:text-green-400"
												>
													<CheckCircle2 class="h-3 w-3" />
													Goedgekeurd
												</Badge>
											{:else if submission?.status === 'pending'}
												<Badge variant="secondary" class="gap-1.5">
													<Clock class="h-3 w-3" />
													In behandeling
												</Badge>
											{:else if submission?.status === 'rejected'}
												<div class="flex items-center gap-2">
													<Badge
														class="gap-1.5 bg-destructive/10 text-destructive hover:bg-destructive/10"
													>
														<XCircle class="h-3 w-3" />
														Afgewezen
													</Badge>
													<Button
														size="sm"
														variant="outline"
														class="h-7 px-2.5 text-xs"
														onclick={() => openSheet(item)}
													>
														Opnieuw
													</Button>
												</div>
											{:else}
												<Button size="sm" class="gap-1.5" onclick={() => openSheet(item)}>
													<Camera class="h-3.5 w-3.5" />
													Voltooien
												</Button>
											{/if}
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

<Sheet.Root
	open={submitTarget !== null}
	onOpenChange={(v: boolean) => {
		if (!v) closeSheet();
	}}
>
	<Sheet.Content side="right" class="flex w-full flex-col p-0 sm:max-w-md">
		<Sheet.Header class="shrink-0 border-b border-border/40 px-6 py-4">
			<Sheet.Title class="line-clamp-1">{submitTarget?.title ?? 'Opdracht voltooien'}</Sheet.Title>
			<Sheet.Description>
				Maak een foto als bewijs. Je locatie wordt automatisch meegestuurd.
			</Sheet.Description>
		</Sheet.Header>

		<form
			method="POST"
			action="?/submit"
			enctype="multipart/form-data"
			class="flex flex-1 flex-col overflow-y-auto"
			use:enhance={({ formData }) => {
				submitting = true;
				submitError = null;

				// Add photo files from state
				formData.delete('photo');
				for (const file of photoFiles) {
					formData.append('photo', file);
				}

				// Add video file from state
				if (videoFile) {
					formData.set('video', videoFile);
				}

				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						closeSheet();
					}
					await update({ reset: false });
				};
			}}
		>
			<div class="flex flex-col gap-5 px-6 py-5">
				<input type="hidden" name="opdrachtId" value={submitTarget?.id ?? ''} />
				<input type="hidden" name="latitude" value={gpsCoords?.lat ?? ''} />
				<input type="hidden" name="longitude" value={gpsCoords?.lng ?? ''} />

				{#if submitError}
					<div
						class="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
					>
						<AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
						{submitError}
					</div>
				{/if}

				<div class="flex flex-col gap-2">
					<Label for="photo">
						Foto's <span class="text-destructive">*</span>
						<span class="text-xs font-normal text-muted-foreground">(maximaal 10)</span>
					</Label>

					{#if photoPreviews.length > 0}
						<div class="grid grid-cols-2 gap-2">
							{#each photoPreviews as preview, index (index)}
								<div class="relative overflow-hidden rounded-lg border border-border">
									<img
										src={preview}
										alt="Voorvertoning {index + 1}"
										class="w-full object-cover"
										style="max-height: 160px;"
									/>
									<button
										type="button"
										onclick={() => removePhoto(index)}
										class="text-destructive-foreground absolute top-2 right-2 rounded-md bg-destructive/80 p-1.5 text-xs backdrop-blur-sm hover:bg-destructive"
									>
										Verwijder
									</button>
								</div>
							{/each}
						</div>
						{#if photoPreviews.length < 10}
							<label
								for="photo"
								class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-center transition-colors hover:bg-muted/50"
							>
								<ImagePlus class="h-5 w-5 text-muted-foreground" />
								<span class="text-sm text-muted-foreground">Meer foto's toevoegen</span>
							</label>
						{/if}
					{:else}
						<label
							for="photo"
							class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center transition-colors hover:bg-muted/50"
						>
							<ImagePlus class="h-8 w-8 text-muted-foreground" />
							<span class="text-sm font-medium text-foreground">Klik om foto's te kiezen</span>
							<span class="text-xs text-muted-foreground">of maak foto's met je camera</span>
							<span class="text-xs text-muted-foreground"
								>JPG, PNG, WEBP, HEIC — max 50 MB per foto</span
							>
						</label>
					{/if}

					<input
						id="photo"
						name="photo"
						type="file"
						accept="image/*"
						capture="environment"
						multiple
						onchange={handlePhotoChange}
						class="sr-only"
					/>

					{#if photoError}
						<p class="text-xs text-destructive">{photoError}</p>
					{/if}
				</div>

				{#if !videoPreview}
					<div class="flex flex-col gap-2">
						<Label for="video">
							Video <span class="text-xs font-normal text-muted-foreground">(optioneel, max 1)</span
							>
						</Label>

						<label
							for="video"
							class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center transition-colors hover:bg-muted/50"
						>
							<ImagePlus class="h-8 w-8 text-muted-foreground" />
							<span class="text-sm font-medium text-foreground">Klik om een video te kiezen</span>
							<span class="text-xs text-muted-foreground">of neem een video op met je camera</span>
							<span class="text-xs text-muted-foreground">MP4, MOV, AVI, WEBM — max 500 MB</span>
						</label>

						<input
							id="video"
							name="video"
							type="file"
							accept="video/*"
							capture="environment"
							onchange={handleVideoChange}
							class="sr-only"
						/>

						{#if videoError}
							<p class="text-xs text-destructive">{videoError}</p>
						{/if}
					</div>
				{:else}
					<div class="flex flex-col gap-2">
						<Label>Video</Label>
						<div class="relative overflow-hidden rounded-lg border border-border">
							<video
								src={videoPreview}
								controls
								class="w-full object-cover"
								style="max-height: 220px;"
							>
								<track kind="captions" />
							</video>
							<button
								type="button"
								onclick={removeVideo}
								class="text-destructive-foreground absolute top-2 right-2 rounded-md bg-destructive/80 p-1.5 text-xs backdrop-blur-sm hover:bg-destructive"
							>
								Verwijder
							</button>
						</div>
						<p class="text-xs text-muted-foreground">
							✓ Video geselecteerd. Je kunt slechts 1 video per inzending uploaden.
						</p>
					</div>
				{/if}

				<div class="flex flex-col gap-2">
					<Label>Locatie</Label>
					{#if gpsLoading}
						<div
							class="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2.5 text-sm text-muted-foreground"
						>
							<Loader2 class="h-4 w-4 shrink-0 animate-spin" />
							Locatie ophalen...
						</div>
					{:else if gpsCoords}
						<div class="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2.5">
							<div class="flex items-center gap-2 text-sm">
								<Navigation class="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
								<span class="font-mono text-xs text-foreground">
									{gpsCoords.lat.toFixed(6)}, {gpsCoords.lng.toFixed(6)}
								</span>
							</div>
							<button
								type="button"
								onclick={requestGps}
								class="text-xs text-muted-foreground hover:text-foreground"
							>
								Vernieuwen
							</button>
						</div>
					{:else}
						<div class="flex flex-col gap-2">
							{#if gpsError}
								<div
									class="flex items-start gap-2 rounded-lg bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground"
								>
									<AlertCircle class="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
									{gpsError}
								</div>
							{/if}
							<Button type="button" variant="outline" size="sm" onclick={requestGps} class="gap-2">
								<Navigation class="h-4 w-4" />
								Locatie ophalen
							</Button>
						</div>
					{/if}
				</div>

				<div class="flex flex-col gap-2">
					<Label for="note">Opmerking <span class="text-muted-foreground">(optioneel)</span></Label>
					<Textarea
						id="note"
						name="note"
						placeholder="Voeg een opmerking toe voor de admin..."
						rows={3}
					/>
				</div>
			</div>

			<div class="mt-auto shrink-0 border-t border-border/40 px-6 py-4">
				<div class="flex gap-2">
					<Button type="button" variant="outline" class="flex-1" onclick={closeSheet}>
						Annuleren
					</Button>
					<Button
						type="submit"
						class="flex-1 gap-2"
						disabled={submitting || (photoFiles.length === 0 && !videoFile)}
					>
						{#if submitting}
							<Loader2 class="h-4 w-4 animate-spin" />
							Versturen...
						{:else}
							<Camera class="h-4 w-4" />
							Indienen
						{/if}
					</Button>
				</div>
				{#if photoFiles.length === 0 && !videoFile}
					<p class="mt-2 text-center text-xs text-muted-foreground">
						Voeg eerst minimaal één foto of video toe om in te dienen.
					</p>
				{:else}
					<p class="mt-2 text-center text-xs text-muted-foreground">
						{#if photoFiles.length > 0}
							{photoFiles.length}
							{photoFiles.length === 1 ? 'foto' : "foto's"}
						{/if}
						{#if photoFiles.length > 0 && videoFile}
							{' '}&{' '}
						{/if}
						{#if videoFile}
							1 video
						{/if}
						{' '}geselecteerd
					</p>
				{/if}
			</div>
		</form>
	</Sheet.Content>
</Sheet.Root>

<Dialog.Root
	open={infoTarget !== null}
	onOpenChange={(v: boolean) => {
		if (!v) closeInfo();
	}}
>
	<Dialog.Content class="flex h-[90vh] flex-col p-0 sm:max-w-[calc(100vw-2rem)]">
		<Dialog.Header class="shrink-0 border-b border-border/40 px-6 py-4">
			<Dialog.Title class="text-xl">{infoTarget?.title}</Dialog.Title>
		</Dialog.Header>

		<div class="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
			<div class="flex items-center gap-2">
				<Badge variant="secondary">{infoTarget?.points} punten</Badge>
				<Badge variant="outline"
					>{infoTarget?.zone === 0 ? 'Alle zones' : `Zone ${infoTarget?.zone}`}</Badge
				>
			</div>

			<div class="whitespace-pre-wrap">
				<h3 class="mb-2 text-sm font-semibold text-muted-foreground">Beschrijving</h3>
				<p class="text-base leading-relaxed whitespace-pre-wrap text-foreground">
					{infoTarget?.description}
				</p>
			</div>
		</div>
	</Dialog.Content>
</Dialog.Root>
