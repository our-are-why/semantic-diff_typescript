// A tree's content as a row beside its skeleton: what the skeleton leaves open
// for the writer to decide, a name, a number, a comment's words. Nothing of the
// language's tokens.
//
// As long as the skeleton, place for place: where a node with content of its own
// is, its text's number, the same for the same text whatever holds it; 0 anywhere
// else. So a piece is the same stretch of both.
//
// A text's number is its place in a list of the texts met so far, so two texts
// never have the same one. Numbers from one list say nothing beside another's:
// both trees are given the same, one after the other.

import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Part_Node_ } from "../tree/Part.ts"
import { kept } from "../tree/kept.ts"
import { END } from "./codes.ts"
import { type _Skeleton_ } from "./skeleton.ts"

export {
  contentOf,
  compareContent,
  type _Content_,
  type _Known_Texts_,
  type _Compared_Content_
}

type _Content_ = Uint32Array

// each text met, and its number: the first 1, the next 2
type _Known_Texts_ = Map<string, number>

// no content there: a node with none of its own, or a list's end. No text's number
const NONE = 0

// of the nodes with content in either of two pieces, how many there are, and
// how many have the same
interface _Compared_Content_ {
  same: number
  of: number
}

// a snippet's characters, and the texts met so far, in it or before it
interface _Written_ {
  character$: Array<string>
  known: _Known_Texts_
}

// the content of a tree read from a snippet, beside the tree's skeleton; the
// texts it's the first to have are added to those known
function contentOf(tree: _Node_Tree_, snippet: string, skeleton: _Skeleton_, known: _Known_Texts_): _Content_ {
  const number$: Array<number> = []
  writeNode(tree, { character$: [...snippet], known }, number$)
  let next = 0
  return Uint32Array.from(skeleton, (code) => code === END ? NONE : number$[next++]!)
}

// a node's number, and those of all under it, in the skeleton's order
function writeNode({ part$ }: _Node_Tree_, written: _Written_, number$: Array<number>): void {
  number$.push(part$.some(({ kind }) => kind === "CONTENT") ? numberOf(part$, written) : NONE)
  for (const node of part$.flatMap(nodesIn)) writeNode(node, written, number$)
}

function numberOf(part$: Array<_Part_Node_>, { character$, known }: _Written_): number {
  const text = part$.map((part) => writtenIn(part, character$)).join("")
  return kept(known, text, () => known.size + 1)
}

type _Part_Of_<Kind extends _Part_Node_["kind"]> = Extract<_Part_Node_, { kind: Kind }>

type _Map_Kind_<Rest extends Array<unknown>, Result> = { [Kind in _Part_Node_["kind"]]: (part: _Part_Of_<Kind>, ...rest: Rest) => Result }

function nodesIn<Kind extends _Part_Node_["kind"]>(part: _Part_Of_<Kind>): Array<_Node_Tree_> {
  return MAP__GET_NODES[part.kind](part)
}

const MAP__GET_NODES: _Map_Kind_<[], Array<_Node_Tree_>> = {
  SYNTAX: () => [],
  CONTENT: () => [],
  SLOT: ({ node }) => [node],
  SHARED: ({ node }) => [node],
  ATTRIBUTE: ({ node }) => [node]
}

function writtenIn<Kind extends _Part_Node_["kind"]>(part: _Part_Of_<Kind>, character$: Array<string>): string {
  return MAP__GET_WRITTEN[part.kind](part, character$)
}

// what a part gives its node's own text: a content its text, how long it is
// before it, so that ab c and a bc aren't one; a node only that it's there, so
// that before it and after it aren't either
const MAP__GET_WRITTEN: _Map_Kind_<[Array<string>], string> = {
  SYNTAX: () => "",
  CONTENT: ({ span: [from, to] }, character$) => `${to - from}:${character$.slice(from, to).join("")}`,
  SLOT: () => "|",
  SHARED: () => "|",
  ATTRIBUTE: () => "|"
}

// the content of two pieces with one skeleton, gone over in step
function compareContent(one: _Content_, other: _Content_): _Compared_Content_ {
  const compared: _Compared_Content_ = { same: 0, of: 0 }
  one.forEach((number, at) => {
    const has = number !== NONE || other[at] !== NONE
    compared.of += Number(has)
    compared.same += Number(has && number === other[at])
  })
  return compared
}
