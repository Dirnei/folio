# Folio

Folio is a website for writing a German job application: cover page (Deckblatt), cover letter, CV and attachments. It exports one finished PDF, plus a data file you can import later to keep working.

**Try it at <https://folio.leberkas.org>**

- **Live preview.** The pages update as you type. Selecting something in the editor highlights it on the page, and clicking the page selects it in the editor.
- **Templates.** Switch between layouts ("Klassisch", "Modern") without changing the content.
- **CV sections** with dated entries and bullet points, label/value rows, or skill bars.
- **Attachments.** Certificates (PDF or image) are appended to the exported PDF.
- **Private.** Your data never leaves your browser. The site makes no requests to other servers: fonts, the Typst compiler and all scripts are served by the site itself. Your draft stays in this browser's storage until you start a new one; export the data file to keep a copy or continue on another device.

## Adding a template

A template is one folder in [`templates/`](templates/). Copy an existing one, edit it, and it appears in the editor. [templates/README.md](templates/README.md) explains what a template receives and must provide; [CONTRIBUTING.md](CONTRIBUTING.md) covers the checks and the pull request.

## How it works

The PDF is typeset with [Typst](https://typst.app), compiled to WebAssembly by [typst.ts](https://github.com/Myriad-Dreamin/typst.ts) and run in the browser. Attachments are merged with [pdf-lib](https://pdf-lib.js.org). The editor is an [Astro](https://astro.build) site with [Svelte](https://svelte.dev) components; the data is validated with [zod](https://zod.dev).

| Path | Contents |
|---|---|
| `templates/` | PDF templates, one folder each; `shared/` holds helpers and icons |
| `src/components/` | Editor UI |
| `src/lib/` | Data schema, template list, import/export, draft storage |
| `src/render/` | Typst setup, preview highlighting, PDF export |
| `src/sample/` | Fictional sample data |
| `public/fonts/` | Open Sans (SIL OFL) |
| `tests/` | Template checks (Node) |
| `e2e/` | Browser tests (Playwright) |
| `tools/` | Scripts to build the sample assets and to extract an existing application |

## Development

```bash
git clone https://github.com/Dirnei/folio.git && cd folio
npm ci
npm run dev              # http://localhost:4321, opens with a fictional sample
npx astro check          # types
npm test                 # unit tests and template checks
npm run template:check   # template checks only
npm run e2e              # browser tests, including "no requests to other servers"
```

The template checks render the sample and several variations with every template, using the same Typst version as the browser.
