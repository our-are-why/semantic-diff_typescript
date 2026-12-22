// A template as steps: its leaves, the elements that read something, and
// after each, what may come next: another leaf, or the template's end.
// Groups, choices and counts are only ways of saying that, so none is left:
// whatever reads by a template asks what's next, and nothing else.
//
// - What may come next is in the template's order, each leaf once, the end
//   after them all.
// - The end never comes first, whatever the template says: a node has a part
//   at least.

import {
  type _Element_Leaf_,
  type _Count_Element_
} from "./Description.ts"
import { type _Element_Expanded_ } from "./expand.ts"

export {
  automatonOf,
  type _Automaton_,
  type _Read_Automaton_
}

interface _Automaton_ {
  leaf$: Array<_Element_Leaf_>
  // what may come first, and what may once each leaf's read, all by their
  // places in leaf$, the end's the one past the last
  next$: Map<_Read_Automaton_, Array<number>>
}

type _Read_Automaton_ =
  | "START"
  | number

// a piece of a template: the leaves it may start with and end with, and
// whether it may be nothing
interface _Piece_ {
  first$: Array<number>
  last$: Array<number>
  empty: boolean
}

// the leaves met so far, and those that may follow each
interface _Laid_ {
  leaf$: Array<_Element_Leaf_>
  follow$: Array<Set<number>>
}

type _By_Kind_ = {
  [Kind in _Element_Expanded_["kind"]]: (laid: _Laid_, element: Extract<_Element_Expanded_, { kind: Kind }>) => _Piece_
}

const NOTHING__Piece: _Piece_ = { first$: [], last$: [], empty: true }

const PIECE__By_Kind: _By_Kind_ = {
  SYNTAX: leaf,
  SYNTAX_PATTERN: leaf,
  OMISSIBLE: leaf,
  CONTENT: leaf,
  SLOT: leaf,
  SHARED: leaf,
  ATTRIBUTE: leaf,
  GROUP: (laid, { element$ }) => sequence(laid, element$),
  CHOICE: (laid, { option$ }) => option$.map((option) => piece(laid, option)).reduce(either)
}

const COUNTED__By_Count: Record<_Count_Element_, (laid: _Laid_, once: _Piece_) => _Piece_> = {
  ONE: (_laid, once) => once,
  ZERO_OR_ONE: (_laid, once) => ({ ...once, empty: true }),
  ZERO_OR_MORE: (laid, once) => ({ ...again(laid, once), empty: true }),
  ONE_OR_MORE: again
}

function automatonOf(template: Array<_Element_Expanded_>): _Automaton_ {
  const laid: _Laid_ = { leaf$: [], follow$: [] }
  const whole = sequence(laid, template), end = laid.leaf$.length
  follow(laid, whole.last$, [end])
  return {
    leaf$: laid.leaf$,
    next$: new Map<_Read_Automaton_, Array<number>>([
      ["START", whole.first$],
      ...laid.follow$.map((follow, place): [_Read_Automaton_, Array<number>] => [place, [...follow]])
    ])
  }
}

function piece<Kind extends _Element_Expanded_["kind"]>(laid: _Laid_, element: Extract<_Element_Expanded_, { kind: Kind }>): _Piece_ {
  return COUNTED__By_Count[element.count](laid, PIECE__By_Kind[element.kind](laid, element))
}

function leaf(laid: _Laid_, element: _Element_Leaf_): _Piece_ {
  const place = laid.leaf$.push(element) - 1
  laid.follow$.push(new Set())
  return { first$: [place], last$: [place], empty: false }
}

function sequence(laid: _Laid_, element$: Array<_Element_Expanded_>): _Piece_ {
  return element$.reduce((before, element) => then(laid, before, piece(laid, element)), NOTHING__Piece)
}

function then(laid: _Laid_, before: _Piece_, after: _Piece_): _Piece_ {
  follow(laid, before.last$, after.first$)
  return {
    first$: [...before.first$, ...past(before, after.first$)],
    last$: [...past(after, before.last$), ...after.last$],
    empty: before.empty && after.empty
  }
}

// what's on the far side of a piece: come to where the piece may be nothing
function past({ empty }: _Piece_, place$: Array<number>): Array<number> {
  return empty ? place$ : []
}

function either(one: _Piece_, other: _Piece_): _Piece_ {
  return {
    first$: [...one.first$, ...other.first$],
    last$: [...one.last$, ...other.last$],
    empty: one.empty || other.empty
  }
}

// a piece after itself
function again(laid: _Laid_, once: _Piece_): _Piece_ {
  follow(laid, once.last$, once.first$)
  return once
}

function follow(laid: _Laid_, last$: Array<number>, first$: Array<number>): void {
  for (const last of last$) for (const first of first$) laid.follow$[last]!.add(first)
}
