<!--
PokeBook -- Pokeghost's poetry noteBook
Copyright (C) 2023-2024, 2026 Pokeghost.

PokeBook is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published
by the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

PokeBook is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.
-->

<script lang="ts">
	import { page } from '$app/state';
	import { dayThemes } from '$lib/constants/DayThemes';
	import { localizationLanguages } from '$lib/constants/LocalizationLanguages';
	import { nightThemes } from '$lib/constants/NightThemes';
	import { themeModes } from '$lib/constants/themeModes';
	import { exportPoems, importPoems } from '$lib/services/migration.service';
	import { activeLanguage, dayTheme, nightTheme, pokehelp, themeMode } from '$lib/state.svelte';
	import { t } from '$lib/translations';
	import { GLOBAL_TOAST_POSITION, GLOBAL_TOAST_STYLE } from '$lib/util/constants';
	import { onMount } from 'svelte';
	import toast from 'svelte-5-french-toast';
	import SettingsSelect from '../../components/SettingsSelect.svelte';

	onMount(() => {
		const authStatus = page.url.searchParams.get('status');
		if (authStatus)
			switch (authStatus) {
				case 'ok':
					toast.success('Signed in successfully!', {
						position: GLOBAL_TOAST_POSITION,
						style: GLOBAL_TOAST_STYLE
					});
					break;
				case 'authorizationError':
					toast.error($t('errors.authorization'), {
						position: GLOBAL_TOAST_POSITION,
						style: GLOBAL_TOAST_STYLE
					});
					break;
				default:
					toast.error($t('errors.unknown'), {
						position: GLOBAL_TOAST_POSITION,
						style: GLOBAL_TOAST_STYLE
					});
			}
	});
</script>

<div class="settings-container">
	<h2 class="page-title">{$t('menu.settings')}</h2>
	<SettingsSelect
		parameterName="themeMode"
		labelName={$t('settings.themeMode')}
		bind:bindParameter={themeMode.value}
		options={themeModes}
	/>
	<SettingsSelect
		parameterName="dayTheme"
		labelName={$t('settings.dayTheme')}
		bind:bindParameter={dayTheme.value}
		options={dayThemes}
	/>
	<SettingsSelect
		parameterName="nightTheme"
		labelName={$t('settings.nightTheme')}
		bind:bindParameter={nightTheme.value}
		options={nightThemes}
	/>
	<SettingsSelect
		parameterName="language"
		labelName={$t('settings.language')}
		bind:bindParameter={
			() => activeLanguage.value,
			(v) => {
				activeLanguage.value = v;
				if (v !== 'en') {
					pokehelp.value = false;
				}
			}
		}
		options={localizationLanguages}
		localizeLabel={false}
	/>
	<div class="settings-export">
		{#if !window.__TAURI_INTERNALS__}
			<button class="action-button action-button--secondary" onclick={exportPoems}
				>{$t('settings.export')}</button
			>
		{/if}
		<h4>
			{$t('settings.import')}
		</h4>
		<form onsubmit={importPoems}>
			<input type="file" name="poemArchive" required />
			<button class="action-button action-button--secondary">{$t('settings.import')}</button>
		</form>
	</div>
</div>
