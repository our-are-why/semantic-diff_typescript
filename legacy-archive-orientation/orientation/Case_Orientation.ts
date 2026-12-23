// An orientation case: two snippets, TypeScript or JavaScript, the tree each
// is read as, and which nodes of the one are still here in the other. Nothing
// of how a change is shown: that's for whatever reads this.
//
// - A node matched is still here, changed inside or not, wherever it is now.
//   One that isn't is gone, or new: nothing says so but that it has no match.
// - A token isn't matched on its own. It's still here where its node is and
//   the same text is in the node it's matched with.
// - A node is matched with one at most.

import { type _Node_Tree_ } from "../../tree/Node.ts"

export {
  type _Case_Orientation_,
  type _Side_Orientation_,
  type _Match_Orientation_,
  type _Path_Orientation_
}

interface _Case_Orientation_ {
  title: string
  description: string
  language: "TYPESCRIPT" | "JAVASCRIPT"
  original: _Side_Orientation_
  proposal: _Side_Orientation_
  match$: Array<_Match_Orientation_>
  // the user's words, where they say what isn't self-evident
  note$: Array<string>
}

interface _Side_Orientation_ {
  snippet: string
  tree: _Node_Tree_
}

// a node of the original's tree and the proposal's node it's still here as
interface _Match_Orientation_ {
  original: _Path_Orientation_
  proposal: _Path_Orientation_
}

// a node, by the part to follow at each node from the tree's own on: none for
// the tree's own
type _Path_Orientation_ = Array<number>
