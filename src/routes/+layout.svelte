<!--
PokeBook -- Pokeghost's poetry noteBook
Copyright (C) 2023-2024, 2026 Pokeghost.

PokeBook is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

PokeBook is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.
-->

<script lang="ts">
	import { CURRENT_VERSION } from '$lib/constants/version';
	import {
		activeLanguage,
		dayTheme,
		latestSeenVersion,
		nightTheme,
		safeToClose,
		sidebarOpen,
		themeMode
	} from '$lib/state.svelte';
	import { loadTranslations } from '$lib/translations';
	import { onMount } from 'svelte';
	import { Toaster } from 'svelte-5-french-toast';
	import { modals, Modals } from 'svelte-modals';
	import { createBubbler } from 'svelte/legacy';
	import Header from '../components/Header.svelte';
	import Modal from '../components/Modal.svelte';
	import NewVersionModal from '../components/NewVersionModal.svelte';
	import Sidebar from '../components/Sidebar.svelte';
	import { pwaInfo } from 'virtual:pwa-info';

	interface Props {
		children?: import('svelte').Snippet;
	}

	const bubble = createBubbler();
	let { children }: Props = $props();

	$effect(() => {
		loadTranslations(activeLanguage.value);
	});

	$effect(() => {
		(themeMode.value, dayTheme.value, nightTheme.value, updateTheme());

		return () => removeAutoListener?.();
	});

	onMount(() => {
		if (latestSeenVersion.value !== CURRENT_VERSION) {
			if (latestSeenVersion.value) {
				modals.open(Modal, { content: NewVersionModal });
			}
			latestSeenVersion.value = CURRENT_VERSION;
		}
	});

	let webManifestLink = $derived(pwaInfo ? pwaInfo.webManifest.linkTag : '');

	let removeAutoListener: (() => void) | undefined;

	function updateTheme() {
		const root = document.documentElement;
		root.className = '';

		const applyTheme = (dark: boolean) => {
			root.dataset.mallowTheme = dark ? 'dark' : 'light';

			const chosenTheme = (dark ? nightTheme.value : dayTheme.value) || 'mallow';
			if (chosenTheme !== 'mallow') {
				root.classList.add(chosenTheme);
			}
		};

		if (themeMode.value === 'auto') {
			const prefersDark = window.matchMedia('(prefers-color-scheme:dark)');
			applyTheme(prefersDark.matches);
			const applyAutoTheme = () => updateTheme();
			prefersDark.addEventListener('change', applyAutoTheme);
			removeAutoListener = () => prefersDark.removeEventListener('change', applyAutoTheme);
		} else {
			applyTheme(themeMode.value === 'night');
			removeAutoListener = undefined;
		}
	}
</script>

<svelte:head>
	{@html webManifestLink}
</svelte:head>

<svelte:window
	onbeforeunload={(e) => {
		if (!safeToClose.value) e.preventDefault();
	}}
/>

<Modals>
	{#snippet backdrop({ close })}
		<div
			class="backdrop"
			onclick={() => close()}
			onkeydown={bubble('keydown')}
			role="button"
			tabindex="0"
		></div>
	{/snippet}
</Modals>

<Toaster />
<Sidebar />

<div class="main-wrapper {sidebarOpen.value ? 'l-sidebar-open' : ''}">
	<Header />
	<main>
		{@render children?.()}
	</main>
</div>
