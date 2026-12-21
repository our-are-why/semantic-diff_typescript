// How a tree diff's diffs are drawn: a rewrap between two variants is a
// variant change, with the nearest base both are built on, or none, the two
// mutually exclusive; a diff in its wrapper drove it, the innermost variant
// change's where they nest; a diff in a core is a change of its own.

import { describe, expect, test } from "bun:test"
import { placedOf__TreeDiff, diff$Of__TreeDiff } from "../source/loadCase_TreeDiff.ts"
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
  token$: [],
  region$: [],
  declaration$: [],
  use$: []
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

  test("a node replace is one record holding what drove it; any other diff inside it a change of its own", () => {
    const diff$: Array<_Diff_TreeDiff_> = [
      { kind: "NODE_REPLACE", run_original: run([], 0), run_proposal: run([], 0), driver$: [{ kind: "TOKEN_REPLACE", run_original: run([0], 0), run_proposal: run([0], 0) }], moved$: [] },
      { kind: "TOKEN_REPLACE", run_original: run([0, 1, 2], 0), run_proposal: run([0, 1, 2], 0) }
    ]
    const each = placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "yell a - c;", tree: PROPOSAL }, proposed: PROPOSED, diff$ })
    expect(each.problem$).toEqual([])
    expect(each.look$).toEqual([{ kind: "NODE_REPLACE", relation: { kind: "SHARED_BASE", base: "Speech" }, movement$: [] }, { kind: "OWN" }])
    const target = each.snippetDiff.diff$_target[0]!
    expect(target.kind === "NODE_REPLACE" ? target.driver$.map((driver) => driver.kind) : []).toEqual(["TOKEN_REPLACE"])
    expect(each.side.ORIGINAL.mark$.get("1:0")).toEqual([{ diff: 0, kind: "TOKEN_REPLACE", role: "DRIVER" }])
  })

  test("a node replace's two variants read from the trees: on a shared base, as options of one axis, or neither", () => {
    const relation = (proposed: _Proposal_Description_) => placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "yell a - c;", tree: PROPOSAL }, proposed, diff$: [{ kind: "NODE_REPLACE", run_original: run([], 0), run_proposal: run([], 0), driver$: [], moved$: [] }] }).look$[0]
    expect(relation(PROPOSED)).toEqual({ kind: "NODE_REPLACE", relation: { kind: "SHARED_BASE", base: "Speech" }, movement$: [] })
    expect(relation({ ...PROPOSED, base$: [], axis$: [{ axis: "tone", option$: ["Say", "Yell"], unwritten: { kind: "NO_OPTION" } }] })).toEqual({ kind: "NODE_REPLACE", relation: { kind: "SHARED_AXIS", axis: "tone" }, movement$: [] })
    expect(relation({ ...PROPOSED, base$: [] })).toEqual({ kind: "NODE_REPLACE", relation: { kind: "NO_BASE" }, movement$: [] })
  })

  test("a kept piece that moved is listed with its two places, its movement read from them; the same variant only where it moved up or down", () => {
    // "say a;" made "say a + b;": a nested one level deeper, the expression a Ref made a Plus
    const SAID: _Node_Tree_ = { variant: "File", part$: [{ kind: "SLOT", label: "statements", node: { variant: "Say", part$: [
      { kind: "SYNTAX", span: [0, 3], freedom: "FIXED" }, { kind: "SLOT", label: "expression", node: ref(4) }, { kind: "SYNTAX", span: [5, 6], freedom: "FIXED" }
    ] } }] }
    const each = placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a;", tree: SAID }, proposal: { snippet: "say a + b;", tree: ORIGINAL }, proposed: PROPOSED, diff$: [
      { kind: "NODE_REPLACE", run_original: run([0], 1), run_proposal: run([0], 1), driver$: [], moved$: [{ run_original: run([0], 1), run_proposal: run([0, 1], 0) }] }
    ] })
    expect(each.problem$).toEqual([])
    expect(each.look$).toEqual([{ kind: "NODE_REPLACE", relation: { kind: "NO_BASE" }, movement$: [{ kind: "DEEPER", level$: 1 }] }])
    const same = placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "say a + b;", tree: ORIGINAL }, proposed: PROPOSED, diff$: [{ kind: "NODE_REPLACE", run_original: run([], 0), run_proposal: run([], 0), driver$: [], moved$: [] }] })
    expect(same.problem$).toEqual(["diff$[0]: both nodes are Say and nothing moved up or down: the change belongs inside the node"])
  })

  test("a node replace holding a driver outside its node, or a token replace taking a node, is a problem", () => {
    const placed = (diff$: Array<_Diff_TreeDiff_>) => placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "yell a - c;", tree: PROPOSAL }, proposed: PROPOSED, diff$ })
    expect(placed([{ kind: "NODE_REPLACE", run_original: run([0], 1), run_proposal: run([0], 1), driver$: [{ kind: "TOKEN_REPLACE", run_original: run([0], 0), run_proposal: run([0], 0) }], moved$: [] }]).problem$).toEqual(["diff$[0].driver$[0]: not inside the node replaced"])
    expect(placed([{ kind: "TOKEN_REPLACE", run_original: run([0], 1), run_proposal: run([0], 1) }]).problem$).toEqual(["diff$[0]: a token replace takes tokens only"])
  })

  test("a pair holds two replaces of one kind, one change, drawn on both sides as one record", () => {
    const each = placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "yell a - c;", tree: PROPOSAL }, proposed: { ...PROPOSED, base$: [] }, diff$: [
      { kind: "PAIR", pair: [{ kind: "TOKEN_REPLACE", run_original: run([0], 0), run_proposal: run([0], 0) }, { kind: "TOKEN_REPLACE", run_original: run([0, 1], 1), run_proposal: run([0, 1], 1) }] }
    ] })
    expect(each.problem$).toEqual([])
    expect(each.look$).toEqual([{ kind: "OWN" }])
    expect(each.snippetDiff.diff$_target.map((diff) => diff.kind)).toEqual(["PAIR"])
  })

  test("a pair holds two moves as well, a swap: each into the other's place, one record", () => {
    // "say a + b;" made "say b + a;"
    const SWAPPED: _Node_Tree_ = { variant: "File", part$: [{ kind: "SLOT", label: "statements", node: { variant: "Say", part$: [
      { kind: "SYNTAX", span: [0, 3], freedom: "FIXED" },
      { kind: "SLOT", label: "expression", node: { variant: "Plus", part$: [{ kind: "SLOT", label: "left", node: ref(4) }, { kind: "SYNTAX", span: [6, 7], freedom: "FIXED" }, { kind: "SLOT", label: "right", node: ref(8) }] } },
      { kind: "SYNTAX", span: [9, 10], freedom: "FIXED" }
    ] } }] }
    const each = placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "say b + a;", tree: SWAPPED }, proposed: PROPOSED, diff$: [
      { kind: "PAIR", pair: [{ kind: "MOVE", run_original: run([0, 1], 0), run_proposal: run([0, 1], 2) }, { kind: "MOVE", run_original: run([0, 1], 2), run_proposal: run([0, 1], 0) }] }
    ] })
    expect(each.problem$).toEqual([])
    const target = each.snippetDiff.diff$_target[0]!
    expect(target.kind === "PAIR" ? target.pair.map((half) => half.kind) : []).toEqual(["MOVE", "MOVE"])
  })

  test("a node replace of one variant is a retarget where it's a reference whose name changed, where every replace of one variant had been refused", () => {
    const replace = (node: Array<number>): _Diff_TreeDiff_ => ({ kind: "NODE_REPLACE", run_original: run(node, 0), run_proposal: run(node, 0), driver$: [], moved$: [] })
    const placed = (proposal: string, diff: _Diff_TreeDiff_) => placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: proposal, tree: ORIGINAL }, proposed: PROPOSED, diff$: [diff] }).problem$
    expect(placed("say c + b;", replace([0, 1]))).toEqual([])
    expect(placed("say a + b;", replace([0, 1]))).toEqual(["diff$[0]: both nodes are Ref and nothing moved up or down: the change belongs inside the node"])
    expect(placed("say c + b;", replace([]))).toEqual(["diff$[0]: both nodes are Say and nothing moved up or down: the change belongs inside the node"])
  })

  test("a structural or a semantic binary case takes removals and inserts only, every pairing the semantic taxonomic layer's; a semantic taxonomic case takes them all", () => {
    const move = { kind: "MOVE", run_original: run([0], 0), run_proposal: run([0], 0) }
    const token = { kind: "TOKEN_REPLACE", run_original: run([0], 0), run_proposal: run([0], 0) }
    const replace = { kind: "NODE_REPLACE", run_original: run([0], 1), run_proposal: run([0], 1), driver$: [], moved$: [] }
    const insert = { kind: "INSERT", place_original: { node: [0], before: 1 }, run_proposal: run([0], 1) }
    const structural: Array<string> = [], binary: Array<string> = [], taxonomic: Array<string> = []
    expect(diff$Of__TreeDiff([move, token, replace, insert], "diff$", structural, "STRUCTURAL").map((diff) => diff.kind)).toEqual(["INSERT"])
    expect(structural).toEqual(["diff$[0].kind: a MOVE, the semantic taxonomic layer's, not the structural's", "diff$[1].kind: a TOKEN_REPLACE, the semantic taxonomic layer's, not the structural's", "diff$[2].kind: a NODE_REPLACE, the semantic taxonomic layer's, not the structural's"])
    expect(diff$Of__TreeDiff([move, token, replace, insert], "diff$", binary, "SEMANTIC_BINARY").map((diff) => diff.kind)).toEqual(["INSERT"])
    expect(binary).toEqual(["diff$[0].kind: a MOVE, the semantic taxonomic layer's, not the semantic binary's", "diff$[1].kind: a TOKEN_REPLACE, the semantic taxonomic layer's, not the semantic binary's", "diff$[2].kind: a NODE_REPLACE, the semantic taxonomic layer's, not the semantic binary's"])
    expect(diff$Of__TreeDiff([move, token, replace, insert], "diff$", taxonomic, "SEMANTIC_TAXONOMIC").map((diff) => diff.kind)).toEqual(["MOVE", "TOKEN_REPLACE", "NODE_REPLACE", "INSERT"])
    expect(taxonomic).toEqual([])
  })

  test("a rewrap between nodes of one variant is a change of its own", () => {
    const each = placedOf__TreeDiff({ language: "TYPESCRIPT", original: { snippet: "say a + b;", tree: ORIGINAL }, proposal: { snippet: "say a + b;", tree: ORIGINAL }, proposed: PROPOSED, diff$: [DIFF$[2]!] })
    expect(each.look$).toEqual([{ kind: "OWN" }])
  })
})
