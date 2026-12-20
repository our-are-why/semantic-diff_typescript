// A tree diff case: two snippets in one language, an original and its
// proposal, each read as its tree; and the diffs between them, of the kinds
// the diff target has, each over the trees instead of the text: where a
// snippet diff boxes a stretch of text, a tree diff takes a run of a node's
// parts; where it notches a point, a place between two parts. What no diff
// takes is the same before and after. Shared by every language, as the
// trees are. The respaces aren't here: whitespace has no place in a tree yet.
//
// Two layers, each a target of its own. The facts: what two trees show,
// paired only on facts of the trees, in place, a slot's items aligned in
// order; anything else taken out or put in. The informed, on the facts:
// pairs across places, moves, copies, swaps, wraps, and a node replace's
// kept pieces that moved, each with the changes inside it; every informed
// record reducing to facts, regrouping them, never inventing a change nor
// hiding one. A facts case holds the facts' kinds only; read as an
// informed one, it leaves the facts as they are.

import type {
  _Language_Case_,
  _Node_Tree_
} from "../languages/Case_Tree.ts"

export {
  type _Case_TreeDiff_,
  type _Layer_TreeDiff_,
  type _Diff_Facts_TreeDiff_,
  type _Kind_Facts_TreeDiff_,
  type _NODE_REPLACE_Facts_TreeDiff_,
  type _PAIR_Facts_TreeDiff_,
  type _Replace_Facts_TreeDiff_,
  type _Driver_Facts_TreeDiff_,
  type _Side_TreeDiff_,
  type _Diff_TreeDiff_,
  type _Kind_TreeDiff_,
  type _REPLACE_TreeDiff_,
  type _MOVE_TreeDiff_,
  type _SWAP_TreeDiff_,
  type _COPY_TreeDiff_,
  type _INSERT_TreeDiff_,
  type _REMOVE_TreeDiff_,
  type _WRAP_TreeDiff_,
  type _UNWRAP_TreeDiff_,
  type _REWRAP_TreeDiff_,
  type _TOKEN_REPLACE_TreeDiff_,
  type _NODE_REPLACE_TreeDiff_,
  type _PAIR_TreeDiff_,
  type _Replace_TreeDiff_,
  type _Half_Pair_TreeDiff_,
  type _Driver_TreeDiff_,
  type _Map_TreeDiff_,
  type _Run_TreeDiff_,
  type _Place_TreeDiff_,
  type _Path_TreeDiff_
}

interface _Case_TreeDiff_ {
  title: string
  description: string
  language: _Language_Case_
  original: _Side_TreeDiff_
  proposal: _Side_TreeDiff_
  diff$: Array<_Diff_TreeDiff_>
  note$: Array<string>
}

// which of the two a target's cases are read at
type _Layer_TreeDiff_ =
  | "FACTS"
  | "INFORMED"

// a snippet and the tree it's read as, as a tree case has them
interface _Side_TreeDiff_ {
  snippet: string
  tree: _Node_Tree_
}

type _Diff_TreeDiff_ =
  | _REPLACE_TreeDiff_
  | _MOVE_TreeDiff_
  | _SWAP_TreeDiff_
  | _COPY_TreeDiff_
  | _INSERT_TreeDiff_
  | _REMOVE_TreeDiff_
  | _WRAP_TreeDiff_
  | _UNWRAP_TreeDiff_
  | _REWRAP_TreeDiff_
  | _TOKEN_REPLACE_TreeDiff_
  | _NODE_REPLACE_TreeDiff_
  | _PAIR_TreeDiff_

type _Kind_TreeDiff_ = _Diff_TreeDiff_["kind"]

// a diff as the facts have it: tokens or a node replaced in place, a run put
// in or taken out, a pair of replaces; every kind of the informed layer's
// besides, an informed case's, which takes them all
type _Diff_Facts_TreeDiff_ =
  | _TOKEN_REPLACE_TreeDiff_
  | _NODE_REPLACE_Facts_TreeDiff_
  | _INSERT_TreeDiff_
  | _REMOVE_TreeDiff_
  | _PAIR_Facts_TreeDiff_

type _Kind_Facts_TreeDiff_ = _Diff_Facts_TreeDiff_["kind"]

// a node replaced, as the facts have it: what drove it, the changes on its
// own parts lined up by the two templates; its kept pieces that moved the
// informed layer's
interface _NODE_REPLACE_Facts_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "NODE_REPLACE"
  driver$: Array<_Driver_Facts_TreeDiff_>
}
// two replaces that can't happen apart, both of one kind
interface _PAIR_Facts_TreeDiff_ {
  kind: "PAIR"
  pair: [
    _Replace_Facts_TreeDiff_,
    _Replace_Facts_TreeDiff_
  ]
}
type _Replace_Facts_TreeDiff_ =
  | _TOKEN_REPLACE_TreeDiff_
  | _NODE_REPLACE_Facts_TreeDiff_
type _Driver_Facts_TreeDiff_ =
  | _TOKEN_REPLACE_TreeDiff_
  | _NODE_REPLACE_Facts_TreeDiff_
  | _INSERT_TreeDiff_
  | _REMOVE_TreeDiff_
  | _PAIR_Facts_TreeDiff_

// a run of the original written as a run of the proposal in its place
interface _REPLACE_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "REPLACE"
}

// a run of the original, the same in the proposal, somewhere else
interface _MOVE_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "MOVE"
}

// two runs, each now where the other was
interface _SWAP_TreeDiff_ {
  kind: "SWAP"
  pair_swap: [
    _Map_TreeDiff_,
    _Map_TreeDiff_
  ]
}

// a run of the original, still there, and written again in the proposal,
// twice or more
interface _COPY_TreeDiff_ {
  kind: "COPY"
  run_original: _Run_TreeDiff_
  run$_proposal: [
    _Run_TreeDiff_,
    _Run_TreeDiff_,
    ...Array<_Run_TreeDiff_>
  ]
}

// a run of the proposal put in, at a place of the original
interface _INSERT_TreeDiff_ {
  kind: "INSERT"
  place_original: _Place_TreeDiff_
  run_proposal: _Run_TreeDiff_
}

// a run of the original taken out, at a place of the proposal
interface _REMOVE_TreeDiff_ {
  kind: "REMOVE"
  run_original: _Run_TreeDiff_
  place_proposal: _Place_TreeDiff_
}

// a run of the original, wrapped in the proposal: the whole that wraps it,
// and inside it, the core, what was there before
interface _WRAP_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "WRAP"
  run$_core__proposal: [
    _Run_TreeDiff_,
    ...Array<_Run_TreeDiff_>
  ]
}

// a whole of the original unwrapped, its core left in the proposal
interface _UNWRAP_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "UNWRAP"
  run$_core__original: [
    _Run_TreeDiff_,
    ...Array<_Run_TreeDiff_>
  ]
}

// a whole whose wrapping changed round the same core
interface _REWRAP_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "REWRAP"
  run$_core__original: [
    _Run_TreeDiff_,
    ...Array<_Run_TreeDiff_>
  ]
  run$_core__proposal: [
    _Run_TreeDiff_,
    ...Array<_Run_TreeDiff_>
  ]
}

// tokens replaced: both runs take tokens only
interface _TOKEN_REPLACE_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "TOKEN_REPLACE"
}
// a node replaced: each run takes one part, a node. Everything inside it is
// replaced too, but what's kept: in place, the same slot on both sides, not
// listed; or moved, listed, a run where it was in the original node and one
// where it is in the proposal's. What drove it, the changes on its own parts
// that made it the other variant, held in it; any other diff inside it is a
// change of its own
interface _NODE_REPLACE_TreeDiff_ extends
  _Map_TreeDiff_ {
  kind: "NODE_REPLACE"
  driver$: Array<_Driver_TreeDiff_>
  moved$: Array<_Map_TreeDiff_>
}
// two replaces or two moves that can't happen apart, both of one kind
interface _PAIR_TreeDiff_ {
  kind: "PAIR"
  pair: [
    _Half_Pair_TreeDiff_,
    _Half_Pair_TreeDiff_
  ]
}
// what a pair holds: a replace, of tokens or of a node, or a move
type _Half_Pair_TreeDiff_ =
  | _Replace_TreeDiff_
  | _MOVE_TreeDiff_
// a replace, of tokens or of a node
type _Replace_TreeDiff_ =
  | _TOKEN_REPLACE_TreeDiff_
  | _NODE_REPLACE_TreeDiff_
// a change that drove a node replace
type _Driver_TreeDiff_ =
  | _TOKEN_REPLACE_TreeDiff_
  | _NODE_REPLACE_TreeDiff_
  | _INSERT_TreeDiff_
  | _REMOVE_TreeDiff_
  | _PAIR_TreeDiff_
// a run of the original and a run of the proposal
interface _Map_TreeDiff_ {
  run_original: _Run_TreeDiff_
  run_proposal: _Run_TreeDiff_
}

// one or more of a node's parts, side by side: the node, by its path, and
// the index of its first part taken and of the one after its last
interface _Run_TreeDiff_ {
  node: _Path_TreeDiff_
  part: [
    number,
    number
  ]
}

// a place among a node's parts: the node, by its path, and the index of the
// part it's before, or the count of its parts, after its last
interface _Place_TreeDiff_ {
  node: _Path_TreeDiff_
  before: number
}

// where a node is in its tree: the index of each part taken, from the root
// down, the root itself none
type _Path_TreeDiff_ = Array<number>
