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
import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Part_Node_ } from "../tree/Part.ts"
import { kept } from "../tree/kept.ts"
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
// the same in both trees for the same thing; whether it's a delimiter, a
// token that's the language's, (, or a comma; what the writer says in it;
// and, where it holds a node, that node
interface _Side_Part_ extends _Item_ {
  inside: _Inside_Part_
}

type _Inside_Part_ =
  | { kind: "TEXT" }
  | { kind: "NODE", node: _Side_Node_ }

// a stretch of a node's parts, from one to before another
type _Stretch_ = [
  number,
  number
]

function diffOf(original: _Side_Structural_, proposal: _Side_Structural_): Array<_Diff_Structural_> {
  const number = numbering()
  return diffNodes({ original: sideOf(original, number), proposal: sideOf(proposal, number) })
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

// two parts of the same kind: nothing where they're the same whole, what's
// inside where they hold nodes, else the token out and in
function diffParts(node$: _Both_<_Side_Node_>, [i, j]: _Pair_): Array<_Diff_Structural_> {
  const original = node$.original.part$[i]!, proposal = node$.proposal.part$[j]!
  return original.whole === proposal.whole ? []
    : original.inside.kind === "NODE" && proposal.inside.kind === "NODE" ? diffNodes({ original: original.inside.node, proposal: proposal.inside.node })
    : outAndIn(node$, { original: [i, i + 1], proposal: [j, j + 1] })
}

// a stretch taken out, where the original has any of it, and put in, where
// the proposal has
function outAndIn(node$: _Both_<_Side_Node_>, { original, proposal }: _Both_<_Stretch_>): Array<_Diff_Structural_> {
  return [
    ...(original[1] > original[0] ? [{ kind: "REMOVE" as const, run_original: { node: node$.original.path, part: original }, place_proposal: { node: node$.proposal.path, before: proposal[0] } }] : []),
    ...(proposal[1] > proposal[0] ? [{ kind: "INSERT" as const, place_original: { node: node$.original.path, before: original[0] }, run_proposal: { node: node$.proposal.path, part: proposal } }] : [])
  ]
}

// ----- a tree ready to compare

type _Numbering_ = (said: string) => number

// a number for each different thing said, the same for the same
function numbering(): _Numbering_ {
  const number$ = new Map<string, number>()
  return (said) => kept(number$, said, () => number$.size)
}

function sideOf({ snippet, tree }: _Side_Structural_, number: _Numbering_): _Side_Node_ {
  const character$ = [...snippet]
  const textOf = (from: number, to: number) => character$.slice(from, to).join("")
  const part = (node: _Node_Tree_, path: _Path_Structural_): Array<_Side_Part_> => node.part$.map((each, place) => sided(each, number, textOf, (held) => ({ path: [...path, place], part$: part(held, [...path, place]) })))
  return { path: [], part$: part(tree, []) }
}

type _Sided_ = { [Kind in _Part_Node_["kind"]]: (part: Extract<_Part_Node_, { kind: Kind }>, number: _Numbering_, textOf: (from: number, to: number) => string, node: (held: _Node_Tree_) => _Side_Node_) => _Side_Part_ }

const SIDED__By_Kind: _Sided_ = {
  SYNTAX: (part, number, textOf) => {
    const text = textOf(...part.span), whole = number(`syntax ${text}`)
    return { whole, kind: { FIXED: whole, CHOSEN: number("syntax, chosen") }[part.freedom], delimiter: true, said$: () => [], inside: { kind: "TEXT" } }
  },
  CONTENT: (part, number, textOf) => {
    const whole = number(`content ${textOf(...part.span)}`)
    return { whole, kind: number("content"), delimiter: false, said$: () => [whole], inside: { kind: "TEXT" } }
  },
  SLOT: (part, number, _textOf, node) => holding(`slot ${part.label}`, part.node, number, node),
  SHARED: (part, number, _textOf, node) => holding(`shared ${part.label$.join(" ")}`, part.node, number, node),
  ATTRIBUTE: (part, number, _textOf, node) => holding(`attribute ${part.axis}`, part.node, number, node)
}

function holding(holder: string, held: _Node_Tree_, number: _Numbering_, sidedNode: (held: _Node_Tree_) => _Side_Node_): _Side_Part_ {
  const node = sidedNode(held), kind = `${holder} ${held.variant}`
  return { whole: number(`${kind}: ${node.part$.map(({ whole }) => whole).join(" ")}`), kind: number(kind), delimiter: false, said$: () => node.part$.flatMap(({ said$ }) => said$()), inside: { kind: "NODE", node } }
}

function sided<Kind extends _Part_Node_["kind"]>(part: Extract<_Part_Node_, { kind: Kind }>, number: _Numbering_, textOf: (from: number, to: number) => string, node: (held: _Node_Tree_) => _Side_Node_): _Side_Part_ {
  return SIDED__By_Kind[part.kind](part, number, textOf, node)
}
