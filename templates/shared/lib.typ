// Helpers for every template. The markers (`probe`, `target`, `frame`, `doc-start`) are
// what the editor preview and the template tests rely on; see templates/README.md.

#let page-width = 595.28pt // A4

/// Gap between a line's baseline and the next line's cap height for a given
/// baseline-to-baseline pitch, when text uses `top-edge: "cap-height"`.
/// Open Sans cap height = 0.714em.
#let gap(pitch, size) = pitch - 0.714 * size

// ---- Markers (invisible) ----

/// Invisible marker recording `value` plus its physical page number and position (pt).
/// Queried (`<probe>`) by the template tests and by the editor preview.
#let probe(value) = context {
  let p = here().position()
  [#metadata(value + (page: p.page, x: p.x / 1pt, y: p.y / 1pt)) <probe>]
}

/// Marks where a document ("cover", "letter", "cv") begins. Extra named values are kept.
#let doc-start(doc, ..extra) = probe((kind: "doc-start", doc: doc) + extra.named())

/// Start (`"head"`) and end (`"end"`) of an element the editor can select and highlight.
/// `width` (pt) narrows the highlight to the element, e.g. a card in a column grid.
#let target(id, part, width: none) = probe((kind: "target", target: id, part: part)
  + if width != none { (w: width / 1pt) } else { (:) })

/// Start/end of a CV timeline entry: like `target`, and additionally lets the tests check
/// that no entry is split across pages.
#let entry-target(entry, id, part) = probe((kind: "entry", org: entry.organization, part: part, target: id))

/// Page geometry of a CV for the editor preview (pt): content top and bottom on
/// continuation pages, right margin, and the sidebar's width if there is one.
#let frame(top, bottom, right, side: none) = probe((kind: "frame", top: top / 1pt,
  bottom: bottom / 1pt, right: right / 1pt) + if side != none { (side: side / 1pt) } else { (:) })

// ---- Page numbers ----

/// "Seite N" at the bottom right, counted from the page carrying `start` (a label
/// such as <letter-start>). Use it as the page `foreground`.
#let page-number(start, fill: black, dy: 813.4pt, width: 570pt) = context {
  let first = locate(start).page()
  let n = here().page() - first + 1
  place(top + left, dy: dy, box(width: width, align(right, text(size: 9.5pt, fill: fill)[Seite #n])))
  probe((kind: "page-number", doc: str(start), n: n))
}

/// True on the first page of the document that starts at label `start`.
#let is-first-page(start) = here().page() == locate(start).page()

// ---- Content helpers ----

/// True for a non-empty string.
#let filled(s) = type(s) == str and s.trim() != ""

/// Renders "\n" in a string as line breaks.
#let lines(s) = s.split("\n").join(linebreak())

/// Path of a shared icon (white SVG): section icons and pin, phone, mail.
#let icon-path(name) = "/templates/shared/icons/" + name + ".svg"

/// Square image clipped to a circle of diameter `d`.
#let photo-circle(path, d) = box(width: d, height: d, radius: 50%, clip: true,
  image(path, width: d, height: d, fit: "cover"))

/// A skill level (1-5) as a row of five segments.
#let skill-segments(level, on, off, width: 11pt, height: 5pt, gutter: 2.5pt) = {
  box(height: height, stack(dir: ltr, spacing: gutter,
    ..range(5).map(i => box(width: width, height: height, radius: height / 2,
      fill: if i < level { on } else { off }))))
}
