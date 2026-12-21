// A node's parts: tokens, each a piece of the snippet's text, and holders,
// each holding a node. Every language's parts alike.
//
// - A token is SYNTAX, its text the language's to decide, or CONTENT, its
//   text the writer's. What the content is, a name, a number, a word, its
//   node's variant says: nothing here repeats it.
// - A holder is SLOT, SHARED or ATTRIBUTE: a node that's a part of the
//   thing, one that fills several of its slots at once, or one saying
//   something of it.

import { type _Node_Tree_ } from "./Node.ts"

export {
  type _Part_Node_,
  type _SYNTAX_Part_,
  type _CONTENT_Part_,
  type _SLOT_Part_,
  type _SHARED_Part_,
  type _ATTRIBUTE_Part_,
  type _Span_Token_
}

// a part: a token, or a node held
type _Part_Node_ =
  | _SYNTAX_Part_
  | _CONTENT_Part_
  | _SLOT_Part_
  | _SHARED_Part_
  | _ATTRIBUTE_Part_

// a token the language decides, function, (, =>, and how free its text is:
// fixed, the one text its place allows; chosen, one of the few its place
// allows, a sentence's . or ?, an interface member's ; or ,
interface _SYNTAX_Part_ {
  kind: "SYNTAX"
  span: _Span_Token_
  freedom:
    | "FIXED"
    | "CHOSEN"
}

// a token the writer decides: total, price, 10, draft
interface _CONTENT_Part_ {
  kind: "CONTENT"
  span: _Span_Token_
}

// a node in a slot, by the slot's label, a condition, a body, as its
// parent's variant has them. A label is only ever matched, the same or not.
// A slot filled more than once, a block's statements, a call's arguments, is
// the same label on each part that fills it
interface _SLOT_Part_ {
  kind: "SLOT"
  label: string
  node: _Node_Tree_
}

// a node filling two or more slots at once, by their labels: a shorthand
// property's name and its value, written once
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
// variant one of the axis's options: where a slot holds a part of the thing,
// an attribute holds what's said of it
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
