// A language's description of its nodes, in terms every language shares:
// its variants, each a kind of node; its fragments, pieces of template no
// node is of, shared by whatever takes or places them; its bases, grouping
// its variants by what they are; and the axes of its attributes. A tree's
// nodes refer to it, each by its variant, each slot by its label, each
// attribute by its axis; nothing in a node repeats it.
//
// - A variant's template, the elements its nodes' parts come by, in order,
//   is never written whole. It's the variant's own elements, its own$,
//   inside the fragments it takes, its take$, the first listed outermost; and
//   those inside the fragments its bases take, the nearest base's innermost.
// - A fragment with an OWN element among its own$ is taken, wrapping its
//   taker: whatever takes it goes where its OWN is. One without is placed,
//   by name, among another's own$. Either way it stands for its own
//   template, made the same way, its own$ inside the fragments it takes.
// - A fragment is never inside itself, directly or through others. Each
//   name, a variant's, a fragment's, a base's, an axis's, is given once.
// - A template's elements give a node's parts: a SYNTAX element of one text
//   gives a FIXED token, of more, or a SYNTAX_PATTERN element, a CHOSEN one;
//   a CONTENT element a CONTENT token; a SLOT, SHARED or ATTRIBUTE element a
//   holder of its own kind (Part.ts).
// - Which languages are read by a description is its reader's to say:
//   TypeScript's reads TypeScript and JavaScript alike.

export {
  type _Description_Language_,
  type _Variant_Description_,
  type _Fragment_Description_,
  type _Base_Description_,
  type _Axis_Description_,
  type _Meant_Unwritten_,
  type _Element_Template_,
  type _Element_Fragment_,
  type _SYNTAX_Element_,
  type _SYNTAX_PATTERN_Element_,
  type _CONTENT_Element_,
  type _SLOT_Element_,
  type _SHARED_Element_,
  type _ATTRIBUTE_Element_,
  type _GROUP_Element_,
  type _CHOICE_Element_,
  type _FRAGMENT_Element_,
  type _OWN_Element_,
  type _Count_Element_
}

// a language's variants, its fragments, its bases and its axes
interface _Description_Language_ {
  variant$: Array<_Variant_Description_>
  fragment$: Array<_Fragment_Description_>
  base$: Array<_Base_Description_>
  axis$: Array<_Axis_Description_>
}

// a variant: its name in its language; the fragments it takes, by name, the
// first outermost; and its own elements, in order. What it takes may give
// all its parts, its own$ then empty
interface _Variant_Description_ {
  variant: string
  take$: Array<string>
  own$: Array<_Element_Template_>
}

// a fragment: a piece of template no node is of, by its name; the fragments
// it takes, by name, the first outermost; and its own elements, in order,
// an OWN among them making it one that's taken
interface _Fragment_Description_ {
  fragment: string
  take$: Array<string>
  own$: [
    _Element_Fragment_,
    ...Array<_Element_Fragment_>
  ]
}

// a base: a grouping no node is of, by its name; its members, each a variant
// or a base, none a member of two bases, so the bases are a tree; and the
// fragments it takes for every variant under it, by name, the first
// outermost. A base that takes none only groups its members
interface _Base_Description_ {
  base: string
  member$: [
    string,
    ...Array<string>
  ]
  take$: Array<string>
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

// what an axis means where none of its options is written: none of them,
// static unwritten not static; or one, an access word unwritten public
type _Meant_Unwritten_ =
  | { kind: "NO_OPTION" }
  | { kind: "OPTION", option: string }

// an element of a template, each as often as its count says
type _Element_Template_ =
  | _SYNTAX_Element_
  | _SYNTAX_PATTERN_Element_
  | _CONTENT_Element_
  | _SLOT_Element_
  | _SHARED_Element_
  | _ATTRIBUTE_Element_
  | _GROUP_Element_
  | _CHOICE_Element_
  | _FRAGMENT_Element_

// an element of a fragment's own$: any of a template's, or, once at most,
// where its taker goes; only among its own$ themselves, never inside a
// group or a choice
type _Element_Fragment_ =
  | _Element_Template_
  | _OWN_Element_

// a syntax token, its text one of these: one, fixed, const; more, chosen,
// ' or "
interface _SYNTAX_Element_ {
  kind: "SYNTAX"
  text$: [
    string,
    ...Array<string>
  ]
  count: _Count_Element_
}

// a syntax token, its text any the pattern matches whole, a regular
// expression read with Unicode: a sentence's mark, \p{P}, chosen
interface _SYNTAX_PATTERN_Element_ {
  kind: "SYNTAX_PATTERN"
  pattern: string
  count: _Count_Element_
}

// a token the writer decides: a name, a number, a word, what it is its
// variant's to say
interface _CONTENT_Element_ {
  kind: "CONTENT"
  count: _Count_Element_
}

// a node in a slot, by its label
interface _SLOT_Element_ {
  kind: "SLOT"
  label: string
  count: _Count_Element_
}

// a node filling two or more slots at once, by their labels
interface _SHARED_Element_ {
  kind: "SHARED"
  label$: [
    string,
    string,
    ...Array<string>
  ]
  count: _Count_Element_
}

// a node saying something of its parent, by its axis, one of the axis's
// options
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

// a fragment placed, by its name, one without an OWN: its template in this
// element's place, as often as the count says
interface _FRAGMENT_Element_ {
  kind: "FRAGMENT"
  fragment: string
  count: _Count_Element_
}

// where a fragment's taker goes: the taker's own template, inside this
// fragment's
interface _OWN_Element_ {
  kind: "OWN"
}

// exactly once; none or once; none or more; once or more
type _Count_Element_ =
  | "ONE"
  | "ZERO_OR_ONE"
  | "ZERO_OR_MORE"
  | "ONE_OR_MORE"
