// What the tests ask of a tree: the node a part holds, and a node's tokens.

import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Part_Node_ } from "../tree/Part.ts"

export {
  insideOf,
  tokensOf,
  type _Part_Of_Kind_
}

type _Part_Of_Kind_<Kind extends _Part_Node_["kind"]> = Extract<_Part_Node_, { kind: Kind }>

type _Token_Part_ = _Part_Of_Kind_<"SYNTAX" | "CONTENT">

// the node a part holds, none where it's a token
function insideOf(part: _Part_Node_): Array<_Node_Tree_> {
  return "node" in part ? [part.node] : []
}

// a node's tokens, in order, however deep
function tokensOf(node: _Node_Tree_): Array<_Token_Part_> {
  return node.part$.flatMap((part) => "node" in part ? tokensOf(part.node) : [part])
}
