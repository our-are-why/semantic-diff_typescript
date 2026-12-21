// TypeScript's description: written with fragments, it says what the
// archive's says written whole; every name it gives is one it has; and the
// settled trees' nodes each fill a slot that takes them.

import { describe, expect, test } from "bun:test"
import { Glob } from "bun"
import { expandVariant, type _Element_Expanded_ } from "../tree/expand.ts"
import { TYPESCRIPT__Description_Language as DESCRIPTION } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { DESCRIPTION__TYPESCRIPT } from "../legacy-archive/target-outline/languages/typescript/Variants_TypeScript.ts"
import type { _Element_Template_ as _Element_Archive_ } from "../legacy-archive/target-outline/languages/Variant_Tree.ts"

const variant$ = DESCRIPTION.variant$.map(({ variant }) => variant)
const base$ = DESCRIPTION.base$.map(({ base }) => base)

// each variant's template, and in it each place a node goes, by its label or
// its axis, and what's named to fill it
const template$ = new Map(DESCRIPTION.variant$.map((variant) => [variant.variant, expandVariant(DESCRIPTION, variant)]))
const place$ = [...template$].flatMap(([variant, template]) => template.flatMap(place$Of).map((place) => ({ variant, ...place })))

function place$Of(element: _Element_Expanded_): Array<{ place: string, fill$: Array<string> }> {
  switch (element.kind) {
    case "SLOT":
      return [{ place: element.label, fill$: element.fill$ }]
    case "SHARED":
      return element.label$.map((label) => ({ place: label, fill$: element.fill$ }))
    case "ATTRIBUTE":
      return [{ place: `@${element.axis}`, fill$: DESCRIPTION.axis$.filter(({ axis }) => axis === element.axis).flatMap(({ option$ }) => option$) }]
    case "GROUP":
      return element.element$.flatMap(place$Of)
    case "CHOICE":
      return element.option$.flatMap(place$Of)
    default:
      return []
  }
}

// the variants a name stands for: a variant, itself; a base, every one
// under it
function under(name: string): Array<string> {
  const base = DESCRIPTION.base$.find((each) => each.base === name)
  return base === undefined ? [name] : base.member$.flatMap(under)
}

const admitted$ = new Set(place$.flatMap(({ variant, place, fill$ }) => fill$.flatMap(under).map((fill) => `${variant}.${place}: ${fill}`)))

describe("against the archive's", () => {
  // an element as the archive has it, in the slate's kinds: its SAYS,
  // whatever it says, CONTENT
  function fromArchive(element: _Element_Archive_): unknown {
    switch (element.kind) {
      case "SAYS":
        return { kind: "CONTENT", count: element.count }
      case "SYNTAX_PATTERN":
        return { kind: "SYNTAX_PATTERN", count: element.count }
      case "GROUP":
        return { ...element, element$: element.element$.map(fromArchive) }
      case "CHOICE":
        return { ...element, option$: element.option$.map(fromArchive) }
      default:
        return element
    }
  }

  // an element as the slate has it, but for what fills its slots and how
  // tight that binds, which the archive never said, and what its tokens' patterns are, said here closer
  function unfilled(element: _Element_Expanded_): unknown {
    switch (element.kind) {
      case "CONTENT":
      case "SYNTAX_PATTERN":
        return { kind: element.kind, count: element.count }
      case "SLOT":
        return { kind: "SLOT", label: element.label, count: element.count }
      case "SHARED":
        return { kind: "SHARED", label$: element.label$, count: element.count }
      case "GROUP":
        return { ...element, element$: element.element$.map(unfilled) }
      case "CHOICE":
        return { ...element, option$: element.option$.map(unfilled) }
      default:
        return element
    }
  }

  const archived = new Map(DESCRIPTION__TYPESCRIPT.variant$.map(({ variant, template }) => [variant, template.map(fromArchive)]))

  // the trees the user judged were drawn by the archive's, so none of them
  // changes; a template a later round changes leaves this comparison, the
  // round's cases holding it from then on
  test.each(variant$)("%s expands to the archive's template", (variant) => {
    expect(template$.get(variant)!.map(unfilled)).toEqual(archived.get(variant)!)
  })

  test("each axis is the archive's", () => {
    const axis$ = new Map(DESCRIPTION__TYPESCRIPT.axis$.map((axis) => [axis.axis, axis]))
    for (const axis of DESCRIPTION.axis$) expect(axis).toEqual(axis$.get(axis.axis)!)
  })
})

describe("the names it gives", () => {
  test("are each given once, a base's members in one base only", () => {
    const name$ = [...variant$, ...base$, ...DESCRIPTION.fragment$.map(({ fragment }) => fragment), ...DESCRIPTION.axis$.map(({ axis }) => axis)]
    expect(name$.filter((name, index) => name$.indexOf(name) !== index)).toEqual([])
    const member$ = DESCRIPTION.base$.flatMap(({ member$ }) => member$)
    expect(member$.filter((member, index) => member$.indexOf(member) !== index)).toEqual([])
  })

  test("to fill a slot, an attribute or a base are each a variant or a base it has", () => {
    const named$ = [...place$.flatMap(({ fill$ }) => fill$), ...DESCRIPTION.base$.flatMap(({ member$ }) => member$)]
    expect(named$.filter((name) => ![...variant$, ...base$].includes(name))).toEqual([])
  })

  test("reach every variant from the file down, none left that nothing can hold", () => {
    const reached = new Set(["SourceFile"])
    for (const variant of reached) for (const { fill$ } of place$.filter((place) => place.variant === variant)) for (const fill of fill$.flatMap(under)) reached.add(fill)
    expect(variant$.filter((variant) => !reached.has(variant))).toEqual([])
  })
})

// a node of a case, as far as these need it
interface _Node_Case_ {
  variant: string
  part$: Array<{ kind: string, span?: [number, number], label?: string, label$?: Array<string>, axis?: string, node?: _Node_Case_ }>
}

const variant$Of = (node: _Node_Case_): Array<string> => [node.variant, ...node.part$.flatMap(({ node: held }) => held === undefined ? [] : variant$Of(held))]

// the settled trees: both of each structural case, and the archive's tree
// cases, those of the variants here
const ROOT = `${import.meta.dir}/..`
const structural$ = await Promise.all([...new Glob("structural/cases/*.json").scanSync(ROOT)].sort().map(async (file) => {
  const { original, proposal } = await Bun.file(`${ROOT}/${file}`).json()
  return { file, read$: [original, proposal] as Array<{ snippet: string, tree: _Node_Case_ }> }
}))
const archived$ = await Promise.all([...new Glob("legacy-archive/target-outline/languages/typescript/cases/*.json").scanSync(ROOT)].sort().map(async (file) => {
  const { snippet, tree } = await Bun.file(`${ROOT}/${file}`).json()
  return { file, read$: [{ snippet, tree }] as Array<{ snippet: string, tree: _Node_Case_ }> }
}))
const case$ = [...structural$, ...archived$.filter(({ read$ }) => read$.every(({ tree }) => variant$Of(tree).every((variant) => variant$.includes(variant))))]

test("the settled trees held to it are every structural case's, and the archive's of the variants here, half of them", () => {
  expect(structural$.length).toBe(62)
  expect(case$.length - structural$.length).toBeGreaterThanOrEqual(archived$.length / 2)
})

describe("what fills each slot", () => {
  function filled$Of(node: _Node_Case_): Array<string> {
    return node.part$.flatMap(({ label, label$, axis, node: held }) => held === undefined ? [] : [
      ...(label$ ?? [label ?? `@${axis}`]).map((place) => `${node.variant}.${place}: ${held.variant}`),
      ...filled$Of(held)
    ])
  }

  test.each(case$.map(({ file, read$ }) => [file, read$] as const))("is what its slot takes, in %s", (_file, read$) => {
    const filled$ = read$.flatMap(({ tree }) => filled$Of(tree))
    expect(filled$.length).toBeGreaterThan(0)
    expect(filled$.filter((filled) => !admitted$.has(filled))).toEqual([])
  })

  test("is never what the language wouldn't have there", () => {
    expect(admitted$.has("PlusExpression.left: NumericLiteral")).toBe(true)
    expect(admitted$.has("PlusExpression.left: ReturnStatement")).toBe(false)
    // a spread in a list only, never on its own
    expect(admitted$.has("ArgumentList.items: SpreadElement")).toBe(true)
    expect(admitted$.has("ConstDeclaration.value: SpreadElement")).toBe(false)
    // a declaration in a block, never a branch's whole body
    expect(admitted$.has("Block.statements: ConstDeclaration")).toBe(true)
    expect(admitted$.has("IfBlock.body: ConstDeclaration")).toBe(false)
    // a name by what it does there: declared, referred to, or a member's
    expect(admitted$.has("ConstDeclaration.name: BindingIdentifier")).toBe(true)
    expect(admitted$.has("ConstDeclaration.name: IdentifierReference")).toBe(false)
    expect(admitted$.has("PropertyAccess.name: IdentifierReference")).toBe(false)
  })
})

describe("how tight what fills a slot binds", () => {
  const [order] = DESCRIPTION.order$
  const ordered$ = under(order!.base)

  // how tight a variant binds: its level, the tightest first, those in none
  // tightest of all
  const levelOf = (variant: string) => 1 + order!.level$.findIndex((level) => level.flatMap(under).includes(variant))

  const BOUND: Record<"ANY" | "AS_TIGHT" | "TIGHTER", (fill: number, own: number) => boolean> = {
    ANY: () => true,
    AS_TIGHT: (fill, own) => fill <= own,
    TIGHTER: (fill, own) => fill < own
  }

  function slot$Of(element: _Element_Expanded_): Array<_Element_Expanded_ & { kind: "SLOT" }> {
    switch (element.kind) {
      case "SLOT":
        return [element]
      case "GROUP":
        return element.element$.flatMap(slot$Of)
      case "CHOICE":
        return element.option$.flatMap(slot$Of)
      default:
        return []
    }
  }

  // whether what fills a variant's slot may be of a variant with no ( ) round
  // it, by how tight it binds
  function holds(variant: string, label: string, fill: string): boolean {
    return !ordered$.includes(fill) || template$.get(variant)!.flatMap(slot$Of).filter((slot) => slot.label === label).every(({ binds }) => BOUND[binds](levelOf(fill), levelOf(variant)))
  }

  test("an order's levels are each of variants under its base, none in two", () => {
    const leveled$ = order!.level$.flatMap((level) => level.flatMap(under))
    expect(leveled$.filter((variant, index) => !ordered$.includes(variant) || leveled$.indexOf(variant) !== index)).toEqual([])
  })

  // a + b * c is read two ways where one's missing
  test("a variant starting or ending with an expression has a level, and the one it starts with is bound", () => {
    const edge$ = ordered$.flatMap((variant) => [template$.get(variant)!.at(0)!, template$.get(variant)!.at(-1)!].map((element, index) => ({ variant, element, index })))
      .filter(({ element }) => element.kind === "SLOT" && element.fill$.includes(order!.base))
    expect(edge$.length).toBeGreaterThan(0)
    expect(edge$.filter(({ variant, element, index }) => levelOf(variant) === 0 || (index === 0 && element.kind === "SLOT" && element.binds === "ANY"))).toEqual([])
  })

  test("the operators group as the language has them", () => {
    // a * b + c, a + b * c: the * inside the +, never the + inside the *
    expect(holds("PlusExpression", "left", "AsteriskExpression")).toBe(true)
    expect(holds("PlusExpression", "right", "AsteriskExpression")).toBe(true)
    expect(holds("AsteriskExpression", "left", "PlusExpression")).toBe(false)
    expect(holds("AsteriskExpression", "right", "PlusExpression")).toBe(false)
    // a + b + c, a * b / c: from the left
    expect(holds("PlusExpression", "left", "PlusExpression")).toBe(true)
    expect(holds("PlusExpression", "right", "PlusExpression")).toBe(false)
    expect(holds("SlashExpression", "left", "AsteriskExpression")).toBe(true)
    expect(holds("SlashExpression", "right", "AsteriskExpression")).toBe(false)
    // a && b ? c : d; a ? b : c ? d : e, from the right
    expect(holds("ConditionalExpression", "condition", "AmpersandAmpersandExpression")).toBe(true)
    expect(holds("AmpersandAmpersandExpression", "right", "ConditionalExpression")).toBe(false)
    expect(holds("ConditionalExpression", "condition", "ConditionalExpression")).toBe(false)
    expect(holds("ConditionalExpression", "whenFalse", "ConditionalExpression")).toBe(true)
    // a = b = c, from the right; a = b && c
    expect(holds("EqualsExpression", "value", "EqualsExpression")).toBe(true)
    expect(holds("AmpersandAmpersandExpression", "left", "EqualsExpression")).toBe(false)
    expect(holds("ConditionalExpression", "condition", "EqualsExpression")).toBe(false)
    // a.b().c(), a chain; a + b(), the call b's alone
    expect(holds("CallExpression", "callee", "AccessExpression")).toBe(true)
    expect(holds("AccessExpression", "object", "CallExpression")).toBe(true)
    expect(holds("CallExpression", "callee", "PlusExpression")).toBe(false)
    // anything, with ( ) round it
    expect(holds("AsteriskExpression", "right", "ParenthesizedExpression")).toBe(true)
    expect(holds("CallExpression", "callee", "ParenthesizedExpression")).toBe(true)
  })

  test.each(case$.map(({ file, read$ }) => [file, read$] as const))("is as tight as its slot asks, in %s", (_file, read$) => {
    const held$Of = (node: _Node_Case_): Array<[string, string, string]> => node.part$.flatMap(({ label, node: held }): Array<[string, string, string]> => held === undefined ? [] : [...(label === undefined ? [] : [[node.variant, label, held.variant] as [string, string, string]]), ...held$Of(held)])
    expect(read$.flatMap(({ tree }) => held$Of(tree)).filter((held) => !holds(...held))).toEqual([])
  })
})

describe("what the writer's tokens may be", () => {
  function content$Of(element: _Element_Expanded_): Array<{ pattern: string, except$: Array<string> }> {
    switch (element.kind) {
      case "CONTENT":
        return [element]
      case "GROUP":
        return element.element$.flatMap(content$Of)
      case "CHOICE":
        return element.option$.flatMap(content$Of)
      default:
        return []
    }
  }

  const whole = (pattern: string, text: string) => new RegExp(`^(?:${pattern})$`, "u").test(text)

  // whether a variant has a content token of the text
  function may(variant: string, text: string): boolean {
    return template$.get(variant)!.flatMap(content$Of).some(({ pattern, except$ }) => whole(pattern, text) && !except$.includes(text))
  }

  // the texts of a tree's tokens the language doesn't decide, each with its
  // variant
  function written$Of(node: _Node_Case_, character$: Array<string>): Array<[string, string]> {
    return node.part$.flatMap(({ kind, span, node: held }): Array<[string, string]> =>
      held !== undefined ? written$Of(held, character$)
        : span !== undefined && kind !== "SYNTAX" ? [[node.variant, character$.slice(...span).join("")]]
        : [])
  }

  test.each(case$.map(({ file, read$ }) => [file, read$] as const))("is what they are in %s", (_file, read$) => {
    const written$ = read$.flatMap(({ tree, snippet }) => written$Of(tree, [...snippet]))
    expect(written$.length).toBeGreaterThan(0)
    expect(written$.filter(([variant, text]) => !may(variant, text))).toEqual([])
  })

  const taken = (variant: string, ...text$: Array<string>) => expect(text$.filter((text) => !may(variant, text))).toEqual([])
  const refused = (variant: string, ...text$: Array<string>) => expect(text$.filter((text) => may(variant, text))).toEqual([])

  test("a name: a letter of any script, $ or _ first, digits after", () => {
    for (const variant of ["BindingIdentifier", "IdentifierReference", "IdentifierName"]) {
      taken(variant, "total", "$", "_", "_id", "x1", "été", "цена", "価格", "\\u0061bc", "\\u{61}bc", "constant", "undefined", "type", "from", "number")
      refused(variant, "", "1x", "a-b", "a b", "a.b", "#x", "🎉")
    }
  })

  test("a reserved word names a member, never a variable", () => {
    taken("IdentifierName", "default", "class", "new", "if")
    refused("BindingIdentifier", "default", "class", "new", "if")
    refused("IdentifierReference", "default", "null", "true", "this")
  })

  test("a property's name in quotes is one name, whatever's in it but a space or an escape", () => {
    taken("StringPropertyName", "content-type", "default", "404", "a.b", "été")
    refused("StringPropertyName", "", "a b", "a\\n")
  })

  test("a number, however the specification has it written", () => {
    taken("NumericLiteral", "0", "10", "1_000_000", "0.9", ".5", "5.", "1e10", "1.5E-3", "0xFF", "0b1010", "0o17", "0xdead_beef")
    refused("NumericLiteral", "", ".", "1_", "_1", "1__0", "017", "08", "0x", "0b2", "1e", "10n", "-1", "1.2.3", "10px")
  })

  test("a word: letters and digits of any script, what joins them only inside", () => {
    taken("Word", "file", "Don't", "Don’t", "read-only", "state-of-the-art", "3", "2nd", "черновик", "e\u0301te\u0301", "می\u200cخواهم")
    refused("Word", "", "-", "'tis", "dogs'", "a--b", "a b", "file.", "load()", "🎉", "+", "_")
    // a mark with no letter to combine with, as ❤ is followed by, where it had
    // been read as a word
    refused("Word", "\ufe0f", "\u0301", "a-\u0301")
  })

  test("a word is joined by _, by a full stop between letters, by one or a comma between digits", () => {
    taken("Word", "retry_count", "config.json", "1.5", "1,000", "1,000.50")
    refused("Word", "a,b", "1.", ".5", "1.,5", "a..b", "retry count")
    // between a letter and a digit, Unicode's rule doesn't join
    refused("Word", "file2.txt", "a.1")
  })

  test("letters each with its full stop are a word to the last of them", () => {
    taken("Word", "e.g.", "i.e.", "U.S.", "U.S.A.")
    refused("Word", "e.", "etc.", "e.g..")
  })

  test("a mark, a symbol and an escape are each whole, never a part, where 👍🏽 had been cut in two", () => {
    const [mark, symbol, escape] = ["Punctuation", "Symbol", "EscapeSequence"].map((variant) => template$.get(variant)!.flatMap((element) => element.kind === "SYNTAX_PATTERN" ? [element.pattern] : [])[0]!)
    const wrong = (pattern: string, taken$: Array<string>, refused$: Array<string>) => [...taken$.filter((text) => !whole(pattern, text)), ...refused$.filter((text) => whole(pattern, text))]
    expect(wrong(mark!, [".", "—", "«", "。", "_"], ["", "..", "a", "+"])).toEqual([])
    expect(wrong(symbol!, ["+", "©", "🎉", "👍🏽", "❤️", "👩‍🚀", "👨‍👩‍👧", "🇫🇷", "🏴󠁧󠁢󠁳󠁣󠁴󠁿"], ["", "++", "🎉🚀", "👍👍🏽", "a", "."])).toEqual([])
    expect(wrong(escape!, ["\\n", "\\\"", "\\\\", "\\u00e9", "\\u{1f389}", "\\x41"], ["\\", "n", "\\nE", "\\u00e", "\\ "])).toEqual([])
  })

  test("a link stops before the mark that ends its sentence; code is what its backticks hold", () => {
    taken("Source", "https://example.com/retries", "https://example.com/", "http://a.b/c?d=e&f#g", "load()", "a.b")
    refused("Source", "a b", "`")
    const [link] = template$.get("Source")!.flatMap(content$Of)
    const linkIn = (text: string) => new RegExp(link!.pattern, "u").exec(text)?.[0]
    expect(linkIn("See https://example.com/retry.")).toBe("https://example.com/retry")
    expect(linkIn("(https://example.com/retry)")).toBe("https://example.com/retry")
    expect(linkIn("at https://example.com/, then")).toBe("https://example.com/")
  })

  test("never whitespace, whitespace being in no token", () => {
    for (const variant of variant$) refused(variant, " ", "\n", "\t", "\u00a0", "a b", "1 0", "https://a.b c")
  })
})
