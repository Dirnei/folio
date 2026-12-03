#import "style.typ": *

#let top-margin = 54pt
#let bottom-margin = 44pt
#let header-height = 148pt

#let section-header(s, id) = block(sticky: true, breakable: false, {
  target(id, "head")
  grid(columns: (21pt, auto, 1fr), column-gutter: 9pt, align: horizon,
    badge(s.icon), text(size: 13pt, weight: "semibold", fill: m-ink, s.title),
    line(length: 100%, stroke: 0.8pt + hair))
  v(11pt)
})

#let bullets(items) = {
  set text(size: 9pt, fill: m-muted)
  set par(leading: gap(12pt, 9pt))
  for (i, b) in items.enumerate() {
    v(if i == 0 { gap(14.5pt, 9pt) } else { gap(12pt, 9pt) })
    grid(columns: (10pt, 1fr), text(fill: accent)[•], lines(b))
  }
}

/// One entry: date column, then a line with a dot, then the text. The lines of
/// consecutive entries join into one timeline.
#let timeline-entry(e, id, last: false) = block(breakable: false, {
  let role = e.at("role", default: "")
  entry-target(e, id, "head")
  grid(columns: (date-col, 1fr),
    pad(right: 8pt, bottom: if last { 2pt } else { 12pt }, {
      set par(leading: gap(11.5pt, 8.4pt))
      text(size: 8.4pt, weight: "semibold", fill: accent, e.date)
      if filled(e.place) { linebreak(); text(size: 8.4pt, fill: m-muted, e.place) }
    }),
    block(width: 100%, stroke: (left: 1pt + hair), inset: (left: rail, bottom: if last { 2pt } else { 12pt }), {
      place(top + left, dx: -rail - 4pt, dy: -0.5pt, circle(radius: 4pt, fill: white, stroke: 1.8pt + accent))
      text(size: 10pt, weight: "semibold", fill: m-ink, lines(e.organization))
      if filled(role) {
        v(gap(14.5pt, 9.5pt))
        set par(leading: gap(13pt, 9.5pt))
        text(size: 9.5pt, fill: accent-deep, lines(role))
      }
      let items = e.at("bullets", default: ()).filter(filled)
      if items.len() > 0 { bullets(items) }
    }),
  )
  entry-target(e, id, "end")
})

#let keyvalue-row(r, id) = block(breakable: false, {
  target(id, "head")
  grid(columns: (date-col, 1fr),
    text(size: 8.4pt, weight: "semibold", fill: accent, r.label),
    pad(left: rail, {
      set par(leading: gap(13pt, 9.5pt))
      text(size: 9.5pt, fill: m-ink, lines(r.value))
    }),
  )
  target(id, "end")
})

/// A card of skill bars; cards sit two to a row.
#let skill-card(g, id) = layout(size => {
  target(id, "head", width: size.width)
  block(breakable: false, width: 100%, fill: wash, radius: 4pt, inset: (x: 12pt, y: 11pt), {
    if filled(g.title) {
      text(size: 8.4pt, weight: "semibold", fill: accent, g.title)
      v(gap(19pt, 9.5pt))
    }
    grid(columns: (1fr, auto), row-gutter: gap(17pt, 9.5pt), column-gutter: 10pt, align: (left, right + horizon),
      ..g.skills.filter(k => filled(k.label))
        .map(k => (text(size: 9.5pt, fill: m-ink, k.label), move(dy: 1pt, skill-segments(k.level, accent, hair))))
        .flatten())
  })
  target(id, "end")
})

/// Persönliche Daten as a three-column block under the header.
#let personal(pairs) = {
  let pairs = pairs.filter(p => filled(p.label) or filled(p.value))
  if pairs.len() == 0 { return }
  target("sidebar", "head")
  grid(columns: (1fr, 1fr, 1fr), column-gutter: 18pt, row-gutter: 12pt,
    ..pairs.map(p => {
      text(size: 8pt, fill: m-muted, p.label)
      v(gap(13pt, 9.5pt))
      set par(leading: gap(13pt, 9.5pt))
      text(size: 9.5pt, fill: m-ink, lines(p.value))
    }))
  target("sidebar", "end")
  v(16pt)
}

#let profile(text-value) = {
  let paras = text-value.split(regex("\n\s*\n")).filter(filled)
  if paras.len() == 0 { return }
  target("profile", "head")
  block(width: 100%, stroke: (left: 2.5pt + accent), inset: (left: 14pt, y: 2pt), {
    set text(size: 10pt, fill: m-ink)
    set par(leading: gap(15pt, 10pt))
    for (i, para) in paras.enumerate() {
      if i > 0 { v(gap(24pt, 10pt)) }
      par(lines(para))
    }
  })
  target("profile", "end")
  v(20pt)
}

/// Lebenslauf: slanted teal header on the first page, a thin band on the others.
#let cv(data) = {
  let p = data.person
  set page(
    margin: (x: margin-x, top: top-margin, bottom: bottom-margin),
    background: context {
      if is-first-page(<cv-start>) {
        place(top + left, polygon(fill: accent, (0pt, 0pt), (page-width, 0pt), (page-width, 124pt), (0pt, header-height)))
        let x = margin-x
        if p.photo != none {
          place(top + left, dx: margin-x, dy: 20pt, ringed-photo(p.photo, 100pt))
          x = margin-x + 120pt
        }
        place(top + left, dx: x, dy: 44pt, text(size: 27pt, weight: "light", fill: white, p.name))
        place(top + left, dx: x + 1pt, dy: 84pt, text(size: 11pt, weight: "semibold", fill: accent-soft)[Lebenslauf])
      } else {
        place(top + left, rect(width: 100%, height: 8pt, fill: accent))
      }
    },
    foreground: page-number(<cv-start>, fill: m-muted),
  )
  set text(fill: m-ink)

  [#metadata("cv") <cv-start>]
  doc-start("cv")
  frame(top-margin, bottom-margin, margin-x)
  v(header-height - top-margin + 20pt)

  personal(data.cv.sidebar)
  profile(data.cv.profile)

  for (i, s) in data.cv.sections.enumerate() {
    if i > 0 { v(16pt) }
    let id = "s" + str(i)
    section-header(s, id)
    if s.kind == "timeline" {
      let n = s.entries.len()
      for (j, e) in s.entries.enumerate() { timeline-entry(e, id + "e" + str(j), last: j == n - 1) }
    } else if s.kind == "skills" {
      grid(columns: (1fr, 1fr), column-gutter: 14pt, row-gutter: 14pt,
        ..s.groups.enumerate().map(((k, g)) => skill-card(g, id + "g" + str(k))))
    } else {
      for (k, r) in s.rows.enumerate() {
        if k > 0 { v(8pt) }
        keyvalue-row(r, id + "r" + str(k))
      }
    }
    target(id, "end")
  }

  // Place and date, signature beside them.
  v(10pt)
  block(breakable: false, grid(columns: (date-col + rail, auto), align: bottom,
    text(size: 9.5pt, fill: m-muted, (data.place, data.date).filter(filled).join(", ")),
    if p.signature != none { image(p.signature, width: 120pt, height: 36pt, fit: "contain") },
  ))
}
