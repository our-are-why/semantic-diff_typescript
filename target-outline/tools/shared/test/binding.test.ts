// What names name (notes/BINDING.md): a use up through the regions round it
// to the first declaring its text in its namespace, or free; declarations
// into their own region, the nearest, or the nearest of some; the entries
// held together; a sketch's entries parsed and drawn in place of its
// language's. In a toy language of its own, so nothing leans on TypeScript's.

import { describe, expect, test } from "bun:test"
import { binding$Of, bindingLineOf } from "../source/binding.ts"
import { describedOf, descriptionOf, entryProblem$Of, placedOf, proposedOf, removalProblem$Of, standingLineOf, NOTHING_PROPOSED, type _Placed_Node_ } from "../source/loadCase_Tree.ts"
import { says, slot, syntax, zeroOrMore } from "../../../languages/templates.ts"
import type { _Entries_Description_, _Proposal_Description_ } from "../../../languages/Variant_Tree.ts"
import type { _Node_Tree_ } from "../../../languages/Case_Tree.ts"

// a file of statements; a block; let and var, each a name and a value; a
// function, its name, its parameters and its body; say, a value used; an
// alias, a type declared; type, a name used among types; typed, a name, a
// type and a value, a name used in its type looked up among types
const TOY: _Entries_Description_ = {
  variant$: [
    { variant: "File", template: [zeroOrMore(slot("statements"))] },
    { variant: "Block", template: [syntax("{"), zeroOrMore(slot("statements")), syntax("}")] },
    { variant: "Let", template: [syntax("let"), slot("name"), syntax("="), slot("value"), syntax(";")] },
    { variant: "Var", template: [syntax("var"), slot("name"), syntax("="), slot("value"), syntax(";")] },
    { variant: "Function", template: [syntax("function"), slot("name"), syntax("("), zeroOrMore(slot("parameters")), syntax(")"), slot("body")] },
    { variant: "Say", template: [syntax("say"), slot("value"), syntax(";")] },
    { variant: "Alias", template: [syntax("alias"), slot("name"), syntax(";")] },
    { variant: "Type", template: [syntax("type"), slot("value"), syntax(";")] },
    { variant: "Typed", template: [syntax("typed"), slot("name"), syntax(":"), slot("type"), syntax("="), slot("value"), syntax(";")] },
    { variant: "Name", template: [says("NAME")] },
    { variant: "Ref", template: [says("REFERENCE")] },
    { variant: "TypeRef", template: [says("REFERENCE")] },
    { variant: "Number", template: [says("LITERAL")] }
  ],
  base$: [],
  axis$: [],
  token$: [],
  region$: [{ variant: "File" }, { variant: "Block" }, { variant: "Function" }],
  declaration$: [
    { variant: "Let", label: "name", name$: ["Name"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
    { variant: "Var", label: "name", name$: ["Name"], into: { kind: "NEAREST_OF", region$: ["Function", "File"] }, namespace$: ["VALUE"] },
    { variant: "Function", label: "name", name$: ["Name"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
    { variant: "Function", label: "parameters", name$: ["Name"], into: { kind: "OWN" }, namespace$: ["VALUE"] },
    { variant: "Alias", label: "name", name$: ["Name"], into: { kind: "NEAREST" }, namespace$: ["TYPE"] }
  ],
  use$: [{ variant: "Ref", place: { kind: "ANYWHERE" }, namespace: "VALUE" }, { variant: "TypeRef", place: { kind: "ANYWHERE" }, namespace: "TYPE" }, { variant: "Ref", place: { kind: "SLOT", variant: "Typed", label: "type" }, namespace: "TYPE" }]
}
const PROPOSED: _Proposal_Description_ = { ...TOY, removed$: [] }

// a tree built in reading order, each token found in the snippet after the
// last
type _Built_ = { variant: string, part$: Array<{ kind: "SYNTAX" | "NAME" | "REFERENCE" | "LITERAL", text: string } | { kind: "SLOT", label: string, node: _Built_ }> }
const node = (variant: string, ...part$: _Built_["part$"]): _Built_ => ({ variant, part$ })
const syn = (text: string) => ({ kind: "SYNTAX" as const, text })
const at = (label: string, built: _Built_) => ({ kind: "SLOT" as const, label, node: built })
const name = (text: string) => node("Name", { kind: "NAME", text })
const ref = (text: string) => node("Ref", { kind: "REFERENCE", text })
const number = (text: string) => node("Number", { kind: "LITERAL", text })
const file = (...statement$: Array<_Built_>) => node("File", ...statement$.map((each) => at("statements", each)))
const block = (...statement$: Array<_Built_>) => node("Block", syn("{"), ...statement$.map((each) => at("statements", each)), syn("}"))
const declared = (keyword: "let" | "var", text: string, value: string) => node(keyword === "let" ? "Let" : "Var", syn(keyword), at("name", name(text)), syn("="), at("value", number(value)), syn(";"))
const say = (text: string) => node("Say", syn("say"), at("value", ref(text)), syn(";"))
function treeOf(snippet: string, root: _Built_): _Node_Tree_ {
  let cursor = 0
  const walk = (built: _Built_): _Node_Tree_ => ({
    variant: built.variant,
    part$: built.part$.map((part) => {
      if (part.kind === "SLOT") return { kind: "SLOT", label: part.label, node: walk(part.node) }
      const from = snippet.indexOf(part.text, cursor)
      cursor = from + part.text.length
      return part.kind === "SYNTAX" ? { kind: "SYNTAX", span: [from, cursor], freedom: "FIXED" } : { kind: part.kind, span: [from, cursor] }
    })
  }) as _Node_Tree_
  return walk(root)
}

// each name in the snippet, in order, with what it names, as its field says
function named(snippet: string, root: _Built_, entries: _Entries_Description_ = TOY): Array<string> {
  const placed = placedOf({ language: "TYPESCRIPT", snippet, tree: treeOf(snippet, root), proposed: PROPOSED }).placed
  const node$: Array<_Placed_Node_> = []
  const walk = (each: _Placed_Node_) => { node$.push(each); each.part$.forEach((part) => { if (part.kind === "SLOT") walk(part.node) }) }
  walk(placed)
  const binding$ = binding$Of(placed, entries)
  return node$.flatMap((each) => { const binding = binding$.get(each.index); return binding === undefined ? [] : [`${each.text}: ${bindingLineOf(binding, node$, snippet)}`] })
}

describe("a name used", () => {
  test("names the declaration of its text in the region round it", () => {
    expect(named("let total = 0;\nsay total;\n", file(declared("let", "total", "0"), say("total")))).toEqual(["total: declared here", "total: declared line 1"])
  })

  test("is named by a nearer region's own declaration, hiding the one round it", () => {
    const snippet = "let total = 0;\n{\n  let total = 1;\n  say total;\n}\nsay total;\n"
    expect(named(snippet, file(declared("let", "total", "0"), block(declared("let", "total", "1"), say("total")), say("total")))).toEqual(["total: declared here", "total: declared here", "total: declared line 3", "total: declared line 1"])
  })

  test("sees a declaration anywhere in its region, written after it too", () => {
    expect(named("say total;\nlet total = 0;\n", file(say("total"), declared("let", "total", "0")))).toEqual(["total: declared line 2", "total: declared here"])
  })

  test("declared nowhere in view is free", () => {
    expect(named("say total;\n", file(say("total")))).toEqual(["total: free"])
  })

  test("of another namespace isn't named by a value's declaration, but by one in its own", () => {
    const type = node("Type", syn("type"), at("value", node("TypeRef", { kind: "REFERENCE", text: "total" })), syn(";"))
    expect(named("let total = 0;\ntype total;\n", file(declared("let", "total", "0"), type))).toEqual(["total: declared here", "total: free"])
    expect(named("let total = 0;\nalias total;\ntype total;\n", file(declared("let", "total", "0"), node("Alias", syn("alias"), at("name", name("total")), syn(";")), type))).toEqual(["total: declared here", "total: declared here", "total: declared line 2"])
  })
})

describe("a name used in a place of its own", () => {
  test("is looked up in its place's namespace, the same text used elsewhere in its own", () => {
    const typed = node("Typed", syn("typed"), at("name", name("count")), syn(":"), at("type", ref("Size")), syn("="), at("value", ref("Size")), syn(";"))
    const snippet = "alias Size;\nlet Size = 0;\ntyped count: Size = Size;\n"
    expect(named(snippet, file(node("Alias", syn("alias"), at("name", name("Size")), syn(";")), declared("let", "Size", "0"), typed))).toEqual(["Size: declared here", "Size: declared here", "Size: declared line 1", "Size: declared line 2"])
  })

  test("written in a sketch before places were is used anywhere", () => {
    const problem$: Array<string> = []
    expect(proposedOf({ variant$: [], base$: [], axis$: [], token$: [], removed$: [], use$: [{ variant: "Ref", namespace: "VALUE" }] }, "proposed", problem$).use$).toEqual([{ variant: "Ref", place: { kind: "ANYWHERE" }, namespace: "VALUE" }])
    expect(problem$).toEqual([])
  })
})

describe("a declaration", () => {
  test("into the nearest of the regions named goes past a block; into the nearest, not", () => {
    expect(named("{\n  var count = 0;\n}\nsay count;\n", file(block(declared("var", "count", "0")), say("count")))).toEqual(["count: declared here", "count: declared line 2"])
    expect(named("{\n  let count = 0;\n}\nsay count;\n", file(block(declared("let", "count", "0")), say("count")))).toEqual(["count: declared here", "count: free"])
  })

  test("of a function's parameters goes into its own region, of its name into the one round it", () => {
    const snippet = "function run(task) {\n  say task;\n}\nsay run;\nsay task;\n"
    const run = node("Function", syn("function"), at("name", name("run")), syn("("), at("parameters", name("task")), syn(")"), at("body", block(say("task"))))
    expect(named(snippet, file(run, say("run"), say("task")))).toEqual(["run: declared here", "task: declared here", "task: declared line 1", "run: declared line 1", "task: free"])
  })

  test("names nothing where the description has no names", () => {
    expect(named("let total = 0;\nsay total;\n", file(declared("let", "total", "0"), say("total")), { ...TOY, region$: [], declaration$: [], use$: [] })).toEqual([])
  })
})

describe("the entries for names", () => {
  test("held together: each of a variant described, a slot its template has, a region where it says one, a namespace some declaration declares into, once each", () => {
    expect(entryProblem$Of(TOY)).toEqual([])
    expect(entryProblem$Of({
      ...TOY,
      region$: [...TOY.region$, { variant: "Loop" }, { variant: "Block" }],
      declaration$: [
        ...TOY.declaration$,
        { variant: "Let", label: "binding", name$: ["Name"], into: { kind: "NEAREST" }, namespace$: ["VALUE"] },
        { variant: "Say", label: "value", name$: ["Name"], into: { kind: "OWN" }, namespace$: ["VALUE"] },
        { variant: "Var", label: "value", name$: ["Label"], into: { kind: "NEAREST_OF", region$: ["Say"] }, namespace$: ["VALUE"] }
      ],
      use$: [...TOY.use$, { variant: "Number", place: { kind: "ANYWHERE" }, namespace: "LABEL" }, { variant: "Ref", place: { kind: "SLOT", variant: "Say", label: "type" }, namespace: "VALUE" }, { variant: "Ref", place: { kind: "SLOT", variant: "Typed", label: "type" }, namespace: "TYPE" }]
    })).toEqual([
      "region Block: described twice",
      "use Ref in Typed type: described twice",
      "region Loop: Loop, a variant not described",
      "declaration Let binding: no slot binding in Let's template",
      "declaration Say value: into its own region, but Say opens none",
      "declaration Var value, a name: Label, a variant not described",
      "declaration Var value: into the nearest Say, which opens no region",
      "use Number: namespace LABEL, which no declaration declares into",
      "use Ref in Say type: no slot type in Say's template"
    ])
  })

  test("a sketch's parsed, none where it brings none, as a sketch written before names were", () => {
    const problem$: Array<string> = []
    expect(proposedOf({ variant$: [], base$: [], axis$: [], token$: [], removed$: [] }, "proposed", problem$)).toEqual(NOTHING_PROPOSED)
    expect(proposedOf({ variant$: [], base$: [], axis$: [], token$: [], removed$: [], region$: TOY.region$, declaration$: TOY.declaration$, use$: TOY.use$ }, "proposed", problem$)).toEqual({ ...NOTHING_PROPOSED, region$: TOY.region$, declaration$: TOY.declaration$, use$: TOY.use$ })
    expect(problem$).toEqual([])
    proposedOf({ variant$: [], base$: [], axis$: [], token$: [], removed$: [], declaration$: [{ variant: "Let", label: "name", name$: [], into: { kind: "BELOW" }, namespace$: ["VALUE"] }] }, "proposed", problem$)
    expect(problem$).toEqual(["proposed.declaration$[0].into.kind: \"BELOW\" is none of OWN, NEAREST, NEAREST_OF", "proposed.declaration$[0].name$: empty, not one"])
  })

  test("a sketch's drawn in place of its language's of the same variant, beside the rest, said proposed here", () => {
    const described = describedOf({ language: "TYPESCRIPT", proposed: PROPOSED })!
    const language = descriptionOf("TYPESCRIPT")!
    expect(described.region$).toEqual([...language.region$.filter((each) => !TOY.region$.some((brought) => brought.variant === each.variant)), ...TOY.region$])
    expect(described.declaration$).toEqual([...language.declaration$.filter((each) => !TOY.declaration$.some((brought) => brought.variant === each.variant && brought.label === each.label)), ...TOY.declaration$])
    expect(described.use$).toEqual([...language.use$.filter((each) => !TOY.use$.some((brought) => brought.variant === each.variant)), ...TOY.use$])
    expect(standingLineOf(described, PROPOSED, "region Block")).toBe("proposed here")
    expect(standingLineOf(described, PROPOSED, "declaration Function parameters")).toBe("proposed here")
    expect(standingLineOf(described, NOTHING_PROPOSED, "use Ref")).toBe("no standing")
  })

  test("of a variant brought in its language's place stay, the variant being the same; of one taken out go with it", () => {
    const language = descriptionOf("TYPESCRIPT")!
    const fn = language.variant$.find((each) => each.variant === "FunctionDeclaration")!
    const kept = describedOf({ language: "TYPESCRIPT", proposed: { ...NOTHING_PROPOSED, variant$: [fn] } })!
    expect(kept.region$.some((each) => each.variant === "FunctionDeclaration")).toBe(true)
    expect(kept.declaration$.filter((each) => each.variant === "FunctionDeclaration")).toEqual(language.declaration$.filter((each) => each.variant === "FunctionDeclaration"))
    expect(kept.declaration$.some((each) => each.variant === "FunctionDeclaration")).toBe(true)
    const gone = describedOf({ language: "TYPESCRIPT", proposed: { ...NOTHING_PROPOSED, removed$: ["FunctionDeclaration"] } })!
    expect(gone.region$.some((each) => each.variant === "FunctionDeclaration")).toBe(false)
    expect(gone.declaration$.some((each) => each.variant === "FunctionDeclaration")).toBe(false)
  })

  test("one taken out by its name goes, the rest staying; a name its language hasn't, or one brought too, a problem", () => {
    const proposed = { ...NOTHING_PROPOSED, removed$: ["declaration ImportDeclaration imports"] }
    const described = describedOf({ language: "TYPESCRIPT", proposed })!
    expect(described.declaration$.some((each) => each.variant === "ImportDeclaration")).toBe(false)
    expect(described.declaration$.length).toBe(descriptionOf("TYPESCRIPT")!.declaration$.length - 1)
    expect(removalProblem$Of({ language: "TYPESCRIPT", proposed })).toEqual([])
    expect(removalProblem$Of({ language: "TYPESCRIPT", proposed: { ...NOTHING_PROPOSED, removed$: ["region Loop"] } })).toEqual(["taken out: region Loop, which TYPESCRIPT's description hasn't"])
    const problem$: Array<string> = []
    proposedOf({ variant$: [], base$: [], axis$: [], token$: [], region$: [{ variant: "Block" }], removed$: ["region Block"] }, "proposed", problem$)
    expect(problem$).toEqual(["proposed.removed$: region Block taken out and brought both"])
  })
})
