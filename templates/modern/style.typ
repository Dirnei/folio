// Look of the "Modern" design: one teal accent, light name type, a quiet timeline.
#import "../shared/lib.typ": *

#let accent = rgb("#0f6b78")      // header, dates, dots, filled bar segments
#let accent-deep = rgb("#0a4b55") // roles, subjects
#let accent-soft = rgb("#bfdde1") // secondary text on the header
#let wash = rgb("#f0f6f7")        // skill cards
#let hair = rgb("#d3e1e4")        // timeline line, rules, empty bar segments
#let m-ink = rgb("#1f2b33")
#let m-muted = rgb("#5a6870")

/// Text defaults for all modern documents (applied by template.typ).
#let base-text(body) = {
  set text(font: "Open Sans", size: 9.5pt, fill: m-ink, lang: "de", hyphenate: false,
    top-edge: "cap-height", bottom-edge: "baseline")
  set par(justify: false, spacing: 0pt)
  set block(spacing: 0pt)
  body
}

#let margin-x = 46pt
#let date-col = 96pt   // dates and labels
#let rail = 16pt       // timeline line to text

/// An icon from template/icons, recoloured (the files are white).
#let glyph(name, fill: white, size: 9pt) = box(baseline: 12%,
  image(bytes(read(icon-path(name)).replace("#fff", fill.to-hex())),
    format: "svg", width: size))

/// Round accent badge with a white icon (section headings).
#let badge(name, size: 21pt) = box(width: size, height: size, radius: 50%, fill: accent,
  align(center + horizon, image(icon-path(name), width: 0.56 * size)))

/// Photo in a circle with a white ring.
#let ringed-photo(path, d, ring: 3.5pt) = box(width: d, height: d, radius: 50%, fill: white,
  inset: ring, photo-circle(path, d - 2 * ring))

/// Contact lines of a person as (icon, text) pairs, empty fields left out.
#let contact-items(p) = {
  let items = ()
  let address = (p.street, p.zipCity).filter(filled)
  if address.len() > 0 { items.push(("pin", address.join(", "))) }
  if filled(p.phone) { items.push(("phone", p.phone)) }
  if filled(p.email) { items.push(("mail", p.email)) }
  items
}
