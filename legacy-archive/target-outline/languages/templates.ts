// Helpers for writing a language's description: each element of a template,
// once unless a count says otherwise
import type {
  _Element_Template_,
  _Says_Element_,
  _Standing_Description_
} from "./Variant_Tree.ts"

export {
  syntax,
  syntaxPattern,
  says,
  slot,
  shared,
  attribute,
  group,
  choice,
  syntaxEach,
  zeroOrOne,
  zeroOrMore,
  oneOrMore,
  settled,
  carried,
  stale
}

function syntax(text: string, ...more: Array<string>): _Element_Template_ {
  return { kind: "SYNTAX", text$: [text, ...more], count: "ONE" }
}

// a syntax token of any text the pattern matches, chosen
function syntaxPattern(pattern: string): _Element_Template_ {
  return { kind: "SYNTAX_PATTERN", pattern, count: "ONE" }
}

function says(kind: _Says_Element_, ...more: Array<_Says_Element_>): _Element_Template_ {
  return { kind: "SAYS", says$: [kind, ...more], count: "ONE" }
}

function slot(label: string): _Element_Template_ {
  return { kind: "SLOT", label, count: "ONE" }
}

// slots one node shares, filling each at once
function shared(first: string, second: string, ...more: Array<string>): _Element_Template_ {
  return { kind: "SHARED", label$: [first, second, ...more], count: "ONE" }
}

// an attribute, by its axis
function attribute(axis: string): _Element_Template_ {
  return { kind: "ATTRIBUTE", axis, count: "ONE" }
}

function group(first: _Element_Template_, second: _Element_Template_, ...more: Array<_Element_Template_>): _Element_Template_ {
  return { kind: "GROUP", element$: [first, second, ...more], count: "ONE" }
}

function choice(...option$: [_Element_Template_, _Element_Template_, ...Array<_Element_Template_>]): _Element_Template_ {
  return { kind: "CHOICE", option$, count: "ONE" }
}

// several syntax texts, each fixed, its own element, for a choice among them
function syntaxEach(first: string, second: string, ...more: Array<string>): [_Element_Template_, _Element_Template_, ...Array<_Element_Template_>] {
  return [syntax(first), syntax(second), ...more.map((text) => syntax(text))]
}

// where an entry stands: settled by these cases, carried over, or stale and
// why
function settled(name: string, first: string, ...more: Array<string>): _Standing_Description_ {
  return { name, standing: { kind: "SETTLED", by: [first, ...more] } }
}

function carried(name: string): _Standing_Description_ {
  return { name, standing: { kind: "CARRIED" } }
}

function stale(name: string, why: string): _Standing_Description_ {
  return { name, standing: { kind: "STALE", why } }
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
