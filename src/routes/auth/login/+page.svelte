<script lang="ts">
	import { signIn } from '$lib/auth-client';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { MapPin, AlertCircle } from '@lucide/svelte';
	import { page } from '$app/state';

	let loading = $state(false);
	let localError = $state<string | null>(null);

	const ERROR_MESSAGES: Record<string, string> = {
		forbidden: 'Alleen @scoutinglommel.be accounts hebben toegang tot dit platform.',
		access_denied: 'Toegang geweigerd. Gebruik een @scoutinglommel.be account.',
		unknown: 'Er is een onbekende fout opgetreden. Probeer opnieuw.'
	};

	let urlError = $derived.by(() => {
		const code = page.url.searchParams.get('error');
		if (!code) return null;
		return ERROR_MESSAGES[code.toLowerCase()] ?? ERROR_MESSAGES['unknown'];
	});

	let displayError = $derived(urlError ?? localError);

	async function handleGoogleSignIn() {
		loading = true;
		localError = null;
		try {
			await signIn.social({
				provider: 'google',
				callbackURL: '/app/opdrachten',
				errorCallbackURL: '/auth/login?error=forbidden'
			});
		} catch (e: unknown) {
			const message = e instanceof Error ? e.message : '';
			if (message.toLowerCase().includes('forbidden') || message.includes('scoutinglommel')) {
				localError = ERROR_MESSAGES['forbidden'];
			} else {
				localError = ERROR_MESSAGES['unknown'];
			}
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>Inloggen — Maastricht Has Fallen</title>
</svelte:head>

<div class="flex min-h-screen flex-col items-center justify-center px-4">
	<!-- Background grid -->
	<div
		class="pointer-events-none fixed inset-0 opacity-[0.03]"
		style="background-image: linear-gradient(var(--color-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-border) 1px, transparent 1px); background-size: 64px 64px;"
	></div>

	<div class="relative w-full max-w-sm">
		<!-- Logo / branding -->
		<div class="mb-8 text-center">
			<a href="/" class="inline-flex flex-col items-center gap-3">
				<div
					class="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground"
				>
					M
				</div>
				<span class="text-sm font-medium text-muted-foreground">Maastricht Has Fallen</span>
			</a>
		</div>

		<Card.Root class="border-border/60 shadow-sm">
			<Card.Header class="pb-4 text-center">
				<Card.Title class="text-xl">Welkom terug</Card.Title>
				<Card.Description>Log in met je Scouting Lommel account om verder te gaan.</Card.Description
				>
			</Card.Header>

			<Card.Content class="flex flex-col gap-4">
				<!-- Error message -->
				{#if displayError}
					<div
						class="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
					>
						<AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
						<span>{displayError}</span>
					</div>
				{/if}

				<!-- Google sign-in button -->
				<Button
					onclick={handleGoogleSignIn}
					disabled={loading}
					variant="outline"
					class="w-full gap-3"
					size="lg"
				>
					{#if loading}
						<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
							<circle
								class="opacity-25"
								cx="12"
								cy="12"
								r="10"
								stroke="currentColor"
								stroke-width="4"
							></circle>
							<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
						</svg>
						Bezig met inloggen...
					{:else}
						<svg class="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
							<path
								d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
								fill="#4285F4"
							/>
							<path
								d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
								fill="#34A853"
							/>
							<path
								d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
								fill="#FBBC05"
							/>
							<path
								d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
								fill="#EA4335"
							/>
						</svg>
						Inloggen met Google
					{/if}
				</Button>

				<!-- Domain restriction notice -->
				<div
					class="flex items-start gap-2 rounded-lg bg-muted px-3 py-2.5 text-xs text-muted-foreground"
				>
					<MapPin class="mt-0.5 h-3.5 w-3.5 shrink-0" />
					<span>
						Enkel toegankelijk met een
						<span class="font-medium text-foreground">@scoutinglommel.be</span>
						e-mailadres. Heb je geen toegang? Neem contact op met je leiding.
					</span>
				</div>
			</Card.Content>
		</Card.Root>

		<p class="mt-6 text-center text-xs text-muted-foreground">
			<a href="/" class="underline-offset-4 hover:underline">Terug naar de homepagina</a>
		</p>
	</div>
</div>
