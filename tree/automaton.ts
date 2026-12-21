// A template as steps: its leaves, the elements that read something, and
// after each, which may come next and whether the template may end there.
// Groups, choices and counts are only ways of saying that, so none is left:
// whatever reads by a template asks what's next, and nothing else.
//
// - What may come next is in the template's order, each leaf once.

import {
  type _Element_Leaf_,
  type _Count_Element_
} from "./Description.ts"
import { type _Element_Expanded_ } from "./expand.ts"

export {
  automatonOf,
  type _Automaton_,
  type _State_Automaton_,
  type _Read_Automaton_,
  type _Ending_State_
}

interface _Automaton_ {
  leaf$: Array<_Element_Leaf_>
  // what's so at the start, and once each leaf's read, by its place in leaf$
  state$: Map<_Read_Automaton_, _State_Automaton_>
}

type _Read_Automaton_ =
  | "START"
  | number

// the leaves that may come next, by their places in leaf$; and whether the
// template may end here or has to go on
interface _State_Automaton_ {
  next$: Array<number>
  ending: _Ending_State_
}

type _Ending_State_ =
  | "MAY_END"
  | "GOES_ON"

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
  const { first$, last$, empty } = sequence(laid, template)
  return {
    leaf$: laid.leaf$,
    state$: new Map<_Read_Automaton_, _State_Automaton_>([
      ["START", stateOf(first$, empty)],
      ...laid.follow$.map((follow, place) => [place, stateOf([...follow], last$.includes(place))] as const)
    ])
  }
}

function stateOf(next$: Array<number>, end: boolean): _State_Automaton_ {
  return { next$, ending: end ? "MAY_END" : "GOES_ON" }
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
    first$: before.empty ? [...before.first$, ...after.first$] : before.first$,
    last$: after.empty ? [...before.last$, ...after.last$] : after.last$,
    empty: before.empty && after.empty
  }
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
