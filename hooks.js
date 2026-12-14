// The parts of Sveltia that admin.astro hooks into, for the demo's `pnpm test:cms` to look for. A Sveltia upgrade that
// renames one makes that feature quietly stop (its script finds nothing, its style matches nothing), so the test names
// what is gone. Keep in step with admin.astro's selectors.
export default {
  'Save button (unsaved-changes alert)': '.content-editor > .toolbar [aria-keyshortcuts="Control+S"][aria-disabled][data-label]',
  'back button (unsaved-changes alert)': '.content-editor .back',
  'pages and photos switch (unsaved-changes alert, top bar)': '.sui.toolbar.primary [aria-controls="page-container"] [role="radio"][aria-checked]',
  'Alt+2 shortcut to the photos (unsaved-changes alert)': '[aria-keyshortcuts="Alt+2"][aria-checked]',
  'editor pane (layout)': '.resizable-pane-group > .resizable-pane .pane-wrapper > [data-mode="edit"]',
  'preview pane (layout)': '.resizable-pane-group > .resizable-pane .pane-wrapper > [data-mode="preview"]',
  'preview pane title bar (full width)': '.pane-wrapper > [data-mode="preview"] > .header > .sui.toolbar',
  'divider between the panes (layout, hairline)': '.resizable-pane-group > .resizable-handle',
  'field labels (Προαιρετικό, field rhythm)': '.content > section.field[data-key-path] > header h4',
  'field menus (hover-only)': 'section.field > header .menu-button',
  'editor side rail (hidden)': '.content-editor .content-area + .sidebar > .sui.select-button-group.tabs',
  'list item header and body (row layout, open and close motion)': '.item:has(> .item-body) > .header > .start > button[aria-expanded]',
};
