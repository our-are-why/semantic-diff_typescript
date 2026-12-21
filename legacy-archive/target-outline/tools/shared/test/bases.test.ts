// Bases and attributes in a language's description and its trees: a base's
// members hold what it shares, the bases are a tree, an attribute is read only
// where its template has it and its node is one of its axis's options; and
// every settled case and every language's description still holds.

import { describe, expect, test } from "bun:test"
import {
  baseChainOf,
  describedOf,
  descriptionOf,
  entryName$Of,
  entryProblem$Of,
  loadCase_Tree,
  placedOf,
  proposedOf,
  removalProblem$Of,
  NOTHING_PROPOSED
} from "../source/loadCase_Tree.ts"
import { loadCase_TreeDiff } from "../source/loadCase_TreeDiff.ts"
import { readingCountOf } from "../source/template.ts"
import { attribute, says, slot, syntax, zeroOrOne } from "../../../languages/templates.ts"
import type { _Proposal_Description_, _Variant_Description_, _Axis_Description_ } from "../../../languages/Variant_Tree.ts"
import type { _Node_Tree_ } from "../../../languages/Case_Tree.ts"

const ROOT = `${import.meta.dir}/../../../../`

// a sketch's proposal, none but the entries given, nothing taken out but what's given
function entries(entry: Partial<_Proposal_Description_>): _Proposal_Description_ {
  return { ...NOTHING_PROPOSED, ...entry }
}

// a member written with its access word or none, and a name: the variants,
// the axis and the base of the tests
const MEMBER: _Variant_Description_ = { variant: "Member", template: [zeroOrOne(attribute("access")), says("NAME")] }
const PRIVATE: _Variant_Description_ = { variant: "PrivateModifier", template: [syntax("private")] }
const PUBLIC: _Variant_Description_ = { variant: "PublicModifier", template: [syntax("public")] }
const ACCESS: _Axis_Description_ = { axis: "access", option$: ["PublicModifier", "PrivateModifier"], unwritten: { kind: "OPTION", option: "PublicModifier" } }

// "private load": a Member, its access word an attribute of the variant given
function privateLoad(variant: string): _Node_Tree_ {
  return {
    variant: "Member",
    part$: [
      { kind: "ATTRIBUTE", axis: "access", node: { variant, part$: [{ kind: "SYNTAX", span: [0, 7], freedom: "FIXED" }] } },
      { kind: "NAME", span: [8, 12] }
    ]
  }
}

describe("an attribute", () => {
  test("reads where its template has it, and only an attribute of its axis does", () => {
    expect(readingCountOf(MEMBER.template, [{ kind: "ATTRIBUTE", axis: "access" }, { kind: "NAME" }])).toBe(1)
    expect(readingCountOf(MEMBER.template, [{ kind: "NAME" }])).toBe(1)
    expect(readingCountOf(MEMBER.template, [{ kind: "SLOT", label: "access" }, { kind: "NAME" }])).toBe(0)
    expect(readingCountOf(MEMBER.template, [{ kind: "ATTRIBUTE", axis: "static" }, { kind: "NAME" }])).toBe(0)
  })

  test("whose node is one of its axis's options is drawn without a problem", () => {
    const proposed = entries({ variant$: [MEMBER, PRIVATE, PUBLIC], axis$: [ACCESS] })
    expect(placedOf({ language: "TYPESCRIPT", snippet: "private load", tree: privateLoad("PrivateModifier"), proposed }).problem$).toEqual([])
  })

  test("whose node is none of its axis's options is a problem", () => {
    const proposed = entries({ variant$: [MEMBER, PRIVATE, PUBLIC], axis$: [{ ...ACCESS, option$: ["PublicModifier"], unwritten: { kind: "NO_OPTION" } }] })
    expect(placedOf({ language: "TYPESCRIPT", snippet: "private load", tree: privateLoad("PrivateModifier"), proposed }).problem$).toEqual([
      "tree.part$[0]: attribute @access's node PrivateModifier, none of its options, PublicModifier"
    ])
  })

  test("of an axis the description hasn't is a problem, in the tree and in the template", () => {
    const VISIBLE: _Variant_Description_ = { variant: "Member", template: [zeroOrOne(attribute("visibility")), says("NAME")] }
    const tree: _Node_Tree_ = { variant: "Member", part$: [{ kind: "ATTRIBUTE", axis: "visibility", node: { variant: "PrivateModifier", part$: [{ kind: "SYNTAX", span: [0, 7], freedom: "FIXED" }] } }, { kind: "NAME", span: [8, 12] }] }
    expect(placedOf({ language: "TYPESCRIPT", snippet: "private load", tree, proposed: entries({ variant$: [VISIBLE, PRIVATE] }) }).problem$).toEqual([
      "variant Member: attribute @visibility, an axis not described",
      "tree.part$[0]: attribute @visibility, an axis TYPESCRIPT's description hasn't"
    ])
  })
})

describe("an axis", () => {
  test("whose option isn't a variant, or twice, is a problem", () => {
    expect(entryProblem$Of(entries({ variant$: [PUBLIC], axis$: [{ ...ACCESS, option$: ["PublicModifier", "PublicModifier", "Hidden"], unwritten: { kind: "NO_OPTION" } }] }))).toEqual([
      "axis @access: option PublicModifier twice",
      "axis @access: option Hidden, a variant not described"
    ])
  })

  test("meaning unwritten what's none of its options is a problem", () => {
    expect(entryProblem$Of(entries({ variant$: [PUBLIC, PRIVATE], axis$: [{ ...ACCESS, unwritten: { kind: "OPTION", option: "ProtectedModifier" } }] }))).toEqual([
      "axis @access: unwritten, ProtectedModifier, none of its options"
    ])
  })
})

describe("a base", () => {
  const METHOD: _Variant_Description_ = { variant: "Method", template: [zeroOrOne(attribute("access")), slot("name"), slot("parameters"), slot("body")] }
  const FIELD: _Variant_Description_ = { variant: "Field", template: [zeroOrOne(attribute("access")), slot("name"), zeroOrOne(slot("value"))] }

  test("whose members hold the slots it shares and the axes it takes holds", () => {
    expect(entryProblem$Of(entries({ variant$: [METHOD, FIELD, PUBLIC, PRIVATE], axis$: [ACCESS], base$: [{ base: "ClassElement", member$: ["Method", "Field"], label$: ["name"], axis$: ["access"] }] }))).toEqual([])
  })

  test("a member without a slot it shares, or an axis it takes, is a problem", () => {
    expect(entryProblem$Of(entries({ variant$: [METHOD, FIELD, PUBLIC, PRIVATE], axis$: [ACCESS, { axis: "static", option$: ["PublicModifier"], unwritten: { kind: "NO_OPTION" } }], base$: [{ base: "ClassElement", member$: ["Method", "Field"], label$: ["name", "body"], axis$: ["static"] }] }))).toEqual([
      "variant Method: no attribute @static, which its base ClassElement takes",
      "variant Field: no slot body, which its base ClassElement shares",
      "variant Field: no attribute @static, which its base ClassElement takes"
    ])
  })

  test("in a base, its members hold what the base above it shares too", () => {
    expect(entryProblem$Of(entries({ variant$: [METHOD, FIELD, PUBLIC, PRIVATE], axis$: [ACCESS], base$: [
      { base: "Callable", member$: ["Method"], label$: [], axis$: [] },
      { base: "ClassElement", member$: ["Callable", "Field"], label$: ["parameters"], axis$: [] }
    ] }))).toEqual([
      "variant Field: no slot parameters, which its base ClassElement shares"
    ])
  })

  test("whose member is neither a variant nor a base described, or is a variant's name, is a problem", () => {
    expect(entryProblem$Of(entries({ variant$: [METHOD, FIELD, PUBLIC, PRIVATE], axis$: [ACCESS], base$: [{ base: "Field", member$: ["Method", "Accessor"], label$: [], axis$: [] }] }))).toEqual([
      "base Field: a variant's name too",
      "base Field: member Accessor, neither a variant nor a base described"
    ])
  })

  test("a member of two bases is a problem, the bases being a tree", () => {
    expect(entryProblem$Of(entries({ variant$: [METHOD, FIELD, PUBLIC, PRIVATE], axis$: [ACCESS], base$: [
      { base: "ClassElement", member$: ["Method", "Field"], label$: [], axis$: [] },
      { base: "FunctionLike", member$: ["Method"], label$: [], axis$: [] }
    ] }))).toEqual([
      "base ClassElement: member Method, a member of FunctionLike too",
      "base FunctionLike: member Method, a member of ClassElement too"
    ])
  })

  test("among the bases above it is a problem", () => {
    expect(entryProblem$Of(entries({ variant$: [METHOD, PUBLIC, PRIVATE], axis$: [ACCESS], base$: [
      { base: "Outer", member$: ["Inner"], label$: [], axis$: [] },
      { base: "Inner", member$: ["Outer", "Method"], label$: [], axis$: [] }
    ] }))).toEqual([
      "base Outer: among the bases above it",
      "base Inner: among the bases above it"
    ])
  })

  test("chain runs from a variant's own base out to the widest", () => {
    const description = entries({ variant$: [METHOD], base$: [
      { base: "BinaryExpression", member$: ["AdditiveExpression"], label$: [], axis$: [] },
      { base: "AdditiveExpression", member$: ["Method"], label$: [], axis$: [] }
    ] })
    expect(baseChainOf(description, "Method")).toEqual(["AdditiveExpression", "BinaryExpression"])
    expect(baseChainOf(description, "BinaryExpression")).toEqual([])
  })
})

describe("a sketch's proposal", () => {
  test("stands in place of its language's entries of the same names, beside the rest", () => {
    const proposed = entries({ variant$: [{ variant: "NumericLiteral", template: [says("LITERAL")] }], axis$: [ACCESS], base$: [{ base: "Literal", member$: ["NumericLiteral"], label$: [], axis$: [] }] })
    const described = describedOf({ language: "TYPESCRIPT", proposed })!
    const language = descriptionOf("TYPESCRIPT")!
    expect(described.variant$.filter((each) => each.variant === "NumericLiteral")).toEqual([proposed.variant$[0]!])
    expect(described.variant$.length).toBe(language.variant$.length)
    expect(described.base$).toEqual([...language.base$.filter((each) => !proposed.base$.some((brought) => brought.base === each.base)), ...proposed.base$])
    expect(described.axis$).toEqual([...language.axis$.filter((each) => !proposed.axis$.some((brought) => brought.axis === each.axis)), ...proposed.axis$])
  })

  // a break to the nearest loop and one to a named loop, merged: the variant gone and the base that held both taken out,
  // the jumps' base holding the merged variant in the base's place
  const MERGED_BREAK: _Variant_Description_ = { variant: "BreakStatement", template: [syntax("break"), zeroOrOne(slot("label")), zeroOrOne(syntax(";"))] }
  const JUMPS_MERGED = { base: "JumpStatement", member$: ["ReturnStatement", "BreakStatement", "Continue", "ThrowStatement"] as [string, ...Array<string>], label$: [], axis$: [] }

  test("takes its language's entries out by name, as a merge takes out the variant gone and the base that held both", () => {
    const proposed = entries({ variant$: [MERGED_BREAK], base$: [JUMPS_MERGED], removed$: ["LabelledBreakStatement", "Break"] })
    const described = describedOf({ language: "TYPESCRIPT", proposed })!
    expect(described.variant$.some((each) => each.variant === "LabelledBreakStatement")).toBe(false)
    expect(described.base$.some((each) => each.base === "Break")).toBe(false)
    expect(baseChainOf(described, "BreakStatement")).toEqual(["JumpStatement"])
    expect(entryProblem$Of(described)).toEqual([])
    expect(removalProblem$Of({ language: "TYPESCRIPT", proposed })).toEqual([])
  })

  test("taking out a name its language hasn't, or one it brings, is a problem", () => {
    expect(removalProblem$Of({ language: "TYPESCRIPT", proposed: entries({ removed$: ["BreakValueStatement"] }) })).toEqual(["taken out: BreakValueStatement, which TYPESCRIPT's description hasn't"])
    const problem$: Array<string> = []
    proposedOf({ variant$: [MERGED_BREAK], base$: [], axis$: [], token$: [], removed$: ["BreakStatement"] }, "proposed", problem$)
    expect(problem$).toEqual(["proposed.removed$: BreakStatement taken out and brought both"])
  })
})

describe("a sketch's base", () => {
  test("stands in place of its language's variant of the same name, as an operator's family over the variants", () => {
    const proposed = entries({
      variant$: [{ variant: "PlusExpression", template: [slot("left"), syntax("+"), slot("right")] }, { variant: "MinusExpression", template: [slot("left"), syntax("-"), slot("right")] }],
      base$: [{ base: "BinaryExpression", member$: ["AdditiveExpression"], label$: ["left", "right"], axis$: [] }, { base: "AdditiveExpression", member$: ["PlusExpression", "MinusExpression"], label$: [], axis$: [] }]
    })
    const described = describedOf({ language: "TYPESCRIPT", proposed })!
    expect(described.variant$.some((each) => each.variant === "BinaryExpression")).toBe(false)
    expect(entryProblem$Of(described)).toEqual([])
    expect(baseChainOf(described, "PlusExpression")).toEqual(["AdditiveExpression", "BinaryExpression"])
  })
})

describe("what's settled", () => {
  test("every language's own description holds together", () => {
    for (const language of ["TYPESCRIPT", "MARKDOWN", "TEXT"] as const) expect(entryProblem$Of(descriptionOf(language)!)).toEqual([])
  })

  test("every entry of every language's description has a standing, once, and nothing else has one", () => {
    for (const language of ["TYPESCRIPT", "MARKDOWN", "TEXT"] as const) {
      const description = descriptionOf(language)!
      const name$ = entryName$Of(description).sort()
      expect({ language, name$: description.standing$.map((each) => each.name).sort() }).toEqual({ language, name$ })
    }
  })

  test("an entry settled is settled by a variant case or a tree case there is", async () => {
    const file$ = [...await Array.fromAsync(new Bun.Glob("target-outline/languages/*/variants/cases/*.json").scan(ROOT)), ...await Array.fromAsync(new Bun.Glob("target-outline/languages/*/cases/*.json").scan(ROOT))]
    const slug$ = new Set(file$.map((file) => file.split("/").pop()!.slice(0, -".json".length)))
    for (const language of ["TYPESCRIPT", "MARKDOWN", "TEXT"] as const) {
      for (const { name, standing } of descriptionOf(language)!.standing$) {
        if (standing.kind === "SETTLED") expect({ name, missing: standing.by.filter((slug) => !slug$.has(slug)) }).toEqual({ name, missing: [] })
      }
    }
  })

  test("every settled tree case fits its description", async () => {
    const file$ = await Array.fromAsync(new Bun.Glob("target-outline/languages/*/cases/*.json").scan(ROOT))
    expect(file$.length).toBeGreaterThan(0)
    for (const file of file$) {
      const loaded = loadCase_Tree({ id: file, text: await Bun.file(ROOT + file).text() })
      expect({ file, kind: loaded.kind, problem$: loaded.problem$ }).toEqual({ file, kind: "PARSED", problem$: [] })
    }
  })

  test("every settled tree diff case fits its description, each read at its layer", async () => {
    const file$ = [
      ...(await Array.fromAsync(new Bun.Glob("target-outline/tree-diff/structural/cases/*.json").scan(ROOT))).map((file) => ({ file, layer: "STRUCTURAL" as const })),
      ...(await Array.fromAsync(new Bun.Glob("target-outline/tree-diff/semantic-binary/cases/*.json").scan(ROOT))).map((file) => ({ file, layer: "SEMANTIC_BINARY" as const })),
      ...(await Array.fromAsync(new Bun.Glob("target-outline/tree-diff/semantic-taxonomic/cases/*.json").scan(ROOT))).map((file) => ({ file, layer: "SEMANTIC_TAXONOMIC" as const }))
    ]
    expect(file$.filter((each) => each.layer === "SEMANTIC_TAXONOMIC").length).toBeGreaterThan(0)
    for (const { file, layer } of file$) {
      const loaded = loadCase_TreeDiff({ id: file, text: await Bun.file(ROOT + file).text() }, layer)
      expect({ file, kind: loaded.kind, problem$: loaded.problem$ }).toEqual({ file, kind: "PARSED", problem$: [] })
    }
  })
})
