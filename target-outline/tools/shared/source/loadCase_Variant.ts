import type {
  _Case_Variant_,
  _Node_Variant_,
  _Part_Variant_
} from "../../../languages/Case_Variant.ts"
import type {
  _Language_Case_,
  _SYNTAX_Part_,
  _Span_Token_
} from "../../../languages/Case_Tree.ts"
import type {
  _Description_Language_,
  _Proposal_Description_
} from "../../../languages/Variant_Tree.ts"
import {
  describedOf,
  entryProblem$Of,
  removalProblem$Of,
  tokenProblemOf,
  label$Of,
  recordOf,
  stringOf,
  arrayOf,
  LANGUAGE$,
  NOTHING_PROPOSED
} from "./loadCase_Tree.ts"
import { readingCountOf, cell$Of, notationOf, syntaxTextOf, type _Part_Fitted_, type _Cell_Reading_ } from "./template.ts"

export {
  loadCase_Variant,
  nodeOf__Variant,
  placedOf__Variant,
  type _Loaded_Variant_,
  type _Drawn_Variant_,
  type _Placed_Variant_,
  type _Placed_Part_
}

type _Loaded_Variant_ =
  | { kind: "UNPARSED", id: string, text: string, problem$: Array<string> }
  | { kind: "PARSED", id: string, text: string, problem$: Array<string>, case_Variant: _Case_Variant_ }

// what a variant case is drawn from: a case, or a sketch of one; and the
// entries of a description it brings of its own, a sketch's, held to and
// drawn in place of its language's, a case none
type _Drawn_Variant_ = Pick<_Case_Variant_, "language" | "snippet" | "node"> & {
  proposed: _Proposal_Description_
}

// a part where it lies: the part, the stretch of the snippet it covers and
// the text there
interface _Placed_Part_ {
  part: _Part_Variant_
  pointStart: number
  pointEnd: number
  text: string
}

// a variant case where it lies: its node's stretch of the snippet, from its
// first part to its last; its parts placed; the description it's read
// against; and the one reading of its parts against its variant's template,
// each element with the part it reads, none where they don't read one way
interface _Placed_Variant_ {
  variant: string
  pointStart: number
  pointEnd: number
  part$: Array<_Placed_Part_>
  description: _Description_Language_ | undefined
  cell$: Array<_Cell_Reading_> | undefined
}

type _Kind_Says_ = "NAME" | "REFERENCE" | "LITERAL" | "WORD"

const KIND$__SAYS: Array<_Kind_Says_> = [
  "NAME",
  "REFERENCE",
  "LITERAL",
  "WORD"
]

const FREEDOM$__SYNTAX: Array<_SYNTAX_Part_["freedom"]> = [
  "FIXED",
  "CHOSEN"
]

// a variant case read from its file: its shape checked, and then where its
// parts lie and how they read against its language's description. A case
// whose shape is wrong doesn't parse; one whose parts don't fit parses, its
// problems said
function loadCase_Variant({
  id,
  text
}: {
  id: string
  text: string
}): _Loaded_Variant_ {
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
  const case_Variant: _Case_Variant_ = {
    title: stringOf(record["title"], "title", problem$),
    description: stringOf(record["description"], "description", problem$),
    language: language as _Language_Case_,
    snippet: stringOf(record["snippet"], "snippet", problem$),
    node: nodeOf__Variant(record["node"], "node", problem$),
    note$: arrayOf(record["note$"], "note$", problem$).map((note, index) => stringOf(note, `note$[${index}]`, problem$))
  }
  if (problem$.length > 0) return { kind: "UNPARSED", id, text, problem$ }
  return { kind: "PARSED", id, text, problem$: placedOf__Variant({ ...case_Variant, proposed: NOTHING_PROPOSED }).problem$, case_Variant }
}

// a node's shape: its variant a name; its parts, one or more, each a token
// of its syntax, fixed or chosen, or a name, a reference, a literal or a
// word; or a child in a slot, its label and its variant names, shared by
// slots, its labels two or more and its variant a name, or an attribute,
// its axis and its option names; each with a
// span of two whole numbers, its first before the one after its last
function nodeOf__Variant(value: unknown, where: string, problem$: Array<string>): _Node_Variant_ {
  const record = recordOf(value, where, problem$)
  const variant = nameOf(record["variant"], `${where}.variant`, problem$)
  const part$ = arrayOf(record["part$"], `${where}.part$`, problem$).map((part, index): _Part_Variant_ => {
    const where_Part = `${where}.part$[${index}]`
    const recordPart = recordOf(part, where_Part, problem$)
    const kind = recordPart["kind"]
    const span = spanOf(recordPart["span"], `${where_Part}.span`, problem$)
    if (kind === "SLOT") return { kind, label: nameOf(recordPart["label"], `${where_Part}.label`, problem$), variant: nameOf(recordPart["variant"], `${where_Part}.variant`, problem$), span }
    if (kind === "SHARED") return { kind, label$: label$Of(recordPart["label$"], `${where_Part}.label$`, problem$), variant: nameOf(recordPart["variant"], `${where_Part}.variant`, problem$), span }
    if (kind === "ATTRIBUTE") return { kind, axis: nameOf(recordPart["axis"], `${where_Part}.axis`, problem$), option: nameOf(recordPart["option"], `${where_Part}.option`, problem$), span }
    if (KIND$__SAYS.includes(kind as _Kind_Says_)) {
      if ("freedom" in recordPart) problem$.push(`${where_Part}.freedom: a ${String(kind).toLowerCase()}'s follows from what it is, not said`)
      return { kind: kind as _Kind_Says_, span }
    }
    if (kind !== "SYNTAX") problem$.push(`${where_Part}.kind: ${JSON.stringify(kind)} is none of SYNTAX, ${KIND$__SAYS.join(", ")}, SLOT, SHARED, ATTRIBUTE`)
    const freedom = recordPart["freedom"]
    if (!FREEDOM$__SYNTAX.includes(freedom as _SYNTAX_Part_["freedom"])) problem$.push(`${where_Part}.freedom: ${JSON.stringify(freedom)} is none of a syntax token's, ${FREEDOM$__SYNTAX.join(", ")}`)
    return { kind: "SYNTAX", span, freedom: freedom as _SYNTAX_Part_["freedom"] }
  })
  const [first, ...rest] = part$
  if (first === undefined) {
    problem$.push(`${where}.part$: empty, not one part`)
    return { variant, part$: [{ kind: "SYNTAX", span: [0, 1], freedom: "FIXED" }] }
  }
  return { variant, part$: [first, ...rest] }
}

// where a variant case lies, and how it reads: each part inside the
// snippet, a token holding no whitespace, a child's text its own; the parts
// in order, none partly over another; every character of the node's
// stretch that isn't whitespace in one part, what's round it context; and
// the node held to the description, with the entries it brings: the
// entries held together; its variant one described; its parts reading
// against its template one way, a child by its label or axis; each syntax
// token's freedom what the template says; each attribute's option one of
// its axis's; each child's variant one described; each token said its
// kind's rule, where it has one
function placedOf__Variant(drawn: _Drawn_Variant_): { placed: _Placed_Variant_, problem$: Array<string> } {
  const point$ = [...drawn.snippet]
  const problem$: Array<string> = []
  const part$: Array<_Placed_Part_> = drawn.node.part$.map((part, at) => {
    const [pointStart, pointEnd] = part.span
    const text = point$.slice(pointStart, pointEnd).join("")
    if (pointEnd > point$.length) problem$.push(`node.part$[${at}]: [${pointStart}, ${pointEnd}] runs past the snippet's end, ${point$.length}`)
    else if (!isChild(part) && /\s/u.test(text)) problem$.push(`node.part$[${at}]: ${JSON.stringify(text)} holds whitespace`)
    return { part, pointStart, pointEnd, text }
  })
  part$.forEach((placed, at) => {
    const before = part$[at - 1]
    if (before !== undefined && placed.pointStart < before.pointEnd) problem$.push(`node.part$[${at}]: not after part ${at - 1}, out of order or partly over it`)
  })
  const pointStart = Math.min(...part$.map((placed) => placed.pointStart)), pointEnd = Math.max(...part$.map((placed) => placed.pointEnd))
  for (let point = pointStart; point < Math.min(pointEnd, point$.length); point++) {
    if (!/\s/u.test(point$[point]!) && !part$.some((placed) => point >= placed.pointStart && point < placed.pointEnd)) problem$.push(`point ${point}, ${JSON.stringify(point$[point])}, inside the node and in no part`)
  }
  const description = describedOf(drawn)
  const fitted$ = part$.map(({ part, text }): _Part_Fitted_ => part.kind === "SLOT" ? { kind: "SLOT", label: part.label }
    : part.kind === "SHARED" ? { kind: "SHARED", label$: part.label$ }
    : part.kind === "ATTRIBUTE" ? { kind: "ATTRIBUTE", axis: part.axis }
    : part.kind === "SYNTAX" ? { kind: "SYNTAX", text }
      : { kind: part.kind })
  const variant = description?.variant$.find((each) => each.variant === drawn.node.variant)
  if (description === undefined) problem$.push(`no description of ${drawn.language}'s variants`)
  else {
    problem$.push(...removalProblem$Of(drawn), ...entryProblem$Of(description))
    if (variant === undefined) problem$.push(`node: variant ${JSON.stringify(drawn.node.variant)} isn't one ${drawn.language}'s description has`)
  }
  if (variant !== undefined) {
    const reading = readingCountOf(variant.template, fitted$)
    if (reading !== 1) {
      const read = fitted$.map((part) => part.kind === "SYNTAX" ? JSON.stringify(part.text) : part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join("&") : part.kind === "ATTRIBUTE" ? `@${part.axis}` : `‹${part.kind.toLowerCase()}›`).join("  ")
      problem$.push(reading === 0
        ? `node: ${drawn.node.variant}'s parts, ${read}, don't fit its template, ${notationOf(variant.template)}`
        : `node: ${drawn.node.variant}'s parts, ${read}, read ${reading} ways against its template, ${notationOf(variant.template)}: its options don't part ways there`)
    }
    const text$ = syntaxTextOf(variant.template)
    part$.forEach(({ part, text }, at) => {
      if (part.kind !== "SYNTAX") return
      const freedom = text$.get(text)
      if (freedom !== undefined && freedom !== part.freedom) problem$.push(`node.part$[${at}]: ${JSON.stringify(text)} ${part.freedom.toLowerCase()}, where ${drawn.node.variant}'s template has it ${freedom.toLowerCase()}`)
    })
  }
  part$.forEach(({ part, text }, at) => {
    if (description === undefined || (part.kind !== "NAME" && part.kind !== "REFERENCE" && part.kind !== "LITERAL" && part.kind !== "WORD")) return
    const problem = tokenProblemOf(description, part.kind, text)
    if (problem !== "") problem$.push(`node.part$[${at}]: ${problem}`)
  })
  part$.forEach(({ part }, at) => {
    if ((part.kind === "SLOT" || part.kind === "SHARED") && description !== undefined && !description.variant$.some((each) => each.variant === part.variant)) problem$.push(`node.part$[${at}]: child ${part.variant} isn't a variant ${drawn.language}'s description has`)
  })
  part$.forEach(({ part }, at) => {
    if (part.kind !== "ATTRIBUTE" || description === undefined) return
    const axis = description.axis$.find((each) => each.axis === part.axis)
    if (axis === undefined) problem$.push(`node.part$[${at}]: attribute @${part.axis}, an axis ${drawn.language}'s description hasn't`)
    else if (!axis.option$.includes(part.option)) problem$.push(`node.part$[${at}]: attribute @${part.axis}'s option ${part.option}, none of its options, ${axis.option$.join(", ")}`)
  })
  return {
    placed: { variant: drawn.node.variant, pointStart, pointEnd, part$, description, cell$: variant === undefined ? undefined : cell$Of(variant.template, fitted$) },
    problem$
  }
}

// a part that's a child, by the text it covers: a slot's, slots' shared or
// an attribute's
function isChild(part: _Part_Variant_): part is Extract<_Part_Variant_, { kind: "SLOT" | "SHARED" | "ATTRIBUTE" }> {
  return part.kind === "SLOT" || part.kind === "SHARED" || part.kind === "ATTRIBUTE"
}

// a span: two whole numbers, its first before the one after its last
function spanOf(value: unknown, where: string, problem$: Array<string>): _Span_Token_ {
  const span = arrayOf(value, where, problem$)
  const [start, end] = span
  if (span.length !== 2 || !Number.isInteger(start) || !Number.isInteger(end) || (start as number) < 0 || (start as number) >= (end as number)) problem$.push(`${where}: ${JSON.stringify(value)} isn't [first, after last], whole numbers, first before after last`)
  return [Number(start), Number(end)]
}

// a name: a string, not empty
function nameOf(value: unknown, where: string, problem$: Array<string>): string {
  const name = stringOf(value, where, problem$)
  if (typeof value === "string" && name.trim() === "") problem$.push(`${where}: empty`)
  return name
}
