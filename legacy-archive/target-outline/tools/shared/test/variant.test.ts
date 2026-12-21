// A variant case's triangle: each template element over the part that fills
// it and the text it covers, an element read no times a cell of its own; a
// node's parts covering its stretch of the snippet, what's round it context;
// a child a stretch of text whatever it holds; the node held to the
// description as a tree's nodes are; and every settled variant case fits.

import { describe, expect, test } from "bun:test"
import { cell$Of, notationOf__Element } from "../source/template.ts"
import { loadCase_Variant, placedOf__Variant } from "../source/loadCase_Variant.ts"
import { NOTHING_PROPOSED, proposedOf } from "../source/loadCase_Tree.ts"
import { attribute, group, says, slot, syntax, syntaxPattern, zeroOrMore, zeroOrOne } from "../../../languages/templates.ts"
import type { _Proposal_Description_ } from "../../../languages/Variant_Tree.ts"
import type { _Node_Variant_ } from "../../../languages/Case_Variant.ts"

const ROOT = `${import.meta.dir}/../../../../`

// a cell as the triangle's description row writes it, and the part it reads
const shown = (cell$: ReturnType<typeof cell$Of>) => cell$?.map((cell) => cell.kind === "PART" ? `${notationOf__Element(cell.element)}:${cell.part}` : `${notationOf__Element(cell.element)}:—`)

describe("a reading's cells", () => {
  test("each element of one part over the part it reads, in the template's order", () => {
    expect(shown(cell$Of([slot("left"), syntax("+"), slot("right")], [{ kind: "SLOT", label: "left" }, { kind: "SYNTAX", text: "+" }, { kind: "SLOT", label: "right" }]))).toEqual(["left:0", "\"+\":1", "right:2"])
  })

  test("an element read no times is a cell of its own, the whole of it as the template writes it", () => {
    const template = [zeroOrMore(slot("decorators")), zeroOrOne(attribute("access")), slot("name"), zeroOrOne(group(syntax(":"), slot("type")))]
    expect(shown(cell$Of(template, [{ kind: "ATTRIBUTE", axis: "access" }, { kind: "SLOT", label: "name" }]))).toEqual(["decorators*:—", "@access?:0", "name:1", "( \":\"  type )?:—"])
  })

  test("a repeated group's elements are each a cell, every time it's read", () => {
    const template = [syntax("("), zeroOrOne(group(slot("items"), zeroOrMore(group(syntax(","), slot("items"))))), syntax(")")]
    expect(shown(cell$Of(template, [{ kind: "SYNTAX", text: "(" }, { kind: "SLOT", label: "items" }, { kind: "SYNTAX", text: "," }, { kind: "SLOT", label: "items" }, { kind: "SYNTAX", text: ")" }])))
      .toEqual(["\"(\":0", "items:1", "\",\":2", "items:3", "\")\":4"])
  })

  test("parts reading no way, or more than one, have no cells", () => {
    expect(cell$Of([slot("left"), syntax("+"), slot("right")], [{ kind: "SLOT", label: "left" }])).toBeUndefined()
    expect(cell$Of([zeroOrOne(slot("a")), zeroOrOne(slot("a"))], [{ kind: "SLOT", label: "a" }])).toBeUndefined()
  })
})

describe("a variant case", () => {
  // a sum read in "total = price + tax;", the assignment round it context
  const PROPOSED: _Proposal_Description_ = { ...NOTHING_PROPOSED, variant$: [{ variant: "Sum", template: [slot("left"), syntax("+"), slot("right")] }, { variant: "Name", template: [says("REFERENCE")] }] }
  const SNIPPET = "total = price + tax;"
  const SUM: _Node_Variant_ = { variant: "Sum", part$: [{ kind: "SLOT", label: "left", variant: "Name", span: [8, 13] }, { kind: "SYNTAX", span: [14, 15], freedom: "FIXED" }, { kind: "SLOT", label: "right", variant: "Name", span: [16, 19] }] }

  test("whose parts cover the node's stretch reads, what's round it context", () => {
    const { placed, problem$ } = placedOf__Variant({ language: "TYPESCRIPT", snippet: SNIPPET, node: SUM, proposed: PROPOSED })
    expect(problem$).toEqual([])
    expect([placed.pointStart, placed.pointEnd]).toEqual([8, 19])
    expect(placed.part$.map((part) => part.text)).toEqual(["price", "+", "tax"])
  })

  test("a child's text may hold whitespace, a token's may not", () => {
    const wide: _Node_Variant_ = { variant: "Sum", part$: [{ kind: "SLOT", label: "left", variant: "Name", span: [0, 13] }, { kind: "SYNTAX", span: [13, 15], freedom: "FIXED" }, { kind: "SLOT", label: "right", variant: "Name", span: [16, 19] }] }
    expect(placedOf__Variant({ language: "TYPESCRIPT", snippet: SNIPPET, node: wide, proposed: PROPOSED }).problem$).toEqual([
      "node.part$[1]: \" +\" holds whitespace",
      "node: Sum's parts, left  \" +\"  right, don't fit its template, left  \"+\"  right"
    ])
  })

  test("a child's variant is one the description has, what it shows in the AST's row", () => {
    const unknown: _Node_Variant_ = { variant: "Sum", part$: [{ kind: "SLOT", label: "left", variant: "Nobody", span: [8, 13] }, SUM.part$[1]!, SUM.part$[2]!] }
    expect(placedOf__Variant({ language: "TYPESCRIPT", snippet: SNIPPET, node: unknown, proposed: PROPOSED }).problem$).toEqual(["node.part$[0]: child Nobody isn't a variant TYPESCRIPT's description has"])
  })

  test("a character inside the node in no part is a problem", () => {
    const gap: _Node_Variant_ = { variant: "Sum", part$: [{ kind: "SLOT", label: "left", variant: "Name", span: [8, 11] }, { kind: "SYNTAX", span: [14, 15], freedom: "FIXED" }, { kind: "SLOT", label: "right", variant: "Name", span: [16, 19] }] }
    expect(placedOf__Variant({ language: "TYPESCRIPT", snippet: SNIPPET, node: gap, proposed: PROPOSED }).problem$).toEqual([
      "point 11, \"c\", inside the node and in no part",
      "point 12, \"e\", inside the node and in no part"
    ])
  })

  test("is held to the description: its parts read one way, its attributes' options its axis's", () => {
    const proposed: _Proposal_Description_ = {
      removed$: [],
      variant$: [{ variant: "Member", template: [zeroOrOne(attribute("access")), says("NAME")] }, { variant: "PrivateKeyword", template: [syntax("private")] }],
      base$: [],
      axis$: [{ axis: "access", option$: ["PrivateKeyword"], unwritten: { kind: "NO_OPTION" } }],
      token$: [],
      region$: [],
      declaration$: [],
      use$: []
    }
    const member = (option: string): _Node_Variant_ => ({ variant: "Member", part$: [{ kind: "ATTRIBUTE", axis: "access", option, span: [0, 7] }, { kind: "NAME", span: [8, 12] }] })
    const right = placedOf__Variant({ language: "TYPESCRIPT", snippet: "private load", node: member("PrivateKeyword"), proposed })
    expect(right.problem$).toEqual([])
    expect(right.placed.cell$?.map((cell) => cell.kind)).toEqual(["PART", "PART"])
    expect(placedOf__Variant({ language: "TYPESCRIPT", snippet: "private load", node: member("PublicKeyword"), proposed }).problem$).toEqual(["node.part$[0]: attribute @access's option PublicKeyword, none of its options, PrivateKeyword"])
    const unread = placedOf__Variant({ language: "TYPESCRIPT", snippet: SNIPPET, node: { variant: "Sum", part$: [SUM.part$[0], SUM.part$[2]!] }, proposed: PROPOSED })
    expect(unread.problem$).toEqual(["point 14, \"+\", inside the node and in no part", "node: Sum's parts, left  right, don't fit its template, left  \"+\"  right"])
    expect(unread.placed.cell$).toBeUndefined()
  })
})

describe("a token rule", () => {
  // a word read in a comment, the rule proposed for words
  const word = (snippet: string, text: string, rule: { rule: string, pattern: string }) => placedOf__Variant({
    language: "TYPESCRIPT",
    snippet,
    node: { variant: "Word", part$: [{ kind: "WORD", span: [snippet.indexOf(text), snippet.indexOf(text) + [...text].length] }] },
    proposed: { ...NOTHING_PROPOSED, token$: [{ kind: "WORD", ...rule }] }
  }).problem$
  const JOINED = { rule: "letters and digits of any script, joined inside by ' or -", pattern: "[\\p{L}\\p{N}]+(?:['’-][\\p{L}\\p{N}]+)*" }
  const LETTERS = { rule: "letters and digits of any script", pattern: "[\\p{L}\\p{N}]+" }

  test("holds a token said to its kind's rule, any script among its letters", () => {
    expect(word("// Don't retry.", "Don't", JOINED)).toEqual([])
    expect(word("// Order a café.", "café", LETTERS)).toEqual([])
    expect(word("// Don't retry.", "Don't", LETTERS)).toEqual(["node.part$[0]: \"Don't\", a word not letters and digits of any script"])
  })

  test("leaves a kind with no rule open", () => {
    expect(placedOf__Variant({ language: "TYPESCRIPT", snippet: "// e-mail", node: { variant: "Word", part$: [{ kind: "WORD", span: [3, 9] }] }, proposed: NOTHING_PROPOSED }).problem$).toEqual([])
  })

  test("whose pattern isn't a regular expression is a problem", () => {
    expect(word("// Retry", "Retry", { rule: "broken", pattern: "[a-" })).toEqual(["token rule of WORD: \"[a-\" isn't a regular expression"])
  })
})

describe("a syntax token held to a pattern", () => {
  // a mark read in a comment, Punctuation's template a pattern
  const PUNCTUATION: _Proposal_Description_ = { ...NOTHING_PROPOSED, variant$: [{ variant: "Punctuation", template: [syntaxPattern("\\p{P}")] }] }
  const mark = (snippet: string, text: string, freedom: "FIXED" | "CHOSEN") => placedOf__Variant({
    language: "TYPESCRIPT",
    snippet,
    node: { variant: "Punctuation", part$: [{ kind: "SYNTAX", freedom, span: [[...snippet].indexOf(text), [...snippet].indexOf(text) + 1] }] },
    proposed: PUNCTUATION
  }).problem$

  test("fits any text the pattern matches whole, any script's marks", () => {
    expect(mark("// Loads it — once.", "—", "CHOSEN")).toEqual([])
    expect(mark("// 保存。", "。", "CHOSEN")).toEqual([])
    expect(mark("// ¿Reintentar?", "¿", "CHOSEN")).toEqual([])
  })

  test("is chosen, one of the pattern's many, never fixed", () => {
    expect(mark("// Loads it — once.", "—", "FIXED")).toEqual(["node.part$[0]: \"—\" fixed, where Punctuation's template has it chosen"])
  })

  test("doesn't fit a text the pattern doesn't match, an emoji not punctuation", () => {
    expect(mark("// Ships 🎉", "🎉", "CHOSEN")).toEqual(["node: Punctuation's parts, \"🎉\", don't fit its template, /\\p{P}/"])
  })

  test("whose pattern isn't a regular expression is a problem", () => {
    const problem$: Array<string> = []
    proposedOf({ variant$: [{ variant: "Punctuation", template: [{ kind: "SYNTAX_PATTERN", pattern: "[a-", count: "ONE" }] }], base$: [], axis$: [], token$: [], removed$: [] }, "proposed", problem$)
    expect(problem$).toEqual(["proposed.variant$[0].template[0].pattern: \"[a-\" isn't a regular expression"])
  })
})

describe("what's settled", () => {
  test("every settled variant case fits its description", async () => {
    const file$ = await Array.fromAsync(new Bun.Glob("target-outline/languages/*/variants/cases/*.json").scan(ROOT))
    for (const file of file$) {
      const loaded = loadCase_Variant({ id: file, text: await Bun.file(ROOT + file).text() })
      expect({ file, kind: loaded.kind, problem$: loaded.problem$ }).toEqual({ file, kind: "PARSED", problem$: [] })
    }
  })
})
