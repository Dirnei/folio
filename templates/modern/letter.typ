#import "style.typ": *

#let pitch = 14pt

/// Anschreiben: letterhead with name and contact, then a DIN-style address block.
#let letter(data) = {
  let p = data.person
  let l = data.letter
  set page(
    margin: (left: 70pt, right: 62pt, top: 56pt, bottom: 70pt),
    background: place(top + left, rect(width: 100%, height: 8pt, fill: accent)),
    foreground: page-number(<letter-start>, fill: m-muted),
  )
  set text(fill: m-ink)
  set par(leading: gap(pitch, 9.5pt), spacing: gap(2 * pitch, 9.5pt))

  [#metadata("letter") <letter-start>]
  doc-start("letter")

  // Letterhead
  if filled(p.name) { text(size: 20pt, weight: "light", fill: accent, p.name) }
  let contact = contact-items(p)
  if contact.len() > 0 {
    v(gap(22pt, 8.6pt))
    set text(size: 8.6pt, fill: m-muted)
    contact.map(((icon, t)) => [#glyph(icon, fill: accent, size: 8pt)#h(4pt)#t]).join(h(16pt))
  }
  v(12pt)
  line(length: 100%, stroke: 0.8pt + hair)

  // Address area: return line + recipient (left), date (right).
  block(width: 100%, height: 170pt, {
    let back = (p.name, p.street, p.zipCity).filter(filled)
    if back.len() > 0 {
      place(top + left, dy: 42pt, text(size: 7pt, fill: m-muted, back.join(" – ")))
    }
    let recipient = l.recipient.filter(filled)
    if recipient.len() > 0 {
      place(top + left, dy: 62pt, box(width: 270pt, recipient.join(linebreak())))
    }
    if filled(data.date) { place(bottom + right, data.date) }
  })
  v(24pt)

  let subject = if filled(l.subject) { l.subject } else { data.position }
  if filled(subject) {
    par(text(size: 11pt, weight: "semibold", fill: accent-deep, subject.replace("\n", " ")))
  }
  if filled(l.salutation) { par(l.salutation) }
  for para in l.paragraphs.filter(filled) { par(lines(para)) }

  // Closing, name and signature stay together.
  v(gap(2 * pitch, 9.5pt))
  block(breakable: false, {
    if filled(l.closing) { par(l.closing) }
    if p.signature != none {
      v(10pt)
      image(p.signature, width: 126pt, height: 42pt, fit: "contain")
      v(6pt)
    } else { v(pitch) }
    if filled(p.name) { par(p.name) }
  })
}
