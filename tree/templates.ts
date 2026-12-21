// Helpers for writing a language's description (Description.ts), one for each
// kind of element, once unless a count's put round it: syntax("const"),
// zeroOrOne(slot("type", "Type")). They only shorten the writing: what they
// give is the element itself, plain data.

import {
  type _Element_Template_,
  type _Element_Fragment_,
  type _GROUP_Element_,
  type _CHOICE_Element_,
  type _FRAGMENT_Element_,
  type _SLOT_Element_,
  type _OWN_Element_
} from "./Description.ts"

export {
  syntax,
  syntaxPattern,
  omissible,
  content,
  slot,
  asTight,
  tighter,
  neverStarting,
  sameLine,
  above,
  cut,
  shared,
  attribute,
  group,
  choice,
  fragment,
  own,
  zeroOrOne,
  zeroOrMore,
  oneOrMore
}

// an element with a count: any but an OWN
type _Element_Counted_ = Exclude<_Element_Fragment_, _OWN_Element_>

// one text, fixed; more, chosen among
function syntax(text: string, ...more: Array<string>): _Element_Template_ {
  return { kind: "SYNTAX", text$: [text, ...more], count: "ONE" }
}

function syntaxPattern(pattern: string): _Element_Template_ {
  return { kind: "SYNTAX_PATTERN", pattern, count: "ONE" }
}

// a syntax token left out only before what the pattern matches
function omissible(before: string, text: string, ...more: Array<string>): _Element_Template_ {
  return { kind: "OMISSIBLE", text$: [text, ...more], before, count: "ONE" }
}

// a token of any text the pattern matches, but none of those after it
function content(pattern: string, ...except$: Array<string>): _Element_Template_ {
  return { kind: "CONTENT", pattern, except$, count: "ONE" }
}

// a slot, by its label, and what may fill it, each a variant or a base
function slot(label: string, fill: string, ...more: Array<string>): _SLOT_Element_ {
  return { kind: "SLOT", label, fill$: [fill, ...more], binds: "ANY", never$: [], line: "ANYWHERE", text: { kind: "AS_READ" }, count: "ONE" }
}

// a slot whose fill binds as tight as the node it's in, or tighter
function asTight(element: _SLOT_Element_): _SLOT_Element_ {
  return { ...element, binds: "AS_TIGHT" }
}

// a slot whose fill binds tighter than the node it's in
function tighter(element: _SLOT_Element_): _SLOT_Element_ {
  return { ...element, binds: "TIGHTER" }
}

// a slot never filled by what starts with one of these
function neverStarting(element: _SLOT_Element_, ...never$: Array<string>): _SLOT_Element_ {
  return { ...element, never$ }
}

// a slot on the line of the token before it
function sameLine(element: _SLOT_Element_): _SLOT_Element_ {
  return { ...element, line: "SAME" }
}

// a slot above what's after it, no blank line between
function above(element: _SLOT_Element_): _SLOT_Element_ {
  return { ...element, line: "ABOVE" }
}

// a slot whose text is cut first, all the pattern matches
function cut(pattern: string, element: _SLOT_Element_): _SLOT_Element_ {
  return { ...element, text: { kind: "CUT", pattern } }
}

// slots one node fills, by their labels, and what may fill them
function shared(label$: [string, string, ...Array<string>], fill: string, ...more: Array<string>): _Element_Template_ {
  return { kind: "SHARED", label$, fill$: [fill, ...more], count: "ONE" }
}

function attribute(axis: string): _Element_Template_ {
  return { kind: "ATTRIBUTE", axis, count: "ONE" }
}

// a group, a choice and a placed fragment hold a template's elements, or, an
// OWN at any depth among them, a fragment's, and are then only a fragment's
function group(first: _Element_Template_, second: _Element_Template_, ...more: Array<_Element_Template_>): _GROUP_Element_<_Element_Template_>
function group(first: _Element_Fragment_, second: _Element_Fragment_, ...more: Array<_Element_Fragment_>): _GROUP_Element_<_Element_Fragment_>
function group(first: _Element_Fragment_, second: _Element_Fragment_, ...more: Array<_Element_Fragment_>): _GROUP_Element_<_Element_Fragment_> {
  return { kind: "GROUP", element$: [first, second, ...more], count: "ONE" }
}

function choice(first: _Element_Template_, second: _Element_Template_, ...more: Array<_Element_Template_>): _CHOICE_Element_<_Element_Template_>
function choice(first: _Element_Fragment_, second: _Element_Fragment_, ...more: Array<_Element_Fragment_>): _CHOICE_Element_<_Element_Fragment_>
function choice(first: _Element_Fragment_, second: _Element_Fragment_, ...more: Array<_Element_Fragment_>): _CHOICE_Element_<_Element_Fragment_> {
  return { kind: "CHOICE", option$: [first, second, ...more], count: "ONE" }
}

// a fragment placed, by its name, and what goes inside it
function fragment(name: string, ...inside$: Array<_Element_Template_>): _FRAGMENT_Element_<_Element_Template_>
function fragment(name: string, ...inside$: Array<_Element_Fragment_>): _FRAGMENT_Element_<_Element_Fragment_>
function fragment(name: string, ...inside$: Array<_Element_Fragment_>): _FRAGMENT_Element_<_Element_Fragment_> {
  return { kind: "FRAGMENT", fragment: name, inside$, count: "ONE" }
}

// where what's inside a fragment goes, no count of its own
function own(): _OWN_Element_ {
  return { kind: "OWN" }
}

function zeroOrOne<Element extends _Element_Counted_>(element: Element): Element {
  return { ...element, count: "ZERO_OR_ONE" }
}

function zeroOrMore<Element extends _Element_Counted_>(element: Element): Element {
  return { ...element, count: "ZERO_OR_MORE" }
}

function oneOrMore<Element extends _Element_Counted_>(element: Element): Element {
  return { ...element, count: "ONE_OR_MORE" }
}
