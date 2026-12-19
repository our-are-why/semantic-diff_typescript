// How a tree diff's diffs are drawn: a rewrap between two variants is a
// variant change, with the nearest base both are built on, or none, the two
// mutually exclusive; a diff in its wrapper drove it, the innermost variant
// change's where they nest; a diff in a core is a change of its own.

import { describe, expect, test } from "bun:test"
import { placedOf__TreeDiff } from "../source/loadCase_TreeDiff.ts"
import { says, slot, syntax, zeroOrMore } from "../../../languages/templates.ts"
import type { _Proposal_Description_ } from "../../../languages/Variant_Tree.ts"
import type { _Node_Tree_ } from "../../../languages/Case_Tree.ts"
import type { _Diff_TreeDiff_ } from "../../../tree-diff/Case_TreeDiff.ts"

// a statement said or yelled, of an expression added or subtracted: two
// pairs of variants, each pair under a base
const PROPOSED: _Proposal_Description_ = {
  removed$: [],
  variant$: [
    { variant: "File", template: [zeroOrMore(slot("statements"))] },
    { variant: "Say", template: [syntax("say"), slot("expression"), syntax(";")] },
    { variant: "Yell", template: [syntax("yell"), slot("expression"), syntax(";")] },
    { variant: "Plus", template: [slot("left"), syntax("+"), slot("right")] },
    { variant: "Minus", template: [slot("left"), syntax("-"), slot("right")] },
    { variant: "Ref", template: [says("REFERENCE")] }
  ],
  base$: [
    { base: "Speech", member$: ["Say", "Yell"], label$: ["expression"], axis$: [] },
    { base: "Additive", member$: ["Plus", "Minus"], label$: ["left", "right"], axis$: [] }
  ],
  axis$: [],
  token$: []
}

const ref = (from: number): _Node_Tree_ => ({ variant: "Ref", part$: [{ kind: "REFERENCE", span: [from, from + 1] }] })

// "say a + b;"
const ORIGINAL: _Node_Tree_ = { variant: "File", part$: [{ kind: "SLOT", label: "statements", node: { variant: "Say", part$: [
  { kind: "SYNTAX", span: [0, 3], freedom: "FIXED" },
  { kind: "SLOT", label: "expression", node: { variant: "Plus", part$: [{ kind: "SLOT", label: "left", node: ref(4) }, { kind: "SYNTAX", span: [6, 7], freedom: "FIXED" }, { kind: "SLOT", label: "right", node: ref(8) }] } },
  { kind: "SYNTAX", span: [9, 10], freedom: "FIXED" }
] } }] }

// "yell a - c;"
const PROPOSAL: _Node_Tree_ = { variant: "File", part$: [{ kind: "SLOT", label: "statements", node: { variant: "Yell", part$: [
  { kind: "SYNTAX", span: [0, 4], freedom: "FIXED" },
  { kind: "SLOT", label: "expression", node: { variant: "Minus", part$: [{ kind: "SLOT", label: "left", node: ref(5) }, { kind: "SYNTAX", span: [7, 8], freedom: "FIXED" }, { kind: "SLOT", label: "right", node: ref(9) }] } },
  { kind: "SYNTAX", span: [10, 11], freedom: "FIXED" }
] } }] }

const run = (node: Array<number>, first: number) => ({ node, part: [first, first + 1] as [number, number] })

// the statement rewrapped round its expression, said made yelled; the
// expression rewrapped round its two sides, + made -; b made c
const DIFF$: Array<_Diff_TreeDiff_> = [
  { kind: "REWRAP", run_original: run([], 0), run_proposal: run([], 0), run$_core__original: [run([0], 1)], run$_core__proposal: [run([0], 1)] },
  { kind: "REPLACE", run_original: run([0], 0), run_proposal: run([0], 0) },
  { kind: "REWRAP", run_original: run([0], 1), run_proposal: run([0], 1), run$_core__original: [run([0, 1], 0), run([0, 1], 2)], run$_core__proposal: [run([0, 1], 0), run([0, 1], 2)] },
  { kind: "REPLACE", run_original: run([0, 1], 1), run_proposal: run([0, 1], 1) },
  { kind: "REPLACE", run_original: run([0, 1], 2), run_proposal: run([0, 1], 2) }
]

function placed(proposed: _Proposal_Description_) {
  return placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "yell a - c;", tree: PROPOSAL }, proposed, diff$: DIFF$ })
}

describe("a tree diff's looks", () => {
  test("a rewrap between variants of a shared base is a variant change on it, what's in its wrapper drove it, the innermost where they nest, what's in a core its own", () => {
    const each = placed(PROPOSED)
    expect(each.problem$).toEqual([])
    expect(each.look$).toEqual([
      { kind: "VARIANT_CHANGE", shared: { kind: "BASE", base: "Speech" } },
      { kind: "DRIVER", of: 0 },
      { kind: "VARIANT_CHANGE", shared: { kind: "BASE", base: "Additive" } },
      { kind: "DRIVER", of: 2 },
      { kind: "OWN" }
    ])
    expect(each.look$__Snippet).toEqual(each.look$)
  })

  test("where the variants share no base, a rewrap between them is a variant change all the same, sharing none, the two mutually exclusive", () => {
    const each = placed({ ...PROPOSED, base$: [] })
    expect(each.problem$).toEqual([])
    expect(each.look$).toEqual([
      { kind: "VARIANT_CHANGE", shared: { kind: "NONE" } },
      { kind: "DRIVER", of: 0 },
      { kind: "VARIANT_CHANGE", shared: { kind: "NONE" } },
      { kind: "DRIVER", of: 2 },
      { kind: "OWN" }
    ])
  })

  test("the base a variant change is on is the nearest both are built on, not one further down", () => {
    const each = placed({ ...PROPOSED, base$: [...PROPOSED.base$, { base: "Statement", member$: ["Speech"], label$: [], axis$: [] }, { base: "Expression", member$: ["Additive"], label$: [], axis$: [] }] })
    expect(each.problem$).toEqual([])
    expect(each.look$).toEqual(placed(PROPOSED).look$)
  })

  test("a rewrap between nodes of one variant is a change of its own", () => {
    const each = placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "say a + b;", tree: ORIGINAL }, proposed: PROPOSED, diff$: [DIFF$[2]!] })
    expect(each.look$).toEqual([{ kind: "OWN" }])
  })
})
