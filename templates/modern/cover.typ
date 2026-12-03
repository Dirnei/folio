#import "style.typ": *

/// Deckblatt: a large teal field with a slanted edge, contact and attachments below.
#let cover(data) = page(margin: 0pt, background: {
  place(top + left, polygon(fill: accent, (0pt, 0pt), (page-width, 0pt), (page-width, 440pt), (0pt, 506pt)))
})[
  #let p = data.person
  #doc-start("cover", photo: p.photo != none)
  #let text-x = if p.photo != none { 250pt } else { 60pt }
  #if p.photo != none {
    place(top + left, dx: 52pt, dy: 200pt, ringed-photo(p.photo, 172pt, ring: 5pt))
  }
  #place(top + left, dx: text-x, dy: 248pt, box(width: page-width - text-x - 48pt, {
    set par(leading: gap(36pt, 30pt))
    text(size: 30pt, weight: "light", fill: white, p.name)
    v(gap(30pt, 14pt))
    set par(leading: gap(20pt, 14pt))
    text(size: 14pt, fill: accent-soft, lines(data.position))
  }))

  #let heading(body) = { text(size: 11pt, weight: "semibold", fill: accent, body); v(gap(26pt, 9.5pt)) }

  // Kontakt
  #let contact = contact-items(p)
  #if contact.len() > 0 {
    place(top + left, dx: 60pt, dy: 600pt, box(width: 250pt, {
      heading[Kontakt]
      grid(columns: (16pt, 1fr), row-gutter: gap(18pt, 9.5pt),
        ..contact.map(((icon, t)) => (glyph(icon, fill: accent), text(size: 9.5pt, fill: m-ink, t))).flatten())
    }))
  }

  // Anlagen
  #let items = data.cover.attachmentsList.filter(filled)
  #if items.len() > 0 {
    place(top + left, dx: 330pt, dy: 600pt, box(width: 215pt, {
      heading[Anlagen]
      grid(columns: (12pt, 1fr), row-gutter: gap(18pt, 9.5pt),
        ..items.map(i => (text(fill: accent)[•], text(size: 9.5pt, fill: m-ink, i))).flatten())
    }))
  }
]
