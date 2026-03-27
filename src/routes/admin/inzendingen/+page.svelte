<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Popover from '$lib/components/ui/popover/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		ClipboardList,
		CheckCircle2,
		XCircle,
		Clock,
		MapPin,
		Navigation,
		User,
		Users,
		MessageSquare,
		Calendar,
		Loader2,
		ImageOff,
		Info,
		X,
		ZoomIn,
		ChevronLeft,
		ChevronRight
	} from '@lucide/svelte';

	type OpdrachtFull = {
		id: number;
		title: string;
		zone: number;
		points: number;
		description: string;
	};

	type Inzending = {
		id: number;
		photoPath: string | null;
		videoPath: string | null;
		latitude: number | null;
		longitude: number | null;
		note: string | null;
		status: 'pending' | 'approved' | 'rejected';
		submittedAt: Date;
		opdracht: OpdrachtFull;
		team: {
			id: number;
			name: string;
		};
		submitter: {
			id: string;
			name: string;
			email: string;
			image?: string | null;
		};
		photos?: Array<{
			id: number;
			photoPath: string;
			order: number;
		}>;
	};

	let { data }: { data: { inzendingen: Inzending[] } } = $props();

	type Filter = 'all' | 'pending' | 'approved' | 'rejected';
	let filter = $state<Filter>('pending');
	let processing = $state<number | null>(null);
	let imageErrors = $state<Set<number>>(new Set());
	let lightbox = $state<{
		media: { type: 'photo' | 'video'; path: string }[];
		currentIndex: number;
	} | null>(null);
	let currentMediaIndex = $state<Record<number, number>>({});

	function openLightbox(media: { type: 'photo' | 'video'; path: string }[], index: number) {
		lightbox = { media, currentIndex: index };
	}

	function nextMedia(inzendingId: number, maxIndex: number) {
		const current = currentMediaIndex[inzendingId] ?? 0;
		currentMediaIndex = { ...currentMediaIndex, [inzendingId]: (current + 1) % (maxIndex + 1) };
	}

	function prevMedia(inzendingId: number, maxIndex: number) {
		const current = currentMediaIndex[inzendingId] ?? 0;
		currentMediaIndex = {
			...currentMediaIndex,
			[inzendingId]: current === 0 ? maxIndex : current - 1
		};
	}

	function getPhotos(item: Inzending): string[] {
		if (item.photos && item.photos.length > 0) {
			return item.photos.sort((a, b) => a.order - b.order).map((p) => p.photoPath);
		}
		if (item.photoPath) {
			return [item.photoPath];
		}
		return [];
	}

	// Get all media (photos + video) for unified carousel
	function getMedia(item: Inzending): { type: 'photo' | 'video'; path: string }[] {
		const media: { type: 'photo' | 'video'; path: string }[] = [];

		// Add all photos
		const photos = getPhotos(item);
		photos.forEach((path) => {
			media.push({ type: 'photo', path });
		});

		// Add video if exists
		if (item.videoPath) {
			media.push({ type: 'video', path: item.videoPath });
		}

		return media;
	}

	function closeLightbox() {
		lightbox = null;
	}

	const filtered = $derived(
		filter === 'all' ? data.inzendingen : data.inzendingen.filter((i) => i.status === filter)
	);

	const counts = $derived({
		all: data.inzendingen.length,
		pending: data.inzendingen.filter((i) => i.status === 'pending').length,
		approved: data.inzendingen.filter((i) => i.status === 'approved').length,
		rejected: data.inzendingen.filter((i) => i.status === 'rejected').length
	});

	function formatDate(date: Date) {
		return new Date(date).toLocaleString('nl-BE', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function mapsUrl(lat: number, lng: number) {
		return `https://www.google.com/maps?q=${lat},${lng}`;
	}

	function handleImageError(id: number) {
		imageErrors = new Set([...imageErrors, id]);
	}
</script>

<svelte:head>
	<title>Inzendingen — Admin</title>
</svelte:head>

<div class="min-h-screen px-4 py-8 md:px-6 md:py-12">
	<div class="mx-auto max-w-4xl">
		<!-- Header -->
		<div class="mb-8">
			<div class="mb-1 flex items-center gap-2">
				<ClipboardList class="h-4 w-4 text-muted-foreground" />
				<span class="text-sm text-muted-foreground">Beheer</span>
			</div>
			<h1 class="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Inzendingen</h1>
			<p class="mt-1 hidden text-sm text-muted-foreground sm:block">
				Beoordeel de ingediende opdrachten van alle teams.
			</p>
		</div>

		<!-- Filter tabs -->
		<div class="mb-6 flex flex-wrap gap-2">
			{#each [['all', 'Alle'], ['pending', 'In behandeling'], ['approved', 'Goedgekeurd'], ['rejected', 'Afgewezen']] as const as [key, label]}
				<button
					onclick={() => (filter = key)}
					class="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors
					{filter === key
						? 'border-primary bg-primary text-primary-foreground'
						: 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'}"
				>
					{label}
					<span
						class="rounded-full px-1.5 py-0.5 text-xs
						{filter === key
							? 'bg-primary-foreground/20 text-primary-foreground'
							: 'bg-muted text-muted-foreground'}"
					>
						{counts[key]}
					</span>
				</button>
			{/each}
		</div>

		<!-- Empty state -->
		{#if filtered.length === 0}
			<Card.Root class="border-dashed border-border/50">
				<Card.Content class="flex flex-col items-center justify-center py-16 text-center">
					<div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
						<ClipboardList class="h-7 w-7 text-muted-foreground" />
					</div>
					<h2 class="text-lg font-semibold text-foreground">
						{filter === 'all' ? 'Nog geen inzendingen' : 'Geen inzendingen in deze categorie'}
					</h2>
					<p class="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
						{filter === 'pending'
							? 'Er zijn geen inzendingen die wachten op beoordeling.'
							: 'Probeer een andere filter.'}
					</p>
				</Card.Content>
			</Card.Root>

			<!-- Submissions list -->
		{:else}
			<div class="flex flex-col gap-4">
				{#each filtered as item (item.id)}
					<Card.Root class="border-border/60 pt-0">
						<!-- Card top bar: opdracht info + status -->
						<div
							class="flex flex-wrap items-start justify-between gap-3 border-b border-border/40 bg-muted/30 px-5 py-3"
						>
							<div class="flex flex-wrap items-center gap-2">
								<Badge variant="outline" class="text-xs">Zone {item.opdracht.zone}</Badge>
								<span class="text-sm font-semibold text-foreground">{item.opdracht.title}</span>
								<Badge variant="secondary" class="text-xs">{item.opdracht.points} pt</Badge>
								<!-- Description popover -->
								<Popover.Root>
									<Popover.Trigger>
										{#snippet child({ props })}
											<button
												{...props}
												class="rounded-md p-0.5 text-muted-foreground transition-colors hover:text-foreground"
												aria-label="Beschrijving bekijken"
											>
												<Info class="h-3.5 w-3.5" />
											</button>
										{/snippet}
									</Popover.Trigger>
									<Popover.Content class="max-w-xs text-sm">
										<p class="mb-1 font-medium text-foreground">{item.opdracht.title}</p>
										<p class="leading-relaxed text-muted-foreground">{item.opdracht.description}</p>
									</Popover.Content>
								</Popover.Root>
							</div>
							<div class="flex items-center gap-2">
								{#if item.status === 'pending'}
									<Badge variant="secondary" class="gap-1.5">
										<Clock class="h-3 w-3" />
										In behandeling
									</Badge>
								{:else if item.status === 'approved'}
									<Badge
										class="gap-1.5 bg-green-500/15 text-green-700 hover:bg-green-500/15 dark:text-green-400"
									>
										<CheckCircle2 class="h-3 w-3" />
										Goedgekeurd
									</Badge>
								{:else}
									<Badge class="gap-1.5 bg-destructive/10 text-destructive hover:bg-destructive/10">
										<XCircle class="h-3 w-3" />
										Afgewezen
									</Badge>
								{/if}
							</div>
						</div>

						<div class="flex flex-col gap-0 sm:flex-row">
							<!-- Media (Photos + Video combined) -->
							{#if getMedia(item).length > 0}
								<div class="w-full shrink-0 p-4 sm:w-64 sm:py-4 sm:pr-0 sm:pl-4">
									<div class="relative">
										<button
											type="button"
											onclick={() => openLightbox(getMedia(item), currentMediaIndex[item.id] ?? 0)}
											class="group relative block overflow-hidden rounded-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
										>
											{#if getMedia(item)[currentMediaIndex[item.id] ?? 0].type === 'photo'}
												{#if imageErrors.has(item.id)}
													<div
														class="flex h-full min-h-36 items-center justify-center rounded-lg bg-muted/50"
													>
														<div class="flex flex-col items-center gap-2 text-muted-foreground">
															<ImageOff class="h-8 w-8" />
															<span class="text-xs">Media niet beschikbaar</span>
														</div>
													</div>
												{:else}
													<img
														src="/api/uploads/{getMedia(item)[currentMediaIndex[item.id] ?? 0]
															.path}"
														alt="Bewijs foto {(currentMediaIndex[item.id] ?? 0) + 1}"
														class="h-full w-full object-cover sm:min-h-36"
														style="max-height: 220px;"
														onerror={() => handleImageError(item.id)}
													/>
													<div
														class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
													>
														<ZoomIn class="h-6 w-6 text-white" />
													</div>
												{/if}
											{:else}
												<video
													src="/api/uploads/{getMedia(item)[currentMediaIndex[item.id] ?? 0].path}"
													class="h-full w-full object-cover sm:min-h-36"
													style="max-height: 220px;"
													muted
												>
													<track kind="captions" />
												</video>
												<div
													class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
												>
													<ZoomIn class="h-6 w-6 text-white" />
												</div>
											{/if}
										</button>
										{#if getMedia(item).length > 1}
											<div
												class="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/60 px-2 py-1 backdrop-blur-sm"
											>
												<button
													type="button"
													onclick={() => prevMedia(item.id, getMedia(item).length - 1)}
													class="text-white hover:text-white/80"
												>
													<ChevronLeft class="h-4 w-4" />
												</button>
												<span class="text-xs text-white">
													{(currentMediaIndex[item.id] ?? 0) + 1}/{getMedia(item).length}
												</span>
												<button
													type="button"
													onclick={() => nextMedia(item.id, getMedia(item).length - 1)}
													class="text-white hover:text-white/80"
												>
													<ChevronRight class="h-4 w-4" />
												</button>
											</div>
										{/if}
										{#if getMedia(item)[currentMediaIndex[item.id] ?? 0].type === 'video'}
											<div
												class="absolute top-2 left-2 rounded-md bg-black/60 px-2 py-1 text-xs text-white backdrop-blur-sm"
											>
												📹 Video
											</div>
										{/if}
									</div>
								</div>
							{/if}

							<!-- Details -->
							<div class="flex flex-1 flex-col gap-4 p-5">
								<div class="grid gap-3 sm:grid-cols-2">
									<!-- Team -->
									<div class="flex items-start gap-2">
										<Users class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
										<div>
											<p class="text-xs text-muted-foreground">Team</p>
											<p class="text-sm font-medium text-foreground">{item.team.name}</p>
										</div>
									</div>

									<!-- Submitter -->
									<div class="flex items-start gap-2">
										<User class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
										<div>
											<p class="text-xs text-muted-foreground">Ingediend door</p>
											<p class="truncate text-sm font-medium text-foreground">
												{item.submitter.name}
											</p>
											<p class="truncate text-xs text-muted-foreground">{item.submitter.email}</p>
										</div>
									</div>

									<!-- Date -->
									<div class="flex items-start gap-2">
										<Calendar class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
										<div>
											<p class="text-xs text-muted-foreground">Datum</p>
											<p class="text-sm text-foreground">{formatDate(item.submittedAt)}</p>
										</div>
									</div>

									<!-- GPS -->
									<div class="flex items-start gap-2">
										<Navigation class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
										<div>
											<p class="text-xs text-muted-foreground">Locatie</p>
											{#if item.latitude !== null && item.longitude !== null}
												<a
													href={mapsUrl(item.latitude, item.longitude)}
													target="_blank"
													rel="noopener noreferrer"
													class="flex items-center gap-1 text-sm text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
												>
													<MapPin class="h-3 w-3 shrink-0" />
													<span class="font-mono text-xs">
														{item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
													</span>
												</a>
											{:else}
												<p class="text-sm text-muted-foreground">Niet beschikbaar</p>
											{/if}
										</div>
									</div>
								</div>

								<!-- Note -->
								{#if item.note}
									<div class="flex items-start gap-2">
										<MessageSquare class="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
										<div>
											<p class="text-xs text-muted-foreground">Opmerking</p>
											<p class="mt-0.5 text-sm leading-relaxed text-foreground">{item.note}</p>
										</div>
									</div>
								{/if}

								<!-- Actions (only for pending) -->
								{#if item.status === 'pending'}
									<Separator />
									<div class="flex gap-2">
										<form
											method="POST"
											action="?/approve"
											use:enhance={() => {
												processing = item.id;
												return async ({ update }) => {
													await update({ reset: false });
													processing = null;
												};
											}}
										>
											<input type="hidden" name="id" value={item.id} />
											<Button
												type="submit"
												size="sm"
												class="gap-2 bg-green-600 text-white hover:bg-green-700"
												disabled={processing === item.id}
											>
												{#if processing === item.id}
													<Loader2 class="h-3.5 w-3.5 animate-spin" />
												{:else}
													<CheckCircle2 class="h-3.5 w-3.5" />
												{/if}
												Goedkeuren
											</Button>
										</form>

										<form
											method="POST"
											action="?/reject"
											use:enhance={() => {
												processing = item.id;
												return async ({ update }) => {
													await update({ reset: false });
													processing = null;
												};
											}}
										>
											<input type="hidden" name="id" value={item.id} />
											<Button
												type="submit"
												variant="destructive"
												size="sm"
												class="gap-2"
												disabled={processing === item.id}
											>
												{#if processing === item.id}
													<Loader2 class="h-3.5 w-3.5 animate-spin" />
												{:else}
													<XCircle class="h-3.5 w-3.5" />
												{/if}
												Afwijzen
											</Button>
										</form>
									</div>
								{/if}
							</div>
						</div>
					</Card.Root>
				{/each}
			</div>
		{/if}
	</div>
</div>
<!-- Lightbox — single instance outside the loop -->
{#if lightbox}
	<div
		role="dialog"
		aria-modal="true"
		aria-label="Foto vergroot"
		class="fixed inset-0 z-50 flex items-center justify-center p-4"
	>
		<!-- Backdrop -->
		<button
			class="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-sm"
			onclick={closeLightbox}
			aria-label="Lightbox sluiten"
		></button>

		<!-- Media (Photo or Video) - Lower z-index -->
		{#if lightbox.media[lightbox.currentIndex].type === 'photo'}
			<img
				src="/api/uploads/{lightbox.media[lightbox.currentIndex].path}"
				alt="Vergroot bewijs foto {lightbox.currentIndex + 1}"
				class="relative z-[5] max-h-[90vh] max-w-full rounded-lg object-contain shadow-2xl"
			/>
		{:else}
			<video
				src="/api/uploads/{lightbox.media[lightbox.currentIndex].path}"
				controls
				autoplay
				class="relative z-[5] max-h-[90vh] max-w-full rounded-lg shadow-2xl"
			>
				<track kind="captions" />
			</video>
		{/if}

		<!-- Close button - Higher z-index to be above media -->
		<button
			onclick={closeLightbox}
			class="absolute top-4 right-4 z-[20] rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
			aria-label="Sluiten"
		>
			<X class="h-5 w-5" />
		</button>

		<!-- Navigation buttons for multiple media items - Higher z-index to be above media -->
		{#if lightbox.media.length > 1}
			<button
				onclick={() => {
					if (lightbox) {
						lightbox = {
							media: lightbox.media,
							currentIndex:
								lightbox.currentIndex === 0 ? lightbox.media.length - 1 : lightbox.currentIndex - 1
						};
					}
				}}
				class="absolute left-4 z-[20] rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20"
				aria-label="Vorige media"
			>
				<ChevronLeft class="h-6 w-6" />
			</button>

			<button
				onclick={() => {
					if (lightbox) {
						lightbox = {
							media: lightbox.media,
							currentIndex: (lightbox.currentIndex + 1) % lightbox.media.length
						};
					}
				}}
				class="absolute right-4 z-[20] rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20"
				aria-label="Volgende media"
			>
				<ChevronRight class="h-6 w-6" />
			</button>

			<!-- Media counter with type indicator - Higher z-index to be above media -->
			<div
				class="absolute bottom-4 left-1/2 z-[20] -translate-x-1/2 rounded-full bg-black/60 px-4 py-2 text-sm text-white backdrop-blur-sm"
			>
				{#if lightbox.media[lightbox.currentIndex].type === 'video'}
					📹 Video
				{:else}
					📷 Foto
				{/if}
				· {lightbox.currentIndex + 1} / {lightbox.media.length}
			</div>
		{/if}
	</div>
{/if}
