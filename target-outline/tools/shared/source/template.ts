// A variant's template, read: how many ways a node's parts read against it,
// the slots and attributes it has, and the template written as a line of
// grammar notation, for the drawing and for problems.

import type {
  _Element_Template_,
  _Count_Element_
} from "../../../languages/Variant_Tree.ts"

export {
  readingCountOf,
  cell$Of,
  notationOf,
  notationOf__Element,
  freedomOf__Syntax,
  patternOf,
  label$Of__Template,
  axis$Of__Template,
  type _Part_Fitted_,
  type _Cell_Reading_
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

// a cell of a reading: an element of one part, a token's, a slot's or an
// attribute's, and the part it reads; or an element read no times, none or
// more allowed, by the whole of it as the template writes it
type _Cell_Reading_ =
  | { kind: "PART", element: _Element_Template_, part: number }
  | { kind: "ABSENT", element: _Element_Template_ }

// the readings tried before giving up on one: a template whose options
// don't part ways reads many ways, and only one reading is drawn
const READING_LIMIT = 64

// the one reading of the parts against the template, its cells in the
// template's order: each element of one part with the part it reads, a
// group's elements each, a choice's option taken, an element read no times
// a cell of its own; none where the parts read no way or more than one
function cell$Of(template: ReadonlyArray<_Element_Template_>, part$: ReadonlyArray<_Part_Fitted_>): Array<_Cell_Reading_> | undefined {
  const reading$ = cellsOf__Sequence(template, part$, 0).filter((reading) => reading.end === part$.length)
  return reading$.length === 1 ? reading$[0]!.cell$ : undefined
}

// the readings of a run of elements from a part, each where it ends and its
// cells
type _Cells_Reading_ = { end: number, cell$: Array<_Cell_Reading_> }

function cellsOf__Sequence(element$: ReadonlyArray<_Element_Template_>, part$: ReadonlyArray<_Part_Fitted_>, start: number): Array<_Cells_Reading_> {
  let reading$: Array<_Cells_Reading_> = [{ end: start, cell$: [] }]
  for (const element of element$) {
    reading$ = reading$.flatMap((reading) => cellsOf__Counted(element, part$, reading.end).map((more) => ({ end: more.end, cell$: [...reading.cell$, ...more.cell$] }))).slice(0, READING_LIMIT)
  }
  return reading$
}

// an element as often as its count allows, each time again reading a part
// at least, as readingCountOf counts them; read no times, a cell saying so
function cellsOf__Counted(element: _Element_Template_, part$: ReadonlyArray<_Part_Fitted_>, start: number): Array<_Cells_Reading_> {
  const none: Array<_Cells_Reading_> = [{ end: start, cell$: [{ kind: "ABSENT", element }] }]
  const once = (at: number) => cellsOf__Once(element, part$, at).filter((reading) => reading.end > at)
  const again = (from: Array<_Cells_Reading_>): Array<_Cells_Reading_> => {
    const total = [...from]
    let frontier = from
    while (frontier.length > 0 && total.length < READING_LIMIT) {
      frontier = frontier.flatMap((reading) => once(reading.end).map((more) => ({ end: more.end, cell$: [...reading.cell$, ...more.cell$] })))
      total.push(...frontier)
    }
    return total.slice(0, READING_LIMIT)
  }
  const COUNTED: Record<_Count_Element_, () => Array<_Cells_Reading_>> = {
    ONE: () => cellsOf__Once(element, part$, start),
    ZERO_OR_ONE: () => [...none, ...once(start)],
    ZERO_OR_MORE: () => [...none, ...again(once(start))],
    ONE_OR_MORE: () => again(once(start))
  }
  return COUNTED[element.count]()
}

// an element read once: a group its run, a choice each option's readings,
// a token, a slot or an attribute the one part that fits it, a cell of its
// own
function cellsOf__Once(element: _Element_Template_, part$: ReadonlyArray<_Part_Fitted_>, at: number): Array<_Cells_Reading_> {
  if (element.kind === "GROUP") return cellsOf__Sequence(element.element$, part$, at)
  if (element.kind === "CHOICE") return element.option$.flatMap((option) => cellsOf__Counted(option, part$, at)).slice(0, READING_LIMIT)
  const part = part$[at]
  return part !== undefined && fitsOf(element, part) ? [{ end: at + 1, cell$: [{ kind: "PART", element, part: at }] }] : []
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
// one of its texts, or of a text its pattern matches, a token said of one of its kinds, a slot of its label,
// slots shared of its labels, an attribute of its axis
function fitsOf(element: Exclude<_Element_Template_, { kind: "GROUP" | "CHOICE" }>, part: _Part_Fitted_): boolean {
  const FITS: { [__Kind__ in typeof element["kind"]]: (each: Extract<_Element_Template_, { kind: __Kind__ }>) => boolean } = {
    SYNTAX: (each) => part.kind === "SYNTAX" && each.text$.includes(part.text),
    SYNTAX_PATTERN: (each) => part.kind === "SYNTAX" && patternOf(each.pattern)?.test(part.text) === true,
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

// how free a syntax token's text is where a template has it: fixed, the one
// text of its element; chosen, one of several, or of a pattern's many; none
// where the template hasn't it
function freedomOf__Syntax(template: ReadonlyArray<_Element_Template_>, text: string): "FIXED" | "CHOSEN" | undefined {
  return syntaxTextOf(template).get(text) ?? (element$Of__Template(template).some((element) => element.kind === "SYNTAX_PATTERN" && patternOf(element.pattern)?.test(text) === true) ? "CHOSEN" : undefined)
}

// a pattern, matching a text whole, letters of any script; none where it
// isn't a regular expression
function patternOf(pattern: string): RegExp | undefined {
  try {
    return new RegExp(`^(?:${pattern})$`, "u")
  } catch {
    return undefined
  }
}

// every syntax text a template lists, each with whether it's chosen, one of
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
// parentheses, a pattern between slashes; a token said in angle brackets, its kinds; a slot its label,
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
    SYNTAX_PATTERN: (each) => `/${each.pattern}/`,
    SAYS: (each) => `‹${each.says$.map((kind) => kind.toLowerCase()).join("|")}›`,
    SLOT: (each) => each.label,
    SHARED: (each) => each.label$.join("&"),
    ATTRIBUTE: (each) => `@${each.axis}`,
    GROUP: (each) => `( ${each.element$.map(notationOf__Element).join("  ")} )`,
    CHOICE: (each) => `( ${each.option$.map(notationOf__Element).join(" | ")} )`
  }
  return (NOTATION[element.kind] as (each: _Element_Template_) => string)(element) + MARK_COUNT[element.count]
}
