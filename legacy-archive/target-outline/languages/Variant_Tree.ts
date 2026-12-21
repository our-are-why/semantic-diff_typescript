// A language's description of its variants, written once for the language,
// in terms every language shares: each variant's template, the parts its
// nodes are made of, in order, each as often as its count says; the bases
// grouping its variants, each naming what its members share; and the axes
// of its attributes, each the variants that may say something of a node. A
// tree's nodes refer to it, each by its variant, each slot part by its
// label, each attribute part by its axis; nothing in a node repeats it. A
// tree is checked against its language's description, each node's parts
// against its variant's template.

import type { _Language_Case_ } from "./Case_Tree.ts"

export {
  type _Description_Language_,
  type _Entries_Description_,
  type _Proposal_Description_,
  type _Variant_Description_,
  type _Base_Description_,
  type _Axis_Description_,
  type _Meant_Unwritten_,
  type _Token_Description_,
  type _Region_Description_,
  type _Declaration_Description_,
  type _Into_Declaration_,
  type _Use_Description_,
  type _Place_Use_,
  type _Standing_Description_,
  type _Standing_,
  type _Element_Template_,
  type _SYNTAX_Element_,
  type _SAYS_Element_,
  type _SLOT_Element_,
  type _SHARED_Element_,
  type _ATTRIBUTE_Element_,
  type _GROUP_Element_,
  type _CHOICE_Element_,
  type _Says_Element_,
  type _Count_Element_
}

// the languages it describes, TypeScript's and JavaScript's one together;
// its entries; and where each of its variants, bases and axes stands
interface _Description_Language_ extends
  _Entries_Description_ {
  language$: [
    _Language_Case_,
    ...Array<_Language_Case_>
  ]
  standing$: Array<_Standing_Description_>
}

// where an entry of a language's description stands, by its name
interface _Standing_Description_ {
  name: string
  standing: _Standing_
}

// settled in the variant or tree rounds, by the cases whose frames settled it, as
// the triangle judged or among the entries its sketch proposed; carried over
// from the earlier tree rounds, not yet judged as a triangle; or stale,
// something decided since contradicting it, and why
type _Standing_ =
  | { kind: "SETTLED", by: [string, ...Array<string>] }
  | { kind: "CARRIED" }
  | { kind: "STALE", why: string }

// a description's entries, its variants, its bases, its axes, the rules
// of the tokens its nodes say, and what its names name, its regions, its
// declarations and its uses (notes/BINDING.md): a language's whole, or what a
// sketch proposes of one, each entry drawn and held to in place of the
// language's of its name, a token rule of its kind, a region or a use of its
// variant, a declaration of its variant and label
interface _Entries_Description_ {
  variant$: Array<_Variant_Description_>
  base$: Array<_Base_Description_>
  axis$: Array<_Axis_Description_>
  token$: Array<_Token_Description_>
  region$: Array<_Region_Description_>
  declaration$: Array<_Declaration_Description_>
  use$: Array<_Use_Description_>
}

// a variant whose nodes open a region: a name declared into it is seen
// anywhere inside it, before its declaration or after, a nearer region's own
// declaration of the name hiding it
interface _Region_Description_ {
  variant: string
}

// a variant that declares: the slot holding what it declares, by its label;
// every name under it of the variants named, not inside a region of its own;
// the region it's declared into; and the namespaces it's declared in, the
// language's own, a value's, a type's
interface _Declaration_Description_ {
  variant: string
  label: string
  name$: [
    string,
    ...Array<string>
  ]
  into: _Into_Declaration_
  namespace$: [
    string,
    ...Array<string>
  ]
}

// the region a declaration's names go into: the declaring node's own, a
// function's for its parameters; the nearest round it, a const's; or the
// nearest round it of these, a var's, the nearest function's or the file's
type _Into_Declaration_ =
  | { kind: "OWN" }
  | { kind: "NEAREST" }
  | { kind: "NEAREST_OF", region$: [string, ...Array<string>] }

// a variant whose nodes use a name, its text; where: anywhere it's used, or
// only filling a slot of a variant, there in place of the use anywhere; and
// the namespace it's looked up in there
interface _Use_Description_ {
  variant: string
  place: _Place_Use_
  namespace: string
}

// where a use is: anywhere; or filling the slot of that label in a node of
// that variant, a type reference's name
type _Place_Use_ =
  | { kind: "ANYWHERE" }
  | { kind: "SLOT", variant: string, label: string }

// what a sketch proposes of a language's description: entries of its own, and
// the names of the language's variants, bases and axes it takes out, as a
// merge of two variants takes out the one gone and the base that held both
interface _Proposal_Description_ extends
  _Entries_Description_ {
  removed$: Array<string>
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

// a base: a grouping no node is of, by its name; its members, each a
// variant or a base, none a member of two bases, so the bases are a tree;
// the labels of the slots its members share, each a slot every variant
// under it has; and the axes its members take, each an attribute every
// variant under it may hold. A base in between may add none of either,
// grouping its members by what they are
interface _Base_Description_ {
  base: string
  member$: [
    string,
    ...Array<string>
  ]
  label$: Array<string>
  axis$: Array<string>
}

// an axis of attributes, by its name: its options, each a variant, the one
// an attribute's node is; and what's meant where none is written
interface _Axis_Description_ {
  axis: string
  option$: [
    string,
    ...Array<string>
  ]
  unwritten: _Meant_Unwritten_
}

// what a kind of token said may be: its kind; its rule in words, for the
// drawing; and its pattern, a regular expression the whole of its text
// matches, letters of any script \p{L}, for the check. A kind with no rule
// is open, any text without whitespace
interface _Token_Description_ {
  kind: _Says_Element_
  rule: string
  pattern: string
}

// what an axis means where none of its options is written: none of them,
// static unwritten not static; or one, an access word unwritten public
type _Meant_Unwritten_ =
  | { kind: "NO_OPTION" }
  | { kind: "OPTION", option: string }

// an element of a template: a syntax token, of its texts or of a pattern's, a
// token the node says, a slot,
// slots one node shares, an attribute, a group of elements, or a choice of
// elements; each as often as its count says
type _Element_Template_ =
  | _SYNTAX_Element_
  | _SYNTAX_PATTERN_Element_
  | _SAYS_Element_
  | _SLOT_Element_
  | _SHARED_Element_
  | _ATTRIBUTE_Element_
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

// a syntax token, its text any the pattern matches whole, \p{P} Unicode's
// punctuation: chosen, one of the many its grammar allows there
interface _SYNTAX_PATTERN_Element_ {
  kind: "SYNTAX_PATTERN"
  pattern: string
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

// an attribute, by its axis: a node saying something of this one, one of
// the axis's options
interface _ATTRIBUTE_Element_ {
  kind: "ATTRIBUTE"
  axis: string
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
