<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Avatar from '$lib/components/ui/avatar/index.js';
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		Crown,
		Users,
		Copy,
		Check,
		Hash,
		Trash2,
		LogOut,
		UserMinus,
		Loader2
	} from '@lucide/svelte';

	type Member = {
		id: number;
		role: 'leader' | 'member';
		joinedAt: Date;
		user: {
			id: string;
			name: string;
			email: string;
			image?: string | null;
		};
	};

	type TeamData = {
		id: number;
		name: string;
		code: string;
		createdAt: Date;
		createdBy: string;
	};

	type PageData = {
		team: TeamData;
		role: 'leader' | 'member';
		members: Member[];
		user: { id: string; name: string; email: string; image?: string | null };
	};

	let { data }: { data: PageData } = $props();

	let codeCopied = $state(false);
	let loading = $state<string | null>(null); // tracks which action is loading

	// Dialog state
	let showLeaveDialog = $state(false);
	let showDeleteTeamDialog = $state(false);
	let pendingRemoveMember = $state<{ id: string; name: string } | null>(null);

	async function copyCode() {
		await navigator.clipboard.writeText(data.team.code);
		codeCopied = true;
		setTimeout(() => (codeCopied = false), 2000);
	}

	function getInitials(name: string) {
		return name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}

	const leader = $derived(data.members.find((m) => m.role === 'leader'));
	const otherMembers = $derived(data.members.filter((m) => m.role === 'member'));
</script>

<svelte:head>
	<title>Team — Maastricht Has Fallen</title>
</svelte:head>

<div class="min-h-screen px-6 py-12">
	<div class="mx-auto max-w-2xl">
		<!-- Header -->
		<div class="mb-8">
			<div class="mb-1 flex items-center gap-2">
				<Users class="h-4 w-4 text-muted-foreground" />
				<span class="text-sm text-muted-foreground">Jouw team</span>
			</div>
			<h1 class="text-3xl font-bold tracking-tight text-foreground">{data.team.name}</h1>
		</div>

		<!-- Team info card -->
		<Card.Root class="mb-6 border-border/60">
			<Card.Content class="pt-6">
				<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div class="flex flex-col gap-1">
						<p class="text-xs font-medium tracking-wider text-muted-foreground uppercase">
							Teamnaam
						</p>
						<p class="text-lg font-semibold text-foreground">{data.team.name}</p>
					</div>

					<Separator orientation="vertical" class="hidden h-10 sm:block" />
					<Separator class="sm:hidden" />

					<div class="flex flex-col gap-1">
						<p class="text-xs font-medium tracking-wider text-muted-foreground uppercase">Leden</p>
						<p class="text-lg font-semibold text-foreground">{data.members.length}</p>
					</div>

					<Separator orientation="vertical" class="hidden h-10 sm:block" />
					<Separator class="sm:hidden" />

					<div class="flex flex-col gap-1">
						<p class="text-xs font-medium tracking-wider text-muted-foreground uppercase">
							Joincode
						</p>
						<div class="flex items-center gap-2">
							<div
								class="flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2.5 py-1"
							>
								<Hash class="h-3.5 w-3.5 text-muted-foreground" />
								<span class="font-mono text-base font-semibold tracking-widest text-foreground">
									{data.team.code}
								</span>
							</div>
							<Button
								variant="ghost"
								size="sm"
								onclick={copyCode}
								class="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
							>
								{#if codeCopied}
									<Check class="h-3.5 w-3.5 text-green-500" />
									<span class="text-green-500">Gekopieerd!</span>
								{:else}
									<Copy class="h-3.5 w-3.5" />
									Kopieer
								{/if}
							</Button>
						</div>
					</div>
				</div>
			</Card.Content>
		</Card.Root>

		<!-- Members list -->
		<Card.Root class="border-border/60">
			<Card.Header class="pb-3">
				<div class="flex items-center justify-between">
					<Card.Title class="text-base">Teamleden</Card.Title>
					<Badge variant="secondary">
						{data.members.length}
						{data.members.length === 1 ? 'lid' : 'leden'}
					</Badge>
				</div>
			</Card.Header>
			<Card.Content class="p-0">
				<ul>
					<!-- Leader first -->
					{#if leader}
						<li class="flex items-center gap-4 border-b border-border/40 px-6 py-4">
							<Avatar.Root class="h-10 w-10 shrink-0">
								{#if leader.user.image}
									<Avatar.Image
										src={leader.user.image}
										alt={leader.user.name}
										referrerpolicy="no-referrer"
									/>
								{/if}
								<Avatar.Fallback class="text-sm font-medium">
									{getInitials(leader.user.name)}
								</Avatar.Fallback>
							</Avatar.Root>

							<div class="min-w-0 flex-1">
								<p class="truncate text-sm font-medium text-foreground">
									{leader.user.name}
									{#if leader.user.id === data.user.id}
										<span class="text-xs text-muted-foreground">(jij)</span>
									{/if}
								</p>
								<p class="truncate text-xs text-muted-foreground">{leader.user.email}</p>
							</div>

							<Badge variant="secondary" class="shrink-0 gap-1.5">
								<Crown class="h-3 w-3" />
								Leider
							</Badge>
						</li>
					{/if}

					<!-- Other members -->
					{#each otherMembers as member (member.id)}
						<li class="flex items-center gap-4 border-b border-border/40 px-6 py-4 last:border-0">
							<Avatar.Root class="h-10 w-10 shrink-0">
								{#if member.user.image}
									<Avatar.Image
										src={member.user.image}
										alt={member.user.name}
										referrerpolicy="no-referrer"
									/>
								{/if}
								<Avatar.Fallback class="text-sm font-medium">
									{getInitials(member.user.name)}
								</Avatar.Fallback>
							</Avatar.Root>

							<div class="min-w-0 flex-1">
								<p class="truncate text-sm font-medium text-foreground">
									{member.user.name}
									{#if member.user.id === data.user.id}
										<span class="text-xs text-muted-foreground">(jij)</span>
									{/if}
								</p>
								<p class="truncate text-xs text-muted-foreground">{member.user.email}</p>
							</div>

							<div class="flex shrink-0 items-center gap-2">
								<Badge variant="outline">Lid</Badge>

								<!-- Leader can remove members -->
								{#if data.role === 'leader' && member.user.id !== data.user.id}
									<Button
										variant="ghost"
										size="sm"
										onclick={() =>
											(pendingRemoveMember = { id: member.user.id, name: member.user.name })}
										class="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
										aria-label="Verwijder lid"
									>
										<UserMinus class="h-4 w-4" />
									</Button>
								{/if}
							</div>
						</li>
					{/each}
				</ul>
			</Card.Content>
		</Card.Root>

		<!-- Tip for leaders -->
		{#if data.role === 'leader'}
			<div
				class="mt-4 flex items-start gap-2 rounded-lg bg-muted px-3 py-3 text-xs text-muted-foreground"
			>
				<Badge variant="outline" class="mt-0.5 shrink-0 text-xs">Tip</Badge>
				<span>
					Deel de code
					<span class="font-mono font-semibold text-foreground">{data.team.code}</span>
					met je teamgenoten zodat zij kunnen joinen via het onboarding scherm.
				</span>
			</div>
		{/if}

		<!-- Danger zone -->
		<div class="mt-8">
			<Separator class="mb-6" />
			<p class="mb-4 text-xs font-medium tracking-wider text-muted-foreground uppercase">
				Gevarenzone
			</p>

			{#if data.role === 'member'}
				<!-- Leave team -->
				<div class="flex items-center justify-between rounded-lg border border-border/60 p-4">
					<div>
						<p class="text-sm font-medium text-foreground">Team verlaten</p>
						<p class="text-xs text-muted-foreground">
							Je verlaat het team en komt terug op het startscherm.
						</p>
					</div>
					<Button
						variant="outline"
						size="sm"
						onclick={() => (showLeaveDialog = true)}
						class="gap-2 text-destructive hover:border-destructive hover:text-destructive"
					>
						<LogOut class="h-4 w-4" />
						Verlaten
					</Button>
				</div>
			{/if}

			{#if data.role === 'leader'}
				<!-- Delete team -->
				<div
					class="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 p-4"
				>
					<div>
						<p class="text-sm font-medium text-foreground">Team verwijderen</p>
						<p class="text-xs text-muted-foreground">
							Verwijdert het team permanent voor alle leden. Dit kan niet ongedaan worden gemaakt.
						</p>
					</div>
					<Button
						variant="destructive"
						size="sm"
						onclick={() => (showDeleteTeamDialog = true)}
						class="gap-2"
					>
						<Trash2 class="h-4 w-4" />
						Verwijderen
					</Button>
				</div>
			{/if}
		</div>
	</div>
</div>

<!-- Leave team dialog -->
<AlertDialog.Root open={showLeaveDialog} onOpenChange={(v: boolean) => (showLeaveDialog = v)}>
	<AlertDialog.Portal>
		<AlertDialog.Overlay />
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Team verlaten?</AlertDialog.Title>
				<AlertDialog.Description>
					Je verlaat <span class="font-medium text-foreground">{data.team.name}</span>. Je komt
					terug op het startscherm en kan opnieuw een team aanmaken of joinen.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel onclick={() => (showLeaveDialog = false)}>Annuleer</AlertDialog.Cancel>
				<form
					method="POST"
					action="?/leave"
					use:enhance={() => {
						loading = 'leave';
						return async ({ update }) => {
							await update();
							loading = null;
						};
					}}
				>
					<AlertDialog.Action
						type="submit"
						disabled={loading === 'leave'}
						class="text-destructive-foreground gap-2 bg-destructive hover:bg-destructive/90"
					>
						{#if loading === 'leave'}
							<Loader2 class="h-4 w-4 animate-spin" />
						{/if}
						Ja, verlaten
					</AlertDialog.Action>
				</form>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>

<!-- Remove member dialog -->
<AlertDialog.Root
	open={!!pendingRemoveMember}
	onOpenChange={(v: boolean) => {
		if (!v) pendingRemoveMember = null;
	}}
>
	<AlertDialog.Portal>
		<AlertDialog.Overlay />
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Lid verwijderen?</AlertDialog.Title>
				<AlertDialog.Description>
					Je verwijdert <span class="font-medium text-foreground">{pendingRemoveMember?.name}</span>
					uit het team. Ze kunnen opnieuw joinen met de teamcode.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel onclick={() => (pendingRemoveMember = null)}>
					Annuleer
				</AlertDialog.Cancel>
				<form
					method="POST"
					action="?/removeMember"
					use:enhance={() => {
						loading = 'remove-' + pendingRemoveMember?.id;
						return async ({ update }) => {
							await update({ reset: false });
							pendingRemoveMember = null;
							loading = null;
						};
					}}
				>
					<input type="hidden" name="userId" value={pendingRemoveMember?.id} />
					<AlertDialog.Action
						type="submit"
						disabled={!!loading}
						class="text-destructive-foreground gap-2 bg-destructive hover:bg-destructive/90"
					>
						{#if loading?.startsWith('remove')}
							<Loader2 class="h-4 w-4 animate-spin" />
						{/if}
						Ja, verwijderen
					</AlertDialog.Action>
				</form>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>

<!-- Delete team dialog -->
<AlertDialog.Root open={showDeleteTeamDialog} onOpenChange={(v: boolean) => (showDeleteTeamDialog = v)}>
	<AlertDialog.Portal>
		<AlertDialog.Overlay />
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Team verwijderen?</AlertDialog.Title>
				<AlertDialog.Description>
					Je verwijdert <span class="font-medium text-foreground">{data.team.name}</span> permanent.
					Alle <span class="font-medium text-foreground">{data.members.length} leden</span> worden uit
					het team gezet en komen terug op het startscherm. Dit kan niet ongedaan worden gemaakt.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel onclick={() => (showDeleteTeamDialog = false)}>
					Annuleer
				</AlertDialog.Cancel>
				<form
					method="POST"
					action="?/deleteTeam"
					use:enhance={() => {
						loading = 'deleteTeam';
						return async ({ update }) => {
							await update();
							loading = null;
						};
					}}
				>
					<AlertDialog.Action
						type="submit"
						disabled={loading === 'deleteTeam'}
						class="text-destructive-foreground gap-2 bg-destructive hover:bg-destructive/90"
					>
						{#if loading === 'deleteTeam'}
							<Loader2 class="h-4 w-4 animate-spin" />
						{/if}
						Ja, verwijder het team
					</AlertDialog.Action>
				</form>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>
