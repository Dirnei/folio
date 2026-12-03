#import "style.typ": *

#let line-pitch = 13.3pt

/// Anschreiben: flows over as many pages as needed.
#let letter(data) = {
  let p = data.person
  let l = data.letter
  set page(
    margin: (left: 71pt, right: 55pt, top: 71.4pt, bottom: 70pt),
    background: {
      place(top + left, rect(width: 41.6pt, height: 100%, fill: light))
      place(top + left, rect(width: 100%, height: 42.1pt, fill: slate))
    },
    foreground: page-number(<letter-start>, fill: ink),
  )
  set par(leading: gap(line-pitch, 9.5pt), spacing: gap(26.5pt, 9.5pt))

  [#metadata("letter") <letter-start>]
  doc-start("letter")

  // Address area: sender (right), recipient (left), date (right).
  block(width: 100%, height: 242pt, {
    let sender = (p.name, p.street, p.zipCity).filter(filled)
    let contact = ()
    if filled(p.phone) { contact.push[Telefon: #p.phone] }
    if filled(p.email) { contact.push[E-Mail: #p.email] }
    place(top + left, dx: 283pt, dy: 65pt, box(width: 186pt, {
      if sender.len() > 0 { par(sender.join(linebreak())) }
      if contact.len() > 0 { par(contact.join(linebreak())) }
    }))
    let recipient = l.recipient.filter(filled)
    if recipient.len() > 0 {
      place(top + left, dy: 96pt, box(width: 270pt, recipient.join(linebreak())))
    }
    if filled(data.date) {
      place(top + right, dy: 213pt, data.date)
    }
  })

  let subject = if filled(l.subject) { l.subject } else { data.position }
  if filled(subject) {
    par(text(weight: "bold", subject.replace("\n", " ")))
    v(gap(32pt, 9.5pt) - gap(26.5pt, 9.5pt))
  }
  if filled(l.salutation) { par(l.salutation) }
  for para in l.paragraphs.filter(filled) { par(lines(para)) }

  // Closing, name and signature stay together.
  v(gap(26.5pt, 9.5pt))
  block(breakable: false, {
    let closing = (l.closing, p.name).filter(filled)
    if closing.len() > 0 { par(closing.join(linebreak())) }
    if p.signature != none {
      v(38pt)
      move(dx: -2pt, image(p.signature, width: 126pt, height: 42pt, fit: "contain"))
    }
  })
}
