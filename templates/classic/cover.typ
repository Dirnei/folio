#import "style.typ": *

/// Deckblatt: one page, no page number.
#let cover(data) = page(margin: 0pt, background: {
  place(top + left, dy: 210.4pt, rect(width: 100%, height: 126.3pt, fill: slate))
  place(top + left, dy: 336.7pt, rect(width: 100%, height: 126.2pt, fill: light))
})[
  #let p = data.person
  #doc-start("cover", photo: p.photo != none)
  #if p.photo != none {
    place(top + left, dx: 35.7pt, dy: 239.9pt, photo-circle(p.photo, 178.5pt))
  }
  #place(top + left, dx: 244pt, dy: 291.3pt,
    box(width: 330pt, text(size: 26.3pt, fill: white, p.name)))
  #place(top + left, dx: 244pt, dy: 351.6pt, box(width: 330pt, {
    set par(leading: gap(22pt, 15.8pt))
    text(size: 15.8pt, lines(data.position))
  }))

  // Kontaktdaten
  #place(top + left, dx: 96pt, dy: 631.7pt, box(width: 250pt, {
    set par(leading: gap(13.3pt, 9.5pt))
    text(size: 10.5pt, weight: "bold")[Kontaktdaten:]
    let address = (p.street, p.zipCity).filter(filled)
    let contact = ()
    if filled(p.phone) { contact.push[Telefon: #p.phone] }
    if filled(p.email) { contact.push[E-Mail: #p.email] }
    let groups = (address, contact).filter(g => g.len() > 0)
    for (i, g) in groups.enumerate() {
      v(if i == 0 { gap(24.7pt, 9.5pt) } else { gap(26pt, 9.5pt) })
      par(g.join(linebreak()))
    }
  }))

  // Anlagen
  #let items = data.cover.attachmentsList.filter(filled)
  #if items.len() > 0 {
    place(top + left, dx: 363pt, dy: 631.7pt, box(width: 210pt, {
      text(size: 10.5pt, weight: "bold")[Anlagen:]
      v(gap(24.7pt, 9.5pt))
      grid(columns: (10pt, 1fr), row-gutter: gap(13.3pt, 9.5pt),
        ..items.map(i => (text(weight: "bold")[•], i)).flatten())
    }))
  }
]
