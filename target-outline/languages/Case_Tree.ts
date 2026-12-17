// A tree case: a snippet in one language, and the tree it's read as. The
// tree's shape is one for every language, ours, so diffs can be made from it
// whatever the language: a parser's tree is where a language's reading
// starts, not what it gives. Its structure is ours, shaped as a reader reads
// the language; its names are the language's own tools' where a node truly
// is theirs, ours where it isn't.

export {
  type _Case_Tree_,
  type _Language_Case_,
  type _Node_Tree_,
  type _Part_Node_,
  type _SYNTAX_Part_,
  type _NAME_Part_,
  type _REFERENCE_Part_,
  type _LITERAL_Part_,
  type _WORD_Part_,
  type _SLOT_Part_,
  type _SHARED_Part_,
  type _ATTRIBUTE_Part_,
  type _Span_Token_
}

interface _Case_Tree_ {
  title: string
  description: string
  language: _Language_Case_
  snippet: string
  tree: _Node_Tree_
  note$: Array<string>
}

type _Language_Case_ =
  | "JAVASCRIPT"
  | "TYPESCRIPT"
  | "MARKDOWN"
  | "TEXT"

// a node: its variant, what it is in its language, its name there; and its
// parts, in the order they're written: every node the same, so whatever
// walks a tree walks every language's alike. Where a node lies is never
// written: it runs from its first part to its last. Every character of the
// snippet that isn't whitespace is in exactly one token; whitespace is never
// a token, it lies between them
interface _Node_Tree_ {
  variant: string
  part$: [
    _Part_Node_,
    ...Array<_Part_Node_>
  ]
}

// a part: a token its variant is written with, its syntax; a token of what
// the node itself says, a name it declares, a name it uses, a value written
// out, a word of prose; a node in a slot, or shared by slots, a part of the
// thing; or a node saying something of it, an attribute
type _Part_Node_ =
  | _SYNTAX_Part_
  | _NAME_Part_
  | _REFERENCE_Part_
  | _LITERAL_Part_
  | _WORD_Part_
  | _SLOT_Part_
  | _SHARED_Part_
  | _ATTRIBUTE_Part_

// a token of its variant's syntax, if, (, ;, a call's comma, and how free its
// text is: fixed, the one text its place allows; chosen, one of the few its
// grammar allows there, let or const, an operator
interface _SYNTAX_Part_ {
  kind: "SYNTAX"
  span: _Span_Token_
  freedom:
    | "FIXED"
    | "CHOSEN"
}

// a name being declared, total in const total: open, its text whatever its
// author chose
interface _NAME_Part_ {
  kind: "NAME"
  span: _Span_Token_
}

// a name being used, sum, price: bounded, one of what the program has in
// scope. What kind of thing it names, a variable, a function, a type, is its
// language's to say, later
interface _REFERENCE_Part_ {
  kind: "REFERENCE"
  span: _Span_Token_
}

// a value written out, 0.9, 500: open
interface _LITERAL_Part_ {
  kind: "LITERAL"
  span: _Span_Token_
}

// a word of prose, hello: open
interface _WORD_Part_ {
  kind: "WORD"
  span: _Span_Token_
}

// a node in a slot, by the slot's label, a condition, a body: the labels
// its parent's variant has, as its language describes it. What a label means
// is its language's to say: a label is only ever matched, the same or not. A
// slot filled more than once, a block's statements, a call's arguments, is
// the same label on each part that fills it
interface _SLOT_Part_ {
  kind: "SLOT"
  label: string
  node: _Node_Tree_
}

// a node shared by slots, filling each of them at once, by their labels, two
// or more: a shorthand property's name and its value, written once
interface _SHARED_Part_ {
  kind: "SHARED"
  label$: [
    string,
    string,
    ...Array<string>
  ]
  node: _Node_Tree_
}

// a node saying something of its parent, by its axis, private, static, its
// variant one of the axis's options, as its language describes them: where
// a slot holds a part of the thing, an attribute holds what's said of it
interface _ATTRIBUTE_Part_ {
  kind: "ATTRIBUTE"
  axis: string
  node: _Node_Tree_
}

// where a token is in the snippet, in code points: its first, and the one
// after its last
type _Span_Token_ = [
  number,
  number
]
