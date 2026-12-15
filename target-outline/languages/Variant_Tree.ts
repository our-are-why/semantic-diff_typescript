// A language's description of its variants, written once for the language,
// in terms every language shares: each variant's template, the parts its
// nodes are made of, in order, each as often as its count says. A tree's
// nodes refer to it, each by its variant, each slot part by its label;
// nothing in a node repeats it. A tree is checked against its language's
// description, each node's parts against its variant's template.

import type { _Language_Case_ } from "./Case_Tree.ts"

export {
  type _Description_Language_,
  type _Variant_Description_,
  type _Element_Template_,
  type _SYNTAX_Element_,
  type _SAYS_Element_,
  type _SLOT_Element_,
  type _SHARED_Element_,
  type _GROUP_Element_,
  type _CHOICE_Element_,
  type _Says_Element_,
  type _Count_Element_
}

// the languages it describes, TypeScript's and JavaScript's one together;
// and its variants
interface _Description_Language_ {
  language$: [
    _Language_Case_,
    ...Array<_Language_Case_>
  ]
  variant$: Array<_Variant_Description_>
}

// a variant: its name in its language, and its template, its elements in
// the order its nodes' parts come
interface _Variant_Description_ {
  variant: string
  template: [
    _Element_Template_,
    ...Array<_Element_Template_>
  ]
}

// an element of a template: a syntax token, a token the node says, a slot,
// slots one node shares, a group of elements, or a choice of elements; each as often as its count
// says
type _Element_Template_ =
  | _SYNTAX_Element_
  | _SAYS_Element_
  | _SLOT_Element_
  | _SHARED_Element_
  | _GROUP_Element_
  | _CHOICE_Element_

// a syntax token, its text one of these: one, fixed; more, chosen
interface _SYNTAX_Element_ {
  kind: "SYNTAX"
  text$: [
    string,
    ...Array<string>
  ]
  count: _Count_Element_
}

// a token the node says, of one of these kinds
interface _SAYS_Element_ {
  kind: "SAYS"
  says$: [
    _Says_Element_,
    ...Array<_Says_Element_>
  ]
  count: _Count_Element_
}

type _Says_Element_ =
  | "NAME"
  | "REFERENCE"
  | "LITERAL"
  | "WORD"

// a slot, by its label
interface _SLOT_Element_ {
  kind: "SLOT"
  label: string
  count: _Count_Element_
}

// slots one node shares, filling each at once, by their labels, two or more
interface _SHARED_Element_ {
  kind: "SHARED"
  label$: [
    string,
    string,
    ...Array<string>
  ]
  count: _Count_Element_
}

// elements together, one after another, as often as the group's count says:
// a parameter's : and its type, a comma and the item after it
interface _GROUP_Element_ {
  kind: "GROUP"
  element$: [
    _Element_Template_,
    _Element_Template_,
    ...Array<_Element_Template_>
  ]
  count: _Count_Element_
}

// one of its options each time, as often as the choice's count says: a
// file's statements and comments, in any order
interface _CHOICE_Element_ {
  kind: "CHOICE"
  option$: [
    _Element_Template_,
    _Element_Template_,
    ...Array<_Element_Template_>
  ]
  count: _Count_Element_
}

// exactly once; none or once; none or more; once or more
type _Count_Element_ =
  | "ONE"
  | "ZERO_OR_ONE"
  | "ZERO_OR_MORE"
  | "ONE_OR_MORE"
