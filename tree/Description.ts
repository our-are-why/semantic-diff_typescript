// A language's description of its nodes, in terms every language shares:
// its variants, each a kind of node; its fragments, pieces of template no
// node is of, shared by whatever takes or places them; its bases, grouping
// its variants by what they are; the axes of its attributes; and its
// orders, which of its variants bind tighter. A tree's
// nodes refer to it, each by its variant, each slot by its label, each
// attribute by its axis; nothing in a node repeats it.
//
// - A variant's template, the elements its nodes' parts come by, in order,
//   is never written whole. It's the variant's own elements, its own$,
//   inside the fragments it takes, its take$, the first listed outermost; and
//   those inside the fragments its bases take, the nearest base's innermost.
// - A fragment is placed, by name, among another's own$, with what goes
//   inside it, or taken, what goes inside it then all of its taker. Either
//   way what's inside goes where its OWN elements are, at each of them; one
//   without an OWN has nothing inside it, and is only placed. It stands for
//   its own template, made the same way, its own$ inside the fragments it
//   takes.
// - A fragment is never inside itself, directly or through others. Each
//   name, a variant's, a fragment's, a base's, an axis's, is given once.
// - A template's elements give a node's parts: a SYNTAX element of one text
//   gives a FIXED token, of more, or a SYNTAX_PATTERN element, a CHOSEN one;
//   a CONTENT element a CONTENT token; a SLOT, SHARED or ATTRIBUTE element a
//   holder of its own kind (Part.ts).
// - A slot says what may fill it, its fill$, each a variant, or a base, any
//   variant under it; an attribute's axis says the same of it by its
//   options. What may is the language's to say, as far as the description
//   has it: its syntax only, never what a name refers to or a type allows.
// - Where a node starts or ends with a slot, nothing of its own outside it,
//   a + b * c could be read two ways, so the slot says too how tight what
//   fills it binds: as tight as the node it's in, tighter, or any way. How
//   tight a variant binds is its place in its base's order.
// - A snippet is read by its description (read.ts), each part the longest it
//   can be. What that alone doesn't decide, a slot says: what it never
//   starts with, where on its line it lies, and where its text ends, if
//   that's known before what's in it is read, a string's at its quote.
// - A content token says what its text may be, a pattern, but never one of
//   its except$, a name that isn't a word the language reserves. No pattern
//   takes whitespace, whitespace never being in a token (Node.ts).
// - Which languages are read by a description is its reader's to say:
//   TypeScript's reads TypeScript and JavaScript alike.

export {
  type _Description_Language_,
  type _Variant_Description_,
  type _Fragment_Description_,
  type _Base_Description_,
  type _Axis_Description_,
  type _Order_Description_,
  type _Meant_Unwritten_,
  type _Element_Template_,
  type _Element_Fragment_,
  type _Element_Leaf_,
  type _SYNTAX_Element_,
  type _SYNTAX_PATTERN_Element_,
  type _OMISSIBLE_Element_,
  type _CONTENT_Element_,
  type _SLOT_Element_,
  type _SHARED_Element_,
  type _ATTRIBUTE_Element_,
  type _GROUP_Element_,
  type _CHOICE_Element_,
  type _FRAGMENT_Element_,
  type _OWN_Element_,
  type _Count_Element_,
  type _Binds_Slot_,
  type _Line_Slot_,
  type _Text_Slot_
}

// a language's variants, its fragments, its bases, its axes and its orders;
// and a word of it, a pattern: a syntax token that starts one is all of it,
// never const cut from constant
interface _Description_Language_ {
  variant$: Array<_Variant_Description_>
  fragment$: Array<_Fragment_Description_>
  base$: Array<_Base_Description_>
  axis$: Array<_Axis_Description_>
  order$: Array<_Order_Description_>
  word: string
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
// an OWN among them, or inside one of them, wherever what's inside it goes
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
// outermost. A base that takes none only groups its members, for the slots
// any of them may fill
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

// an order: how tight a base's variants bind, a level at a time, the
// tightest first, each level one name or more, a variant or a base, that
// bind alike. A variant under the base in no level binds tightest of all: it
// starts and ends with tokens of its own, a name, a call's ( and ) round it
interface _Order_Description_ {
  base: string
  level$: [
    _Level_Order_,
    ...Array<_Level_Order_>
  ]
}

type _Level_Order_ = [
  string,
  ...Array<string>
]

// what an axis means where none of its options is written: none of them,
// static unwritten not static; or one, an access word unwritten public
type _Meant_Unwritten_ =
  | { kind: "NO_OPTION" }
  | { kind: "OPTION", option: string }

// an element of a template, each as often as its count says
type _Element_Template_ =
  | _Element_Leaf_
  | _GROUP_Element_<_Element_Template_>
  | _CHOICE_Element_<_Element_Template_>
  | _FRAGMENT_Element_<_Element_Template_>

// an element of a fragment: any of a template's, or where what's inside the
// fragment goes, at any depth
type _Element_Fragment_ =
  | _Element_Leaf_
  | _GROUP_Element_<_Element_Fragment_>
  | _CHOICE_Element_<_Element_Fragment_>
  | _FRAGMENT_Element_<_Element_Fragment_>
  | _OWN_Element_

// an element with no elements in it
type _Element_Leaf_ =
  | _SYNTAX_Element_
  | _SYNTAX_PATTERN_Element_
  | _OMISSIBLE_Element_
  | _CONTENT_Element_
  | _SLOT_Element_
  | _SHARED_Element_
  | _ATTRIBUTE_Element_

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

// a syntax token that may be left out, but only before what a pattern
// matches, from where it would have been: a ; at a line's end or before a }
interface _OMISSIBLE_Element_ {
  kind: "OMISSIBLE"
  text$: [
    string,
    ...Array<string>
  ]
  before: string
  count: _Count_Element_
}

// a token the writer decides, a name, a number, a word, what it is its
// variant's to say: its text any the pattern matches whole, a regular
// expression read with Unicode, but none of except$
interface _CONTENT_Element_ {
  kind: "CONTENT"
  pattern: string
  except$: Array<string>
  count: _Count_Element_
}

// a node in a slot, by its label; what may fill it, each a variant or a base;
// how tight that has to bind; the syntax it never starts with, a statement's
// expression never with {, which starts a block; where on its line it lies;
// and what its text is
interface _SLOT_Element_ {
  kind: "SLOT"
  label: string
  fill$: [
    string,
    ...Array<string>
  ]
  binds: _Binds_Slot_
  never$: Array<string>
  line: _Line_Slot_
  text: _Text_Slot_
  count: _Count_Element_
}

// a node filling two or more slots at once, by their labels; and what may
// fill them all, each a variant or a base
interface _SHARED_Element_ {
  kind: "SHARED"
  label$: [
    string,
    string,
    ...Array<string>
  ]
  fill$: [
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
interface _GROUP_Element_<Element> {
  kind: "GROUP"
  element$: [
    Element,
    Element,
    ...Array<Element>
  ]
  count: _Count_Element_
}

// one of its options each time, as often as the choice's count says: a
// file's statements and comments, in any order
interface _CHOICE_Element_<Element> {
  kind: "CHOICE"
  option$: [
    Element,
    Element,
    ...Array<Element>
  ]
  count: _Count_Element_
}

// a fragment placed, by its name, and what goes inside it, where its OWN
// elements are, nothing where it has none: its template in this element's
// place, as often as the count says
interface _FRAGMENT_Element_<Element> {
  kind: "FRAGMENT"
  fragment: string
  inside$: Array<Element>
  count: _Count_Element_
}

// where what's inside a fragment goes: what it's placed with, or its taker
interface _OWN_Element_ {
  kind: "OWN"
}

// how tight what fills a slot binds, beside the node the slot's in: any way;
// as tight or tighter; or tighter only
type _Binds_Slot_ =
  | "ANY"
  | "AS_TIGHT"
  | "TIGHTER"

// where what fills a slot lies: anywhere; on the line of the token before it;
// or above what's after it, first on its line, no blank line between
type _Line_Slot_ =
  | "ANYWHERE"
  | "SAME"
  | "ABOVE"

// the text what fills a slot is read from: whatever it turns out to be; or
// cut first, all a pattern matches from where the slot starts, whitespace
// too, what fills it then read inside that and nowhere else
type _Text_Slot_ =
  | { kind: "AS_READ" }
  | { kind: "CUT", pattern: string }

// exactly once; none or once; none or more; once or more
type _Count_Element_ =
  | "ONE"
  | "ZERO_OR_ONE"
  | "ZERO_OR_MORE"
  | "ONE_OR_MORE"
