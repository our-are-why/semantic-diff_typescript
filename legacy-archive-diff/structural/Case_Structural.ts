// A structural case: two snippets in one language, an original and its
// proposal, each read as its tree; and the structural diff between them.
//
// - The diff is runs of parts taken out and runs put in, over the trees, not
//   the text: a node of the same kind in the same place kept, the text
//   changed inside it taken out and put in (notes/STRUCTURAL.md, the rules).
//   What no record takes is the same before and after.
// - Each record names a spot on both sides, so it's drawn on both snippets.
// - A change in whitespace alone has no record yet: none of the settled
//   cases has one, and how it's drawn is for a round to settle.

import { type _Node_Tree_ } from "../../tree/Node.ts"

export {
  type _Case_Structural_,
  type _Language_Case_,
  type _Side_Structural_,
  type _Diff_Structural_,
  type _REMOVE_Structural_,
  type _INSERT_Structural_,
  type _Run_Structural_,
  type _Place_Structural_,
  type _Path_Structural_
}

// a case: a few words; what changed, in a line; the language; both sides;
// the diff; and the user's words, where the verdict isn't self-evident
interface _Case_Structural_ {
  title: string
  description: string
  language: _Language_Case_
  original: _Side_Structural_
  proposal: _Side_Structural_
  diff$: Array<_Diff_Structural_>
  note$: Array<string>
}

type _Language_Case_ =
  | "TYPESCRIPT"
  | "JAVASCRIPT"

// a snippet and the tree it's read as
interface _Side_Structural_ {
  snippet: string
  tree: _Node_Tree_
}

// a record of the diff: a run taken out, or a run put in
type _Diff_Structural_ =
  | _REMOVE_Structural_
  | _INSERT_Structural_

// a run of the original taken out, and where that falls in the proposal
interface _REMOVE_Structural_ {
  kind: "REMOVE"
  run_original: _Run_Structural_
  place_proposal: _Place_Structural_
}

// a run of the proposal put in, and where that falls in the original
interface _INSERT_Structural_ {
  kind: "INSERT"
  place_original: _Place_Structural_
  run_proposal: _Run_Structural_
}

// one or more of a node's parts, side by side: the node, by its path, and
// the index of its first part taken and of the one after its last
interface _Run_Structural_ {
  node: _Path_Structural_
  part: [
    number,
    number
  ]
}

// a place among a node's parts: the node, by its path, and the index of the
// part it's before, or the count of its parts, after its last
interface _Place_Structural_ {
  node: _Path_Structural_
  before: number
}

// where a node is in its tree: the index of each part taken, from the root
// down, the root itself none
type _Path_Structural_ = Array<number>
