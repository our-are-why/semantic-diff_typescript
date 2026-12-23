// What's sealed and the gaps left (orientation/seals.ts), a sketch still being
// talked over: what it does today, so a change to it is seen, and what has to
// be so whatever it becomes, on every snippet there's a case of.

import { describe, expect, test } from "bun:test"
import { sealsOf, type _Step_Seals_ } from "../orientation/seals.ts"
import { readerOf } from "../../tree/read.ts"
import { TYPESCRIPT__Description_Language } from "../../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { insideOf, treeOf } from "../../tests/inside.ts"
import { structural$ } from "../../tests/settled.ts"
import { type _Node_Tree_ } from "../../tree/Node.ts"

const read = readerOf(TYPESCRIPT__Description_Language)
const sideOf = (snippet: string) => ({ snippet, tree: treeOf(read("SourceFile", snippet)) })
const last = (before: string, after: string): _Step_Seals_ => sealsOf(sideOf(before), sideOf(after)).at(-1)!
const flat = (text: string) => text.replace(/\s+/g, " ")
const gaps = (before: string, after: string) => last(before, after).gap$.map((gap) => `${gap.shape} [${flat(gap.before)}] [${flat(gap.after)}]`)

describe("what a gap's two sides say", () => {
  test("nothing before, nothing after, or one for one", () => {
    expect(gaps("a(1);\nb(2);", "a(1);\nc(3);\nb(2);")).toEqual(["PUT_IN [] [c(3);]"])
    expect(gaps("a(1);\nc(3);\nb(2);", "a(1);\nb(2);")).toEqual(["TAKEN_OUT [c(3);] []"])
    expect(gaps("load(1);", "save(1);")).toEqual(["ONE_FOR_ONE [load] [save]"])
    expect(gaps("send(message);", "send(trim(message));")).toEqual(["ANOTHER_KIND [message] [trim(message)]"])
  })

  test("fixed ones in another order, and another change beside them seen all the same", () => {
    expect(gaps("load(1);\nsave(2);\nrun(3);", "save(2);\nload(1);\nrun(9);")).toEqual(["ORDER [load(1); save(2);] [save(2); load(1);]", "ONE_FOR_ONE [3] [9]"])
  })

  test("a thing put into another is all there is to it, where what it was put in had been a gap whole", () => {
    expect(gaps("log(event);\nif (ready) {\n  run();\n}", "if (ready) {\n  log(event);\n  run();\n}")).toEqual(["TAKEN_OUT [log(event);] []", "PUT_IN [] [log(event);]"])
  })

  test("a space changed between two seals, and nothing else, has no gap and is said", () => {
    const { gap$, space$ } = last("a(1);\nb(2,3);", "a(1);\n\nb(2, 3);")
    expect(gap$).toEqual([])
    expect(space$.map(({ before, after }) => [before, after])).toEqual([["\n", "\n\n"], ["", " "]])
  })
})

describe("what isn't sealed", () => {
  test("a piece there exactly, but somewhere else", () => {
    const { gap$, fact$ } = last("f(gone, 1);\ng(2);\nh(3);", "f(1);\ng(2);\nh(gone, 3);")
    expect(gap$.map(({ before, after }) => [before, after])).toEqual([["gone,", ""], ["", "gone,"]])
    expect([...fact$.values()]).toEqual(["THERE_TOO", "THERE_TOO"])
  })

  test("a copy that could be either of two, from both its neighbours or from both ends", () => {
    expect(gaps("load(1);\nrun();\nsave(2);", "load(1);\nrun();\nopen(3);\nrun();\nsave(2);")).toEqual(["SEVERAL [run();] [run(); open(3); run();]"])
    expect(gaps("run();", "run();\nrun();")).toEqual(["SEVERAL [run();] [run(); run();]"])
  })

  test("two values that swapped", () => {
    expect(gaps("({ a: 1, b: 2 });", "({ a: 2, b: 1 });")).toEqual(["SEVERAL [a: 1, b: 2] [a: 2, b: 1]"])
  })
})

test("a word common in the file and once in a gap is sealed there, the gap two", () => {
  expect(gaps("f(7);\nload(7, a);\nh(7);", "f(7);\nsave(7, b);\nh(7);")).toEqual(["ONE_FOR_ONE [load] [save]", "ONE_FOR_ONE [a] [b]"])
})

describe("whatever it becomes", () => {
  // each side's pieces, their text by their places
  const text$Of = (when: string, snippet: string) => {
    const point$ = [...snippet], span$ = (node: _Node_Tree_): Array<number> => node.part$.flatMap((part) => "node" in part ? span$(part.node) : part.span)
    const inside = (node: _Node_Tree_, path: Array<number>): Array<[string, string]> => node.part$.flatMap((part, at) => {
      const span = "node" in part ? span$(part.node) : part.span
      return [[`${when} ${[...path, at].join(".")}`, point$.slice(span[0], span.at(-1)).join("")] as [string, string], ...insideOf(part).flatMap((node) => inside(node, [...path, at]))]
    })
    return new Map(inside(sideOf(snippet).tree, []))
  }
  const pair$ = structural$.flatMap(({ file, read$: [one, other] }) => [{ file, before: one!.snippet, after: other!.snippet }, { file: `${file}, turned round`, before: other!.snippet, after: one!.snippet }])
  const inOrder = (one: string, other: string) => one.localeCompare(other, "en", { numeric: true })
  const bare = (text: string) => text.replace(/\s+/g, "")

  test("a seal's pieces are the same on both sides, all it covers", () => {
    const wrong$ = pair$.flatMap(({ file, before, after }) => {
      const { sealed } = last(before, after), text$ = new Map([...text$Of("BEFORE", before), ...text$Of("AFTER", after)])
      const said = (when: string, tile: number) => bare([...sealed].filter(([key, number]) => number === tile && key.startsWith(when) && ![...sealed.keys()].some((other) => key.startsWith(`${other}.`))).map(([key]) => key).sort(inOrder).map((key) => text$.get(key)!).join(""))
      return [...new Set(sealed.values())].filter((tile) => said("BEFORE", tile) !== said("AFTER", tile)).map((tile) => `${file}: ${said("BEFORE", tile)} | ${said("AFTER", tile)}`)
    })
    expect(wrong$.slice(0, 5)).toEqual([])
  })

  test("two snippets not the same but for their spaces have a gap, and one with itself has none", () => {
    expect(pair$.filter(({ before, after }) => bare(before) !== bare(after) && last(before, after).gap$.length === 0).map(({ file }) => file)).toEqual([])
    expect(pair$.filter(({ before }) => { const { gap$, space$ } = last(before, before); return gap$.length + space$.length > 0 }).map(({ file }) => file)).toEqual([])
  })

  test("the gaps are the same with before and after traded", () => {
    const wrong$ = structural$.filter(({ read$: [one, other] }) => {
      const there = last(one!.snippet, other!.snippet).gap$.map(({ before, after }) => `${before}|${after}`), back = last(other!.snippet, one!.snippet).gap$.map(({ before, after }) => `${after}|${before}`)
      return there.sort().join("\n") !== back.sort().join("\n")
    }).map(({ file }) => file)
    expect(wrong$).toEqual([])
  })
})
