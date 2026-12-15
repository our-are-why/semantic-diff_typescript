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
  _Variant_Description_,
  _Element_Template_,
  _Count_Element_,
  _Says_Element_
} from "../../../languages/Variant_Tree.ts"
import { readingCountOf, notationOf, syntaxTextOf, type _Part_Fitted_ } from "./template.ts"
import { DESCRIPTION__TYPESCRIPT } from "../../../languages/typescript/Variants_TypeScript.ts"
import { DESCRIPTION__MARKDOWN } from "../../../languages/markdown/Variants_Markdown.ts"
import { DESCRIPTION__TEXT } from "../../../languages/text/Variants_Text.ts"

export {
  loadCase_Tree,
  descriptionOf,
  describedOf,
  nodeOf,
  template$Of,
  placedOf,
  holdsNode,
  labelLineOf,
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

// what a tree is drawn from: a case, or a sketch of one; and the templates
// it brings of its own, a sketch's of a variant it proposes, held to and
// drawn in place of its language's, a case none
type _Drawn_Tree_ = Pick<_Case_Tree_, "language" | "snippet" | "tree"> & {
  template$: Array<_Variant_Description_>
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
// label, or the slots it shares, by theirs, the root none; its variant; its
// parts in order, a token of its syntax or its text, or a node in a slot or
// shared by slots; and its span, from its first part to its last, and the
// text there
interface _Placed_Node_ {
  index: number
  depth: number
  place: { kind: "ROOT" } | { kind: "SLOT", label: string } | { kind: "SHARED", label$: ReadonlyArray<string> }
  variant: string
  part$: Array<
    | { kind: _Kind_Token_, token: _Placed_Token_ }
    | { kind: "SLOT", label: string, node: _Placed_Node_ }
    | { kind: "SHARED", label$: ReadonlyArray<string>, node: _Placed_Node_ }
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
type _Kind_Token_ = Exclude<_Part_Node_["kind"], "SLOT" | "SHARED">

// a part holding a node: a slot's, or slots' shared
function holdsNode<__Part__ extends { kind: string }>(part: __Part__): part is Extract<__Part__, { kind: "SLOT" | "SHARED" }> {
  return part.kind === "SLOT" || part.kind === "SHARED"
}

// the label a node's place has, or its labels joined, the root none
function labelLineOf(place: _Placed_Node_["place"], join: string): string {
  return place.kind === "SLOT" ? place.label : place.kind === "SHARED" ? place.label$.join(join) : ""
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
  return { kind: "PARSED", id, text, problem$: placedOf({ ...case_Tree, template$: [] }).problem$, case_Tree }
}

// a node's shape: its variant a name; its parts, one or more, each a token
// of its syntax, fixed or chosen, or a name, a reference, a literal or a
// word, each a span of two whole numbers, its first before the one after its
// last; or a node in a slot, its label a name; or a node shared by slots,
// its labels two or more, each a name, none twice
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
    if (kind !== "SYNTAX" && !KIND$__SAYS.includes(kind as Exclude<_Kind_Token_, "SYNTAX">)) problem$.push(`${where_Part}.kind: ${JSON.stringify(kind)} is none of SYNTAX, ${KIND$__SAYS.join(", ")}, SLOT, SHARED`)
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

// a tree held to its language's description, with the templates it brings
// in place of its language's: each node's variant one it describes; each
// node's parts reading against its variant's template one way, no more,
// each part as the template reads it, a syntax token by its text; and each
// syntax token's
// freedom what the template says, chosen where its element allows several
// texts, fixed where one
function describedProblem$Of(drawn: _Drawn_Tree_): Array<string> {
  const description = describedOf(drawn)
  if (description === undefined) return [`no description of ${drawn.language}'s variants`]
  const point$ = [...drawn.snippet]
  const problem$: Array<string> = []
  const check = (node: _Node_Tree_, where: string) => {
    const variant = description.variant$.find((each) => each.variant === node.variant)
    if (variant === undefined) problem$.push(`${where}: variant ${JSON.stringify(node.variant)} isn't one ${drawn.language}'s description has`)
    const fitted$ = node.part$.map((part): _Part_Fitted_ => part.kind === "SLOT" ? { kind: "SLOT", label: part.label }
      : part.kind === "SHARED" ? { kind: "SHARED", label$: part.label$ }
      : part.kind === "SYNTAX" ? { kind: "SYNTAX", text: point$.slice(part.span[0], part.span[1]).join("") }
        : { kind: part.kind })
    const reading = variant === undefined ? 1 : readingCountOf(variant.template, fitted$)
    if (variant !== undefined && reading !== 1) {
      const read = fitted$.map((part) => part.kind === "SYNTAX" ? JSON.stringify(part.text) : part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join("&") : `‹${part.kind.toLowerCase()}›`).join("  ")
      problem$.push(reading === 0
        ? `${where}: ${node.variant}'s parts, ${read}, don't fit its template, ${notationOf(variant.template)}`
        : `${where}: ${node.variant}'s parts, ${read}, read ${reading} ways against its template, ${notationOf(variant.template)}: its options don't part ways there`)
    }
    if (variant !== undefined) {
      const text$ = syntaxTextOf(variant.template)
      node.part$.forEach((part, at) => {
        if (part.kind !== "SYNTAX") return
        const text = point$.slice(part.span[0], part.span[1]).join("")
        const freedom = text$.get(text)
        if (freedom !== undefined && freedom !== part.freedom) problem$.push(`${where}.part$[${at}]: ${JSON.stringify(text)} ${part.freedom.toLowerCase()}, where ${node.variant}'s template has it ${freedom.toLowerCase()}`)
      })
    }
    node.part$.forEach((part, at) => {
      if (holdsNode(part)) check(part.node, `${where}.part$[${at}].node`)
    })
  }
  check(drawn.tree, "tree")
  return problem$
}

// a language's description of its variants
function descriptionOf(language: _Language_Case_): _Description_Language_ | undefined {
  return DESCRIPTION$.find((each) => each.language$.includes(language))
}

// the description a drawing's held to: its language's, each template it
// brings in place of its language's of that variant, or beside them
function describedOf(drawn: _Drawn_Tree_): _Description_Language_ | undefined {
  const description = descriptionOf(drawn.language)
  if (description === undefined) return undefined
  const brought = new Set(drawn.template$.map((each) => each.variant))
  return { language$: description.language$, variant$: [...description.variant$.filter((each) => !brought.has(each.variant)), ...drawn.template$] }
}

const COUNT$: Array<_Count_Element_> = [
  "ONE",
  "ZERO_OR_ONE",
  "ZERO_OR_MORE",
  "ONE_OR_MORE"
]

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
  if (kind === "GROUP") return { kind, element$: element$Of(record["element$"], `${where}.element$`, 2, problem$), count }
  if (kind === "CHOICE") return { kind, option$: element$Of(record["option$"], `${where}.option$`, 2, problem$), count }
  problem$.push(`${where}.kind: ${JSON.stringify(kind)} is none of SYNTAX, SAYS, SLOT, SHARED, GROUP, CHOICE`)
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
