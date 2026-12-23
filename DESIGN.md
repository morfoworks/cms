# Designing the admin UI

The person using it runs a small business and opens the CMS to change a text or a photo, usually in Greek. It should feel like an app that came with their phone or computer: familiar at first sight, calm, with nothing to learn. When unsure how something should look or behave, do what the system's own settings, photo library and alerts do, not what web dashboards do.

We restyle Sveltia rather than replace it, so a change is first a question of what to take away.

## Principles

- **The interface steps back.** The client's words, photos and page are what you see first; the controls around them are grey, thin and few.
- **Show only what this site needs.** A control that does nothing here goes, and so does a sidebar with one thing in it or a title that repeats the one above. What only we use needs the admin role.
- **The content is the control.** Click the photo to change it, the row to open it, the picture of the homepage to edit it.
- **Quiet until needed.** Secondary controls (⋮, ×, tick boxes) appear on hover or focus, and always show on touch screens. The errors button is there only while there are errors.
- **Mark the exception.** Most fields are required, so only the optional ones say so.
- **Say what happens next.** After a save, a card follows the publishing until the site is live. It never blocks editing.
- **Use the control people know.** A list, a switch or an alert is the system's familiar one, and the same on every screen.
- **Never lose work.** Leaving with unsaved changes asks first, and changes left behind are offered again.

## Controls

- **Lists** (pages, search results, settings, photo folders): one rounded card of rows. A chevron at the end of a row opens something; a row that doesn't open gets none. In the form, a list item's chevron comes first and turns as the item opens in place.
- **Choosing one of a few** (editor or photos, grid or list, language): a segmented control, the chosen segment raised. **On or off**: a switch with a white knob.
- **Photos**: square thumbnails, the name small below, a blue ring on the chosen one, round tick boxes on the photo.
- **Dialogs**: one filled blue default, last in a row of buttons or first in a stack, and the others grey. A question is an alert: narrow and centred, red when it deletes. Escape always cancels.
- **Adding to a list**: plain blue text, no box.
- **On a phone**: a tab bar along the bottom, a blue + at the end of the top bar, and rows and top-bar buttons at least 44px tall.

## Look

- **Colour** has a job: blue for actions and the current selection, red for errors and deleting, green for done. The rest is grey.
- **Surfaces** are fills, not boxes. Hairlines go between rows only, starting where the text starts. A card inside a card is one step darker in light mode, lighter in dark.
- **Floating things** (menus, toasts, the publishing card) are translucent with a soft shadow. Dialogs are opaque.
- **Corners**: 14px for dialogs and toasts, 12px for cards, menus and photos in the form, 8px for fields and buttons, less for what sits inside those.
- **Type** is the system font. Hierarchy comes from weight (600 for titles, 500 for actions) and grey, more than from size.
- **Motion** explains a change: 0.2s for colours, menus and dialogs, 0.3s for list items and cards that open or appear, with `--ease`. With reduced motion, things open and appear at once.

Reuse the variables in `admin.css` (`--fill`, `--separator`, `--surface`, `--ease`) and Sveltia's `--sui-*` before writing a new value.

## Words

Use the client's words, not the CMS's: "Σελίδες", "εικόνες", "αλλαγές που δεν αποθηκεύτηκαν". A button names its action ("Αποθήκευση", not "Ναι"), and an error says what to type. English buttons and titles are in title case ("Don't Save"). Every text exists in Greek and English: Sveltia's are reworded in `words.js`, ours sit beside the element they label.

## Working over Sveltia

- **Take the lightest tool that works**: a Sveltia theme variable, then CSS, then a script that clicks Sveltia's own button, then an edit to its code at build time. Its markup stays untouched.
- **Fail back to Sveltia.** Tie each rule to the markup it needs, so when an upgrade changes that markup, Sveltia's plain version returns instead of a broken one. The same goes for newer CSS such as anchors: put it behind `@supports`.
- **List every new selector in `hooks.js`**, so the demo's test names what an upgrade broke.
- **Keep the keyboard working.** A button replaced by a click on something larger is hidden visually, not with `display: none`, and its focus ring shows on what replaced it.

## Before it ships

Look at the change on the demo in light and dark, at phone width (under 768px), in Greek and English, by keyboard, in Firefox, and with the system's high contrast and reduced motion on. In high contrast Sveltia's own colours return, so a button whose only edge is a fill needs a border.
