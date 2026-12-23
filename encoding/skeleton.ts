// A tree's skeleton as a row of codes: which nodes there are and how they're
// nested, nothing of what's written in them, neither the writer's words nor the
// language's marks.
//
// A node is its variant's code, then the nodes under it, each the same way,
// then the end of that list; one that never has any under it is its code alone.
// So a node and all that's under it is one stretch of the row, the same however
// deep it is.
//
// Two bytes a code, so that a language may have as many variants as it likes.

import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Part_Node_ } from "../tree/Part.ts"
import { END, hasList, type _Codes_ } from "./codes.ts"

export {
  skeletonOf,
  endOf,
  type _Skeleton_
}

type _Skeleton_ = Uint16Array

function skeletonOf(tree: _Node_Tree_, codes: _Codes_): _Skeleton_ {
  const code$: Array<number> = []
  writeNode(tree, codes, code$)
  return Uint16Array.from(code$)
}

function writeNode({ variant, part$ }: _Node_Tree_, codes: _Codes_, code$: Array<number>): void {
  const code = codes.get(variant)!
  code$.push(code)
  for (const part of part$) writePart(part, codes, code$)
  if (hasList(code)) code$.push(END)
}

function writePart<Kind extends _Part_Node_["kind"]>(part: _Part_Of_<Kind>, codes: _Codes_, code$: Array<number>): void {
  MAP__WRITE_PART[part.kind](part, codes, code$)
}

type _Part_Of_<Kind extends _Part_Node_["kind"]> = Extract<_Part_Node_, { kind: Kind }>

// a token has no code; what a holder holds is written where it is
const MAP__WRITE_PART: { [Kind in _Part_Node_["kind"]]: (part: _Part_Of_<Kind>, codes: _Codes_, code$: Array<number>) => void } = {
  SYNTAX: () => {},
  CONTENT: () => {},
  SLOT: ({ node }, codes, code$) => writeNode(node, codes, code$),
  SHARED: ({ node }, codes, code$) => writeNode(node, codes, code$),
  ATTRIBUTE: ({ node }, codes, code$) => writeNode(node, codes, code$)
}

// where the node that starts at a place ends, the place after its last code:
// from the row alone
function endOf(skeleton: _Skeleton_, start: number): number {
  let at = start, open = 0
  do {
    const code = skeleton[at++]!
    open += code === END ? -1 : hasList(code) ? 1 : 0
  } while (open > 0)
  return at
}
