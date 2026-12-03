# Proposal

## Why

An existing job application (cover page, cover letter, CV, scanned certificates) was produced with
an online CV builder, so its content can't be edited and re-exported. We want a small, free,
self-owned tool that reproduces that look from editable data, so each new application (new
employer, updated CV) is a quick edit instead of a rebuild — without applicant data ever leaving
the browser, since the site is run from Germany (DSGVO).

## What Changes

- New static web app (Astro, German UI) hosted publicly on GitHub Pages.
- Browser form to edit all content of the cover page (Deckblatt), cover letter (Anschreiben) and
  CV (Lebenslauf), including photo, signature and attached certificates (Anlagen).
- Live preview of the generated pages.
- Export of the finished application as one PDF (generated documents + attachments, merged in the
  browser), styled like the original.
- Export of the raw data as a single JSON file, and import of that file to continue editing.
- Draft autosave in the browser.
- Strict privacy: all processing in the browser, no requests to third parties (fonts, scripts and
  compiler are served from the site), Impressum and Datenschutzerklärung pages.
- One-time, local extraction of the original application PDF (`Bewerbung_<name>.pdf`, git-ignored) into an importable data file
  (kept out of the public repository) to verify the output matches the original.

## Capabilities

### New Capabilities

- `application-data`: the application data document — its structure, JSON import/export,
  validation and in-browser draft persistence.
- `application-editor`: the editing experience — form for every field, list editing, file
  uploads, live preview.
- `document-rendering`: how the data becomes the PDF — cover page, cover letter, CV layout,
  attachment merging, PDF export.
- `privacy`: guarantees about data locality and third-party requests, and the legal pages of the
  public site.

### Modified Capabilities

None (new project).

## Impact

- New repository content: Astro project, Typst template, bundled fonts (Open Sans) and icons,
  GitHub Actions workflow for Pages deployment, legal pages.
- New dependencies: Astro, a UI island framework, `typst.ts` (Typst compiler/renderer as
  WebAssembly), `pdf-lib`, a schema validation library, an IndexedDB helper; dev: test runner,
  Typst CLI for template checks, browser test runner.
- The repository will be public: real applicant data (the extracted JSON, the original PDF,
  extracted images) must be excluded via `.gitignore`.
- The project folder is not yet a git repository; it must be initialised and pushed to GitHub by
  the operator before deployment.
