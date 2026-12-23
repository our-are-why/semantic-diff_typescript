// The structural diff between two trees: what of the original's taken out,
// and what of the proposal's put in, each a run of a node's parts, side by
// side (Case_Structural.ts). No language, name or meaning is looked at.
//
// - A node of the same kind in the same place is kept, and what's inside it
//   compared; the text of a token that changed in it is taken out and put in.
// - Which part is in whose place is the one that leaves the change deepest,
//   the most inside as it is (counterparts.ts). A part with no counterpart is
//   taken out or put in.
// - Whitespace isn't looked at: a change in it alone has no record yet.

import {
  type _Side_Structural_,
  type _Diff_Structural_,
  type _Path_Structural_
} from "./Case_Structural.ts"
import { type _Node_Tree_ } from "../../tree/Node.ts"
import { type _Part_Node_ } from "../../tree/Part.ts"
import { kept } from "../../tree/kept.ts"
import { counterparts, type _Item_ } from "./counterparts.ts"
import { across, type _Pair_ } from "./lineUp.ts"

export { diffOf }

interface _Both_<Thing> {
  original: Thing
  proposal: Thing
}

// a node ready to compare: its place in its tree, and its parts
interface _Side_Node_ {
  path: _Path_Structural_
  part$: Array<_Side_Part_>
}

// a part ready to compare: a number for what it is whole, one for its kind,
// the same in both trees for the same thing; what the writer says in it;
// whether it holds a node or is a token; and the parts inside it, a token's
// none
interface _Side_Part_ extends _Item_ {
  whole: number
  holds: _Holds_Part_
  part$: Array<_Side_Part_>
}

type _Holds_Part_ =
  | "NODE"
  | "TOKEN"

// a stretch of a node's parts, from one to before another
type _Stretch_ = [
  number,
  number
]

function diffOf(original: _Side_Structural_, proposal: _Side_Structural_): Array<_Diff_Structural_> {
  const number = numbering()
  return diffNodes({ original: sideOf(original, "original", number), proposal: sideOf(proposal, "proposal", number) })
}

// ----- two nodes of the same kind

// each part and its counterpart, and between those, what's out and in
function diffNodes(node$: _Both_<_Side_Node_>): Array<_Diff_Structural_> {
  const { original: { part$: one }, proposal: { part$: other } } = node$
  return across(counterparts(one, other), [one.length, other.length], {
    pair: (pair) => diffParts(node$, pair),
    gap: ([i, j], [iTo, jTo]) => outAndIn(node$, { original: [i, iTo], proposal: [j, jTo] })
  })
}

// two parts of the same kind: nothing where they're the same whole
function diffParts(node$: _Both_<_Side_Node_>, pair: _Pair_): Array<_Diff_Structural_> {
  const original = node$.original.part$[pair[0]]!, proposal = node$.proposal.part$[pair[1]]!
  return original.whole === proposal.whole ? [] : DIFFER__By_Holds[original.holds](node$, pair)
}

// two parts of the same kind that differ: what's inside where they hold
// nodes, else the token out and in
const DIFFER__By_Holds: Record<_Holds_Part_, (node$: _Both_<_Side_Node_>, pair: _Pair_) => Array<_Diff_Structural_>> = {
  NODE: ({ original, proposal }, [i, j]) => diffNodes({ original: insideOf(original, i), proposal: insideOf(proposal, j) }),
  TOKEN: (node$, [i, j]) => outAndIn(node$, { original: [i, i + 1], proposal: [j, j + 1] })
}

function insideOf({ path, part$ }: _Side_Node_, place: number): _Side_Node_ {
  return { path: [...path, place], part$: part$[place]!.part$ }
}

// a stretch taken out, where the original has any of it, and put in, where
// the proposal has
function outAndIn({ original, proposal }: _Both_<_Side_Node_>, stretch$: _Both_<_Stretch_>): Array<_Diff_Structural_> {
  return [
    ...runOf(stretch$.original).map((part) => ({ kind: "REMOVE" as const, run_original: { node: original.path, part }, place_proposal: { node: proposal.path, before: stretch$.proposal[0] } })),
    ...runOf(stretch$.proposal).map((part) => ({ kind: "INSERT" as const, place_original: { node: original.path, before: stretch$.original[0] }, run_proposal: { node: proposal.path, part } }))
  ]
}

// a stretch, or none where it has no parts
function runOf([from, to]: _Stretch_): Array<_Stretch_> {
  return to > from ? [[from, to]] : []
}

// ----- a tree ready to compare

type _Numbering_ = (said: string) => number

// a number for each different thing said, the same for the same
function numbering(): _Numbering_ {
  const number$ = new Map<string, number>()
  return (said) => kept(number$, said, () => number$.size)
}

function sideOf({ snippet, tree }: _Side_Structural_, side: string, number: _Numbering_): _Side_Node_ {
  const character$ = [...snippet]
  const reading: _Siding_ = { number, textOf: ([from, to]) => character$.slice(from, to).join(""), delimiter: number(`a delimiter of the ${side}`) }
  return { path: [], part$: tree.part$.map((part) => sided(reading, part)) }
}

// what a side's parts are made ready by: a number for each different thing,
// the text of a span, and the thing a delimiter of this side is
interface _Siding_ {
  number: _Numbering_
  textOf: (span: [number, number]) => string
  delimiter: number
}

const SIDED__By_Kind: { [Kind in _Part_Node_["kind"]]: (siding: _Siding_, part: Extract<_Part_Node_, { kind: Kind }>) => _Side_Part_ } = {
  SYNTAX: ({ number, textOf, delimiter }, { span, freedom }) => {
    const whole = number(`syntax ${textOf(span)}`)
    return { whole, thing: delimiter, kind: { FIXED: whole, CHOSEN: number("syntax, chosen") }[freedom], said$: () => [], holds: "TOKEN", part$: [] }
  },
  CONTENT: ({ number, textOf }, { span }) => {
    const whole = number(`content ${textOf(span)}`)
    return { whole, thing: whole, kind: number("content"), said$: () => [whole], holds: "TOKEN", part$: [] }
  },
  SLOT: (siding, { label, node }) => holding(siding, `slot ${label}`, node),
  SHARED: (siding, { label$, node }) => holding(siding, `shared ${label$.join(" ")}`, node),
  ATTRIBUTE: (siding, { axis, node }) => holding(siding, `attribute ${axis}`, node)
}

function holding(siding: _Siding_, holder: string, node: _Node_Tree_): _Side_Part_ {
  const part$ = node.part$.map((part) => sided(siding, part)), kind = `${holder} ${node.variant}`
  const whole = siding.number(`${kind}: ${part$.map((part) => part.whole).join(" ")}`)
  return { whole, thing: whole, kind: siding.number(kind), said$: () => part$.flatMap(({ said$ }) => said$()), holds: "NODE", part$ }
}

function sided<Kind extends _Part_Node_["kind"]>(siding: _Siding_, part: Extract<_Part_Node_, { kind: Kind }>): _Side_Part_ {
  return SIDED__By_Kind[part.kind](siding, part)
}
