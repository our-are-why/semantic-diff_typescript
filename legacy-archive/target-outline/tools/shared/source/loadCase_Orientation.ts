// An orientation case read from its file and checked: its shape, that each
// tree holds all its snippet's text, and that its matches are of nodes there
// are, one with one. And what follows from it, each node and token still
// here, new or gone.

import { LANGUAGE$ } from "./loadCase_Tree.ts"
import type { _Node_Tree_ } from "../../../../../tree/Node.ts"
import type { _Part_Node_ } from "../../../../../tree/Part.ts"
import type {
  _Case_Orientation_,
  _Match_Orientation_,
  _Path_Orientation_,
  _Side_Orientation_
} from "../../../../../legacy-archive-orientation/orientation/Case_Orientation.ts"

export {
  loadCase_Orientation,
  sideOf__Orientation,
  match$Of,
  problem$Of__Orientation,
  orientedOf,
  type _Drawn_Orientation_,
  type _Loaded_Orientation_,
  type _Which_Orientation_,
  type _State_Oriented_,
  type _Node_Oriented_,
  type _Part_Oriented_
}

type _Drawn_Orientation_ = Pick<_Case_Orientation_, "original" | "proposal" | "match$">

type _Loaded_Orientation_ =
  | { kind: "UNPARSED", id: string, text: string, problem$: Array<string> }
  | { kind: "PARSED", id: string, text: string, case_Orientation: _Case_Orientation_, problem$: Array<string> }

type _Which_Orientation_ =
  | "original"
  | "proposal"

type _State_Oriented_ =
  | "STILL_HERE"
  | "NEW"
  | "GONE"

// a node as it's drawn: a number its match has too, and none where it's new or
// gone; what it's pointed at by, the same as its match's; whether it's still
// here but not where the nodes round it are; and its parts
interface _Node_Oriented_ {
  tag: string
  index: number
  state: _State_Oriented_
  isElsewhere: boolean
  field: string
  variant: string
  span: [number, number]
  part$: Array<_Part_Oriented_>
}

type _Part_Oriented_ =
  | { kind: "TOKEN", text: string, span: [number, number], state: _State_Oriented_ }
  | { kind: "NODE", node: _Node_Oriented_ }

// ----- read

function loadCase_Orientation({ id, text }: { id: string, text: string }): _Loaded_Orientation_ {
  const problem$: Array<string> = []
  const value = jsonOf(text, problem$)
  const word = (name: string) => {
    if (typeof value[name] !== "string") problem$.push(`${name}: missing, or not a string`)
    return String(value[name])
  }
  if (!Array.isArray(value["note$"])) problem$.push("note$: missing, or not an array")
  if (!LANGUAGE$.includes(value["language"] as never)) problem$.push(`language: ${JSON.stringify(value["language"])} is none of ${LANGUAGE$.join(", ")}`)
  const case_Orientation: _Case_Orientation_ = {
    title: word("title"),
    description: word("description"),
    language: value["language"] as _Case_Orientation_["language"],
    original: sideOf__Orientation(value["original"], "original", problem$),
    proposal: sideOf__Orientation(value["proposal"], "proposal", problem$),
    match$: match$Of(value["match$"], "match$", problem$),
    note$: Array.isArray(value["note$"]) ? value["note$"].map(String) : []
  }
  return problem$.length > 0 ? { kind: "UNPARSED", id, text, problem$ } : { kind: "PARSED", id, text, case_Orientation, problem$: problem$Of__Orientation(case_Orientation) }
}

function jsonOf(text: string, problem$: Array<string>): Record<string, unknown> {
  try {
    return recordOf(JSON.parse(text), "the case", problem$)
  } catch (error) {
    problem$.push(`not JSON: ${String(error)}`)
    return {}
  }
}

function recordOf(value: unknown, where: string, problem$: Array<string>): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>
  problem$.push(`${where}: missing, or not an object`)
  return {}
}

const NO_NODE: _Node_Tree_ = { variant: "", part$: [{ kind: "SYNTAX", span: [0, 1], freedom: "FIXED" }] }

function sideOf__Orientation(value: unknown, where: string, problem$: Array<string>): _Side_Orientation_ {
  const side = recordOf(value, where, problem$)
  if (typeof side["snippet"] !== "string") problem$.push(`${where}.snippet: missing, or not a string`)
  const before = problem$.length
  problem$.push(...wrongIn(side["tree"], `${where}.tree`))
  return { snippet: String(side["snippet"]), tree: problem$.length > before ? NO_NODE : side["tree"] as _Node_Tree_ }
}

// what isn't a node's shape in a value, all the way down
function wrongIn(value: unknown, where: string): Array<string> {
  const problem$: Array<string> = [], node = recordOf(value, where, problem$)
  if (problem$.length > 0) return problem$
  const part$ = node["part$"]
  if (typeof node["variant"] !== "string") return [`${where}.variant: missing, or not a string`]
  if (!Array.isArray(part$) || part$.length === 0) return [`${where}.part$: missing, or empty`]
  return part$.flatMap((part, at) => {
    const wrong = WRONG__By_Kind[(part as _Part_Node_ | null)?.kind as _Part_Node_["kind"]]
    return wrong === undefined ? [`${where}.part$[${at}].kind: none of ${Object.keys(WRONG__By_Kind).join(", ")}`] : wrong(part, `${where}.part$[${at}]`)
  })
}

const WRONG__By_Kind: Record<_Part_Node_["kind"], (part: Record<string, unknown>, where: string) => Array<string>> = {
  SYNTAX: wrongToken,
  CONTENT: wrongToken,
  SLOT: (part, where) => [...(typeof part["label"] === "string" ? [] : [`${where}.label: missing`]), ...wrongIn(part["node"], `${where}.node`)],
  SHARED: (part, where) => [...(Array.isArray(part["label$"]) ? [] : [`${where}.label$: missing`]), ...wrongIn(part["node"], `${where}.node`)],
  ATTRIBUTE: (part, where) => [...(typeof part["axis"] === "string" ? [] : [`${where}.axis: missing`]), ...wrongIn(part["node"], `${where}.node`)]
}

function wrongToken({ span }: Record<string, unknown>, where: string): Array<string> {
  return Array.isArray(span) && span.length === 2 && span.every(Number.isInteger) && span[0] >= 0 && span[0] < span[1] ? [] : [`${where}.span: not a span`]
}

function match$Of(value: unknown, where: string, problem$: Array<string>): Array<_Match_Orientation_> {
  if (!Array.isArray(value)) {
    problem$.push(`${where}: missing, or not an array`)
    return []
  }
  return value.flatMap((match: Record<string, unknown> | null, index) => {
    const wrong$ = WHICH$.filter((which) => !isPath(match?.[which]))
    problem$.push(...wrong$.map((which) => `${where}[${index}].${which}: not a path`))
    return wrong$.length > 0 ? [] : [match as unknown as _Match_Orientation_]
  })
}

const WHICH$: Array<_Which_Orientation_> = ["original", "proposal"]

function isPath(value: unknown): value is _Path_Orientation_ {
  return Array.isArray(value) && value.every((each) => Number.isInteger(each) && each >= 0)
}

// ----- checked

// what's wrong in a case that parses: text in no token of its tree, a token
// past the snippet's end or before the one before it; a match of a node there
// isn't, or of one matched already
function problem$Of__Orientation({ original, proposal, match$ }: _Drawn_Orientation_): Array<string> {
  const side$ = { original, proposal }
  return WHICH$.flatMap((which) => {
    const { snippet, tree } = side$[which], point$ = [...snippet], span$ = token$Of(tree), path$ = match$.map((match) => match[which])
    return [
      ...span$.filter(([from, to], at) => to > point$.length || from < (span$[at - 1]?.[1] ?? 0)).map((span) => `${which} ${span.join(" to ")}: past the snippet's end, or not after the token before it`),
      ...point$.flatMap((point, at) => point.trim() !== "" && !span$.some(([from, to]) => at >= from && at < to) ? [`${which} ${at}, ${JSON.stringify(point)}: in no token`] : []),
      ...path$.filter((path) => nodeAt(tree, path) === undefined).map((path) => `${which} [${path.join(", ")}]: no node there`),
      ...path$.filter((path, at) => path$.findIndex((other) => other.join() === path.join()) !== at).map((path) => `${which} [${path.join(", ")}]: matched twice`)
    ]
  })
}

function token$Of(node: _Node_Tree_): Array<[number, number]> {
  return node.part$.flatMap((part) => "node" in part ? token$Of(part.node) : [part.span])
}

function nodeAt(tree: _Node_Tree_, path: _Path_Orientation_): _Node_Tree_ | undefined {
  return path.reduce<_Node_Tree_ | undefined>((node, at) => {
    const part = node?.part$[at]
    return part !== undefined && "node" in part ? part.node : undefined
  }, tree)
}

// ----- what follows

const UNMATCHED__By_Which: Record<_Which_Orientation_, _State_Oriented_> = { original: "GONE", proposal: "NEW" }
const OTHER__By_Which: Record<_Which_Orientation_, _Which_Orientation_> = { original: "proposal", proposal: "original" }

type _Holder_Part_ = Extract<_Part_Node_, { node: _Node_Tree_ }>

const FIELD__By_Kind: { [Kind in _Holder_Part_["kind"]]: (part: Extract<_Holder_Part_, { kind: Kind }>) => string } = {
  SLOT: ({ label }) => label,
  SHARED: ({ label$ }) => label$.join(" & "),
  ATTRIBUTE: ({ axis }) => axis
}

function fieldOf<Kind extends _Holder_Part_["kind"]>(part: Extract<_Holder_Part_, { kind: Kind }>): string {
  return FIELD__By_Kind[part.kind](part)
}

// each side's tree, every node and token in it still here, new or gone
function orientedOf(drawn: _Drawn_Orientation_): Record<_Which_Orientation_, _Node_Oriented_> {
  // the matches in the order the original has them, each one's number
  const match$ = [...drawn.match$].sort((one, other) => before(one.original, other.original))
  const orient = (which: _Which_Orientation_): _Node_Oriented_ => {
    const other = OTHER__By_Which[which], point$ = [...drawn[which].snippet], other$ = [...drawn[other].snippet]
    const at$ = new Map(match$.map((match, index) => [match[which].join(), index]))
    let unmatched = match$.length + (which === "original" ? 0 : 10_000)
    const oriented = (node: _Node_Tree_, path: _Path_Orientation_, field: string): _Node_Oriented_ => {
      const index = at$.get(path.join()), match = index === undefined ? undefined : match$[index], twin = match === undefined ? undefined : nodeAt(drawn[other].tree, match[other])
      // the texts of its match's own tokens, each taken by one of its own
      const left = (twin?.part$ ?? []).flatMap((part) => "node" in part ? [] : [textIn(other$, part.span)])
      const own = index ?? unmatched++
      return {
        tag: match === undefined ? "" : String(own + 1),
        index: own,
        state: match === undefined ? UNMATCHED__By_Which[which] : "STILL_HERE",
        isElsewhere: match !== undefined && isElsewhere(match$, match),
        field,
        variant: node.variant,
        span: [token$Of(node)[0]![0], token$Of(node).at(-1)![1]],
        part$: node.part$.map((part, at): _Part_Oriented_ => {
          if ("node" in part) return { kind: "NODE", node: oriented(part.node, [...path, at], fieldOf(part)) }
          const text = textIn(point$, part.span), found = left.indexOf(text)
          if (found >= 0) left.splice(found, 1)
          return { kind: "TOKEN", text, span: part.span, state: found >= 0 ? "STILL_HERE" : UNMATCHED__By_Which[which] }
        })
      }
    }
    return oriented(drawn[which].tree, [], "")
  }
  return { original: orient("original"), proposal: orient("proposal") }
}

function textIn(point$: Array<string>, [from, to]: [number, number]): string {
  return point$.slice(from, to).join("")
}

// two paths in the order their nodes come, one holding another first
function before(one: _Path_Orientation_, other: _Path_Orientation_): number {
  const at = one.findIndex((part, index) => part !== other[index])
  return at < 0 ? one.length - other.length : one[at]! - (other[at] ?? -1)
}

// whether a node still here isn't where the nodes round it are: what holds it
// isn't matched with what holds its match, or one beside it is on its other
// side now
function isElsewhere(match$: Array<_Match_Orientation_>, { original, proposal }: _Match_Orientation_): boolean {
  if (original.length === 0 && proposal.length === 0) return false
  const holds = (holder: _Match_Orientation_) => holder.original.join() === original.slice(0, -1).join() && holder.proposal.join() === proposal.slice(0, -1).join()
  const beside$ = match$.filter((each) => each.original.length === original.length && each.proposal.length === proposal.length && each.original.slice(0, -1).join() === original.slice(0, -1).join() && each.proposal.slice(0, -1).join() === proposal.slice(0, -1).join())
  return !match$.some(holds) || beside$.some((each) => Math.sign(each.original.at(-1)! - original.at(-1)!) !== Math.sign(each.proposal.at(-1)! - proposal.at(-1)!))
}
