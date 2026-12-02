import {
	createRepository,
	currentPoem,
	changePoem,
	addPoem,
	makeId,
	placeLine,
	countPoem,
	exportPoem
} from './model.mjs';

const $ = (id) => document.getElementById(id);
const repository = createRepository({
	getItem: (key) => localStorage.getItem(key),
	setItem: (key, value) => localStorage.setItem(key, value)
});
const state = repository.state;
const titleInput = $('poem-title');
const bodyInput = $('poem-body');
const notesInput = $('poem-notes');
let saveTimer;
let toastTimer;
let undoAction;
let cursor = 0;
let saveError = false;
let conflictReported = false;
const narrowScreen = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const workspace = $('workspace');
let mobilePanel = 'poem';
let panelScrollFrame;
let stanzaFrame;
let menuPoemId = null;
let menuTrigger = null;
let pendingDeleteId = null;
let shareData = null;

function updatePanelSwitch(panel) {
	mobilePanel = panel;
	$('show-poem-panel').setAttribute('aria-pressed', String(panel === 'poem'));
	$('show-notes-panel').setAttribute('aria-pressed', String(panel === 'notes'));
}

function showPanel(panel, animate = true) {
	if (!narrowScreen.matches) return;
	updatePanelSwitch(panel);
	workspace.scrollTo({
		left: panel === 'notes' ? workspace.clientWidth : 0,
		behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant'
	});
}

function alignPanels() {
	if (narrowScreen.matches) showPanel(mobilePanel, false);
	else workspace.scrollLeft = 0;
	resizeEditors();
}

$('show-poem-panel').addEventListener('click', () => showPanel('poem'));
$('show-notes-panel').addEventListener('click', () => showPanel('notes'));
workspace.addEventListener(
	'scroll',
	() => {
		if (!narrowScreen.matches) return;
		cancelAnimationFrame(panelScrollFrame);
		panelScrollFrame = requestAnimationFrame(() => {
			updatePanelSwitch(workspace.scrollLeft >= workspace.clientWidth / 2 ? 'notes' : 'poem');
		});
	},
	{ passive: true }
);
// Keyboard navigation to either panel brings it fully into view as well.
workspace.addEventListener('focusin', (event) => {
	showPanel($('margin-panel').contains(event.target) ? 'notes' : 'poem', false);
});

function resizeTextarea(element) {
	if (!element.offsetWidth) return;
	element.style.height = 'auto';
	element.style.height = `${element.scrollHeight + 2}px`;
}

function resizeEditors() {
	resizeTextarea(bodyInput);
	resizeTextarea(notesInput);
	scheduleStanzaNumbers();
}

function scheduleStanzaNumbers() {
	cancelAnimationFrame(stanzaFrame);
	stanzaFrame = requestAnimationFrame(renderStanzaNumbers);
}

function renderStanzaNumbers() {
	const target = bodyInput;
	const gutter = $('stanza-numbers');
	if (!target.offsetWidth) return;
	const body = currentPoem(state).body;
	const measure = document.createElement('div');
	const style = getComputedStyle(target);
	for (const property of [
		'font',
		'lineHeight',
		'letterSpacing',
		'whiteSpace',
		'overflowWrap',
		'tabSize',
		'textAlign'
	])
		measure.style[property] = style[property];
	Object.assign(measure.style, {
		position: 'absolute',
		visibility: 'hidden',
		pointerEvents: 'none',
		width: `${target.clientWidth}px`,
		top: '0',
		left: '0',
		padding: '0',
		margin: '0'
	});
	measure.setAttribute('aria-hidden', 'true');
	const markers = [];
	let atStart = true;
	for (const line of body.split('\n')) {
		if (line.trim() && atStart) {
			const marker = document.createElement('span');
			marker.textContent = '\u200b';
			measure.append(marker);
			markers.push(marker);
		}
		measure.append(document.createTextNode(`${line}\n`));
		atStart = !line.trim();
	}
	document.body.append(measure);
	const fragment = document.createDocumentFragment();
	for (const [index, marker] of markers.entries()) {
		const number = document.createElement('span');
		number.className = 'stanza-number';
		number.textContent = String(index + 1).padStart(2, '0');
		number.style.top = `${marker.offsetTop + 4}px`;
		fragment.append(number);
	}
	measure.remove();
	gutter.replaceChildren(fragment);
}

function saveNow() {
	clearTimeout(saveTimer);
	const result = repository.save();
	if (result.reason === 'conflict' && !conflictReported) {
		conflictReported = true;
		toast(
			'Another tab changed this collection. Download this poem to keep your edits, then reload to open the saved collection.',
			null,
			true
		);
	} else if (!result.ok && !saveError && result.reason !== 'conflict') {
		toast(
			repository.protectedData
				? 'The saved collection could not be opened. It has been left untouched. Download anything you want to keep from this session.'
				: 'Your changes could not be saved. Open Settings and download a copy to keep your writing.',
			null,
			true
		);
	}
	saveError = !result.ok;
	return result;
}

function scheduleSave() {
	clearTimeout(saveTimer);
	saveTimer = setTimeout(saveNow, 300);
}

function updateCounts() {
	const body = currentPoem(state).body;
	const { lines, words } = countPoem(body);
	const stanzas = body.trim() ? body.trim().split(/\n\s*\n/u).length : 0;
	$('poem-counts').textContent =
		`${lines} ${lines === 1 ? 'line' : 'lines'} · ${stanzas} ${stanzas === 1 ? 'stanza' : 'stanzas'}`;
	$('poem-counts').title = `${words} ${words === 1 ? 'word' : 'words'}`;
}

function revealCursor() {
	// Measure the caret's line without changing the poem or its selection.
	const measure = document.createElement('div');
	const style = getComputedStyle(bodyInput);
	for (const property of [
		'font',
		'lineHeight',
		'letterSpacing',
		'whiteSpace',
		'overflowWrap',
		'tabSize',
		'padding',
		'boxSizing',
		'textAlign'
	])
		measure.style[property] = style[property];
	measure.style.position = 'absolute';
	measure.style.visibility = 'hidden';
	measure.style.pointerEvents = 'none';
	measure.style.width = `${bodyInput.getBoundingClientRect().width}px`;
	measure.style.top = '0';
	measure.style.left = '0';
	measure.textContent = bodyInput.value.slice(0, cursor);
	const marker = document.createElement('span');
	marker.textContent = '\u200b';
	measure.append(marker);
	document.body.append(measure);
	const caretOffset = marker.offsetTop;
	measure.remove();
	const caretY = bodyInput.getBoundingClientRect().top + caretOffset;
	const scroll = $('page-scroll');
	if (getComputedStyle(scroll).overflowY === 'visible') {
		if (caretY < 70 || caretY > window.innerHeight - 100)
			window.scrollBy({ top: caretY - window.innerHeight / 2, behavior: 'instant' });
	} else {
		const bounds = scroll.getBoundingClientRect();
		if (caretY < bounds.top + 30 || caretY > bounds.bottom - 60)
			scroll.scrollTop += caretY - bounds.top - bounds.height / 2;
	}
}

function icon(name) {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.classList.add('icon');
	svg.setAttribute('aria-hidden', 'true');
	const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
	use.setAttribute('href', `#i-${name}`);
	svg.append(use);
	return svg;
}

function clearUndo() {
	undoAction = null;
	$('toast-undo').hidden = true;
}

function hideToast() {
	clearTimeout(toastTimer);
	$('toast').hidden = true;
	clearUndo();
}

function toast(message, undo, persistent = false) {
	clearTimeout(toastTimer);
	$('toast-message').textContent = message;
	$('toast').hidden = false;
	undoAction = undo;
	$('toast-undo').hidden = !undo;
	if (!persistent) toastTimer = setTimeout(hideToast, undo ? 10000 : 6500);
}

function renderLines() {
	const poem = currentPoem(state);
	const fragment = document.createDocumentFragment();
	for (const line of poem.lines) {
		const item = document.createElement('li');
		item.className = 'loose-line';
		const words = document.createElement('p');
		words.textContent = line.text;
		const actions = document.createElement('div');
		actions.className = 'loose-line-actions';
		const place = document.createElement('button');
		place.className = 'place-line';
		place.append(icon('arrow'), document.createTextNode('Place in poem'));
		place.setAttribute('aria-label', `Place “${line.text}” in the poem`);
		place.addEventListener('click', () => {
			const previous = poem.body;
			const previousCursor = cursor;
			const next = placeLine(poem.body, line.text, cursor);
			poem.body = next.body;
			bodyInput.value = next.body;
			cursor = next.cursor;
			resizeEditors();
			showPanel('poem', false);
			bodyInput.focus({ preventScroll: true });
			bodyInput.setSelectionRange(cursor, cursor);
			revealCursor();
			updateCounts();
			saveNow();
			toast('Line placed. The original stays here.', () => {
				if (state.activeId !== poem.id || poem.body !== next.body) return;
				poem.body = previous;
				bodyInput.value = previous;
				cursor = previousCursor;
				bodyInput.setSelectionRange(cursor, cursor);
				resizeEditors();
				updateCounts();
				saveNow();
			});
		});
		const remove = document.createElement('button');
		remove.className = 'remove-line';
		remove.setAttribute('aria-label', `Remove loose line “${line.text}”`);
		remove.append(icon('close'));
		remove.addEventListener('click', () => {
			const index = poem.lines.findIndex((item) => item.id === line.id);
			if (index < 0) return;
			poem.lines.splice(index, 1);
			renderLines();
			saveNow();
			$('add-line').focus({ preventScroll: true });
			toast('Loose line removed.', () => {
				if (state.activeId !== poem.id || poem.lines.some((item) => item.id === line.id)) return;
				poem.lines.splice(index, 0, line);
				renderLines();
				saveNow();
			});
		});
		actions.append(place, remove);
		item.append(words, actions);
		fragment.append(item);
	}
	$('loose-lines').replaceChildren(fragment);
	$('loose-line-count').textContent = poem.lines.length;
	$('empty-lines').hidden = poem.lines.length > 0;
}

function closeLineForm({ preserve = true } = {}) {
	const text = $('new-line-text').value.trim();
	if (preserve && text) {
		currentPoem(state).lines.push({ id: makeId(), text });
		renderLines();
	}
	$('line-form').hidden = true;
	$('add-line').hidden = false;
	$('new-line-text').value = '';
}

function showCurrentPoem() {
	const poem = currentPoem(state);
	titleInput.value = poem.title;
	bodyInput.value = poem.body;
	notesInput.value = poem.notes;
	cursor = poem.body.length;
	document.title = `${poem.title.trim() || 'Untitled'} — Poemfold`;
	$('current-poem-name').textContent = poem.title.trim() || 'Untitled';
	$('page-scroll').scrollTop = 0;
	renderLines();
	updateCounts();
	resizeEditors();
	clearUndo();
	showPanel('poem', false);
}

function beginPoem() {
	closeLineForm();
	saveNow();
	addPoem(state);
	if ($('collection-dialog').open) $('collection-dialog').close();
	showCurrentPoem();
	saveNow();
	titleInput.focus();
}

function renderCollection() {
	closePoemMenu();
	const query = $('poem-search').value.trim().toLocaleLowerCase();
	const poems = state.poems.filter((poem) =>
		[poem.title, poem.body, poem.notes, ...poem.lines.map((line) => line.text)]
			.join('\n')
			.toLocaleLowerCase()
			.includes(query)
	);
	const fragment = document.createDocumentFragment();
	for (const poem of poems) {
		const row = document.createElement('div');
		row.className = 'poem-row';
		const button = document.createElement('button');
		button.className = 'poem-entry';
		button.setAttribute('aria-current', String(poem.id === state.activeId));
		const title = document.createElement('span');
		title.className = 'poem-entry-title';
		title.textContent = poem.title.trim() || 'Untitled';
		const excerpt = document.createElement('span');
		excerpt.className = 'poem-entry-excerpt';
		excerpt.textContent = poem.body.trim() || 'An open page.';
		button.append(title, excerpt);
		button.addEventListener('click', () => {
			closeLineForm();
			saveNow();
			changePoem(state, poem.id);
			showCurrentPoem();
			saveNow();
			$('collection-dialog').close();
		});
		const more = document.createElement('button');
		more.className = 'poem-menu-toggle';
		more.setAttribute('aria-label', `Options for “${poem.title.trim() || 'Untitled'}”`);
		more.setAttribute('aria-haspopup', 'menu');
		more.setAttribute('aria-controls', 'poem-menu');
		more.setAttribute('aria-expanded', 'false');
		more.append(icon('more'));
		more.addEventListener('click', () => {
			if (menuPoemId === poem.id) closePoemMenu(true);
			else openPoemMenu(poem.id, more);
		});
		more.addEventListener('keydown', (event) => {
			if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
			event.preventDefault();
			openPoemMenu(poem.id, more, event.key === 'ArrowUp');
		});
		row.append(button, more);
		fragment.append(row);
	}
	$('poem-list').replaceChildren(fragment);
	$('no-results').hidden = poems.length > 0;
}

function closePoemMenu(restoreFocus = false) {
	$('poem-menu').hidden = true;
	menuTrigger?.setAttribute('aria-expanded', 'false');
	if (restoreFocus && menuTrigger?.isConnected) menuTrigger.focus({ preventScroll: true });
	menuPoemId = null;
	menuTrigger = null;
}

function openPoemMenu(id, trigger, focusLast = false) {
	closePoemMenu();
	menuPoemId = id;
	menuTrigger = trigger;
	trigger.setAttribute('aria-expanded', 'true');
	const menu = $('poem-menu');
	menu.hidden = false;
	const bounds = $('collection-dialog').getBoundingClientRect();
	const anchor = trigger.getBoundingClientRect();
	// The menu lives outside the scrolling list, so the last row is not clipped.
	const maxLeft = Math.max(8, bounds.width - menu.offsetWidth - 8);
	menu.style.left = `${Math.max(8, Math.min(anchor.right - bounds.left - menu.offsetWidth, maxLeft))}px`;
	let top = anchor.bottom - bounds.top + 4;
	if (top + menu.offsetHeight > bounds.height - 8)
		top = Math.max(8, anchor.top - bounds.top - menu.offsetHeight - 4);
	menu.style.top = `${top}px`;
	(focusLast ? $('menu-delete-poem') : $('menu-share-poem')).focus({ preventScroll: true });
}

function openShare(id) {
	const poem = state.poems.find((item) => item.id === id);
	if (!poem) return;
	closeLineForm();
	saveNow();
	shareData = { title: poem.title.trim() || 'Untitled', text: exportPoem(poem).text };
	$('share-content').value = shareData.text;
	$('share-feedback').hidden = true;
	$('copy-poem').disabled = false;
	$('native-share-poem').disabled = false;
	$('native-share-poem').hidden = typeof navigator.share !== 'function';
	$('share-dialog').showModal();
	($('native-share-poem').hidden ? $('copy-poem') : $('native-share-poem')).focus();
}

function shareFeedback(message) {
	$('share-feedback').textContent = message;
	$('share-feedback').hidden = false;
}

function openDelete(id) {
	const poem = state.poems.find((item) => item.id === id);
	if (!poem) return;
	pendingDeleteId = id;
	$('delete-poem-title').textContent = poem.title.trim() || 'Untitled';
	$('delete-feedback').hidden = true;
	$('delete-dialog').showModal();
	$('cancel-delete').focus();
}

function applySettings() {
	const { font, size, align } = state.settings;
	for (const target of [$('poem-page'), $('settings-preview')]) {
		target.style.setProperty(
			'--poem-font',
			font === 'serif' ? '"EB Garamond", Georgia, serif' : '"Alegreya Sans", sans-serif'
		);
		target.style.setProperty('--poem-size', `${size / 16}rem`);
		target.style.setProperty('--poem-align', align);
	}
	document.querySelector(`input[name="typeface"][value="${font}"]`).checked = true;
	document.querySelector(`input[name="alignment"][value="${align}"]`).checked = true;
	$('text-size').value = size;
	$('text-size-value').value = `${size} px`;
	$('decrease-size').disabled = size <= 16;
	$('increase-size').disabled = size >= 32;
	resizeEditors();
}

titleInput.addEventListener('input', () => {
	currentPoem(state).title = titleInput.value;
	document.title = `${titleInput.value.trim() || 'Untitled'} — Poemfold`;
	$('current-poem-name').textContent = titleInput.value.trim() || 'Untitled';
	scheduleSave();
});
titleInput.addEventListener('keydown', (event) => {
	if (event.key === 'Enter' && !event.isComposing) {
		event.preventDefault();
		bodyInput.focus();
	}
});
bodyInput.addEventListener('input', () => {
	currentPoem(state).body = bodyInput.value;
	cursor = bodyInput.selectionEnd;
	clearUndo();
	resizeTextarea(bodyInput);
	scheduleStanzaNumbers();
	updateCounts();
	scheduleSave();
});
for (const event of ['keyup', 'click', 'select', 'blur']) {
	bodyInput.addEventListener(event, () => {
		cursor = bodyInput.selectionEnd;
	});
}
notesInput.addEventListener('input', () => {
	currentPoem(state).notes = notesInput.value;
	resizeTextarea(notesInput);
	scheduleSave();
});
$('collection-new').addEventListener('click', beginPoem);
function openCollection() {
	closeLineForm();
	saveNow();
	$('poem-search').value = '';
	$('collection-feedback').hidden = true;
	renderCollection();
	$('collection-dialog').showModal();
	$('open-collection').setAttribute('aria-expanded', 'true');
	$('poem-search').focus();
}
$('open-collection').addEventListener('click', openCollection);
$('collection-dialog').addEventListener('close', () => {
	closePoemMenu();
	$('open-collection').setAttribute('aria-expanded', 'false');
});
$('share-poem').addEventListener('click', () => openShare(state.activeId));
$('menu-share-poem').addEventListener('click', () => {
	const id = menuPoemId;
	closePoemMenu(true);
	openShare(id);
});
$('menu-delete-poem').addEventListener('click', () => {
	const id = menuPoemId;
	closePoemMenu(true);
	openDelete(id);
});
$('poem-menu').addEventListener('keydown', (event) => {
	const items = [$('menu-share-poem'), $('menu-delete-poem')];
	const index = items.indexOf(document.activeElement);
	if (event.key === 'Escape') {
		event.preventDefault();
		event.stopPropagation();
		closePoemMenu(true);
	} else if (event.key === 'Tab') closePoemMenu(true);
	else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
		event.preventDefault();
		const next =
			event.key === 'Home'
				? 0
				: event.key === 'End'
					? items.length - 1
					: (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
		items[next].focus();
	}
});
document.addEventListener('pointerdown', (event) => {
	if (
		!$('poem-menu').hidden &&
		!$('poem-menu').contains(event.target) &&
		!menuTrigger?.contains(event.target)
	)
		closePoemMenu();
});
document
	.querySelector('.collection-shell')
	.addEventListener('scroll', () => closePoemMenu(), { passive: true });
window.addEventListener('resize', () => closePoemMenu());
$('copy-poem').addEventListener('click', async () => {
	if (!shareData) return;
	const data = shareData;
	try {
		if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
		await navigator.clipboard.writeText(data.text);
		if (shareData === data) shareFeedback('Copied. Paste your poem wherever you like.');
	} catch {
		if (shareData !== data) return;
		$('share-content').focus();
		$('share-content').select();
		$('share-content').setSelectionRange(0, $('share-content').value.length);
		shareFeedback('Select and copy the highlighted text using your device’s Copy command.');
	}
});
$('native-share-poem').addEventListener('click', async () => {
	if (!shareData || typeof navigator.share !== 'function') return;
	const data = shareData;
	$('native-share-poem').disabled = true;
	try {
		await navigator.share(data);
		if (shareData === data) shareFeedback('Shared.');
	} catch (error) {
		if (shareData === data && error?.name !== 'AbortError')
			shareFeedback('Sharing isn’t available here. You can copy the poem instead.');
	} finally {
		if (shareData === data) $('native-share-poem').disabled = false;
	}
});
$('share-dialog').addEventListener('close', () => {
	shareData = null;
});
$('delete-dialog').addEventListener('close', () => {
	pendingDeleteId = null;
});
$('confirm-delete').addEventListener('click', () => {
	const index = state.poems.findIndex((poem) => poem.id === pendingDeleteId);
	if (index < 0) {
		$('delete-dialog').close();
		return;
	}
	closeLineForm();
	clearTimeout(saveTimer);
	const poem = state.poems[index];
	const wasActive = state.activeId === poem.id;
	const result = repository.removePoem(poem.id);
	saveError = !result.ok;
	if (!result.ok) {
		$('delete-feedback').textContent =
			result.reason === 'conflict'
				? 'Another tab changed this collection. The poem was kept. Reload before trying again.'
				: 'The deletion could not be saved. Your poem has been kept.';
		$('delete-feedback').hidden = false;
		return;
	}
	clearUndo();
	if (wasActive) showCurrentPoem();
	$('delete-dialog').close();
	renderCollection();
	$('collection-feedback').textContent = `“${poem.title.trim() || 'Untitled'}” deleted.`;
	$('collection-feedback').hidden = false;
	const entries = $('poem-list').querySelectorAll('.poem-entry');
	(entries[Math.min(index, entries.length - 1)] || $('collection-new')).focus({
		preventScroll: true
	});
});
$('poem-search').addEventListener('input', renderCollection);
$('open-type').addEventListener('click', () => {
	$('settings-preview').textContent =
		currentPoem(state)
			.body.split('\n')
			.filter((line) => line.trim())
			.slice(0, 2)
			.join('\n') || 'The afternoon lets itself in.';
	applySettings();
	$('type-dialog').showModal();
});
$('open-about').addEventListener('click', () => $('about-dialog').showModal());
function changeSize(delta) {
	state.settings.size = Math.min(32, Math.max(16, state.settings.size + delta));
	applySettings();
	scheduleSave();
}
$('decrease-size').addEventListener('click', () => changeSize(-0.5));
$('increase-size').addEventListener('click', () => changeSize(0.5));
function focusNotes() {
	showPanel('notes', false);
	notesInput.focus({ preventScroll: true });
}
$('focus-notes').addEventListener('click', focusNotes);
$('notes-shortcut-label').textContent = 'Alt N';
document.addEventListener('keydown', (event) => {
	if (event.isComposing || document.querySelector('dialog[open]')) return;
	if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
		event.preventDefault();
		closeLineForm();
		if (saveNow().ok) toast('Saved in this browser.');
	}
	if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'n') {
		event.preventDefault();
		focusNotes();
	}
});
for (const button of document.querySelectorAll('[data-close]'))
	button.addEventListener('click', () => $(button.dataset.close).close());
for (const dialog of document.querySelectorAll('dialog')) {
	// Native dialogs supply focus trapping, return focus, and Escape to close.
	dialog.addEventListener('click', (event) => {
		if (event.target !== dialog) return;
		const rect = dialog.getBoundingClientRect();
		if (
			event.clientX < rect.left ||
			event.clientX > rect.right ||
			event.clientY < rect.top ||
			event.clientY > rect.bottom
		)
			dialog.close();
	});
}
for (const input of document.querySelectorAll('input[name="typeface"]'))
	input.addEventListener('change', () => {
		state.settings.font = input.value;
		applySettings();
		scheduleSave();
	});
for (const input of document.querySelectorAll('input[name="alignment"]'))
	input.addEventListener('change', () => {
		state.settings.align = input.value;
		applySettings();
		scheduleSave();
	});
$('text-size').addEventListener('input', (event) => {
	state.settings.size = Number(event.target.value);
	applySettings();
	scheduleSave();
});
$('add-line').addEventListener('click', () => {
	$('add-line').hidden = true;
	$('line-form').hidden = false;
	$('new-line-text').focus();
});
$('cancel-line').addEventListener('click', () => {
	closeLineForm({ preserve: false });
	$('add-line').focus();
});
$('line-form').addEventListener('submit', (event) => {
	event.preventDefault();
	if (!$('new-line-text').value.trim()) return;
	closeLineForm();
	saveNow();
	$('add-line').focus({ preventScroll: true });
	toast('Kept beside this poem.');
});
$('download-poem').addEventListener('click', () => {
	saveNow();
	const { filename, text } = exportPoem(currentPoem(state));
	const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 2000);
	toast('A text copy of your poem is ready.');
});
$('toast-dismiss').addEventListener('click', hideToast);
$('toast-undo').addEventListener('click', () => {
	const action = undoAction;
	hideToast();
	action?.();
});

// Save immediately when leaving. An open loose-line composer is kept with its poem.
function saveBeforeLeaving() {
	closeLineForm();
	saveNow();
}
window.addEventListener('pagehide', saveBeforeLeaving);
document.addEventListener('visibilitychange', () => {
	if (document.visibilityState === 'hidden') saveBeforeLeaving();
});
window.addEventListener('resize', alignPanels);
narrowScreen.addEventListener('change', alignPanels);
document.fonts.ready.then(resizeEditors);

applySettings();
showCurrentPoem();
saveNow();
