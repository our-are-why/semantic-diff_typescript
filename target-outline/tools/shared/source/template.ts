// A variant's template, read: how many ways a node's parts read against it,
// the slots and attributes it has, and the template written as a line of
// grammar notation, for the drawing and for problems.

import type {
  _Element_Template_,
  _Count_Element_
} from "../../../languages/Variant_Tree.ts"

export {
  readingCountOf,
  notationOf,
  syntaxTextOf,
  label$Of__Template,
  axis$Of__Template,
  type _Part_Fitted_
}

// a part as a template reads it: a syntax token by its text, a token said by
// its kind, a slot by its label, slots shared by theirs, an attribute by its
// axis
type _Part_Fitted_ =
  | { kind: "SYNTAX", text: string }
  | { kind: "NAME" | "REFERENCE" | "LITERAL" | "WORD" }
  | { kind: "SLOT", label: string }
  | { kind: "SHARED", label$: ReadonlyArray<string> }
  | { kind: "ATTRIBUTE", axis: string }

// how many ways the parts read against the template, the whole of them,
// each element as often as its count allows: none, they don't fit; one, as
// every node's parts must; more, the template's options don't part ways
// there, the parts saying nothing of which was meant
function readingCountOf(template: ReadonlyArray<_Element_Template_>, part$: ReadonlyArray<_Part_Fitted_>): number {
  return readingsOf__Sequence(template, part$, 0).get(part$.length) ?? 0
}

// where a reading can end, each with the number of ways it gets there
type _Ends_Reading_ = Map<number, number>

function added(ends: _Ends_Reading_, at: number, count: number) {
  ends.set(at, (ends.get(at) ?? 0) + count)
}

// reading a run of elements from a part
function readingsOf__Sequence(element$: ReadonlyArray<_Element_Template_>, part$: ReadonlyArray<_Part_Fitted_>, start: number): _Ends_Reading_ {
  let at$: _Ends_Reading_ = new Map([[start, 1]])
  for (const element of element$) {
    const next: _Ends_Reading_ = new Map()
    for (const [at, count] of at$) for (const [end, more] of readingsOf__Counted(element, part$, at)) added(next, end, count * more)
    at$ = next
  }
  return at$
}

// reading one element as often as its count allows; each time again it
// reads a part at least, reading nothing again being no other reading
function readingsOf__Counted(element: _Element_Template_, part$: ReadonlyArray<_Part_Fitted_>, start: number): _Ends_Reading_ {
  const once = (at: number) => readingsOf__Once(element, part$, at)
  const again = (from: _Ends_Reading_): _Ends_Reading_ => {
    const total: _Ends_Reading_ = new Map(from)
    let frontier = from
    while (frontier.size > 0) {
      const next: _Ends_Reading_ = new Map()
      for (const [at, count] of frontier) for (const [end, more] of once(at)) if (end > at) added(next, end, count * more)
      for (const [end, count] of next) added(total, end, count)
      frontier = next
    }
    return total
  }
  const COUNTED: Record<_Count_Element_, () => _Ends_Reading_> = {
    ONE: () => once(start),
    ZERO_OR_ONE: () => {
      const ends: _Ends_Reading_ = new Map([...once(start)].filter(([end]) => end > start))
      added(ends, start, 1)
      return ends
    },
    ZERO_OR_MORE: () => again(new Map([[start, 1]])),
    ONE_OR_MORE: () => again(once(start))
  }
  return COUNTED[element.count]()
}

// reading an element once: a group its run, a choice each option's readings
// together, a token, a slot or an attribute the one part that fits it
function readingsOf__Once(element: _Element_Template_, part$: ReadonlyArray<_Part_Fitted_>, at: number): _Ends_Reading_ {
  if (element.kind === "GROUP") return readingsOf__Sequence(element.element$, part$, at)
  if (element.kind === "CHOICE") {
    const ends: _Ends_Reading_ = new Map()
    for (const option of element.option$) for (const [end, count] of readingsOf__Counted(option, part$, at)) added(ends, end, count)
    return ends
  }
  const part = part$[at]
  if (part === undefined) return new Map()
  return fitsOf(element, part) ? new Map([[at + 1, 1]]) : new Map()
}

// whether a part is what an element of one part asks for: a syntax token of
// one of its texts, a token said of one of its kinds, a slot of its label,
// slots shared of its labels, an attribute of its axis
function fitsOf(element: Exclude<_Element_Template_, { kind: "GROUP" | "CHOICE" }>, part: _Part_Fitted_): boolean {
  const FITS: { [__Kind__ in typeof element["kind"]]: (each: Extract<_Element_Template_, { kind: __Kind__ }>) => boolean } = {
    SYNTAX: (each) => part.kind === "SYNTAX" && each.text$.includes(part.text),
    SAYS: (each) => (each.says$ as ReadonlyArray<string>).includes(part.kind),
    SLOT: (each) => part.kind === "SLOT" && part.label === each.label,
    SHARED: (each) => part.kind === "SHARED" && part.label$.length === each.label$.length && part.label$.every((label, index) => label === each.label$[index]),
    ATTRIBUTE: (each) => part.kind === "ATTRIBUTE" && part.axis === each.axis
  }
  return (FITS[element.kind] as (each: typeof element) => boolean)(element)
}

// every element a template has, inside its groups and choices too
function element$Of__Template(template: ReadonlyArray<_Element_Template_>): Array<_Element_Template_> {
  return template.flatMap((element) => [element, ...element$Of__Template(element.kind === "GROUP" ? element.element$ : element.kind === "CHOICE" ? element.option$ : [])])
}

// every slot label a template has, a shared slot's each
function label$Of__Template(template: ReadonlyArray<_Element_Template_>): Set<string> {
  return new Set(element$Of__Template(template).flatMap((element) => element.kind === "SLOT" ? [element.label] : element.kind === "SHARED" ? element.label$ : []))
}

// every axis a template has an attribute of
function axis$Of__Template(template: ReadonlyArray<_Element_Template_>): Set<string> {
  return new Set(element$Of__Template(template).flatMap((element) => element.kind === "ATTRIBUTE" ? [element.axis] : []))
}

// every syntax text a template has, each with whether it's chosen, one of
// several its element allows
function syntaxTextOf(template: ReadonlyArray<_Element_Template_>): Map<string, "FIXED" | "CHOSEN"> {
  const text$ = new Map<string, "FIXED" | "CHOSEN">()
  const walk = (element: _Element_Template_) => {
    if (element.kind === "SYNTAX") element.text$.forEach((text) => text$.set(text, element.text$.length > 1 || text$.get(text) === "CHOSEN" ? "CHOSEN" : "FIXED"))
    if (element.kind === "GROUP") element.element$.forEach(walk)
    if (element.kind === "CHOICE") element.option$.forEach(walk)
  }
  template.forEach(walk)
  return text$
}

const MARK_COUNT: Record<_Count_Element_, string> = {
  ONE: "",
  ZERO_OR_ONE: "?",
  ZERO_OR_MORE: "*",
  ONE_OR_MORE: "+"
}

// a template in grammar notation: syntax quoted, a choice of texts in
// parentheses; a token said in angle brackets, its kinds; a slot its label,
// slots one node shares their labels joined by &; an attribute its axis
// after an @;
// a group in parentheses; a choice its options between bars; each count's
// mark after it, ? none or once, * none or more, + once or more
function notationOf(template: ReadonlyArray<_Element_Template_>): string {
  return template.map(notationOf__Element).join("  ")
}

function notationOf__Element(element: _Element_Template_): string {
  const NOTATION: { [__Kind__ in _Element_Template_["kind"]]: (each: Extract<_Element_Template_, { kind: __Kind__ }>) => string } = {
    SYNTAX: (each) => each.text$.length === 1 ? JSON.stringify(each.text$[0]) : `(${each.text$.map((text) => JSON.stringify(text)).join(" | ")})`,
    SAYS: (each) => `‹${each.says$.map((kind) => kind.toLowerCase()).join("|")}›`,
    SLOT: (each) => each.label,
    SHARED: (each) => each.label$.join("&"),
    ATTRIBUTE: (each) => `@${each.axis}`,
    GROUP: (each) => `( ${each.element$.map(notationOf__Element).join("  ")} )`,
    CHOICE: (each) => `( ${each.option$.map(notationOf__Element).join(" | ")} )`
  }
  return (NOTATION[element.kind] as (each: _Element_Template_) => string)(element) + MARK_COUNT[element.count]
}
