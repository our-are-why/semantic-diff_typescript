// A tree's content as a row beside its skeleton, and two pieces' compared
// (encoding/content.ts), in TypeScript and in languages made up here.

import { describe, expect, test } from "bun:test"
import { codesOf, END, hasList } from "../encoding/codes.ts"
import { compareContent, contentOf, type _Known_Texts_ } from "../encoding/content.ts"
import { filePieces, findPiece } from "../encoding/pieces.ts"
import { endOf, skeletonOf, type _Skeleton_ } from "../encoding/skeleton.ts"
import { type _Description_Language_, type _Variant_Description_ } from "../tree/Description.ts"
import { type _Node_Tree_ } from "../tree/Node.ts"
import { readerOf } from "../tree/read.ts"
import { choice, content, cut, oneOrMore, slot, syntax, zeroOrOne } from "../tree/templates.ts"
import { TYPESCRIPT__Description_Language } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { insideOf, treeOf } from "./inside.ts"
import { structural$ } from "./settled.ts"

const languageOf = (variant$: Array<_Variant_Description_>): _Description_Language_ => ({ variant$, fragment$: [], base$: [], axis$: [], order$: [], word: "[a-z]+" })

const NOTES = languageOf([
  { variant: "List", take$: [], own$: [oneOrMore(choice(slot("notes", "Note"), slot("shouts", "Shout")))] },
  { variant: "Note", take$: [], own$: [syntax("-"), cut("[^\\n]*", slot("text", "Words"))] },
  { variant: "Words", take$: [], own$: [oneOrMore(content("[a-z]+"))] },
  { variant: "Shout", take$: [], own$: [content("[A-Z]+"), zeroOrOne(syntax("!", "?"))] }
])

// content beside the nodes a node holds, and a node that may have none
const HOLES = languageOf([
  { variant: "Row", take$: [], own$: [oneOrMore(choice(content("[a-z]+"), slot("holes", "Hole")))] },
  { variant: "Hole", take$: [], own$: [syntax("{"), zeroOrOne(content("[a-z]+")), syntax("}")] }
])

// a text read, its rows, and by each place in the skeleton where a node starts,
// the text of that node's own content, as the tree and the snippet have it
function sideOf(read: ReturnType<typeof readerOf>, codes: ReturnType<typeof codesOf>, start: string, text: string, known: _Known_Texts_) {
  const tree = treeOf(read(start, text)), skeleton = skeletonOf(tree, codes), own = new Map<number, string>(), character$ = [...text]
  const walk = (node: _Node_Tree_, at: number): number => {
    const written$ = node.part$.flatMap((part) => part.kind === "CONTENT" ? [character$.slice(...part.span).join("")] : insideOf(part).map(() => null))
    if (written$.some((written) => written !== null)) own.set(at, JSON.stringify(written$))
    const last = node.part$.flatMap(insideOf).reduce((next, under) => walk(under, next), at + 1)
    return hasList(skeleton[at]!) ? last + 1 : last
  }
  walk(tree, 0)
  return { skeleton, content: contentOf(tree, text, skeleton, known), own }
}
type _Side_ = ReturnType<typeof sideOf>

const LANGUAGE$ = [
  { name: "TypeScript", description: TYPESCRIPT__Description_Language, start: "SourceFile", pair$: structural$.map(({ read$: [before, after] }) => [before!.snippet, after!.snippet] as const) },
  { name: "notes and shouts", description: NOTES, start: "List", pair$: [["- be on\nTIME", "TIME\n- be\n- off it"], ["- one\n- two", "- one\nNOW!\n- two"], ["NOW!\nGO", "NOW\nGO?"], ["- be on\n- it", "- be\n- on it"]] as const },
  { name: "rows with holes", description: HOLES, start: "Row", pair$: [["ab{c}", "{c}ab"], ["ab{c}{}", "ab{}{c}"], ["a b{c}d", "a{c}b d"]] as const }
].map(({ description, start, ...language }) => {
  // one list for all of a language's texts, as the two sides of a pair have
  const read = readerOf(description), codes = codesOf(description), all: _Known_Texts_ = new Map()
  return { ...language, side: (text: string, known = all) => sideOf(read, codes, start, text, known) }
})
const [{ side }, { side: notes }, { side: holes }] = LANGUAGE$ as [typeof LANGUAGE$[number], typeof LANGUAGE$[number], typeof LANGUAGE$[number]]

// each whole, compared: only of two with one skeleton
const wholes = (one: _Side_, other: _Side_) => {
  expect([...one.skeleton]).toEqual([...other.skeleton])
  return compareContent(one.content, other.content)
}
const startsIn = (skeleton: _Skeleton_): Array<number> => [...skeleton.keys()].filter((at) => skeleton[at] !== END)

// a side's numbers alone, where there are any
const numbersIn = ({ content }: _Side_): Array<number> => [...content].filter((number) => number !== 0)

describe("content", () => {
  test("is a number for each node that has some, in order, the same text the same number, the next tree's going on from there", () => {
    const known: _Known_Texts_ = new Map()
    expect(numbersIn(side("load(7);\nsave(load, 7);", known))).toEqual([1, 2, 3, 1, 2])
    expect(numbersIn(side("stop(7);\nsave(more);", known))).toEqual([4, 2, 3, 5])
    expect(known.size).toBe(5)
  })

  test("has the same number for a text whatever kind of node it's in, and in whichever tree", () => {
    const [declared, , , used] = numbersIn(side("const job = 1;\nrun(job);"))
    expect(used).toBe(declared!)
    expect(numbersIn(side("job();"))).toEqual([declared!])
  })

  test("has nothing of the language's: spaces, quotes, a ; left off, a mark in the node itself", () => {
    expect(side("run( 'a' , b )").content).toEqual(side("run(\"a\", b);").content)
    expect(["NOW", "NOW!", "NOW?"].map((text) => numbersIn(notes(text)))).toEqual(Array(3).fill(numbersIn(notes("NOW"))))
  })

  test("is cut out right after a character that's two in the text", () => {
    expect(numbersIn(side("run('🎉');\nsave(job);")).slice(-2)).toEqual(numbersIn(side("save(job);")))
  })

  test.each(LANGUAGE$)("lies place for place by the skeleton: a number where a node has its own, 0 anywhere else, in $name", ({ pair$, side }) => {
    for (const text of pair$.flat()) {
      const { skeleton, content, own } = side(text)
      expect(content.length).toBe(skeleton.length)
      expect([...content.keys()].filter((at) => content[at] !== 0)).toEqual([...own.keys()])
    }
  })
})

describe("two pieces with one skeleton", () => {
  test("are said to have so much the same, of so much", () => {
    expect(wholes(side("stop(1);"), side("start(1);"))).toEqual({ same: 1, of: 2 })
    expect(wholes(side("stop(1);"), side("stop( 1 )"))).toEqual({ same: 2, of: 2 })
    expect(wholes(side("move(x, y);"), side("move(y, x);"))).toEqual({ same: 1, of: 3 })
    expect(wholes(side("[];"), side("[]"))).toEqual({ same: 0, of: 0 })
  })

  test("are told apart by it where the skeleton's in several places", () => {
    const line = side("save(job);"), file = side("load(id);\nif (ready) {\n  save(job);\n}\nsave(all);"), length = endOf(line.skeleton, 1) - 1
    const found = findPiece(filePieces(file.skeleton), line.skeleton, 1), start$ = found.kind === "FILED" ? found.start$ : []
    expect(start$.map((start) => compareContent(line.content.subarray(1, 1 + length), file.content.subarray(start, start + length)))).toEqual([{ same: 0, of: 2 }, { same: 2, of: 2 }, { same: 1, of: 2 }])
  })

  test.each(LANGUAGE$)("have as much the same whichever tree's read first, in $name", ({ pair$, side }) => {
    for (const [before, after] of pair$) {
      const known: _Known_Texts_ = new Map(), back: _Known_Texts_ = new Map(), one = side(before, known), other = side(after, known), otherFirst = side(after, back), oneAfter = side(before, back)
      expect(compareContent(one.content, other.content.subarray(0, one.content.length))).toEqual(compareContent(oneAfter.content, otherFirst.content.subarray(0, one.content.length)))
    }
  })

  test("aren't the same where the same content is in other nodes, or lies otherwise in one", () => {
    expect(wholes(notes("- be on\n- it"), notes("- be\n- on it"))).toEqual({ same: 0, of: 2 })
    expect(wholes(notes("- be on"), notes("- beo n"))).toEqual({ same: 0, of: 1 })
    expect(wholes(holes("ab{c}"), holes("{c}ab"))).toEqual({ same: 1, of: 2 })
  })

  test("count a node with content on one side only as not the same", () => {
    expect(wholes(holes("ab{c}{}"), holes("ab{}{c}"))).toEqual({ same: 1, of: 3 })
  })

  test.each(LANGUAGE$)("have as much the same as their trees and snippets do, wherever each is, in $name", ({ pair$, side }) => {
    for (const [before, after] of pair$) {
      const one = side(before), other = side(after), filed = filePieces(other.skeleton)
      for (const start of startsIn(one.skeleton)) {
        const found = findPiece(filed, one.skeleton, start), length = endOf(one.skeleton, start) - start
        for (const place of found.kind === "FILED" ? found.start$ : []) {
          const both$ = Array.from({ length }, (_, step) => [one.own.get(start + step), other.own.get(place + step)]).filter((both) => both.some((own) => own !== undefined))
          expect(compareContent(one.content.subarray(start, start + length), other.content.subarray(place, place + length))).toEqual({ same: both$.filter(([mine, its]) => mine === its).length, of: both$.length })
        }
      }
    }
  })
})
