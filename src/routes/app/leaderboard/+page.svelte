<script lang="ts">
	import { onMount } from 'svelte';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		Trophy,
		Medal,
		Clock,
		RefreshCw,
		CheckCircle2,
		Loader2,
		MapPinned
	} from '@lucide/svelte';

	type Ranking = {
		team_id: number;
		team_name: string;
		total_points: number;
		completed_count: number;
	};

	let {
		data
	}: { data: { rankingsByZone: Record<number, Ranking[]>; team: { id: number } | null } } =
		$props();

	let rankingsByZone = $state<Record<number, Ranking[]>>({});
	let updatedAt = $state<string | null>(null);

	// Start standaard in zone 1 (zone 0 is geen tab meer)
	let selectedZone = $state<number>(1);

	$effect(() => {
		rankingsByZone = data.rankingsByZone;
	});

	let refreshing = $state(false);
	let pollInterval = $state<ReturnType<typeof setInterval> | null>(null);

	const currentRankings = $derived(rankingsByZone[selectedZone] || []);
	const maxPoints = $derived(Math.max(...currentRankings.map((r) => r.total_points), 1));

	function getMedalColor(rank: number): string | null {
		if (rank === 0) return 'text-yellow-500';
		if (rank === 1) return 'text-gray-400';
		if (rank === 2) return 'text-amber-700 dark:text-amber-600';
		return null;
	}

	function getRankDisplay(rank: number): string {
		return `${rank + 1}`;
	}

	async function refresh() {
		refreshing = true;
		try {
			const res = await fetch('/api/leaderboard');
			if (res.ok) {
				const json = await res.json();
				if (json.rankingsByZone) {
					rankingsByZone = json.rankingsByZone;
				}
				updatedAt = json.updatedAt;
			}
		} catch {
			// silently ignore — will retry on next poll
		} finally {
			refreshing = false;
		}
	}

	onMount(() => {
		updatedAt = new Date().toISOString();
		pollInterval = setInterval(refresh, 15_000);
		return () => {
			if (pollInterval) clearInterval(pollInterval);
		};
	});

	function formatTime(iso: string): string {
		return new Date(iso).toLocaleTimeString('nl-BE', {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit'
		});
	}

	// Alleen zones 1 t/m 6 zijn beschikbaar als filter
	const availableZones = [1, 2, 3, 4, 5, 6];
</script>

<svelte:head>
	<title>Leaderboard — Maastricht Has Fallen</title>
</svelte:head>

<div class="min-h-screen px-4 py-8 md:px-6 md:py-12">
	<div class="mx-auto max-w-2xl">
		<div class="mb-8">
			<div class="mb-2 flex items-center gap-2">
				<Trophy class="h-4 w-4 text-muted-foreground" />
				<span class="text-sm text-muted-foreground">Klassement</span>
			</div>
			<h1 class="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
				Leaderboard per Zone
			</h1>
			<div class="mt-2 flex items-center justify-between gap-2">
				<p class="text-sm text-muted-foreground">Ranking op basis van goedgekeurde opdrachten.</p>
				<button
					onclick={refresh}
					disabled={refreshing}
					class="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
					aria-label="Vernieuwen"
				>
					{#if refreshing}
						<Loader2 class="h-3.5 w-3.5 animate-spin" />
					{:else}
						<RefreshCw class="h-3.5 w-3.5" />
					{/if}
				</button>
			</div>
			{#if updatedAt}
				<p class="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
					<Clock class="h-3 w-3" />
					Laatst bijgewerkt: {formatTime(updatedAt)}
				</p>
			{/if}
		</div>

		<div class="mb-8">
			<div class="flex flex-wrap gap-2">
				{#each availableZones as zone}
					<button
						onclick={() => (selectedZone = zone)}
						class="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors
						{selectedZone === zone
							? 'bg-foreground text-background shadow-sm'
							: 'bg-muted text-muted-foreground hover:bg-muted/80'}"
					>
						<MapPinned
							class="h-4 w-4 {selectedZone === zone ? 'text-background' : 'text-muted-foreground'}"
						/>
						Zone {zone}
					</button>
				{/each}
			</div>
		</div>

		{#if currentRankings.length === 0}
			<Card.Root class="border-dashed border-border/50">
				<Card.Content class="flex flex-col items-center justify-center py-16 text-center">
					<div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
						<Trophy class="h-7 w-7 text-muted-foreground" />
					</div>
					<h2 class="text-lg font-semibold text-foreground">Nog geen resultaten</h2>
					<p class="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
						Er zijn nog geen goedgekeurde opdrachten in zone {selectedZone}. Het klassement
						verschijnt zodra teams punten scoren.
					</p>
				</Card.Content>
			</Card.Root>
		{:else}
			{#if currentRankings.length >= 1 && currentRankings[0].total_points > 0}
				<div class="mb-8 grid grid-cols-3 items-end gap-3">
					<div class="flex flex-col items-center">
						{#if currentRankings[1] && currentRankings[1].total_points > 0}
							<div
								class="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
							>
								<Medal class="h-5 w-5" />
							</div>
							<p class="max-w-full truncate text-center text-xs font-medium text-foreground">
								{currentRankings[1].team_name}
							</p>
							<p class="text-sm font-bold text-muted-foreground">
								{currentRankings[1].total_points} pt
							</p>
							<div class="mt-2 h-16 w-full rounded-t-lg bg-gray-200 dark:bg-gray-700"></div>
						{:else}
							<div class="mt-2 h-16 w-full rounded-t-lg border border-dashed border-border"></div>
						{/if}
					</div>

					<div class="flex flex-col items-center">
						<div
							class="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 text-yellow-600 dark:bg-yellow-900/50 dark:text-yellow-400"
						>
							<Trophy class="h-6 w-6" />
						</div>
						<p class="max-w-full truncate text-center text-sm font-semibold text-foreground">
							{currentRankings[0].team_name}
						</p>
						<p class="text-base font-bold text-foreground">{currentRankings[0].total_points} pt</p>
						<div class="mt-2 h-24 w-full rounded-t-lg bg-yellow-200 dark:bg-yellow-800/50"></div>
					</div>

					<div class="flex flex-col items-center">
						{#if currentRankings[2] && currentRankings[2].total_points > 0}
							<div
								class="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-500"
							>
								<Medal class="h-5 w-5" />
							</div>
							<p class="max-w-full truncate text-center text-xs font-medium text-foreground">
								{currentRankings[2].team_name}
							</p>
							<p class="text-sm font-bold text-muted-foreground">
								{currentRankings[2].total_points} pt
							</p>
							<div class="mt-2 h-10 w-full rounded-t-lg bg-amber-100 dark:bg-amber-900/40"></div>
						{:else}
							<div class="mt-2 h-10 w-full rounded-t-lg border border-dashed border-border"></div>
						{/if}
					</div>
				</div>

				<Separator class="mb-6" />
			{/if}

			<div class="flex flex-col gap-2">
				{#each currentRankings as team, rank (team.team_id)}
					{@const medalColor = getMedalColor(rank)}
					{@const isMyTeam = data.team?.id === team.team_id}
					{@const barWidth = maxPoints > 0 ? (team.total_points / maxPoints) * 100 : 0}

					<Card.Root
						class="relative overflow-hidden transition-all {isMyTeam
							? 'border-primary/40 ring-1 ring-primary/20'
							: 'border-border/50'}"
					>
						<div
							class="absolute inset-y-0 left-0 bg-primary/5 transition-all duration-500"
							style="width: {barWidth}%"
						></div>

						<div class="relative flex items-center gap-4 px-4 py-3 md:px-5">
							<div class="flex w-8 shrink-0 items-center justify-center">
								{#if medalColor && team.total_points > 0}
									<Medal class="h-5 w-5 {medalColor}" />
								{:else}
									<span class="text-sm font-bold text-muted-foreground">
										{getRankDisplay(rank)}
									</span>
								{/if}
							</div>

							<div class="min-w-0 flex-1">
								<div class="flex items-center gap-2">
									<p class="truncate text-sm font-semibold text-foreground">
										{team.team_name}
									</p>
									{#if isMyTeam}
										<Badge variant="secondary" class="shrink-0 text-xs">Jouw team</Badge>
									{/if}
								</div>
								<div class="flex items-center gap-1.5 text-xs text-muted-foreground">
									<CheckCircle2 class="h-3 w-3" />
									{team.completed_count}
									{team.completed_count === 1 ? 'opdracht' : 'opdrachten'} voltooid
								</div>
							</div>

							<div class="shrink-0 text-right">
								<p class="text-lg font-bold text-foreground tabular-nums">
									{team.total_points}
								</p>
								<p class="text-xs text-muted-foreground">punten</p>
							</div>
						</div>
					</Card.Root>
				{/each}
			</div>

			<div class="mt-6 flex items-center justify-center gap-2">
				<div class="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500"></div>
				<p class="text-xs text-muted-foreground">Wordt automatisch elke 15 seconden bijgewerkt</p>
			</div>
		{/if}
	</div>
</div>
