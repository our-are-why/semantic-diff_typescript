// A node of a tree: what kind of node it is, and its parts in the order
// they're written. Every language's nodes alike, so whatever walks a tree
// walks every language's the same way.
//
// - A node is its kind and its parts, nothing more.
// - Where a node lies is never written: it runs from its first part to its
//   last, each token saying where it is (Part.ts).
// - Every character of the snippet that isn't whitespace is in exactly one
//   token; whitespace is never a token. What whitespace means, a Python
//   line's block, is the tree's shape; what it doesn't, layout, lies
//   between the tokens, where their spans show it.

import { type _Part_Node_ } from "./Part.ts"

export { type _Node_Tree_ }

// a node: its variant, what it is in its language, by its name there; and
// its parts, one or more, in order
interface _Node_Tree_ {
  variant: string
  part$: [
    _Part_Node_,
    ...Array<_Part_Node_>
  ]
}
