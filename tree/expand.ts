// A variant's template, whole: its own elements inside the fragments it
// takes, those inside the fragments its bases take, and every fragment
// placed among them written out (Description.ts). Nothing of fragments,
// takes or bases is left in it, so whatever reads a template reads only the
// elements a node's parts come by.
//
// - A fragment placed once is its elements, in its place; placed with
//   another count, or as a choice's option, it's a group of them, or, where
//   it's one element, that element.
// - Nothing's checked here: that a fragment named is there, that none is
//   inside itself, is the description's to keep, and its tests' to hold.
// - What an element becomes is looked up by its kind, and by its count, a
//   narrow function for each, so each says one thing and none asks which
//   it's been given.

import {
  type _Description_Language_,
  type _Variant_Description_,
  type _Fragment_Description_,
  type _Base_Description_,
  type _Element_Fragment_,
  type _SYNTAX_Element_,
  type _SYNTAX_PATTERN_Element_,
  type _CONTENT_Element_,
  type _SLOT_Element_,
  type _SHARED_Element_,
  type _ATTRIBUTE_Element_,
  type _Count_Element_
} from "./Description.ts"

export {
  expandVariant,
  type _Element_Expanded_,
  type _GROUP_Expanded_,
  type _CHOICE_Expanded_
}

// an element of a template written out: any of a template's but a fragment
type _Element_Expanded_ =
  | _SYNTAX_Element_
  | _SYNTAX_PATTERN_Element_
  | _CONTENT_Element_
  | _SLOT_Element_
  | _SHARED_Element_
  | _ATTRIBUTE_Element_
  | _GROUP_Expanded_
  | _CHOICE_Expanded_

interface _GROUP_Expanded_ {
  kind: "GROUP"
  element$: Array<_Element_Expanded_>
  count: _Count_Element_
}

interface _CHOICE_Expanded_ {
  kind: "CHOICE"
  option$: Array<_Element_Expanded_>
  count: _Count_Element_
}

// what an element's written out in: the description, and the taker of the
// fragment it's in, what goes where its OWN is, nothing where nothing takes
// it
interface _Within_ {
  description: _Description_Language_
  taker: Array<_Element_Expanded_>
}

// an element of one kind
type _Element_Of_Kind_<Kind extends _Element_Fragment_["kind"]> = Extract<_Element_Fragment_, { kind: Kind }>

// for each kind, what an element of it becomes: the elements in its place
type _By_Kind_ = {
  [Kind in _Element_Fragment_["kind"]]: (within: _Within_, element: _Element_Of_Kind_<Kind>) => Array<_Element_Expanded_>
}

// for each count, a value
type _By_Count_<Value> = Record<_Count_Element_, Value>

const EXPANDED__By_Kind: _By_Kind_ = {
  SYNTAX: itself,
  SYNTAX_PATTERN: itself,
  CONTENT: itself,
  SLOT: itself,
  SHARED: itself,
  ATTRIBUTE: itself,
  GROUP: (within, { element$, count }) => REPEATED__By_Count[count](expandSequence(within, element$)),
  CHOICE: (within, choice) => [{ ...choice, option$: choice.option$.map((option) => asOne("ONE", expandElement(within, option))) }],
  FRAGMENT: ({ description }, { fragment, count }) => REPEATED__By_Count[count](expandFragment(description, fragment, [])),
  OWN: ({ taker }) => taker
}

// elements together, as often as each count says: once, only themselves
const REPEATED__By_Count: _By_Count_<(element$: Array<_Element_Expanded_>) => Array<_Element_Expanded_>> = {
  ONE: (element$) => element$,
  ZERO_OR_ONE: (element$) => [asOne("ZERO_OR_ONE", element$)],
  ZERO_OR_MORE: (element$) => [asOne("ZERO_OR_MORE", element$)],
  ONE_OR_MORE: (element$) => [asOne("ONE_OR_MORE", element$)]
}

// how often an element comes, counted once by what it's in, the first key,
// and once by itself, the second: none if either allows none, more than one
// if either allows more
const COMPOSED__By_Count: _By_Count_<_By_Count_<_Count_Element_>> = {
  ONE: { ONE: "ONE", ZERO_OR_ONE: "ZERO_OR_ONE", ZERO_OR_MORE: "ZERO_OR_MORE", ONE_OR_MORE: "ONE_OR_MORE" },
  ZERO_OR_ONE: { ONE: "ZERO_OR_ONE", ZERO_OR_ONE: "ZERO_OR_ONE", ZERO_OR_MORE: "ZERO_OR_MORE", ONE_OR_MORE: "ZERO_OR_MORE" },
  ZERO_OR_MORE: { ONE: "ZERO_OR_MORE", ZERO_OR_ONE: "ZERO_OR_MORE", ZERO_OR_MORE: "ZERO_OR_MORE", ONE_OR_MORE: "ZERO_OR_MORE" },
  ONE_OR_MORE: { ONE: "ONE_OR_MORE", ZERO_OR_ONE: "ZERO_OR_MORE", ZERO_OR_MORE: "ZERO_OR_MORE", ONE_OR_MORE: "ONE_OR_MORE" }
}

function expandVariant(description: _Description_Language_, variant: _Variant_Description_): Array<_Element_Expanded_> {
  const own$ = expandSequence({ description, taker: [] }, variant.own$)
  return base$Of(description, variant.variant).reduce(
    (inside, base) => wrap(description, base.take$, inside),
    wrap(description, variant.take$, own$)
  )
}

// the bases a variant or a base is under, the nearest first
function base$Of(description: _Description_Language_, member: string): Array<_Base_Description_> {
  return description.base$
    .filter((base) => base.member$.includes(member))
    .flatMap((base) => [base, ...base$Of(description, base.base)])
}

// a template inside the fragments taken, the first outermost
function wrap(description: _Description_Language_, take$: Array<string>, inside: Array<_Element_Expanded_>): Array<_Element_Expanded_> {
  return take$.reduceRight((taker, name) => expandFragment(description, name, taker), inside)
}

// a fragment's template, by its name, round its taker
function expandFragment(description: _Description_Language_, name: string, taker: Array<_Element_Expanded_>): Array<_Element_Expanded_> {
  const { take$, own$ } = fragmentOf(description, name)
  return wrap(description, take$, expandSequence({ description, taker }, own$))
}

function fragmentOf(description: _Description_Language_, name: string): _Fragment_Description_ {
  return description.fragment$.find((fragment) => fragment.fragment === name)!
}

function expandSequence(within: _Within_, element$: Array<_Element_Fragment_>): Array<_Element_Expanded_> {
  return element$.flatMap((element) => expandElement(within, element))
}

function expandElement<Kind extends _Element_Fragment_["kind"]>(within: _Within_, element: _Element_Of_Kind_<Kind>): Array<_Element_Expanded_> {
  return EXPANDED__By_Kind[element.kind](within, element)
}

function itself(_within: _Within_, element: _Element_Expanded_): Array<_Element_Expanded_> {
  return [element]
}

// elements as one, as often as a count says: a group of them, or, where
// there's only one, that element
function asOne(count: _Count_Element_, element$: Array<_Element_Expanded_>): _Element_Expanded_ {
  return element$.length === 1 ? counted(count, element$[0]!) : { kind: "GROUP", element$, count }
}

// an element as often as a count says, each time as often as its own does
function counted(count: _Count_Element_, element: _Element_Expanded_): _Element_Expanded_ {
  return { ...element, count: COMPOSED__By_Count[count][element.count] }
}
