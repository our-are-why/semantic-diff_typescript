// A language's codes, and a tree's skeleton as a row of them (encoding/), in
// TypeScript and in languages made up here.

import { describe, expect, test } from "bun:test"
import { codesOf, END, hasList, type _Codes_ } from "../encoding/codes.ts"
import { endOf, skeletonOf } from "../encoding/skeleton.ts"
import { type _Description_Language_, type _Variant_Description_ } from "../tree/Description.ts"
import { type _Node_Tree_ } from "../tree/Node.ts"
import { readerOf } from "../tree/read.ts"
import { attribute, choice, content, cut, group, oneOrMore, shared, slot, syntax, zeroOrMore, zeroOrOne } from "../tree/templates.ts"
import { TYPESCRIPT__Description_Language } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { insideOf, treeOf } from "./inside.ts"
import { case$ } from "./settled.ts"

const languageOf = (variant$: Array<_Variant_Description_>): _Description_Language_ => ({ variant$, fragment$: [], base$: [], axis$: [], order$: [], word: "[a-z]+" })

const NOTES = languageOf([
  { variant: "List", take$: [], own$: [oneOrMore(choice(slot("notes", "Note"), slot("shouts", "Shout")))] },
  { variant: "Note", take$: [], own$: [syntax("-"), cut("[^\\n]*", slot("text", "Words"))] },
  { variant: "Words", take$: [], own$: [oneOrMore(content("[a-z]+"))] },
  { variant: "Shout", take$: [], own$: [content("[A-Z]+")] }
])

// each language with its texts, and what they start as
const LANGUAGE$ = [
  { name: "TypeScript", description: TYPESCRIPT__Description_Language, start: "SourceFile", text$: [...new Set(case$.flatMap(({ read$ }) => read$.map(({ snippet }) => snippet)))] },
  { name: "notes and shouts", description: NOTES, start: "List", text$: ["- be on\nTIME", "- be\n- off it\nNOW", "TIME", "- one\n- two\n- three"] }
].map((language) => ({ ...language, codes: codesOf(language.description), read: readerOf(language.description) }))

const [{ codes, read }] = LANGUAGE$ as [typeof LANGUAGE$[number]]
const treeFor = (snippet: string) => treeOf(read("SourceFile", snippet))
const rowFor = (snippet: string) => [...skeletonOf(treeFor(snippet), codes)]

const underOf = ({ part$ }: _Node_Tree_): Array<_Node_Tree_> => part$.flatMap(insideOf)

// a node's variant and the nodes under it, and the same read back from a row,
// whether there's a list told by the code alone
type _Nested_ = [string, Array<_Nested_>]
const nestedOf = (node: _Node_Tree_): _Nested_ => [node.variant, underOf(node).map(nestedOf)]
function readBack(row: Array<number>, codes: _Codes_): _Nested_ {
  const variantOf = new Map([...codes].map(([variant, code]) => [code, variant]))
  let at = 0
  const node = (): _Nested_ => {
    const code = row[at++]!, under$: Array<_Nested_> = []
    while (hasList(code) && row[at] !== END) under$.push(node())
    at += hasList(code) ? 1 : 0
    return [variantOf.get(code)!, under$]
  }
  return node()
}

describe("a language's codes", () => {
  test.each(LANGUAGE$)("are one for each variant and none the end's, in $name", ({ description, codes }) => {
    expect([...codes.keys()].sort()).toEqual(description.variant$.map(({ variant }) => variant).sort())
    expect(new Set(codes.values()).size).toBe(codes.size)
    expect([...codes.values()]).not.toContain(END)
  })

  test("are even where nodes may be under it, by any element there is, and odd where never", () => {
    const only = (...own$: _Variant_Description_["own$"]) => hasList(codesOf(languageOf([{ variant: "V", take$: [], own$ }])).get("V")!)
    expect([only(slot("a", "V")), only(shared(["a", "b"], "V")), only(attribute("a"))]).toEqual([true, true, true])
    expect([only(zeroOrOne(group(syntax(":"), slot("a", "V")))), only(syntax("x"), zeroOrMore(choice(syntax(","), slot("a", "V"))))]).toEqual([true, true])
    expect([only(syntax("x")), only(content("[a-z]+")), only(zeroOrOne(group(syntax("x"), content("[a-z]+")))), only(choice(syntax("x"), content("[a-z]+")))]).toEqual([false, false, false, false])
  })
})

describe("a skeleton", () => {
  test("is each node's code, the nodes under it, and the end of their list", () => {
    const [file, line, call, name, list, number] = ["SourceFile", "ExpressionStatement", "CallExpression", "IdentifierReference", "ArgumentList", "NumericLiteral"].map((variant) => codes.get(variant)!)
    expect(rowFor("load(7);")).toEqual([file!, line!, call!, name!, list!, number!, END, END, END, END])
    expect(rowFor("load();")).toEqual([file!, line!, call!, name!, list!, END, END, END, END])
  })

  test("has nothing of what's written: other words, spaces, quotes, a ; left off", () => {
    expect(rowFor("save( 12 )")).toEqual(rowFor("load(7);"))
    expect(rowFor("run('a');")).toEqual(rowFor("run(\"b\");"))
    expect(rowFor("load(x);")).not.toEqual(rowFor("load(7);"))
  })

  test.each(LANGUAGE$)("gives back every node and how it's nested, in $name", ({ read, start, text$, codes }) => {
    for (const text of text$) {
      const tree = treeOf(read(start, text))
      expect(readBack([...skeletonOf(tree, codes)], codes)).toEqual(nestedOf(tree))
    }
  })

  test("of a node is one stretch of the row it's in, the same at any depth", () => {
    const whole = rowFor("if (ready) {\n  run(x);\n  load(7);\n}").join(" ")
    expect(whole).toContain(rowFor("load(7);").slice(1, -1).join(" "))
    expect(whole).toContain(rowFor("run(x);\nload(7);").slice(1, -1).join(" "))
  })

  test.each(LANGUAGE$)("says by itself where each node in it ends, in $name", ({ read, start, text$, codes }) => {
    for (const text of text$) {
      const tree = treeOf(read(start, text)), row = skeletonOf(tree, codes)
      const walk = (node: _Node_Tree_, from: number): number => {
        const last = underOf(node).reduce((at, under) => walk(under, at), from + 1), end = hasList(row[from]!) ? last + 1 : last
        expect(endOf(row, from)).toBe(end)
        return end
      }
      expect(walk(tree, 0)).toBe(row.length)
    }
  })

  test("has room for more variants than a byte would", () => {
    const many = languageOf([{ variant: "Row", take$: [], own$: [slot("last", "V599")] }, ...Array.from({ length: 600 }, (_, at): _Variant_Description_ => ({ variant: `V${at}`, take$: [], own$: [content("x")] }))])
    const tree: _Node_Tree_ = { variant: "Row", part$: [{ kind: "SLOT", label: "last", node: { variant: "V599", part$: [{ kind: "CONTENT", span: [0, 1] }] } }] }
    expect(readBack([...skeletonOf(tree, codesOf(many))], codesOf(many))).toEqual(nestedOf(tree))
  })
})
