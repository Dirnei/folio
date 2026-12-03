# Design

## Context

Greenfield: the folder holds only the original application PDF (`Bewerbung_<name>.pdf`, git-ignored) (12 pages: cover, 2-page letter, 3-page
CV, 6 scanned certificate pages) and this OpenSpec setup. It is not yet a git repository. See
proposal.md for motivation and the specs for required behaviour. The brainstorming design that
led here is `docs/superpowers/specs/2026-12-03-bewerbung-generator-design.md`.

Hard constraints: static hosting on GitHub Pages (project page under `/<repo>/`, no custom HTTP
headers), no third-party requests, no data leaving the browser, public repository.

## Goals / Non-Goals

**Goals:**
- One Typst template is the single source of the look, used for both preview and PDF.
- The editor never blocks on the compiler: preview compiles off the input path, debounced.
- Everything the browser loads is a build artefact of this repo.

**Non-Goals:**
- Server-side anything; Docker (can be added later as a static container).
- Multiple templates/themes, i18n beyond German, DOCX.
- Compressing/downsampling attachments (possible later change).

## Decisions

### PDF generation: Typst in the browser via `typst.ts`
Compile the Typst template with `@myriaddreamin/typst.ts` (web compiler WASM) to PDF bytes for
export and to SVG pages for the preview (renderer WASM).
*Alternatives:* headless Chrome server (needs a server, heavy, data leaves browser); browser print
(unreliable pagination, no merging); `pdfmake`/`react-pdf` (hand-built layout, weaker
typography). Chosen by the user during brainstorming.

### Self-hosted compiler modules and fonts
`typst.ts` by default fetches its WASM modules and fonts from a CDN. We configure it explicitly:
WASM modules are imported as Astro/Vite assets (served from our origin under `base`), and fonts are
loaded only from bundled Open Sans TTF files (`public/fonts/`), with default/CDN font loading
disabled. The same font files are declared via `@font-face` for the editor UI (woff2).
*Alternative:* `@fontsource/open-sans` npm package — fine for the UI, but Typst needs TTF/OTF, so
we bundle the TTFs directly and keep one source.

### Data flow into the template
The app state holds images/attachments as `Blob`s. Before compiling, it builds a "render view" of
the document: the JSON with each image replaced by a virtual path (`/assets/photo.<ext>`,
`/assets/signature.png`), and maps those files plus `/data.json` into the compiler's shadow
filesystem. The template reads `json("/data.json")` and `image(path)`; it never sees base64.
Attachments are not passed to Typst at all (see merge).
*Alternative:* `sys.inputs` strings — limited to strings, so images would need base64 decoding in
Typst; the shadow filesystem is simpler.

### Attachment merge with `pdf-lib`
After Typst produces the generated pages, `pdf-lib` loads that PDF, copies all pages of each PDF
attachment in order, and adds one A4 page per image attachment (scaled to fit, centred).
*Alternative:* Typst 0.14 can embed PDF pages as images, but that rasterises/re-embeds them and
ties us to a newer compiler; `pdf-lib` keeps them byte-for-byte as pages.

### UI: Astro + Svelte 5 island
One Astro page hosts a single Svelte 5 island (`Editor`) containing toolbar, form and preview;
Astro also renders the static Impressum/Datenschutz pages from Markdown. Svelte's two-way binding
keeps the large nested form small.
*Alternatives:* Preact/React (more boilerplate for nested forms), vanilla (too much glue).

### State, validation, persistence
- Schema defined once with `zod`; TypeScript types inferred from it. Import validates with it and
  maps zod issues to German messages.
- In-memory state: a Svelte `$state` object; images/attachments as `{ name, type, blob }`.
- Draft autosave (debounced) to IndexedDB via `idb-keyval` — Blobs are stored natively, no base64.
- Export JSON: Blobs → data URLs; import: data URLs → Blobs. `schemaVersion: 1`.

### Preview rendering
Compile on change with ~500 ms debounce in a Web Worker if `typst.ts` supports it cleanly,
otherwise on the main thread with the debounce (decided during implementation; behaviour in the
spec is the same). Render pages as SVG via the renderer; keep the last good render on error.

### Template structure
`templates/main.typ` loads `templates/<design>/template.typ`, which provides `style`, `cover`,
`letter` and `cv`; `templates/shared/lib.typ` holds the helpers and markers all templates use
(see "Template folders" below). Each document uses its own `page` settings with `header`/`background` for
the slate bar, grey strips and sidebar, and its own page counter reset. CV entries are wrapped in
`block(breakable: true)` with the header + first bullets in a non-breakable block to satisfy the
pagination rule. Icons are small SVGs in `templates/shared/icons/`.

### Privacy enforcement
CSP `<meta>` in the base layout: `default-src 'self'; script-src 'self' 'wasm-unsafe-eval';
style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self';
worker-src 'self' blob:; object-src 'none'; base-uri 'self'` (tighten during implementation).
A Playwright test records all requests during a full session and fails on any foreign origin.

### Deployment
GitHub Actions: `npm ci` → tests → Typst CLI compile of the template with the sample data →
`astro build` → `actions/deploy-pages`. `astro.config` sets `site` and `base` from env so local dev
runs at `/`.

### Extraction of the existing application (local only)
A Python script in `tools/extract/` (PyMuPDF) splits pages 7–12 into attachment files and pulls
the embedded photo and signature images from pages 1–6 into `private/`. The text is transcribed
into `private/<name>.bewerbung.json` (structured by hand/assisted, then imported). `private/`,
`*.bewerbung.json` and `Bewerbung_*.pdf` are git-ignored.

### Sample data
`src/sample/sample.ts`: fictional "Max Mustermann" with plausible entries in every section and a
generated placeholder photo/signature (SVG converted to PNG at build, or a small checked-in PNG),
plus one small fictional attachment PDF.

## Risks / Trade-offs

- [`typst.ts` API churn / version mismatch between WASM compiler and Typst CLI used in CI] →
  pin exact versions; CI uses the Typst CLI version matching the compiler's Typst version.
- [`typst.ts` silently loading fonts or modules from a CDN] → explicit configuration plus the
  Playwright foreign-request test plus CSP.
- [Large attachments (several MB) slow down autosave or exceed IndexedDB quotas on mobile] →
  store Blobs (no base64), debounce writes, show a German warning if a write fails.
- [Visual drift from the original] → side-by-side check against the original application PDF (`Bewerbung_<name>.pdf`, git-ignored) with the
  extracted data as an explicit task.
- [Signature extracted with a non-transparent background] → convert near-white to transparent
  in the extraction script.
- [Legal page wording] → placeholders, operator reviews; not legal advice.

## Migration Plan

New project, nothing to migrate. Deploy: operator creates a public GitHub repo, pushes, enables
Pages with "GitHub Actions" as source. Rollback = redeploy a previous commit.

## Decisions made during implementation

- **Template checks use `@myriaddreamin/typst-ts-node-compiler`** (same version as the browser
  compiler) instead of the Typst CLI, so CI and browser can never disagree on the Typst version.
  Tests query invisible `<probe>` metadata markers in the template and extract PDF text with
  `pdfjs-dist` (dev dependency).
- **CV entries are kept on one page as a whole** (not only header + first bullets). This is what
  the original does and it reproduces its page breaks exactly; it still satisfies the spec.
- **CSP allows `'unsafe-eval'`** in addition to `'wasm-unsafe-eval'`: the typst.ts wasm-bindgen
  glue creates small helper functions with `new Function` ("return true", stub functions).
  Neither permits loading code from another origin; `connect-src`/`default-src` stay `'self'`.
  The CSP `<meta>` is generated by Astro's `security.csp` (hashes for Astro's inline scripts).
- **Preview compiles on the main thread** (debounced 500 ms) and renders one SVG; pages are
  spaced apart with white page backgrounds (`src/render/pages.ts`).
- Measurements (positions, sizes, colours) were taken from the original PDF with PyMuPDF; the
  extracted original re-renders with identical text lines and page breaks on all 6 pages.
- **Editor redesign (three columns):** outline | one selected item | preview. The template's
  `probe` markers carry page and position (`here().position()`) plus element ids (`s1e2`,
  `sidebar`, …); the preview compiles once per edit (`runWithWorld`: compile, vector, query) and
  uses the markers to scroll to and highlight the selection and to map clicks back to it
  (`src/render/marks.ts`). Recipient lines, cover attachment list and letter paragraphs are
  edited as one text (one item per line / per paragraph), bullets as a word-processor list.

### Second design and skill bars
- `design` is a top-level field (default `classic`), so older files still import; the schema
  version stays 1 because nothing existing changed meaning.
- The modern design lives in its own folder and reuses the shared helpers (probes, page
  numbers).
- The preview highlight no longer hard-codes the classic page geometry: each CV emits a `frame`
  probe (content top/bottom, right margin, sidebar width if any), and targets narrower than the
  column (skill cards) carry their width.
- Skill levels are 1–5 segments rather than a free percentage: easier to set, and a five-step
  scale is what a reader can actually tell apart.

### Template folders (for outside contributions)
- One folder per template in `templates/`, with `template.json` (name, description) and
  `template.typ`. Typst accepts a computed import path, so `main.typ` imports the folder named
  by `data.design`; no list of templates is maintained by hand.
- The editor builds its template list from `templates/*/template.json` (Vite glob at build
  time); the schema accepts exactly those ids, the default `classic` first.
- `tests/templates.test.ts` runs one contract suite for every folder found, so a pull request
  adding a template is checked without anyone writing tests for it. Look-specific checks
  (labels, one-page fit) stay per template.
- `templates/README.md` is the authoring guide; `CONTRIBUTING.md` and the pull request template
  cover setup, checks and the fictional-data rule.
