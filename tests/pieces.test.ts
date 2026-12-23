// A skeleton's pieces filed, and another's looked for among them
// (encoding/pieces.ts), in TypeScript and in a language made up here.

import { describe, expect, test } from "bun:test"
import { codesOf, END, hasList } from "../encoding/codes.ts"
import { filePieces, findPiece, type _Filed_Pieces_ } from "../encoding/pieces.ts"
import { endOf, skeletonOf, type _Skeleton_ } from "../encoding/skeleton.ts"
import { readerOf } from "../tree/read.ts"
import { choice, content, cut, oneOrMore, slot, syntax } from "../tree/templates.ts"
import { TYPESCRIPT__Description_Language } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { treeOf } from "./inside.ts"
import { structural$ } from "./settled.ts"

const NOTES = {
  variant$: [
    { variant: "List", take$: [], own$: [oneOrMore(choice(slot("notes", "Note"), slot("shouts", "Shout")))] },
    { variant: "Note", take$: [], own$: [syntax("-"), cut("[^\\n]*", slot("text", "Words"))] },
    { variant: "Words", take$: [], own$: [oneOrMore(content("[a-z]+"))] },
    { variant: "Shout", take$: [], own$: [content("[A-Z]+")] }
  ],
  fragment$: [], base$: [], axis$: [], order$: [], word: "[a-z]+"
}

const LANGUAGE$ = [
  { name: "TypeScript", description: TYPESCRIPT__Description_Language, start: "SourceFile", pair$: structural$.map(({ read$: [before, after] }) => [before!.snippet, after!.snippet] as const) },
  { name: "notes and shouts", description: NOTES, start: "List", pair$: [["- be on\nTIME", "TIME\n- be\n- off it"], ["- one\n- two", "- one\nNOW\n- two"]] as const }
].map(({ description, start, ...language }) => {
  const read = readerOf(description), codes = codesOf(description)
  return { ...language, rowFor: (text: string) => skeletonOf(treeOf(read(start, text)), codes) }
})
const [{ rowFor }] = LANGUAGE$ as [typeof LANGUAGE$[number]]

const row = (...code$: Array<number>): _Skeleton_ => Uint16Array.from(code$)
const startsIn = (skeleton: _Skeleton_): Array<number> => [...skeleton.keys()].filter((at) => skeleton[at] !== END)
// every piece filed: its codes, and each place it starts
const allFiled = ({ first, next }: _Filed_Pieces_): Array<[string, Array<number>]> => [...first].map(([codes, start]) => { const start$ = [start]; while (next[start$.at(-1)!] !== -1) start$.push(next[start$.at(-1)!]!); return [codes, start$] })
const pieceAt = (skeleton: _Skeleton_, start: number) => skeleton.subarray(start, endOf(skeleton, start)).join(" ")

describe("filed", () => {
  test("is each piece with a node under it, where it starts, once", () => {
    // 2 holds 4 and 4, each holding 1; and an empty 6
    const filed = filePieces(row(2, 4, 1, END, 4, 1, END, 6, END, END))
    expect(allFiled(filed).map(([codes, start$]) => [[...codes].map((code) => code.charCodeAt(0)), start$])).toEqual([[[4, 1, END], [1, 4]], [[2, 4, 1, END, 4, 1, END, 6, END, END], [0]]])
  })

  test.each(LANGUAGE$)("is every piece there is but for nodes by themselves, in $name", ({ pair$, rowFor }) => {
    for (const text of pair$.flat()) {
      const skeleton = rowFor(text)
      expect(allFiled(filePieces(skeleton)).flatMap(([, start$]) => start$).sort((one, other) => one - other)).toEqual(startsIn(skeleton).filter((at) => hasList(skeleton[at]!) && skeleton[at + 1] !== END))
    }
  })
})

describe("a piece looked for", () => {
  test("is found wherever it is, at any depth, and nowhere where it isn't", () => {
    const filed = filePieces(rowFor("load(7);\nif (ready) {\n  save(3);\n  stop();\n}")), line = (text: string) => findPiece(filed, rowFor(text), 1)
    const found = line("run(1);")
    expect(found.kind === "FILED" ? found.start$.length : 0).toBe(2)
    expect(line("run(1, 2);")).toEqual({ kind: "FILED", start$: [] })
  })

  test("by itself, with none under it, is said not to be filed, not to be nowhere", () => {
    const filed = filePieces(row(2, 1, 4, END, END))
    expect([findPiece(filed, row(2, 1, END), 1), findPiece(filed, row(2, 4, END, END), 1)]).toEqual([{ kind: "NOT_FILED" }, { kind: "NOT_FILED" }])
  })

  test.each(LANGUAGE$)("is where going over the whole row finds it, in $name", ({ pair$, rowFor }) => {
    for (const [before, after] of pair$) {
      const one = rowFor(before), other = rowFor(after), filed = filePieces(other)
      for (const start of startsIn(one)) {
        const found = findPiece(filed, one, start)
        if (found.kind === "FILED") expect(found.start$).toEqual(startsIn(other).filter((at) => pieceAt(other, at) === pieceAt(one, start)))
      }
    }
  })

  test("is told from another by any code there may be, those no letter has by itself too", () => {
    const filed = filePieces(row(2, 4, 0xd801, END, 4, 0xdc01, END, END))
    expect([0xd801, 0xdc01, 0xffff].map((code) => findPiece(filed, row(4, code, END), 0))).toEqual([[1], [4], []].map((start$) => ({ kind: "FILED", start$ })))
  })
})

describe("a big one", () => {
  test("of many lines alike has them all under one key, the last of them too", () => {
    const line$ = 200000, filed = filePieces(Uint16Array.from({ length: 3 * line$ + 2 }, (_, at) => at === 0 ? 2 : at === 3 * line$ + 1 ? END : [4, 1, END][(at - 1) % 3]!))
    expect(filed.first.size).toBe(2)
    expect(findPiece(filed, row(4, 1, END), 0)).toEqual({ kind: "FILED", start$: Array.from({ length: line$ }, (_, at) => 1 + 3 * at) })
  })

  test("very deep is filed all the way down", () => {
    const deep = 20000, filed = filePieces(Uint16Array.from({ length: 2 * deep + 1 }, (_, at) => at < deep ? 4 : at === deep ? 1 : END))
    expect(filed.first.size).toBe(deep)
    expect(findPiece(filed, row(4, 4, 1, END, END), 0)).toEqual({ kind: "FILED", start$: [deep - 2] })
  })
})
