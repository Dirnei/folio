# Tasks

## 1. Project setup

- [x] 1.1 Run `git init`, add `.gitignore` (node_modules, dist, `private/`, `*.bewerbung.json`, `Bewerbung_*.pdf`) and verify `git status` does not list the original application PDF (`Bewerbung_<name>.pdf`, git-ignored)
- [x] 1.2 Scaffold Astro (TypeScript strict) with the Svelte integration, `site`/`base` read from env; verify `npm run dev` serves a page at `/` and `BASE=/bewerbung npm run build` emits asset URLs under `/bewerbung/`
- [x] 1.3 Add dependencies (`@myriaddreamin/typst.ts` + web compiler/renderer packages, `pdf-lib`, `zod`, `idb-keyval`; dev: `vitest`, `@playwright/test`) with exact pinned versions; verify `npm ci` and `npx vitest run` (empty) succeed
- [x] 1.4 Bundle Open Sans (Regular, Italic, SemiBold, Bold; TTF for Typst, woff2 for UI) under `public/fonts/` with its OFL license file; verify the files are served by the dev server

## 2. Data model (application-data)

- [x] 2.1 Define the zod schema (`schemaVersion: 1`, person, position, place, date, cover, letter, cv with timeline/keyvalue sections, attachments) and inferred types; verify with unit tests for a valid document, a title-only timeline entry and rejected invalid documents
- [x] 2.2 Create the fictional "Max Mustermann" sample (every field filled, placeholder photo/signature, one small fictional attachment PDF); verify a unit test that the sample passes the schema
- [x] 2.3 Implement JSON export (Blobs → data URLs, filename `Bewerbung_<Name>.json`) and import (validate, data URLs → Blobs, German error messages for invalid JSON / unknown version / schema violations); verify round-trip unit tests including order preservation and byte-identical files
- [x] 2.4 Implement IndexedDB draft autosave/restore (debounced, Blobs stored natively, German warning on write failure) and "Neu" reset to an empty document; verify unit tests with `fake-indexeddb`

## 3. Typst template (document-rendering)

- [x] 3.1 Write `template/common.typ` (A4, Open Sans, slate/grey colours, icon helper) and SVG icons (briefcase, graduation, notes, …); verify `typst compile` of a smoke file with the bundled fonts only (`--font-path`, `--ignore-system-fonts`)
- [x] 3.2 Write `template/cover.typ` per the spec (bands, round photo, Kontaktdaten/Anlagen columns, no page number, works without photo); verify by compiling the sample with the Typst CLI and inspecting the PNG output
- [x] 3.3 Write `template/letter.typ` (top bar + left strip on every page, sender/recipient/date/subject/body/closing/signature, "Seite N" restarting at 1); verify with the sample and with a long-letter fixture that flows to page 2
- [x] 3.4 Write `template/cv.typ` (sidebar on every page, photo/header on page 1, sections with icon tiles, timeline and key/value layouts, entry pagination rule, place/date/signature end, own page counter); verify with the sample and a fixture with many entries spanning 3+ pages
- [x] 3.5 Write `template/bewerbung.typ` reading `/data.json`, omitting empty optional lines and the cover when disabled; add a `npm run template:check` script that compiles all fixtures with the CLI; verify it passes and document it in `README.md`

## 4. Browser rendering pipeline

- [x] 4.1 Initialise `typst.ts` compiler and renderer with WASM modules served from our origin (respecting `base`) and only the bundled fonts, lazy-loaded on first use; verify in the browser devtools that no request leaves the origin
- [x] 4.2 Build the render view (JSON with virtual image paths + shadow files) and compile to SVG pages and to PDF bytes; verify a Vitest/Playwright check that the sample compiles and yields the expected page count
- [x] 4.3 Merge attachments with `pdf-lib` (PDF pages unchanged, images on fitted A4 pages, stored order) and trigger download as `Bewerbung_<Name>.pdf` with file size shown; verify a unit test on page counts for mixed PDF/image attachments

## 5. Editor UI (application-editor)

- [x] 5.1 Build the page layout: toolbar (Importieren, Daten exportieren, PDF exportieren, Neu with confirm), form and preview side by side, tabs below tablet width, footer with legal links; verify manually at desktop and phone widths
- [x] 5.2 Build form groups Person, Deckblatt, Anschreiben with German labels and list editing (add/remove/reorder) for recipient lines, paragraphs and Anlagen list; verify edits reach the stored document (component test or Playwright)
- [x] 5.3 Build the Lebenslauf form: sidebar pairs, profile, sections (add/remove/reorder, kind, icon picker), timeline entries with bullets and key/value rows; verify reordering an entry changes the preview order (Playwright)
- [x] 5.4 Build photo/signature upload (JPEG/PNG, thumbnail, remove) and attachment upload (PDF/JPEG/PNG, name + page count, reorder, remove, reject other types with German message); verify with Playwright file uploads
- [x] 5.5 Wire the live preview (≈500 ms debounce, worker or main thread, keep last good render, German error notice); verify that changing the name updates cover, letter and CV preview

## 6. Privacy, legal pages and deployment

- [x] 6.1 Add the CSP `<meta>` in the base layout and tighten it until the app still works; verify no CSP violations in the console during a full session
- [x] 6.2 Add Impressum and Datenschutzerklärung pages (Markdown with placeholders; local-only processing, IndexedDB draft, GitHub Pages hosting and IP logging) linked from every page; verify links in the built site
- [x] 6.3 Write the Playwright privacy test: full session (edit, preview, import, export JSON, export PDF) records all requests and fails on any foreign origin; also run it with the network cut after load; verify it passes
- [ ] 6.4 Add the GitHub Actions workflow (npm ci → vitest → template:check → playwright → astro build with `base` → deploy-pages); verify it runs green on a test push and document the Pages setup steps in `README.md`

## 7. Extraction of the existing application (local, never committed)

- [x] 7.1 Write `tools/extract/extract.py` (PyMuPDF) that writes photo, signature (near-white → transparent) and certificate pages 7–12 as attachment PDFs into `private/`; verify the files open correctly and `git status` ignores them
- [x] 7.2 Transcribe the cover, letter and CV text of the original application PDF (`Bewerbung_<name>.pdf`, git-ignored) into `private/<name>.bewerbung.json` (keeping an inconsistent name spelling as-is and flagging it to the user); verify it imports without errors
- [x] 7.3 Export the PDF from the imported data and compare it page by page with the original application PDF (`Bewerbung_<name>.pdf`, git-ignored); adjust template spacing until it is visually the same design; verify by side-by-side screenshots shown to the user

## Workflow follow-up

- Archive the change after the user has reviewed the result.
