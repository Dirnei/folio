#import "style.typ": *

#let sidebar-width = 178.4pt
#let left-col = 137.7pt   // date/place or label column, from x = 187.3pt
#let right-col = 253pt    // organisation/role/bullets or value column

#let small-bold(body) = text(size: 8.4pt, weight: "bold", fill: slate, body)

#let section-header(s, id) = block(sticky: true, breakable: false, {
  target(id, "head")
  grid(columns: (22.3pt, auto), column-gutter: 4.4pt, align: horizon,
    icon-tile(s.icon), text(size: 11.6pt, fill: ink, s.title))
  v(5.7pt)
  rule()
})

#let bullet-pars(items) = {
  set text(size: 8.9pt, fill: muted)
  set par(leading: gap(12.5pt, 8.9pt))
  for (i, b) in items.enumerate() {
    if i > 0 { v(gap(12.5pt, 8.9pt)) }
    par[• #lines(b)]
  }
}

/// One entry; kept on one page as a whole, like the original (an entry is far
/// shorter than a page, so this never overflows in practice).
#let timeline-entry(e, id, first: false) = {
  let bullets = e.at("bullets", default: ()).filter(filled)
  let role = e.at("role", default: "")
  v(if first { 7.9pt } else { 6.3pt })
  block(breakable: false, {
    entry-target(e, id, "head")
    grid(columns: (left-col, right-col),
      pad(left: 1.7pt, bottom: 3.2pt, {
        set par(leading: gap(11pt, 8.4pt))
        small-bold((e.date, e.place).filter(filled).join(linebreak()))
      }),
      {
        text(size: 9.5pt, weight: "bold", fill: cv-ink, lines(e.organization))
        if filled(role) {
          v(gap(16pt, 9.5pt))
          text(size: 9.5pt, fill: cv-ink, lines(role))
        }
        if bullets.len() > 0 {
          v(gap(15pt, 8.9pt))
          bullet-pars(bullets)
        }
      },
    )
    entry-target(e, id, "end")
    v(7.5pt)
    rule()
  })
}

#let keyvalue-row(r, id) = {
  v(7.1pt)
  block(breakable: false, {
    target(id, "head")
    grid(columns: (left-col, right-col),
      pad(left: 1.7pt, small-bold(r.label)),
      {
        set par(leading: gap(13pt, 9.5pt))
        text(size: 9.5pt, fill: cv-ink, lines(r.value))
      },
    )
    target(id, "end")
  })
  v(9.5pt)
  rule()
}

/// A group of skill bars: group name in the label column, skills with bars beside it.
#let skill-group(g, id) = {
  let skills = g.skills.filter(k => filled(k.label))
  v(7.1pt)
  block(breakable: false, {
    target(id, "head")
    grid(columns: (left-col, right-col),
      pad(left: 1.7pt, small-bold(g.title)),
      grid(columns: (1fr, auto), row-gutter: gap(15pt, 9.5pt), column-gutter: 8pt, align: (left, right + horizon),
        ..skills.map(k => (text(size: 9.5pt, fill: cv-ink, k.label),
          move(dy: 1pt, skill-segments(k.level, slate, rgb("#dcdfe2"), height: 5.5pt)))).flatten()),
    )
    target(id, "end")
  })
  v(9.5pt)
  rule()
}

#let sidebar(data) = {
  set align(center)
  let item(label, body, pitch: 15pt, size: 8.9pt) = {
    // Original centres the sidebar text at x = 85.7pt (not the sidebar's middle).
    pad(left: 3.5pt, right: 10.6pt, {
      text(size: 8.4pt, fill: slate, label)
      v(gap(pitch, size))
      body
    })
  }
  let separator = {
    v(7.8pt)
    align(left, pad(left: 2.4pt, rule(width: 173.6pt)))
    v(4.7pt)
  }
  target("sidebar", "head")
  for pair in data.cv.sidebar {
    item(pair.label, {
      set par(leading: gap(12.6pt, 8.9pt))
      text(size: 8.9pt, fill: cv-ink, lines(pair.value))
    })
    separator
  }
  target("sidebar", "end")
  let profile = data.cv.profile.split(regex("\n\s*\n")).filter(filled)
  if profile.len() > 0 {
    target("profile", "head")
    item(pitch: 11.8pt, size: 8.4pt)[Profil][
      #set par(leading: gap(11.8pt, 8.4pt))
      #set text(size: 8.4pt, fill: slate)
      #for (i, para) in profile.enumerate() {
        if i > 0 { v(gap(23.4pt, 8.4pt)) }
        par(lines(para))
      }
    ]
    target("profile", "end")
    v(10pt)
    align(left, pad(left: 2.4pt, rule(width: 173.6pt)))
  }
}

/// Lebenslauf: grey sidebar on every page, header + personal data on the first.
#let cv(data) = {
  let p = data.person
  set page(
    margin: (left: 187.3pt, right: 9.5pt, top: 46.4pt, bottom: 28pt),
    background: context {
      place(top + left, rect(width: sidebar-width, height: 100%, fill: light))
      if is-first-page(<cv-start>) {
        place(top + left, rect(width: 100%, height: 101.7pt, fill: slate))
        if p.photo != none {
          place(top + left, dx: 23.8pt, dy: 33.7pt, photo-circle(p.photo, 136.7pt))
        }
        place(top + left, dx: 187pt, dy: 27.2pt, text(size: 31.6pt, fill: white, p.name))
        place(top + left, dx: 189pt, dy: 65.6pt, text(size: 15.8pt, fill: white)[Lebenslauf])
        place(top + left, dy: 184pt, block(width: sidebar-width, sidebar(data)))
      }
    },
    foreground: page-number(<cv-start>, fill: cv-ink),
  )
  set text(fill: cv-ink)

  [#metadata("cv") <cv-start>]
  doc-start("cv")
  frame(46.4pt, 28pt, 9.5pt, side: sidebar-width)
  v(66.7pt)

  for (i, s) in data.cv.sections.enumerate() {
    if i > 0 { v(15pt) }
    let id = "s" + str(i)
    section-header(s, id)
    if s.kind == "timeline" {
      for (j, e) in s.entries.enumerate() { timeline-entry(e, id + "e" + str(j), first: j == 0) }
    } else if s.kind == "skills" {
      for (k, g) in s.groups.enumerate() { skill-group(g, id + "g" + str(k)) }
    } else {
      for (k, r) in s.rows.enumerate() { keyvalue-row(r, id + "r" + str(k)) }
    }
    target(id, "end")
  }

  // Place, date and signature stay together.
  block(breakable: false, {
    v(15pt)
    pad(left: 2.7pt, text(size: 9.5pt, (data.place, data.date).filter(filled).join(" den ")))
    if p.signature != none {
      v(12.4pt)
      move(dx: 65.4pt, image(p.signature, width: 126pt, height: 42pt, fit: "contain"))
    }
  })
}
