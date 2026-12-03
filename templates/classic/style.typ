// Look of the "Klassisch" design. Measurements in pt follow the original PDF (A4).
#import "../shared/lib.typ": *

#let slate = rgb("#333f49")       // dark bands, icon tiles, sidebar labels
#let light = rgb("#f1f1f1")       // light grey bands, letter strip, CV sidebar
#let rule-color = rgb("#eeeeee")  // thin separator rules
#let ink = rgb("#393939")         // cover + letter text
#let cv-ink = rgb("#313131")      // CV text
#let muted = rgb("#686868")       // CV bullet lists

#let rule-thickness = 1.4pt

#let base-text(body) = {
  set text(font: "Open Sans", size: 9.5pt, fill: ink, lang: "de", hyphenate: false,
    top-edge: "cap-height", bottom-edge: "baseline")
  set par(justify: false, spacing: 0pt)
  set block(spacing: 0pt)
  body
}

#let rule(width: 100%) = block(width: width, height: rule-thickness, fill: rule-color)

#let icon-tile(name, size: 22.3pt) = box(width: size, height: size, fill: slate,
  align(center + horizon, image(icon-path(name), width: 0.62 * size)))
