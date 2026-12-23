// An orientation (loadCase_Orientation.ts): what follows from its matches, each
// node and token still here, new or gone; and its checks, each way of being
// wrong named. The trees are the reader's own.

import { describe, expect, test } from "bun:test"
import { loadCase_Orientation, match$Of, orientedOf, problem$Of__Orientation, sideOf__Orientation, type _Node_Oriented_ } from "../source/loadCase_Orientation.ts"
import { readerOf } from "../../../../../tree/read.ts"
import { treeOf } from "../../../../../tests/inside.ts"
import { TYPESCRIPT__Description_Language } from "../../../../../languages/typescript/TYPESCRIPT__Description_Language.ts"
import type { _Match_Orientation_, _Path_Orientation_ } from "../../../../../legacy-archive-orientation/orientation/Case_Orientation.ts"

const read = readerOf(TYPESCRIPT__Description_Language)
const sideOf = (snippet: string) => ({ snippet, tree: treeOf(read("SourceFile", snippet)) })
const drawnOf = (one: string, other: string, ...match$: Array<[_Path_Orientation_, _Path_Orientation_]>) => ({ original: sideOf(one), proposal: sideOf(other), match$: match$.map(([original, proposal]): _Match_Orientation_ => ({ original, proposal })) })

// a tree in a line: each node its state's first letter, its number, a ! where
// it's elsewhere, its variant and its parts; a token its text, with its state
// where that isn't its node's
const LETTER__By_State = { STILL_HERE: "", NEW: "new ", GONE: "gone " }
const told = (node: _Node_Oriented_): string => `${LETTER__By_State[node.state]}${node.tag}${node.isElsewhere ? "!" : ""} ${node.variant}(${node.part$.map((part) => part.kind === "NODE" ? told(part.node) : `${part.state === node.state ? "" : LETTER__By_State[part.state]}${part.text}`).join(" ")})`.trim()

// a;, its statement [0] and its name [0, 0]
describe("what follows from the matches", () => {
  test("a node matched is still here, one that isn't is gone or new, and the numbers are the same on both sides", () => {
    const { original, proposal } = orientedOf(drawnOf("a;", "a;\nb;", [[], []], [[0], [0]], [[0, 0], [0, 0]]))
    expect(told(original)).toBe("1 SourceFile(2 ExpressionStatement(3 IdentifierReference(a) ;))")
    expect(told(proposal)).toBe("1 SourceFile(2 ExpressionStatement(3 IdentifierReference(a) ;) new  ExpressionStatement(new  IdentifierReference(b) ;))")
  })

  test("a token is still here where its text is in its node's match, else gone and new", () => {
    const { original, proposal } = orientedOf(drawnOf("a;", "b", [[], []], [[0], [0]], [[0, 0], [0, 0]]))
    expect(told(original)).toBe("1 SourceFile(2 ExpressionStatement(3 IdentifierReference(gone a) gone ;))")
    expect(told(proposal)).toBe("1 SourceFile(2 ExpressionStatement(3 IdentifierReference(new b)))")
  })

  test("a comma more is new, those there were still here", () => {
    const { proposal } = orientedOf(drawnOf("f(a, b);", "f(a, b, c);", [[], []], [[0], [0]], [[0, 0], [0, 0]], [[0, 0, 1], [0, 0, 1]]))
    expect(told(proposal)).toContain("ArgumentList(( new  IdentifierReference(a) , new  IdentifierReference(b) new , new  IdentifierReference(c) ))")
  })

  test("those that changed order are elsewhere, and one in another holder is; one only pushed along isn't", () => {
    const turned = orientedOf(drawnOf("a;\nb;", "b;\na;", [[], []], [[0], [1]], [[1], [0]]))
    expect(told(turned.original)).toContain("2! ExpressionStatement(")
    expect(told(turned.proposal)).toContain("3! ExpressionStatement(")
    expect(told(orientedOf(drawnOf("a;", "f(a);", [[], []], [[0, 0], [0, 0, 1, 1]])).proposal)).toContain("2! IdentifierReference(a)")
    expect(told(orientedOf(drawnOf("a;", "b;\na;", [[], []], [[0], [1]])).proposal)).toContain("2 ExpressionStatement(")
  })
})

describe("what's wrong is named", () => {
  const case_Of = (over: object) => loadCase_Orientation({ id: "x", text: JSON.stringify({ title: "", description: "", language: "TYPESCRIPT", ...drawnOf("a;", "a;", [[], []]), note$: [], ...over }) })

  test("nothing, in one that's right", () => {
    expect(case_Of({})).toMatchObject({ kind: "PARSED", problem$: [] })
  })

  test("a match of no node, or of a token; and one matched twice", () => {
    expect(problem$Of__Orientation(drawnOf("a;", "a;", [[0, 9], [0, 1]]))).toEqual(["original [0, 9]: no node there", "proposal [0, 1]: no node there"])
    expect(problem$Of__Orientation(drawnOf("a;", "a;\nb;", [[0], [0]], [[0], [1]]))).toEqual(["original [0]: matched twice"])
  })

  test("text in no token, and a token past the end", () => {
    const { tree } = sideOf("a;")
    expect(problem$Of__Orientation({ original: { snippet: "a;b", tree }, proposal: { snippet: "a", tree }, match$: [] })).toEqual(["original 2, \"b\": in no token", "proposal 1 to 2: past the snippet's end, or not after the token before it"])
  })

  test("a tree that isn't one, and a match that isn't", () => {
    const problem$: Array<string> = []
    sideOf__Orientation({ snippet: "a", tree: { variant: "A", part$: [{ kind: "SLOT", label: "a", node: { variant: "B", part$: [] } }, { kind: "WORD" }] } }, "original", problem$)
    match$Of([{ original: [0], proposal: [-1] }], "match$", problem$)
    expect(problem$).toEqual(["original.tree.part$[0].node.part$: missing, or empty", "original.tree.part$[1].kind: none of SYNTAX, CONTENT, SLOT, SHARED, ATTRIBUTE", "match$[0].proposal: not a path"])
    expect(case_Of({ language: "FRENCH" }).kind).toBe("UNPARSED")
  })
})
