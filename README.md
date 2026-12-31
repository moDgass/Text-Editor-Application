# Desk | Browser text editor

[Open the writing desk](https://modgass.github.io/Text-Editor-Application/)

Write in the browser, open local text or Markdown files, switch themes and save a plain text copy. Print to keep the styled layout. The app has no runtime dependencies, sign-in or document upload.

## Keep a portable draft

**Backup** saves the current document as a `.desk.json` file, including inline formatting, title, theme, typeface, colors, margins and padding. Use **Open file** to restore it on another device. Imports validate the saved options and rebuild supported formatting before display. Plain text files have a 2 MB limit and backups have a 12 MB limit. Keep backups private.

When another tab changes the saved document, the editor pauses autosave. Download a backup of your local version, then choose **Load saved draft** or **Keep this version**. Keeping this version moves the other saved draft into the recovery slot. This protects against stale tabs, though simultaneous writes are still possible with browser storage.

## Run locally

Use Node.js 20 or later. From the repository root run `npm start` and open http://127.0.0.1:3000. Run `npm test` for the server and text helpers. The server exposes only the editor and its assets. The public build uses the same files.

* Ctrl/⌘ S saves a plain text file. Ctrl/⌘ F opens literal, case-sensitive replacement. Matching stays within each text run so inline formatting survives.
* Change typeface, ink, paper, padding and margins. Use bold, italic, underline and paragraph alignment. Focus mode hides the toolbar. Escape returns to the regular view.
* The timer counts focused seconds. Word and character counts, lines and an estimated read time update as you write.
* The browser saves a draft and one previous version after an editing pause. Restore swaps those versions. Local storage is specific to the browser and origin, can be cleared, and is unencrypted. Avoid sensitive information on shared devices. Export before switching devices or clearing site data.

Pasted content is inserted as plain text. Draft recovery rebuilds a small set of formatting elements and strips links, scripts and unrelated markup. Formatting buttons depend on browser editing support. Plain text exports omit styles.
