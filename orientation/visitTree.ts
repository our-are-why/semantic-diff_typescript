// A side gone over once, from the bottom up: each part with its key, how many
// words it has, and what's in it.
//
// What each kind of part does when it's visited is here, by its kind: the
// parts themselves are plain data (tree/Part.ts).

import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Part_Node_, type _Span_Token_ } from "../tree/Part.ts"

export {
  visitTree,
  listAll,
  groupByKey,
  type _Side_,
  type _Visited_
}

// before or after: a snippet, and the tree it's read as
interface _Side_ {
  snippet: string
  tree: _Node_Tree_
}

// a part visited; what it is, a node's variant or a token's kind; its key, all that it is, written out; how many of the writer's
// words are in it; and the parts in it, but for the language's own marks, which
// say nothing by being there. Two parts with one key are exactly the same; how
// they're spaced, and which slot each is in, isn't in it
interface _Visited_ {
  part: _Part_Node_
  variant: string
  key: string
  wordCount: number
  inner$: Array<_Visited_>
}

type _Kind_ = _Part_Node_["kind"]

type _Part_Of_<Kind extends _Kind_> = Extract<_Part_Node_, { kind: Kind }>

// a function for each kind of part, given a part of that kind and whatever
// else it needs; a kind left out is refused
type _Map_Kind_<Result, Given extends Array<unknown> = []> = {
  [Kind in _Kind_]: (part: _Part_Of_<Kind>, ...given: Given) => Result
}

function visitTree({ snippet, tree }: _Side_): Array<_Visited_> {
  const character$ = [...snippet]
  return tree.part$.map((part) => visit(part, character$))
}

// a part, from the bottom up: what's in it first, left to right, then itself,
// its key made of theirs, the marks' too. Post-order
function visit<Kind extends _Kind_>(part: _Part_Of_<Kind>, character$: Array<string>): _Visited_ {
  const all$ = MAP__GET_INTERNALS[part.kind](part).map((inner) => visit(inner, character$))
  const key = MAP__GET_KEY[part.kind](part, all$.map(({ key }) => key), character$)
  const inner$ = all$.filter(({ part }) => part.kind !== "SYNTAX")
  return { part, variant: MAP__GET_VARIANT[part.kind](part), key, wordCount: MAP__COUNT_WORDS[part.kind](part, inner$), inner$ }
}

// one visited, and all that's in it
function listAll(visited: _Visited_): Array<_Visited_> {
  return [visited, ...visited.inner$.flatMap(listAll)]
}

function groupByKey(visited$: Array<_Visited_>): Map<string, Array<_Visited_>> {
  return Map.groupBy(visited$.flatMap(listAll), ({ key }) => key)
}

// ----- what each kind does

// the parts in a part: a token has none, a holder its node's
const MAP__GET_INTERNALS: _Map_Kind_<Array<_Part_Node_>> = {
  SYNTAX: () => [],
  CONTENT: () => [],
  SLOT: ({ node }) => node.part$,
  SHARED: ({ node }) => node.part$,
  ATTRIBUTE: ({ node }) => node.part$
}

// what a part is, by its name
const MAP__GET_VARIANT: _Map_Kind_<string> = {
  SYNTAX: ({ kind }) => kind,
  CONTENT: ({ kind }) => kind,
  SLOT: ({ node }) => node.variant,
  SHARED: ({ node }) => node.variant,
  ATTRIBUTE: ({ node }) => node.variant
}

// a part's key, from the keys of what's in it: a token's its text, the
// language's '(' and the writer's "load"; a node's its variant round them
const MAP__GET_KEY: _Map_Kind_<string, [inner$: Array<string>, character$: Array<string>]> = {
  SYNTAX: ({ span }, _inner$, character$) => `'${textOf(span, character$)}'`,
  CONTENT: ({ span }, _inner$, character$) => JSON.stringify(textOf(span, character$)),
  SLOT: ({ node }, inner$) => `${node.variant}(${inner$.join(" ")})`,
  SHARED: ({ node }, inner$) => `${node.variant}(${inner$.join(" ")})`,
  ATTRIBUTE: ({ node }, inner$) => `${node.variant}(${inner$.join(" ")})`
}

// how many of the writer's words are in a part, from what's in it
const MAP__COUNT_WORDS: _Map_Kind_<number, [inner$: Array<_Visited_>]> = {
  SYNTAX: () => 0,
  CONTENT: () => 1,
  SLOT: (_part, inner$) => sumWords(inner$),
  SHARED: (_part, inner$) => sumWords(inner$),
  ATTRIBUTE: (_part, inner$) => sumWords(inner$)
}

function sumWords(visited$: Array<_Visited_>): number {
  return visited$.reduce((sum, { wordCount }) => sum + wordCount, 0)
}

function textOf([from, to]: _Span_Token_, character$: Array<string>): string {
  return character$.slice(from, to).join("")
}
