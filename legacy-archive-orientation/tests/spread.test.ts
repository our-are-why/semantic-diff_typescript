// The walk from an anchor sideways and up (orientation/spread.ts), a sketch
// still being talked over: what it does today, so a change to it is seen, and
// what has to be so whatever it becomes, on every snippet there's a case of.

import { describe, expect, test } from "bun:test"
import { spreadOf, type _Order_Spread_, type _Step_Spread_ } from "../orientation/spread.ts"
import { readerOf } from "../../tree/read.ts"
import { TYPESCRIPT__Description_Language } from "../../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { insideOf, treeOf } from "../../tests/inside.ts"
import { structural$ } from "../../tests/settled.ts"
import { type _Node_Tree_ } from "../../tree/Node.ts"

const read = readerOf(TYPESCRIPT__Description_Language)
const sideOf = (snippet: string) => ({ snippet, tree: treeOf(read("SourceFile", snippet)) })
const spread = (before: string, after: string, order: _Order_Spread_ = "DEEPEST"): Array<_Step_Spread_> => spreadOf(sideOf(before), sideOf(after), order)

// each side's writer's tokens, by their places
function text$Of(before: string, after: string): Map<string, string> {
  const inside = (when: string, snippet: string, node: _Node_Tree_, path: Array<number>): Array<[string, string]> => node.part$.flatMap((part, at) => [
    ...(part.kind === "CONTENT" ? [[`${when} ${[...path, at].join(".")}`, [...snippet].slice(...part.span).join("")] as [string, string]] : []),
    ...insideOf(part).flatMap((node) => inside(when, snippet, node, [...path, at]))
  ])
  return new Map([...inside("BEFORE", before, sideOf(before).tree, []), ...inside("AFTER", after, sideOf(after).tree, [])])
}

// what's gone, then what's new, in order
function marked(before: string, after: string, order: _Order_Spread_ = "DEEPEST"): string {
  const { settled } = spread(before, after, order).at(-1)!
  return [...text$Of(before, after)].filter(([key]) => settled.get(key)?.kind !== "STILL_HERE").map(([key, text]) => `${{ GONE: "-", NEW: "+", STILL_HERE: "", none: "?" }[settled.get(key)?.kind ?? "none"]}${text}`).join(" ")
}

describe("what it does today", () => {
  test("an anchor takes its line with it: sideways, then up", () => {
    const step$ = spread("const a = 7;\nbox.size = 7;", "box.size = 7;\nconst a = 7;")
    expect(step$.filter(({ kind }) => kind === "ANCHOR").map(({ anchor }) => anchor)).toEqual(["size", "a"])
    expect(step$.slice(0, 5).map(({ kind }) => kind)).toEqual(["ANCHOR", "UP", "SIDEWAYS", "UP", "SIDEWAYS"])
    expect(marked("const a = 7;\nbox.size = 7;", "box.size = 7;\nconst a = 7;")).toBe("")
  })

  test("two values that swapped are marked, their keys not, where each token on its own had found nothing changed", () => {
    expect(marked("({ a: 1, b: 2 });", "({ a: 2, b: 1 });")).toBe("-1 -2 +2 +1")
    expect(marked("({ a: 1, b: 2, c: 3 });", "({ a: 2, b: 3, c: 1 });")).toBe("-1 -2 -3 +2 +3 +1")
  })

  test("a token changed in a node that's still here is all that's marked", () => {
    expect(marked("load(7);\nsave(7);", "open(7);\nsend(7);")).toBe("-load -save +open +send")
    expect(marked("load(1);", "load(2);")).toBe("-1 +2")
    expect(marked("load(1);", "save(2);")).toBe("-load -1 +save +2")
  })

  test("a word changed in a sentence is, and nothing round it", () => {
    expect(marked("// Loads the file and saves the draft.\na;", "// Loads the file and sends the draft.\na;")).toBe("-saves +sends")
  })

  test("a thing put in or taken out is, whole, and what's round it isn't", () => {
    expect(marked("a(1);\nb(2);\nc(3);", "open(0);\na(1);\nb(2);\nc(9);")).toBe("-3 +open +0 +9")
    expect(marked("run();", "run();\nrun();")).toBe("+run")
  })

  // the same hole as the values had, not closed yet: from either, its parent
  // has it in another slot, and there it stops
  test("two operands that swapped aren't seen, from the deepest", () => {
    expect(marked("total = price + tax;", "total = tax + price;")).toBe("")
  })
})

describe("whatever it becomes", () => {
  test.each(["DEEPEST", "FIRST_PATH"] as const)("every token's settled, one still here with one of the same text on the other side, %s", (order) => {
    const wrong$ = structural$.flatMap(({ file, read$ }) => [[read$[0]!, read$[1]!], [read$[1]!, read$[0]!]].flatMap(([one, other]) => {
      const text$ = text$Of(one!.snippet, other!.snippet), { settled } = spread(one!.snippet, other!.snippet, order).at(-1)!
      const pair$ = [...Map.groupBy([...settled].flatMap(([key, state]) => state.kind === "STILL_HERE" ? [{ key, number: state.number }] : []), ({ number }) => number).values()]
      return [
        ...[...text$.keys()].filter((key) => !settled.has(key)).map((key) => `${file}: ${key} isn't settled`),
        ...pair$.filter((pair) => pair.length !== 2 || pair[0]!.key[0] === pair[1]!.key[0] || text$.get(pair[0]!.key) !== text$.get(pair[1]!.key)).map((pair) => `${file}: ${pair.map(({ key }) => key).join(" and ")}`)
      ]
    }))
    expect(wrong$.slice(0, 5)).toEqual([])
  })

  test("the same snippet twice has nothing gone or new, and every node reached", () => {
    const wrong$ = structural$.filter(({ read$: [one] }) => { const last = spread(one!.snippet, one!.snippet).at(-1)!, count = (node: _Node_Tree_): number => 1 + node.part$.flatMap(insideOf).reduce((sum, node) => sum + count(node), 0); return marked(one!.snippet, one!.snippet) !== "" || last.reached.size !== 2 * count(sideOf(one!.snippet).tree) }).map(({ file }) => file)
    expect(wrong$).toEqual([])
  })
})
