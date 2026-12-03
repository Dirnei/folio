// Entry point. Reads the application from /data.json (see src/render/view.ts); images are
// referenced there as paths into the compiler's virtual filesystem. `design` names the
// folder of the template to use (templates/<design>/template.typ).
#let data = json("/data.json")
#import "/templates/" + data.at("design", default: "classic") + "/template.typ" as tpl

#set document(title: data.position, author: data.person.name)
#set page(paper: "a4")
#show: tpl.style

#if data.cover.enabled { tpl.cover(data) }
#tpl.letter(data)
#tpl.cv(data)
