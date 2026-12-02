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
	import { font, fullWidthPad, padPositions } from '$lib/state.svelte';
	import { t } from '$lib/translations';
	import hotkeys from 'hotkeys-js';
	import ArrowRightLeft from 'lucide-svelte/icons/arrow-right-left';
	import ChevronsLeftRight from 'lucide-svelte/icons/chevrons-left-right';
	import { onDestroy, onMount, type Snippet } from 'svelte';
	import NotePad from './NotePad.svelte';
	import PoemPad from './PoemPad.svelte';
	import Toolbar from './Toolbar.svelte';

	interface Props {
		toolbar: Snippet;
	}

	let { toolbar }: Props = $props();

	const views = ['poem', 'note'];
	const narrowScreen = matchMedia('(max-width: 800px)');
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

	let currentState = $state('');
	let activePanel = $state(0);
	let workspaceEl: HTMLDivElement | undefined = $state();
	let scrollFrame: number;

	onMount(() => {
		hotkeys('ctrl+e, command+e', function () {
			expandPoemPad();
			return false;
		});

		narrowScreen.addEventListener('change', alignPanels);

		return () => {
			narrowScreen.removeEventListener('change', alignPanels);
		};
	});

	onDestroy(() => {
		hotkeys.unbind('ctrl+e, command+e');
		cancelAnimationFrame(scrollFrame);
	});

	function padAt(index: number) {
		return views[padPositions.value[index]];
	}

	function panelLabel(index: number) {
		return padAt(index) === 'poem' ? $t('workspace.poem') : $t('workspace.note');
	}

	function updatePanelSwitch() {
		if (!workspaceEl) return;
		activePanel = workspaceEl.scrollLeft >= workspaceEl.clientWidth / 2 ? 1 : 0;
	}

	function showPanel(index: number, animate = true) {
		activePanel = index;
		if (!narrowScreen.matches || !workspaceEl) return;
		workspaceEl.scrollTo({
			left: index * workspaceEl.clientWidth,
			behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant'
		});
	}

	function alignPanels() {
		if (narrowScreen.matches) showPanel(activePanel, false);
		else if (workspaceEl) workspaceEl.scrollLeft = 0;
	}

	function handleWorkspaceScroll() {
		cancelAnimationFrame(scrollFrame);
		scrollFrame = requestAnimationFrame(updatePanelSwitch);
	}

	function handleFocusIn(event: FocusEvent) {
		if (!narrowScreen.matches || !workspaceEl) return;
		const target = event.target as HTMLElement | null;
		if (!target || !workspaceEl.contains(target)) return;
		const panels = Array.from(workspaceEl.querySelectorAll(':scope > .notebook-container'));
		const index = panels.findIndex((panel) => panel.contains(target));
		if (index >= 0 && index !== activePanel) showPanel(index, false);
	}

	function swapViews() {
		currentState = 'transitioning';
		setTimeout(function () {
			padPositions.value = [+!padPositions.value[0], +!padPositions.value[1]];
			currentState = '';
		}, 240);
	}

	function expandPoemPad() {
		fullWidthPad.value = !fullWidthPad.value;
	}
</script>

<Toolbar>
	{@render toolbar()}
	<span class="toolbar-separator" aria-hidden="true"></span>
	<button
		class="toolbar-icon-button"
		onclick={expandPoemPad}
		aria-pressed={fullWidthPad.value}
		title={$t('hotkeys.fullWidthPad')}
	>
		<ChevronsLeftRight />
	</button>
	<button class="toolbar-icon-button" onclick={swapViews} title="Swap pads">
		<ArrowRightLeft />
	</button>
</Toolbar>

<nav class="mobile-panel-switch" aria-label="Workspace panels">
	<button
		type="button"
		class="mobile-panel-switch-button"
		aria-pressed={activePanel === 0}
		onclick={() => showPanel(0)}
	>
		{panelLabel(0)}
	</button>
	<button
		type="button"
		class="mobile-panel-switch-button"
		aria-pressed={activePanel === 1}
		onclick={() => showPanel(1)}
	>
		{panelLabel(1)}
	</button>
</nav>

<div
	class="workspace {fullWidthPad.value ? 'l-full-width' : ''} {currentState} {font.value}"
	bind:this={workspaceEl}
	onscroll={handleWorkspaceScroll}
	onfocusin={handleFocusIn}
>
	<section class="notebook-container l-{padAt(0)}" aria-label={panelLabel(0)}>
		{#if padAt(0) === 'poem'}
			<PoemPad />
		{:else}
			<NotePad />
		{/if}
	</section>
	<section class="notebook-container l-{padAt(1)}" aria-label={panelLabel(1)}>
		{#if padAt(1) === 'poem'}
			<PoemPad />
		{:else}
			<NotePad />
		{/if}
	</section>
</div>

<svelte:window onresize={alignPanels} />
