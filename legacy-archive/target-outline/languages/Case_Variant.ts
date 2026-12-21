// A variant case: a snippet in one language and one node read in it, the
// triangle of the snippet, the node and its language's description: the
// node's variant and its parts in order, each a token, or a child by the
// variant it is and the stretch of text it covers, the child's own parts
// another case's; read against its variant's template, the bases it's under
// and the axes of its attributes. Text round the node is context, not read. Shared by every
// language, as the trees are; the description is the language's, the same
// one its trees are held to.

import type {
  _Language_Case_,
  _SYNTAX_Part_,
  _NAME_Part_,
  _REFERENCE_Part_,
  _LITERAL_Part_,
  _WORD_Part_,
  _Span_Token_
} from "./Case_Tree.ts"

export {
  type _Case_Variant_,
  type _Node_Variant_,
  type _Part_Variant_,
  type _SLOT_Child_,
  type _SHARED_Child_,
  type _ATTRIBUTE_Child_
}

interface _Case_Variant_ {
  title: string
  description: string
  language: _Language_Case_
  snippet: string
  node: _Node_Variant_
  note$: Array<string>
}

// the node read: its variant, and its parts in the order they're written;
// where it lies runs from its first part to its last
interface _Node_Variant_ {
  variant: string
  part$: [
    _Part_Variant_,
    ...Array<_Part_Variant_>
  ]
}

// a part: a token, as a tree's are; or a child, in a slot, shared by slots,
// or an attribute, by the variant it is and the text it covers
type _Part_Variant_ =
  | _SYNTAX_Part_
  | _NAME_Part_
  | _REFERENCE_Part_
  | _LITERAL_Part_
  | _WORD_Part_
  | _SLOT_Child_
  | _SHARED_Child_
  | _ATTRIBUTE_Child_

// a child in a slot, by the slot's label, the variant it is and the text
// it covers, whitespace inside it its own
interface _SLOT_Child_ {
  kind: "SLOT"
  label: string
  variant: string
  span: _Span_Token_
}

// a child shared by slots, by their labels, two or more, the variant it is
// and the text it covers
interface _SHARED_Child_ {
  kind: "SHARED"
  label$: [
    string,
    string,
    ...Array<string>
  ]
  variant: string
  span: _Span_Token_
}

// an attribute, by its axis, the option written, a variant, and the text it
// covers
interface _ATTRIBUTE_Child_ {
  kind: "ATTRIBUTE"
  axis: string
  option: string
  span: _Span_Token_
}
