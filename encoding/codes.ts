// A number for each of a language's variants, handed out from its description.
//
// The number says by itself whether nodes may be under a node of the variant:
// even, they may, and its row has the list of them, ended by 0; odd, never, and
// there's no list. So how a row's nested is read from the row alone, the same
// way in every language, and only a number's name wants the language.

import { type _Description_Language_, type _Variant_Description_ } from "../tree/Description.ts"
import { expandVariant, type _Element_Expanded_ } from "../tree/expand.ts"

export {
  codesOf,
  hasList,
  END,
  type _Codes_
}

// each variant's code, by its name
type _Codes_ = Map<string, number>

// a list's end, no variant's code
const END = 0

function codesOf(description: _Description_Language_): _Codes_ {
  const holder$ = description.variant$.filter((variant) => mayHoldNodes(description, variant))
  const bare$ = description.variant$.filter((variant) => !holder$.includes(variant))
  return new Map([...everyOther(holder$, 2), ...everyOther(bare$, 1)])
}

// each variant with a number, two apart, from the first given
function everyOther(variant$: Array<_Variant_Description_>, first: number): Array<[string, number]> {
  return variant$.map(({ variant }, at) => [variant, first + 2 * at])
}

function hasList(code: number): boolean {
  return code % 2 === 0
}

function mayHoldNodes(description: _Description_Language_, variant: _Variant_Description_): boolean {
  return expandVariant(description, variant).some(mayBeNode)
}

function mayBeNode<Kind extends _Element_Expanded_["kind"]>(element: _Element_Of_<Kind>): boolean {
  return MAP__MAY_BE_NODE[element.kind](element)
}

type _Element_Of_<Kind extends _Element_Expanded_["kind"]> = Extract<_Element_Expanded_, { kind: Kind }>

// whether an element of a template may give a node: a token never does, a
// holder always, and elements together where one of them may
const MAP__MAY_BE_NODE: { [Kind in _Element_Expanded_["kind"]]: (element: _Element_Of_<Kind>) => boolean } = {
  SYNTAX: () => false,
  SYNTAX_PATTERN: () => false,
  OMISSIBLE: () => false,
  CONTENT: () => false,
  SLOT: () => true,
  SHARED: () => true,
  ATTRIBUTE: () => true,
  GROUP: ({ element$ }) => element$.some(mayBeNode),
  CHOICE: ({ option$ }) => option$.some(mayBeNode)
}
