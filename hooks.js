// The parts of Sveltia that admin.astro and admin.css hook into, for the demo's `pnpm test:cms` to look for. A Sveltia
// upgrade that renames one makes that feature quietly stop (its script finds nothing, its style matches nothing), so the
// test names what is gone. Keep in step with their selectors. The default export is looked for in the editor, pagesList on
// the pages list (#/collections/<name>) of a site with one page, postsList on the list of a folder collection,
// searchResults on a search, phonePhotos, phoneAdd and phoneSettings at phone width, the rest where their comments say.
export default {
  'Save button (unsaved-changes alert)': '.content-editor > .toolbar [aria-keyshortcuts="Control+S"][aria-disabled][data-label]',
  'back button (unsaved-changes alert)': '.content-editor .back',
  'pages and photos switch (unsaved-changes alert, top bar)': '.sui.toolbar.primary [aria-controls="page-container"] [role="radio"][aria-checked]',
  'Alt+2 shortcut to the photos (unsaved-changes alert)': '[aria-keyshortcuts="Alt+2"][aria-checked]',
  'editor pane (layout)': '.resizable-pane-group > .resizable-pane .pane-wrapper > [data-mode="edit"]',
  'preview pane (layout)': '.resizable-pane-group > .resizable-pane .pane-wrapper > [data-mode="preview"]',
  'preview pane title bar (full width)': '.pane-wrapper > [data-mode="preview"] .header > .sui.toolbar',
  'divider between the panes (layout, hairline)': '.resizable-pane-group > .resizable-handle',
  'field labels (Προαιρετικό, field rhythm)': '.content > section.field[data-key-path] > header h4',
  'field menus (hover-only)': 'section.field > header .menu-button',
  'editor side rail (hidden, its errors button in the top bar)': '.content-editor .content-area + .sidebar > .sui.select-button-group.tabs button[role="radio"]:first-of-type',
  'list item header and body (row layout, open and close motion)': '.item:has(> .item-body) > .header > .start > button[aria-expanded]',
};
export const pagesList = {
  'the one page (its picture)': "#collection-container .list-view [role='grid'] > [role='row']:only-child > .title[role='gridcell']",
  'title bar (hidden)': "#collection-container > [role='toolbar']",
  'sidebar (hidden)': ".resizable-pane > .primary-sidebar [aria-controls='collection-container'] [role='treeitem']",
};
export const postsList = {
  'rows (one card)': "#collection-container .list-view [role='grid'] > [role='rowgroup'] > [role='row'] > .title[role='gridcell']",
  'tick boxes (row layout)': "#collection-container .list-view [role='row'] > .checkbox[role='gridcell']",
};
// The page of search results (#/search/<words>).
export const searchResults = {
  'rows (one card, name before place)': "#page-container .results .list-view [role='grid'] > [role='row'] > .collection[role='gridcell'] + .title[role='gridcell']",
};
// A folder of posts again: its delete question, with a post ticked, and the account menu.
export const deleteAlert = {
  'question (alert)': "dialog.dialog[role='alertdialog'] > .content > .header > .title",
  'delete button (red)': "dialog.dialog .footer .sui.button.primary:is([data-label^='Διαγραφή'], [data-label^='Delete'])",
};
export const accountMenu = {
  'menu (rounded panel)': ".sui.popup > .content [role='menu'] [role='menuitem']",
};
// The photos as a grid (#/assets/-/all).
export const photosGrid = {
  'photos (ring on the chosen one)': "#assets-container .grid-view .grid-body:not(.subfolders) .grid-row[tabindex] .preview",
  'line before the info button (a space)': "#assets-container [role='toolbar'] .divider[aria-orientation='vertical']",
};
// The photos as a list (#/assets/-/all), and the settings (#/settings).
export const photosList = {
  'rows (one card, photo first)': "#assets-container .list-view [role='grid'] > [role='rowgroup'] > [role='row'] > .image[role='gridcell'] > .preview",
};
export const settingsList = {
  'rows (one card)': "#page-container main [role='menu'] > .menuitem > button[role='menuitem'] > .icon",
};
// On a phone: the list of photo folders (#/assets), and Settings › Contents (#/settings/contents) as an admin.
export const phonePhotos = {
  'bottom bar (tab bar)': ".bottom-navigation .sui.toolbar.primary [aria-controls='page-container'] button[role='radio'] .icon",
  'photo folders (one card)': '.primary-sidebar [role="listbox"] .option-group > .inner > .option > button',
  'photo folders (the second row for the same photos)': '.primary-sidebar .listbox .option-group .option ~ .option',
};
// On a phone: a folder of posts (#/collections/<name>), and the photos (#/assets/-/all).
export const phoneAdd = {
  'add button (in the top bar)': "#page-container .sui.toolbar.primary .floating-action-button-wrapper > button.primary > .icon",
};
export const phoneSettings = {
  'on/off switch (its track keeps its width)': ".sui.switch[role='switch'][aria-checked] > span",
};
