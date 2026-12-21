import type {
  _Case_Tree_,
  _Language_Case_,
  _Node_Tree_,
  _Part_Node_,
  _SYNTAX_Part_,
  _Span_Token_
} from "../../../languages/Case_Tree.ts"
import type {
  _Description_Language_,
  _Entries_Description_,
  _Proposal_Description_,
  _Variant_Description_,
  _Base_Description_,
  _Axis_Description_,
  _Meant_Unwritten_,
  _Token_Description_,
  _Region_Description_,
  _Declaration_Description_,
  _Use_Description_,
  _Place_Use_,
  _Element_Template_,
  _Count_Element_,
  _Says_Element_
} from "../../../languages/Variant_Tree.ts"
import { readingCountOf, notationOf, freedomOf__Syntax, patternOf, label$Of__Template, axis$Of__Template, type _Part_Fitted_ } from "./template.ts"
import { DESCRIPTION__TYPESCRIPT } from "../../../languages/typescript/Variants_TypeScript.ts"
import { DESCRIPTION__MARKDOWN } from "../../../languages/markdown/Variants_Markdown.ts"
import { DESCRIPTION__TEXT } from "../../../languages/text/Variants_Text.ts"

export {
  loadCase_Tree,
  descriptionOf,
  describedOf,
  nodeOf,
  proposedOf,
  placedOf,
  holdsNode,
  fieldOf__Place,
  baseChainOf,
  entryProblem$Of,
  removalProblem$Of,
  tokenProblemOf,
  standingLineOf,
  entryName$Of,
  useNameOf,
  label$Of,
  NOTHING_PROPOSED,
  recordOf,
  stringOf,
  arrayOf,
  LANGUAGE$,
  type _Loaded_Tree_,
  type _Placed_Node_,
  type _Placed_Token_,
  type _Drawn_Tree_
}

type _Loaded_Tree_ =
  | { kind: "UNPARSED", id: string, text: string, problem$: Array<string> }
  | { kind: "PARSED", id: string, text: string, problem$: Array<string>, case_Tree: _Case_Tree_ }

// what a tree is drawn from: a case, or a sketch of one; and the entries
// of a description it brings of its own, a sketch's templates, bases and
// axes it proposes, held to and drawn in place of its language's of their
// names, a case none
type _Drawn_Tree_ = Pick<_Case_Tree_, "language" | "snippet" | "tree"> & {
  proposed: _Proposal_Description_
}

// what a case brings of its own: nothing, held to its language's description
const NOTHING_PROPOSED: _Proposal_Description_ = {
  variant$: [],
  base$: [],
  axis$: [],
  token$: [],
  region$: [],
  declaration$: [],
  use$: [],
  removed$: []
}

// every language's description of its variants
const DESCRIPTION$: Array<_Description_Language_> = [
  DESCRIPTION__TYPESCRIPT,
  DESCRIPTION__MARKDOWN,
  DESCRIPTION__TEXT
]

// a token where it is, its text read from the snippet, and how free it is:
// a syntax token's as it's said; a reference bounded; a name, a literal or a
// word open
interface _Placed_Token_ {
  pointStart: number
  pointEnd: number
  text: string
  freedom: _SYNTAX_Part_["freedom"] | "BOUNDED" | "OPEN"
}

// a node where it lies: its place in the tree, counted in order, parents
// before children, and its depth; the slot it fills in its parent, by its
// label, the slots it shares, by theirs, or the attribute it is, by its
// axis, the root none; its variant; its parts in order, a token of its
// syntax or its text, or a node in a slot, shared by slots or an
// attribute; and its span, from its first part to its last, and the text
// there
interface _Placed_Node_ {
  index: number
  depth: number
  place: { kind: "ROOT" } | { kind: "SLOT", label: string } | { kind: "SHARED", label$: ReadonlyArray<string> } | { kind: "ATTRIBUTE", axis: string }
  variant: string
  part$: Array<
    | { kind: _Kind_Token_, token: _Placed_Token_ }
    | { kind: "SLOT", label: string, node: _Placed_Node_ }
    | { kind: "SHARED", label$: ReadonlyArray<string>, node: _Placed_Node_ }
    | { kind: "ATTRIBUTE", axis: string, node: _Placed_Node_ }
  >
  pointStart: number
  pointEnd: number
  text: string
}

const LANGUAGE$: Array<_Language_Case_> = [
  "JAVASCRIPT",
  "TYPESCRIPT",
  "MARKDOWN",
  "TEXT"
]

const FREEDOM$__SYNTAX: Array<_SYNTAX_Part_["freedom"]> = [
  "FIXED",
  "CHOSEN"
]

// the kinds of token: a syntax token, and what a node itself says
type _Kind_Token_ = Exclude<_Part_Node_["kind"], "SLOT" | "SHARED" | "ATTRIBUTE">

// a part holding a node: a slot's, slots' shared, or an attribute's
function holdsNode<__Part__ extends { kind: string }>(part: __Part__): part is Extract<__Part__, { kind: "SLOT" | "SHARED" | "ATTRIBUTE" }> {
  return part.kind === "SLOT" || part.kind === "SHARED" || part.kind === "ATTRIBUTE"
}

// what a node's place shows: the label of the slot it fills, or the labels
// joined of the slots it shares; the axis of the attribute it is; the root
// nothing
function fieldOf__Place(place: _Placed_Node_["place"], join: string): { kind: "NONE" } | { kind: "FIELD", name: "label" | "attribute", text: string } {
  if (place.kind === "ROOT") return { kind: "NONE" }
  if (place.kind === "ATTRIBUTE") return { kind: "FIELD", name: "attribute", text: place.axis }
  return { kind: "FIELD", name: "label", text: place.kind === "SLOT" ? place.label : place.label$.join(join) }
}

const KIND$__SAYS: Array<Exclude<_Kind_Token_, "SYNTAX">> = [
  "NAME",
  "REFERENCE",
  "LITERAL",
  "WORD"
]

// a tree case read from its file: its shape checked, and then how its tokens
// and nodes lie in its snippet. A case whose shape is wrong doesn't parse;
// one whose tokens don't fit its snippet parses, its problems said
function loadCase_Tree({
  id,
  text
}: {
  id: string
  text: string
}): _Loaded_Tree_ {
  const problem$: Array<string> = []
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    return { kind: "UNPARSED", id, text, problem$: [`not JSON: ${error instanceof Error ? error.message : String(error)}`] }
  }
  const record = recordOf(value, "the case", problem$)
  const language = record["language"]
  if (!LANGUAGE$.includes(language as _Language_Case_)) problem$.push(`language: ${JSON.stringify(language)} is none of ${LANGUAGE$.join(", ")}`)
  const case_Tree: _Case_Tree_ = {
    title: stringOf(record["title"], "title", problem$),
    description: stringOf(record["description"], "description", problem$),
    language: language as _Language_Case_,
    snippet: stringOf(record["snippet"], "snippet", problem$),
    tree: nodeOf(record["tree"], "tree", problem$),
    note$: arrayOf(record["note$"], "note$", problem$).map((note, index) => stringOf(note, `note$[${index}]`, problem$))
  }
  if (problem$.length > 0) return { kind: "UNPARSED", id, text, problem$ }
  return { kind: "PARSED", id, text, problem$: placedOf({ ...case_Tree, proposed: NOTHING_PROPOSED }).problem$, case_Tree }
}

// a node's shape: its variant a name; its parts, one or more, each a token
// of its syntax, fixed or chosen, or a name, a reference, a literal or a
// word, each a span of two whole numbers, its first before the one after its
// last; or a node in a slot, its label a name; or a node shared by slots,
// its labels two or more, each a name, none twice; or an attribute's node,
// its axis a name
function nodeOf(value: unknown, where: string, problem$: Array<string>): _Node_Tree_ {
  const record = recordOf(value, where, problem$)
  const variant = stringOf(record["variant"], `${where}.variant`, problem$)
  if (typeof record["variant"] === "string" && variant.trim() === "") problem$.push(`${where}.variant: empty`)
  const part$ = arrayOf(record["part$"], `${where}.part$`, problem$).map((part, index): _Part_Node_ => {
    const where_Part = `${where}.part$[${index}]`
    const recordPart = recordOf(part, where_Part, problem$)
    const kind = recordPart["kind"]
    if (kind === "SLOT") {
      const label = stringOf(recordPart["label"], `${where_Part}.label`, problem$)
      if (typeof recordPart["label"] === "string" && label.trim() === "") problem$.push(`${where_Part}.label: empty`)
      return { kind: "SLOT", label, node: nodeOf(recordPart["node"], `${where_Part}.node`, problem$) }
    }
    if (kind === "SHARED") {
      return { kind: "SHARED", label$: label$Of(recordPart["label$"], `${where_Part}.label$`, problem$), node: nodeOf(recordPart["node"], `${where_Part}.node`, problem$) }
    }
    if (kind === "ATTRIBUTE") {
      return { kind: "ATTRIBUTE", axis: nameOf(recordPart["axis"], `${where_Part}.axis`, problem$), node: nodeOf(recordPart["node"], `${where_Part}.node`, problem$) }
    }
    if (kind !== "SYNTAX" && !KIND$__SAYS.includes(kind as Exclude<_Kind_Token_, "SYNTAX">)) problem$.push(`${where_Part}.kind: ${JSON.stringify(kind)} is none of SYNTAX, ${KIND$__SAYS.join(", ")}, SLOT, SHARED, ATTRIBUTE`)
    const span = arrayOf(recordPart["span"], `${where_Part}.span`, problem$)
    const [start, end] = span
    if (span.length !== 2 || !Number.isInteger(start) || !Number.isInteger(end) || (start as number) < 0 || (start as number) >= (end as number)) problem$.push(`${where_Part}.span: ${JSON.stringify(recordPart["span"])} isn't [first, after last], whole numbers, first before after last`)
    const spanned: _Span_Token_ = [Number(start), Number(end)]
    if (KIND$__SAYS.includes(kind as Exclude<_Kind_Token_, "SYNTAX">)) {
      if ("freedom" in recordPart) problem$.push(`${where_Part}.freedom: a ${String(kind).toLowerCase()}'s follows from what it is, not said`)
      return { kind: kind as Exclude<_Kind_Token_, "SYNTAX">, span: spanned }
    }
    const freedom = recordPart["freedom"]
    if (!FREEDOM$__SYNTAX.includes(freedom as _SYNTAX_Part_["freedom"])) problem$.push(`${where_Part}.freedom: ${JSON.stringify(freedom)} is none of a syntax token's, ${FREEDOM$__SYNTAX.join(", ")}`)
    return { kind: "SYNTAX", span: spanned, freedom: freedom as _SYNTAX_Part_["freedom"] }
  })
  const [first, ...rest] = part$
  if (first === undefined) {
    problem$.push(`${where}.part$: empty, not one part`)
    return { variant, part$: [{ kind: "SYNTAX", span: [0, 1], freedom: "FIXED" }] }
  }
  return { variant, part$: [first, ...rest] }
}

// how a tree lies in its snippet: each token inside the snippet, holding no
// whitespace; no character in two tokens; every character that isn't
// whitespace in one; and a node's parts in the order they're listed, each
// after the one before it, none partly over another
function placedOf(drawn: _Drawn_Tree_): { placed: _Placed_Node_, problem$: Array<string> } {
  const point$ = [...drawn.snippet]
  const problem$: Array<string> = []
  const owner$ = new Array<string | undefined>(point$.length).fill(undefined)
  let index = 0
  const place = (node: _Node_Tree_, depth: number, placed: _Placed_Node_["place"], where: string): _Placed_Node_ => {
    const index_Node = index++
    const part$: _Placed_Node_["part$"] = node.part$.map((part, at) => {
      const where_Part = `${where}.part$[${at}]`
      if (part.kind === "SLOT") return { kind: "SLOT", label: part.label, node: place(part.node, depth + 1, { kind: "SLOT", label: part.label }, `${where_Part}.node`) }
      if (part.kind === "SHARED") return { kind: "SHARED", label$: part.label$, node: place(part.node, depth + 1, { kind: "SHARED", label$: part.label$ }, `${where_Part}.node`) }
      if (part.kind === "ATTRIBUTE") return { kind: "ATTRIBUTE", axis: part.axis, node: place(part.node, depth + 1, { kind: "ATTRIBUTE", axis: part.axis }, `${where_Part}.node`) }
      const [pointStart, pointEnd] = part.span
      const text = point$.slice(pointStart, pointEnd).join("")
      if (pointEnd > point$.length) problem$.push(`${where_Part}: [${pointStart}, ${pointEnd}] runs past the snippet's end, ${point$.length}`)
      else if (/\s/u.test(text)) problem$.push(`${where_Part}: ${JSON.stringify(text)} holds whitespace`)
      for (let point = pointStart; point < Math.min(pointEnd, point$.length); point++) {
        if (owner$[point] !== undefined) problem$.push(`${where_Part}: point ${point} is ${owner$[point]}'s too`)
        owner$[point] = where_Part
      }
      const freedom = part.kind === "SYNTAX" ? part.freedom : part.kind === "REFERENCE" ? "BOUNDED" : "OPEN"
      return { kind: part.kind, token: { pointStart, pointEnd, text, freedom } }
    })
    const extent$ = part$.map((part) => holdsNode(part) ? { from: part.node.pointStart, to: part.node.pointEnd } : { from: part.token.pointStart, to: part.token.pointEnd })
    extent$.forEach((extent, at) => {
      const before = extent$[at - 1]
      if (before !== undefined && extent.from < before.to) problem$.push(`${where}.part$[${at}]: not after part ${at - 1}, out of order or partly over it`)
    })
    const pointStart = Math.min(...extent$.map((extent) => extent.from)), pointEnd = Math.max(...extent$.map((extent) => extent.to))
    return { index: index_Node, depth, place: placed, variant: node.variant, part$, pointStart, pointEnd, text: point$.slice(pointStart, pointEnd).join("") }
  }
  const placed = place(drawn.tree, 0, { kind: "ROOT" }, "tree")
  problem$.push(...describedProblem$Of(drawn))
  point$.forEach((point, at) => {
    if (owner$[at] === undefined && !/\s/u.test(point)) problem$.push(`point ${at}, ${JSON.stringify(point)}, is in no token`)
  })
  return { placed, problem$ }
}

// a tree held to its language's description, with the entries it brings
// in place of its language's: the description's entries held together; each
// node's variant one it describes; each node's parts reading against its
// variant's template one way, no more, each part as the template reads it,
// a syntax token by its text; each attribute's node one of its axis's
// options; each token said its kind's rule, where it has one; and each
// syntax token's freedom what the template says, chosen where its element
// allows several texts, fixed where one
function describedProblem$Of(drawn: _Drawn_Tree_): Array<string> {
  const description = describedOf(drawn)
  if (description === undefined) return [`no description of ${drawn.language}'s variants`]
  const point$ = [...drawn.snippet]
  const problem$: Array<string> = [...removalProblem$Of(drawn), ...entryProblem$Of(description)]
  const check = (node: _Node_Tree_, where: string) => {
    const variant = description.variant$.find((each) => each.variant === node.variant)
    if (variant === undefined) problem$.push(`${where}: variant ${JSON.stringify(node.variant)} isn't one ${drawn.language}'s description has`)
    const fitted$ = node.part$.map((part): _Part_Fitted_ => part.kind === "SLOT" ? { kind: "SLOT", label: part.label }
      : part.kind === "SHARED" ? { kind: "SHARED", label$: part.label$ }
      : part.kind === "ATTRIBUTE" ? { kind: "ATTRIBUTE", axis: part.axis }
      : part.kind === "SYNTAX" ? { kind: "SYNTAX", text: point$.slice(part.span[0], part.span[1]).join("") }
        : { kind: part.kind })
    const reading = variant === undefined ? 1 : readingCountOf(variant.template, fitted$)
    if (variant !== undefined && reading !== 1) {
      const read = fitted$.map((part) => part.kind === "SYNTAX" ? JSON.stringify(part.text) : part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join("&") : part.kind === "ATTRIBUTE" ? `@${part.axis}` : `‹${part.kind.toLowerCase()}›`).join("  ")
      problem$.push(reading === 0
        ? `${where}: ${node.variant}'s parts, ${read}, don't fit its template, ${notationOf(variant.template)}`
        : `${where}: ${node.variant}'s parts, ${read}, read ${reading} ways against its template, ${notationOf(variant.template)}: its options don't part ways there`)
    }
    if (variant !== undefined) {
      node.part$.forEach((part, at) => {
        if (part.kind !== "SYNTAX") return
        const text = point$.slice(part.span[0], part.span[1]).join("")
        const freedom = freedomOf__Syntax(variant.template, text)
        if (freedom !== undefined && freedom !== part.freedom) problem$.push(`${where}.part$[${at}]: ${JSON.stringify(text)} ${part.freedom.toLowerCase()}, where ${node.variant}'s template has it ${freedom.toLowerCase()}`)
      })
    }
    node.part$.forEach((part, at) => {
      if (part.kind !== "NAME" && part.kind !== "REFERENCE" && part.kind !== "LITERAL" && part.kind !== "WORD") return
      const problem = tokenProblemOf(description, part.kind, point$.slice(part.span[0], part.span[1]).join(""))
      if (problem !== "") problem$.push(`${where}.part$[${at}]: ${problem}`)
    })
    node.part$.forEach((part, at) => {
      if (part.kind !== "ATTRIBUTE") return
      const axis = description.axis$.find((each) => each.axis === part.axis)
      if (axis === undefined) problem$.push(`${where}.part$[${at}]: attribute @${part.axis}, an axis ${drawn.language}'s description hasn't`)
      else if (!axis.option$.includes(part.node.variant)) problem$.push(`${where}.part$[${at}]: attribute @${part.axis}'s node ${part.node.variant}, none of its options, ${axis.option$.join(", ")}`)
    })
    node.part$.forEach((part, at) => {
      if (holdsNode(part)) check(part.node, `${where}.part$[${at}].node`)
    })
  }
  check(drawn.tree, "tree")
  return problem$
}

// a description's entries held together: no two of a kind of one name, no
// base named as a variant is; each base's members described, a variant or a
// base, none a member of two bases, none of the bases above it, so the bases
// are a tree; every variant under a base with each slot it shares and each
// axis it takes; each axis's options described variants, none twice, what
// it means unwritten one of them or none; each attribute a template has of
// an axis described; and each kind's token rule once, its pattern a regular
// expression
function entryProblem$Of(description: _Entries_Description_): Array<string> {
  const problem$: Array<string> = []
  const twice = (name$: Array<string>, what: string) => name$.forEach((name, index) => {
    if (name$.indexOf(name) !== index) problem$.push(`${what} ${name}: described twice`)
  })
  const variant$ = description.variant$.map((each) => each.variant)
  twice(variant$, "variant")
  twice(description.base$.map((each) => each.base), "base")
  twice(description.axis$.map((each) => each.axis), "axis")
  description.base$.forEach((base) => {
    if (variant$.includes(base.base)) problem$.push(`base ${base.base}: a variant's name too`)
    base.member$.forEach((member) => {
      if (!variant$.includes(member) && !description.base$.some((each) => each.base === member)) problem$.push(`base ${base.base}: member ${member}, neither a variant nor a base described`)
      const other = description.base$.find((each) => each !== base && each.member$.includes(member))
      if (other !== undefined) problem$.push(`base ${base.base}: member ${member}, a member of ${other.base} too`)
    })
    if (baseChainOf(description, base.base).includes(base.base)) problem$.push(`base ${base.base}: among the bases above it`)
  })
  description.variant$.forEach((variant) => {
    const label$ = label$Of__Template(variant.template), axis$ = axis$Of__Template(variant.template)
    baseChainOf(description, variant.variant).forEach((name) => {
      const base = description.base$.find((each) => each.base === name)
      base?.label$.filter((label) => !label$.has(label)).forEach((label) => problem$.push(`variant ${variant.variant}: no slot ${label}, which its base ${name} shares`))
      base?.axis$.filter((axis) => !axis$.has(axis)).forEach((axis) => problem$.push(`variant ${variant.variant}: no attribute @${axis}, which its base ${name} takes`))
    })
    axis$.forEach((axis) => {
      if (!description.axis$.some((each) => each.axis === axis)) problem$.push(`variant ${variant.variant}: attribute @${axis}, an axis not described`)
    })
  })
  description.axis$.forEach((axis) => {
    axis.option$.forEach((option, index) => {
      if (!variant$.includes(option)) problem$.push(`axis @${axis.axis}: option ${option}, a variant not described`)
      if (axis.option$.indexOf(option) !== index) problem$.push(`axis @${axis.axis}: option ${option} twice`)
    })
    if (axis.unwritten.kind === "OPTION" && !axis.option$.includes(axis.unwritten.option)) problem$.push(`axis @${axis.axis}: unwritten, ${axis.unwritten.option}, none of its options`)
  })
  twice(description.token$.map((each) => each.kind), "token rule of")
  description.token$.forEach((token) => {
    if (patternOf(token.pattern) === undefined) problem$.push(`token rule of ${token.kind}: ${JSON.stringify(token.pattern)} isn't a regular expression`)
  })
  problem$.push(...bindingProblem$Of(description))
  return problem$
}

// what a description's names name, held together: each region, declaration
// and use of a variant described, once each, a declaration once a slot; a
// declaration's slot one its variant's template has, its names' variants
// described, its own region one its variant opens, the regions it's declared
// into the nearest of regions; and a use's namespace one some declaration
// declares into, else nothing could ever name it
function bindingProblem$Of(description: _Entries_Description_): Array<string> {
  const problem$: Array<string> = []
  const variant$ = description.variant$.map((each) => each.variant)
  const region$ = description.region$.map((each) => each.variant)
  const described = (variant: string, what: string) => { if (!variant$.includes(variant)) problem$.push(`${what}: ${variant}, a variant not described`) }
  const twice = (name$: Array<string>, what: string) => name$.forEach((name, index) => { if (name$.indexOf(name) !== index) problem$.push(`${what} ${name}: described twice`) })
  twice(region$, "region")
  twice(description.declaration$.map((each) => `${each.variant} ${each.label}`), "declaration")
  twice(description.use$.map((each) => useNameOf(each).slice("use ".length)), "use")
  region$.forEach((variant) => described(variant, `region ${variant}`))
  description.declaration$.forEach((declaration) => {
    const what = `declaration ${declaration.variant} ${declaration.label}`
    described(declaration.variant, what)
    const template = description.variant$.find((each) => each.variant === declaration.variant)?.template
    if (template !== undefined && !label$Of__Template(template).has(declaration.label)) problem$.push(`${what}: no slot ${declaration.label} in ${declaration.variant}'s template`)
    declaration.name$.forEach((name) => described(name, `${what}, a name`))
    if (declaration.into.kind === "OWN" && !region$.includes(declaration.variant)) problem$.push(`${what}: into its own region, but ${declaration.variant} opens none`)
    if (declaration.into.kind === "NEAREST_OF") declaration.into.region$.filter((each) => !region$.includes(each)).forEach((each) => problem$.push(`${what}: into the nearest ${each}, which opens no region`))
  })
  const namespace$ = new Set(description.declaration$.flatMap((each) => each.namespace$))
  description.use$.forEach((use) => {
    const what = useNameOf(use)
    described(use.variant, what)
    const place = use.place
    if (place.kind === "SLOT") {
      described(place.variant, `${what}, its place`)
      const template = description.variant$.find((each) => each.variant === place.variant)?.template
      if (template !== undefined && !label$Of__Template(template).has(place.label)) problem$.push(`${what}: no slot ${place.label} in ${place.variant}'s template`)
    }
    if (!namespace$.has(use.namespace)) problem$.push(`${what}: namespace ${use.namespace}, which no declaration declares into`)
  })
  return problem$
}

// the names of a description's entries, each one its standing goes by: a
// variant's, a base's, an axis's; a region's, a declaration's and a use's
// by what they are and their variant, a declaration's by its slot too
function entryName$Of(entries: _Entries_Description_): Array<string> {
  return [
    ...entries.variant$.map((each) => each.variant),
    ...entries.base$.map((each) => each.base),
    ...entries.axis$.map((each) => each.axis),
    ...entries.region$.map((each) => `region ${each.variant}`),
    ...entries.declaration$.map((each) => `declaration ${each.variant} ${each.label}`),
    ...entries.use$.map(useNameOf)
  ]
}

// a use's name: its variant's, and where it's used, if only in one place
function useNameOf(use: _Use_Description_): string {
  return use.place.kind === "ANYWHERE" ? `use ${use.variant}` : `use ${use.variant} in ${use.place.variant} ${use.place.label}`
}

// where an entry a drawing shows stands, in words: proposed here, where the
// drawing's sketch brings it; else its language's standing, settled, carried
// over, or stale and why
function standingLineOf(description: _Description_Language_, proposed: _Proposal_Description_, name: string): string {
  if (entryName$Of(proposed).includes(name)) return "proposed here"
  const standing = description.standing$.find((each) => each.name === name)?.standing
  if (standing === undefined) return "no standing"
  return standing.kind === "SETTLED" ? "settled" : standing.kind === "CARRIED" ? "carried over" : `stale: ${standing.why}`
}

// a token said held to its kind's rule: none where its kind has no rule,
// or its text matches the rule's pattern whole
function tokenProblemOf(description: _Entries_Description_, kind: _Token_Description_["kind"], text: string): string {
  const token = description.token$.find((each) => each.kind === kind)
  if (token === undefined) return ""
  const pattern = patternOf(token.pattern)
  if (pattern === undefined) return ""
  return pattern.test(text) ? "" : `${JSON.stringify(text)}, a ${kind.toLowerCase()} not ${token.rule}`
}

// the bases a variant or a base is under, its own first, then each one's
// own, out to the widest; ending where a base comes round again, the bases
// not being a tree there
function baseChainOf(description: _Entries_Description_, name: string): Array<string> {
  const chain: Array<string> = []
  let member = name
  for (;;) {
    const base = description.base$.find((each) => each.member$.includes(member))
    if (base === undefined || chain.includes(base.base)) return base === undefined ? chain : [...chain, base.base]
    chain.push(base.base)
    member = base.base
  }
}

// a language's description of its variants
function descriptionOf(language: _Language_Case_): _Description_Language_ | undefined {
  return DESCRIPTION$.find((each) => each.language$.includes(language))
}

// the description a drawing's held to: its language's, each entry it
// brings in place of its language's of that name, or beside them. Variants
// and bases share their names, a base's members naming either: a variant
// brought in place of a base of its name, a base in place of a variant's,
// as BinaryExpression made a base over each operator's variant. Axes have
// names of their own; a token rule stands in place of its kind's; a region, a
// declaration or a use in place of its variant's, a declaration of its
// slot's; one taken out by its name goes, and so does every one of a variant
// taken out, while a variant brought in its place keeps its language's
// each name a sketch takes out one its language's description has, a
// region's, a declaration's or a use's by its name too
function removalProblem$Of(drawn: Pick<_Drawn_Tree_, "language" | "proposed">): Array<string> {
  const description = descriptionOf(drawn.language)
  if (description === undefined) return []
  const name$ = entryName$Of(description)
  return drawn.proposed.removed$.filter((name) => !name$.includes(name)).map((name) => `taken out: ${name}, which ${drawn.language}'s description hasn't`)
}

function describedOf(drawn: Pick<_Drawn_Tree_, "language" | "proposed">): _Description_Language_ | undefined {
  const description = descriptionOf(drawn.language)
  if (description === undefined) return undefined
  const kind$ = new Set([...drawn.proposed.variant$.map((each) => each.variant), ...drawn.proposed.base$.map((each) => each.base), ...drawn.proposed.removed$])
  const out$ = new Set(drawn.proposed.removed$)
  const axis$ = new Set([...drawn.proposed.axis$.map((each) => each.axis), ...drawn.proposed.removed$])
  return {
    language$: description.language$,
    standing$: description.standing$,
    variant$: [...description.variant$.filter((each) => !kind$.has(each.variant)), ...drawn.proposed.variant$],
    base$: [...description.base$.filter((each) => !kind$.has(each.base)), ...drawn.proposed.base$],
    axis$: [...description.axis$.filter((each) => !axis$.has(each.axis)), ...drawn.proposed.axis$],
    token$: [...description.token$.filter((each) => !drawn.proposed.token$.some((brought) => brought.kind === each.kind)), ...drawn.proposed.token$],
    region$: [...description.region$.filter((each) => !out$.has(each.variant) && !out$.has(`region ${each.variant}`) && !drawn.proposed.region$.some((brought) => brought.variant === each.variant)), ...drawn.proposed.region$],
    declaration$: [...description.declaration$.filter((each) => !out$.has(each.variant) && !out$.has(`declaration ${each.variant} ${each.label}`) && !drawn.proposed.declaration$.some((brought) => brought.variant === each.variant && brought.label === each.label)), ...drawn.proposed.declaration$],
    use$: [...description.use$.filter((each) => !out$.has(each.variant) && !out$.has(useNameOf(each)) && !drawn.proposed.use$.some((brought) => useNameOf(brought) === useNameOf(each))), ...drawn.proposed.use$]
  }
}

const COUNT$: Array<_Count_Element_> = [
  "ONE",
  "ZERO_OR_ONE",
  "ZERO_OR_MORE",
  "ONE_OR_MORE"
]

// what a sketch proposes of its language's description: its templates,
// bases, axes and token rules, and the names of entries it takes out, none
// of them one it brings
function proposedOf(value: unknown, where: string, problem$: Array<string>): _Proposal_Description_ {
  const record = recordOf(value, where, problem$)
  const removed$ = arrayOf(record["removed$"], `${where}.removed$`, problem$).map((each, index) => nameOf(each, `${where}.removed$[${index}]`, problem$))
  const proposed: _Proposal_Description_ = {
    removed$,
    variant$: template$Of(record["variant$"], `${where}.variant$`, problem$),
    base$: arrayOf(record["base$"], `${where}.base$`, problem$).map((each, index) => baseOf(each, `${where}.base$[${index}]`, problem$)),
    axis$: arrayOf(record["axis$"], `${where}.axis$`, problem$).map((each, index) => axisOf(each, `${where}.axis$[${index}]`, problem$)),
    token$: arrayOf(record["token$"], `${where}.token$`, problem$).map((each, index) => tokenOf(each, `${where}.token$[${index}]`, problem$)),
    region$: bindingEntry$Of(record["region$"], `${where}.region$`, problem$).map((each, index) => regionOf(each, `${where}.region$[${index}]`, problem$)),
    declaration$: bindingEntry$Of(record["declaration$"], `${where}.declaration$`, problem$).map((each, index) => declarationOf(each, `${where}.declaration$[${index}]`, problem$)),
    use$: bindingEntry$Of(record["use$"], `${where}.use$`, problem$).map((each, index) => useOf(each, `${where}.use$[${index}]`, problem$))
  }
  const brought$ = entryName$Of(proposed)
  removed$.filter((name) => brought$.includes(name)).forEach((name) => problem$.push(`${where}.removed$: ${name} taken out and brought both`))
  return proposed
}

// a sketch's regions, declarations or uses: none where it brings none, a
// sketch written before names were described; else each
function bindingEntry$Of(value: unknown, where: string, problem$: Array<string>): Array<unknown> {
  return value === undefined ? [] : arrayOf(value, where, problem$)
}

// a region: its variant
function regionOf(value: unknown, where: string, problem$: Array<string>): _Region_Description_ {
  const record = recordOf(value, where, problem$)
  return { variant: nameOf(record["variant"], `${where}.variant`, problem$) }
}

// a declaration: its variant; its slot's label; its names' variants, one or
// more; the region it's declared into, its own, the nearest, or the nearest
// of regions, one or more; its namespaces, one or more
function declarationOf(value: unknown, where: string, problem$: Array<string>): _Declaration_Description_ {
  const record = recordOf(value, where, problem$)
  const names = (field: string, from: Record<string, unknown>, at: string): [string, ...Array<string>] => {
    const [first, ...rest] = arrayOf(from[field], `${at}.${field}`, problem$).map((each, index) => nameOf(each, `${at}.${field}[${index}]`, problem$))
    if (first === undefined) problem$.push(`${at}.${field}: empty, not one`)
    return [first ?? "", ...rest]
  }
  const into = recordOf(record["into"], `${where}.into`, problem$)
  const kind = into["kind"]
  if (kind !== "OWN" && kind !== "NEAREST" && kind !== "NEAREST_OF") problem$.push(`${where}.into.kind: ${JSON.stringify(kind)} is none of OWN, NEAREST, NEAREST_OF`)
  return {
    variant: nameOf(record["variant"], `${where}.variant`, problem$),
    label: nameOf(record["label"], `${where}.label`, problem$),
    name$: names("name$", record, where),
    into: kind === "NEAREST_OF" ? { kind, region$: names("region$", into, `${where}.into`) } : kind === "OWN" ? { kind } : { kind: "NEAREST" },
    namespace$: names("namespace$", record, where)
  }
}

// a use: its variant; its place, anywhere where a sketch written before
// places were says none, or a slot of a variant; the namespace it's looked
// up in
function useOf(value: unknown, where: string, problem$: Array<string>): _Use_Description_ {
  const record = recordOf(value, where, problem$)
  const placed = record["place"] === undefined ? { kind: "ANYWHERE" } : recordOf(record["place"], `${where}.place`, problem$)
  if (placed["kind"] !== "ANYWHERE" && placed["kind"] !== "SLOT") problem$.push(`${where}.place.kind: ${JSON.stringify(placed["kind"])} is neither ANYWHERE nor SLOT`)
  const place: _Place_Use_ = placed["kind"] === "SLOT" ? { kind: "SLOT", variant: nameOf(placed["variant"], `${where}.place.variant`, problem$), label: nameOf(placed["label"], `${where}.place.label`, problem$) } : { kind: "ANYWHERE" }
  return { variant: nameOf(record["variant"], `${where}.variant`, problem$), place, namespace: nameOf(record["namespace"], `${where}.namespace`, problem$) }
}

// a token rule: its kind, one a node says; its rule in words; its pattern
function tokenOf(value: unknown, where: string, problem$: Array<string>): _Token_Description_ {
  const record = recordOf(value, where, problem$)
  const kind = record["kind"]
  if (!KIND$__SAYS.includes(kind as _Token_Description_["kind"])) problem$.push(`${where}.kind: ${JSON.stringify(kind)} is none of ${KIND$__SAYS.join(", ")}`)
  return { kind: kind as _Token_Description_["kind"], rule: nameOf(record["rule"], `${where}.rule`, problem$), pattern: nameOf(record["pattern"], `${where}.pattern`, problem$) }
}

// a base: its name; its members, one or more, each a name; the labels of
// the slots it shares and the axes it takes, each a name
function baseOf(value: unknown, where: string, problem$: Array<string>): _Base_Description_ {
  const record = recordOf(value, where, problem$)
  const names = (field: string) => arrayOf(record[field], `${where}.${field}`, problem$).map((each, index) => nameOf(each, `${where}.${field}[${index}]`, problem$))
  const [first, ...rest] = names("member$")
  if (first === undefined) problem$.push(`${where}.member$: empty, not one member`)
  return { base: nameOf(record["base"], `${where}.base`, problem$), member$: [first ?? "", ...rest], label$: names("label$"), axis$: names("axis$") }
}

// an axis: its name; its options, one or more, each a variant's name; and
// what it means unwritten, none of its options or one
function axisOf(value: unknown, where: string, problem$: Array<string>): _Axis_Description_ {
  const record = recordOf(value, where, problem$)
  const [first, ...rest] = arrayOf(record["option$"], `${where}.option$`, problem$).map((each, index) => nameOf(each, `${where}.option$[${index}]`, problem$))
  if (first === undefined) problem$.push(`${where}.option$: empty, not one option`)
  const unwritten = recordOf(record["unwritten"], `${where}.unwritten`, problem$)
  const meant: _Meant_Unwritten_ = unwritten["kind"] === "OPTION" ? { kind: "OPTION", option: nameOf(unwritten["option"], `${where}.unwritten.option`, problem$) } : { kind: "NO_OPTION" }
  if (unwritten["kind"] !== "OPTION" && unwritten["kind"] !== "NO_OPTION") problem$.push(`${where}.unwritten.kind: ${JSON.stringify(unwritten["kind"])} is neither NO_OPTION nor OPTION`)
  return { axis: nameOf(record["axis"], `${where}.axis`, problem$), option$: [first ?? "", ...rest], unwritten: meant }
}

// a name: a string, not empty
function nameOf(value: unknown, where: string, problem$: Array<string>): string {
  const name = stringOf(value, where, problem$)
  if (typeof value === "string" && name.trim() === "") problem$.push(`${where}: empty`)
  return name
}

// a sketch's templates: each a variant, a name, none twice, and its
// template, one element or more
function template$Of(value: unknown, where: string, problem$: Array<string>): Array<_Variant_Description_> {
  const variant$: Array<string> = []
  return arrayOf(value, where, problem$).map((each, index) => {
    const where_Each = `${where}[${index}]`
    const record = recordOf(each, where_Each, problem$)
    const variant = stringOf(record["variant"], `${where_Each}.variant`, problem$)
    if (variant.trim() === "") problem$.push(`${where_Each}.variant: empty`)
    if (variant$.includes(variant)) problem$.push(`${where_Each}.variant: ${JSON.stringify(variant)} has another template here`)
    variant$.push(variant)
    return { variant, template: element$Of(record["template"], `${where_Each}.template`, 1, problem$) }
  })
}

// elements, as many as least or more, each its kind's fields and a count
function element$Of<__Least__ extends 1 | 2>(value: unknown, where: string, least: __Least__, problem$: Array<string>): __Least__ extends 2 ? [_Element_Template_, _Element_Template_, ...Array<_Element_Template_>] : [_Element_Template_, ...Array<_Element_Template_>] {
  const element$ = arrayOf(value, where, problem$).map((each, index) => elementOf(each, `${where}[${index}]`, problem$))
  if (element$.length < least) problem$.push(`${where}: fewer than ${least}`)
  const filler: _Element_Template_ = { kind: "SYNTAX", text$: [""], count: "ONE" }
  while (element$.length < least) element$.push(filler)
  return element$ as never
}

function elementOf(value: unknown, where: string, problem$: Array<string>): _Element_Template_ {
  const record = recordOf(value, where, problem$)
  const count = record["count"] as _Count_Element_
  if (!COUNT$.includes(count)) problem$.push(`${where}.count: ${JSON.stringify(count)} is none of ${COUNT$.join(", ")}`)
  const strings = (field: string) => {
    const each$ = arrayOf(record[field], `${where}.${field}`, problem$).map((each, index) => stringOf(each, `${where}.${field}[${index}]`, problem$))
    const [first, ...rest] = each$
    if (first === undefined) problem$.push(`${where}.${field}: empty`)
    return [first ?? "", ...rest] as [string, ...Array<string>]
  }
  const kind = record["kind"]
  if (kind === "SYNTAX") return { kind, text$: strings("text$"), count }
  if (kind === "SYNTAX_PATTERN") {
    const pattern = stringOf(record["pattern"], `${where}.pattern`, problem$)
    if (patternOf(pattern) === undefined) problem$.push(`${where}.pattern: ${JSON.stringify(pattern)} isn't a regular expression`)
    return { kind, pattern, count }
  }
  if (kind === "SAYS") {
    const says$ = strings("says$")
    says$.forEach((each, index) => { if (!KIND$__SAYS.includes(each as _Says_Element_)) problem$.push(`${where}.says$[${index}]: ${JSON.stringify(each)} is none of ${KIND$__SAYS.join(", ")}`) })
    return { kind, says$: says$ as [_Says_Element_, ...Array<_Says_Element_>], count }
  }
  if (kind === "SLOT") {
    const label = stringOf(record["label"], `${where}.label`, problem$)
    if (label.trim() === "") problem$.push(`${where}.label: empty`)
    return { kind, label, count }
  }
  if (kind === "SHARED") return { kind, label$: label$Of(record["label$"], `${where}.label$`, problem$), count }
  if (kind === "ATTRIBUTE") return { kind, axis: nameOf(record["axis"], `${where}.axis`, problem$), count }
  if (kind === "GROUP") return { kind, element$: element$Of(record["element$"], `${where}.element$`, 2, problem$), count }
  if (kind === "CHOICE") return { kind, option$: element$Of(record["option$"], `${where}.option$`, 2, problem$), count }
  problem$.push(`${where}.kind: ${JSON.stringify(kind)} is none of SYNTAX, SYNTAX_PATTERN, SAYS, SLOT, SHARED, ATTRIBUTE, GROUP, CHOICE`)
  return { kind: "SYNTAX", text$: [""], count: "ONE" }
}

// the labels of slots one node shares: two or more, each a name, none twice
function label$Of(value: unknown, where: string, problem$: Array<string>): [string, string, ...Array<string>] {
  const label$ = arrayOf(value, where, problem$).map((each, index) => stringOf(each, `${where}[${index}]`, problem$))
  label$.forEach((label, index) => {
    if (label.trim() === "") problem$.push(`${where}[${index}]: empty`)
    if (label$.indexOf(label) !== index) problem$.push(`${where}[${index}]: ${JSON.stringify(label)} twice`)
  })
  const [first, second, ...rest] = label$
  if (second === undefined) problem$.push(`${where}: ${label$.length === 0 ? "empty" : "one label"}, not two or more: one label is a slot's`)
  return [first ?? "", second ?? "", ...rest]
}

function recordOf(value: unknown, where: string, problem$: Array<string>): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>
  problem$.push(`${where}: missing, or not an object`)
  return {}
}

function stringOf(value: unknown, where: string, problem$: Array<string>): string {
  if (typeof value === "string") return value
  problem$.push(`${where}: missing, or not a string`)
  return ""
}

function arrayOf(value: unknown, where: string, problem$: Array<string>): Array<unknown> {
  if (Array.isArray(value)) return value
  problem$.push(`${where}: missing, or not an array`)
  return []
}
