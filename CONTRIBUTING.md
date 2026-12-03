# Contributing

Contributions are welcome, especially new templates (layouts) for the PDF. A template is
one folder in `templates/`; [templates/README.md](templates/README.md) explains how to write
one and what the checks expect.

## Setup

```bash
git clone https://github.com/Dirnei/folio.git && cd folio
npm ci
npx playwright install chromium   # once, for the browser tests
npm run dev                       # http://localhost:4321
```

## Before opening a pull request

```bash
npx astro check          # types
npm test                 # unit tests and template checks
npm run e2e              # browser tests
```

The same checks run on every pull request.

## Personal data

The repository is public. Use only the fictional sample ("Max Mustermann") in code, tests and
screenshots. Never commit a real application, photo, signature, certificate or exported file.
These are git-ignored for that reason: `private/`, `*.bewerbung.json`, `Bewerbung_*.pdf`,
`Bewerbung_*.json` and `Lebenslauf*.pdf`. Check `git status` before committing.

## Privacy rules for code

The app processes everything in the browser and must not contact any other server (a test
checks this). Don't add CDNs, web fonts, analytics or packages that fetch at runtime.
