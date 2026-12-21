// Helpers for writing a language's description (Description.ts), one for each
// kind of element, once unless a count's put round it: slot("name"),
// zeroOrOne(syntax(";")). They only shorten the writing: what they give is
// the element itself, plain data.

import {
  type _Element_Template_,
  type _OWN_Element_
} from "./Description.ts"

export {
  syntax,
  syntaxPattern,
  content,
  slot,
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

// one text, fixed; more, chosen among
function syntax(text: string, ...more: Array<string>): _Element_Template_ {
  return { kind: "SYNTAX", text$: [text, ...more], count: "ONE" }
}

function syntaxPattern(pattern: string): _Element_Template_ {
  return { kind: "SYNTAX_PATTERN", pattern, count: "ONE" }
}

function content(): _Element_Template_ {
  return { kind: "CONTENT", count: "ONE" }
}

function slot(label: string): _Element_Template_ {
  return { kind: "SLOT", label, count: "ONE" }
}

function shared(first: string, second: string, ...more: Array<string>): _Element_Template_ {
  return { kind: "SHARED", label$: [first, second, ...more], count: "ONE" }
}

function attribute(axis: string): _Element_Template_ {
  return { kind: "ATTRIBUTE", axis, count: "ONE" }
}

function group(first: _Element_Template_, second: _Element_Template_, ...more: Array<_Element_Template_>): _Element_Template_ {
  return { kind: "GROUP", element$: [first, second, ...more], count: "ONE" }
}

function choice(first: _Element_Template_, second: _Element_Template_, ...more: Array<_Element_Template_>): _Element_Template_ {
  return { kind: "CHOICE", option$: [first, second, ...more], count: "ONE" }
}

// a fragment placed, by its name
function fragment(name: string): _Element_Template_ {
  return { kind: "FRAGMENT", fragment: name, count: "ONE" }
}

// where a fragment's taker goes, no count of its own
function own(): _OWN_Element_ {
  return { kind: "OWN" }
}

function zeroOrOne(element: _Element_Template_): _Element_Template_ {
  return { ...element, count: "ZERO_OR_ONE" }
}

function zeroOrMore(element: _Element_Template_): _Element_Template_ {
  return { ...element, count: "ZERO_OR_MORE" }
}

function oneOrMore(element: _Element_Template_): _Element_Template_ {
  return { ...element, count: "ONE_OR_MORE" }
}
