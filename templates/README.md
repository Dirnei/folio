# Templates

Each folder here is one look ("Vorlage") for the generated PDF: cover page (Deckblatt), cover
letter (Anschreiben) and CV (Lebenslauf). The editor finds every folder with a `template.json`
when the site is built and offers it in the switch above the preview. A new template is one
new folder; nothing outside `templates/` has to change.

```
templates/
  main.typ           entry point: loads templates/<design>/template.typ
  shared/
    lib.typ          helpers and the markers every template places
    icons/           white SVG icons: section icons, pin, phone, mail
  classic/           "Klassisch"
  modern/            "Modern"
```

Templates are written in [Typst](https://typst.app/docs/) and compiled in the browser by
typst.ts (the version pinned in `package.json`). Everything is local: no packages from the Typst registry, no fonts or
images from the internet.

## Adding a template

1. Copy the template closest to what you want, e.g. `cp -r templates/modern templates/compact`.
   The folder name is the template's id: lowercase letters, digits and dashes. It is stored
   in exported data files, so don't rename it once it has been released.
2. Edit `template.json`:
   ```json
   { "name": "Kompakt", "description": "Ein Satz, der den Stil beschreibt." }
   ```
   `name` is shown in the editor (German, short); `description` is its tooltip.
3. Change the `.typ` files. Run `npm run dev`, pick your template above the preview, and
   check the preview as you go.
4. Run `npm run template:check`. Every template is checked against the rules below.
5. Open a pull request with screenshots of the cover, letter and CV pages.

## What `template.typ` provides

```typst
#import "style.typ": base-text as style   // show rule: fonts and text defaults
#import "cover.typ": cover                 // cover(data): exactly one page
#import "letter.typ": letter               // letter(data): one or more pages
#import "cv.typ": cv                       // cv(data): one or more pages
```

`main.typ` applies `style` to the whole document, then calls `cover` (only if
`data.cover.enabled`), `letter` and `cv`. Each function sets its own page margins, background
and foreground with `set page(…)`. Pages are A4.

## The data

`data` is the document as the editor stores it; all text is plain strings, `\n` is a line
break (render it with `lines(s)`), and fields may be empty (test with `filled(s)`).

| Field | Content |
|---|---|
| `person.name`, `street`, `zipCity`, `phone`, `email` | Strings |
| `person.photo`, `person.signature` | Image path, or `none` if not uploaded |
| `position` | What the application is for, e.g. "Bewerbung als …" |
| `place`, `date` | Place and date for the signature line |
| `cover.enabled`, `cover.attachmentsList` | Cover on/off; list of attachment names |
| `letter.recipient` | Address lines |
| `letter.subject`, `salutation`, `closing` | Strings; an empty subject falls back to `position` |
| `letter.paragraphs` | Paragraphs |
| `cv.sidebar` | `(label, value)` pairs: personal data |
| `cv.profile` | Text; paragraphs separated by a blank line |
| `cv.sections` | Sections, each with `kind`, `title` and `icon` (see below) |

Section kinds:

- `timeline`: `entries`, each with `date`, `place`, `organization`, `role`, `bullets`
- `keyvalue`: `rows`, each with `label` and `value`
- `skills`: `groups`, each with `title` and `skills` (`label`, `level` from 1 to 5)

Section icons are files in `shared/icons/` named after `icon`: use
`image(icon-path(s.icon))`. They are white; recolour them with
`image(bytes(read(icon-path(name)).replace("#fff", color.to-hex())), format: "svg")`.

## Markers the editor needs

The preview scrolls to and highlights what is being edited, and selects what is clicked. For
that, templates place invisible markers from `shared/lib.typ`. `npm run template:check` fails
if one is missing.

| Where | What to call |
|---|---|
| First thing in `cover`, `letter`, `cv` | `doc-start("cover")`, `doc-start("letter")`, `doc-start("cv")` |
| Start of the letter and of the CV | `[#metadata("letter") <letter-start>]`, `[#metadata("cv") <cv-start>]` |
| Page foreground of letter and CV | `page-number(<letter-start>)`, `page-number(<cv-start>)`: "Seite N", restarting per document |
| Start of the CV | `frame(top, bottom, right, side: …)`: page margins, and the sidebar width if the personal data sits in a sidebar |
| Around the personal data and the profile | `target("sidebar", "head")` … `target("sidebar", "end")`, same with `"profile"` |
| Around each section `i` (0-based) | `target("s" + str(i), "head")` before the heading, `target(…, "end")` after the last item |
| Around each timeline entry `j` | `entry-target(e, "s" + str(i) + "e" + str(j), "head")` … `"end"` |
| Around each key/value row `k` | `target("s" + str(i) + "r" + str(k), …)` |
| Around each skill group `k` | `target("s" + str(i) + "g" + str(k), …)`; pass `width:` if groups sit in columns |

Put each `"head"` marker at the top left of the element and the `"end"` marker right below
it: the highlight is the rectangle between them, across the text column.

## Rules the checks enforce

`npm run template:check` renders the fictional sample and several variations with every
template and checks that:

- the cover is page 1 and has no page number; letter and CV each start at "Seite 1";
- a long letter and a long CV flow onto further pages, numbered in order;
- no CV timeline entry is split across two pages (use `block(breakable: false, …)`);
- the cover can be switched off, and photo, signature and optional fields can be empty;
- all text is selectable in the PDF;
- every editable element has its markers;
- the template files contain no personal data.

Also keep in mind:

- **Fonts.** Only the fonts in `public/fonts/` are available (Open Sans). To use another
  font, add its `.ttf` files there and their names to `FONT_FILES` in `src/render/typst.ts`.
  The licence must allow redistribution (e.g. SIL OFL); add the licence file too.
- **Images.** SVG files inside your folder are available as
  `"/templates/<id>/file.svg"`. Other image formats are not loaded.
- **Length.** The sample should fit on one page each for cover, letter and CV.
- **Language.** Fixed labels in the PDF ("Lebenslauf", "Anlagen", "Seite") are German.
