// What the tests ask of a tree: the tree a reading found, the node a part
// holds, and a node's tokens.

import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Part_Node_ } from "../tree/Part.ts"
import { type _Reading_ } from "../tree/read.ts"

export {
  treeOf,
  insideOf,
  tokensOf,
  type _Part_Of_Kind_
}

type _Part_Of_Kind_<Kind extends _Part_Node_["kind"]> = Extract<_Part_Node_, { kind: Kind }>

type _Token_Part_ = _Part_Of_Kind_<"SYNTAX" | "CONTENT">

// what was read, for a test of what's in it: one that wasn't fails there
function treeOf(reading: _Reading_): _Node_Tree_ {
  if (reading.kind === "UNREAD") throw new Error(`unread from ${reading.at}`)
  return reading.tree
}

// the node a part holds, none where it's a token
function insideOf(part: _Part_Node_): Array<_Node_Tree_> {
  return "node" in part ? [part.node] : []
}

// a node's tokens, in order, however deep
function tokensOf(node: _Node_Tree_): Array<_Token_Part_> {
  return node.part$.flatMap((part) => "node" in part ? tokensOf(part.node) : [part])
}
