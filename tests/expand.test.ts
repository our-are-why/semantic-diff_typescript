// A variant's template written out (tree/expand.ts): what it takes round its
// own elements, what its bases take round that, and each fragment placed
// among them in its place.

import { describe, expect, test } from "bun:test"
import { expandVariant } from "../tree/expand.ts"
import { choice, fragment, group, own, slot as slotOf, syntax, zeroOrMore, zeroOrOne, oneOrMore } from "../tree/templates.ts"
import type { _Description_Language_, _Element_Template_, _Fragment_Description_ } from "../tree/Description.ts"

// a variant V expanded, in a description of the fragments and bases given:
// plain data, held to elements written with the same helpers
function expanded(given: Partial<_Description_Language_> & { take$?: Array<string>, own$: Array<_Element_Template_> }): unknown {
  const variant = { variant: "V", take$: given.take$ ?? [], own$: given.own$ }
  const description = { variant$: [variant], fragment$: given.fragment$ ?? [], base$: given.base$ ?? [], axis$: [], order$: [], word: "[a-z]+" }
  return expandVariant(description, variant)
}

// a fragment wrapping its taker in the brackets given
function brackets(name: string, open: string, close: string, take$: Array<string> = []): _Fragment_Description_ {
  return { fragment: name, take$, own$: [syntax(open), own(), syntax(close)] }
}

// a slot, what fills it all one here
const slot = (label: string) => slotOf(label, "Any")

const ROUND = brackets("Round", "(", ")")
const SQUARE = brackets("Square", "[", "]")
const CURLY = brackets("Curly", "{", "}")
const LISTED: _Fragment_Description_ = { fragment: "Listed", take$: [], own$: [own(), zeroOrMore(group(syntax(","), own()))] }
const ANNOTATION: _Fragment_Description_ = { fragment: "Annotation", take$: [], own$: [syntax(":"), slot("type")] }

describe("what a variant takes", () => {
  test("goes round its own elements, the first outermost", () => {
    expect(expanded({ fragment$: [ROUND, SQUARE], take$: ["Round", "Square"], own$: [slot("a")] }))
      .toEqual([syntax("("), syntax("["), slot("a"), syntax("]"), syntax(")")])
  })

  test("goes inside what it takes itself", () => {
    expect(expanded({ fragment$: [ROUND, brackets("Square", "[", "]", ["Round"])], take$: ["Square"], own$: [slot("a")] }))
      .toEqual([syntax("("), syntax("["), slot("a"), syntax("]"), syntax(")")])
  })

  test("may give all its parts, its own elements none", () => {
    expect(expanded({ fragment$: [ROUND], take$: ["Round"], own$: [] })).toEqual([syntax("("), syntax(")")])
  })
})

describe("what a variant's bases take", () => {
  test("goes round what the variant takes, the nearest base's innermost", () => {
    expect(expanded({
      fragment$: [ROUND, SQUARE, CURLY],
      base$: [
        { base: "Far", member$: ["Near"], take$: ["Round"] },
        { base: "Near", member$: ["V"], take$: ["Square"] }
      ],
      take$: ["Curly"],
      own$: [slot("a")]
    })).toEqual([syntax("("), syntax("["), syntax("{"), slot("a"), syntax("}"), syntax("]"), syntax(")")])
  })

  test("leaves a variant under another base as it is", () => {
    expect(expanded({ fragment$: [ROUND], base$: [{ base: "Other", member$: ["W"], take$: ["Round"] }], own$: [slot("a")] }))
      .toEqual([slot("a")])
  })
})

describe("a fragment placed", () => {
  test("once is its elements, in its place", () => {
    expect(expanded({ fragment$: [ANNOTATION], own$: [slot("name"), fragment("Annotation"), syntax(";")] }))
      .toEqual([slot("name"), syntax(":"), slot("type"), syntax(";")])
  })

  test("with another count is a group of its elements, that often", () => {
    expect(expanded({ fragment$: [ANNOTATION], own$: [slot("name"), zeroOrOne(fragment("Annotation"))] }))
      .toEqual([slot("name"), zeroOrOne(group(syntax(":"), slot("type")))])
  })

  test("as a choice's option is one option still, a group of its elements", () => {
    expect(expanded({ fragment$: [ANNOTATION], own$: [choice(slot("name"), fragment("Annotation"))] }))
      .toEqual([choice(slot("name"), group(syntax(":"), slot("type")))])
  })

  test("inside a group, or another fragment, is written out there", () => {
    expect(expanded({
      fragment$: [ANNOTATION, { fragment: "Typed", take$: [], own$: [slot("name"), fragment("Annotation")] }],
      own$: [zeroOrMore(group(syntax(","), fragment("Typed")))]
    })).toEqual([zeroOrMore(group(syntax(","), slot("name"), syntax(":"), slot("type")))])
  })

  test("puts what it's placed with where its OWN is, at each of them, in a group too", () => {
    expect(expanded({ fragment$: [LISTED], own$: [syntax("("), fragment("Listed", slot("name"), slot("value")), syntax(")")] }))
      .toEqual([syntax("("), slot("name"), slot("value"), zeroOrMore(group(syntax(","), slot("name"), slot("value"))), syntax(")")])
  })

  test("inside another fragment is given that one's inside where it asks for it", () => {
    expect(expanded({ fragment$: [ROUND, LISTED, { fragment: "Call", take$: [], own$: [slot("callee"), fragment("Round", fragment("Listed", own()))] }], own$: [fragment("Call", slot("item"))] }))
      .toEqual([slot("callee"), syntax("("), slot("item"), zeroOrMore(group(syntax(","), slot("item"))), syntax(")")])
  })

  test("goes inside what it takes", () => {
    expect(expanded({ fragment$: [ROUND, { fragment: "Condition", take$: ["Round"], own$: [slot("condition")] }], own$: [syntax("if"), fragment("Condition")] }))
      .toEqual([syntax("if"), syntax("("), slot("condition"), syntax(")")])
  })

  // a group of one, (a*)?, could be read as none two ways: no group, or a
  // group of none
  test("of one element with a count is that element, as often as both counts say, never a group of one", () => {
    const placed = (count: (element: _Element_Template_) => _Element_Template_, element: _Element_Template_) =>
      expanded({ fragment$: [{ fragment: "One", take$: [], own$: [element] }], own$: [count(fragment("One"))] })
    const a = slot("a")
    expect(placed(zeroOrOne, a)).toEqual([zeroOrOne(a)])
    expect(placed(oneOrMore, a)).toEqual([oneOrMore(a)])
    expect(placed((element) => element, zeroOrMore(a))).toEqual([zeroOrMore(a)])
    expect(placed(zeroOrOne, zeroOrOne(a))).toEqual([zeroOrOne(a)])
    expect(placed(zeroOrOne, oneOrMore(a))).toEqual([zeroOrMore(a)])
    expect(placed(oneOrMore, zeroOrOne(a))).toEqual([zeroOrMore(a)])
    expect(placed(oneOrMore, oneOrMore(a))).toEqual([oneOrMore(a)])
    expect(placed(zeroOrMore, oneOrMore(a))).toEqual([zeroOrMore(a)])
  })
})
