// The walk from the tokens up (orientation/walk.ts), a sketch still being
// talked over: what it does today, so a change to it is seen, and what has to
// be so whatever it becomes, on every snippet there's a case of.

import { describe, expect, test } from "bun:test"
import { walkOf } from "../orientation/walk.ts"
import { readerOf } from "../../tree/read.ts"
import { TYPESCRIPT__Description_Language } from "../../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { treeOf } from "../../tests/inside.ts"
import { structural$ } from "../../tests/settled.ts"

const read = readerOf(TYPESCRIPT__Description_Language)
const sideOf = (snippet: string) => ({ snippet, tree: treeOf(read("SourceFile", snippet)) })
const walked = (before: string, after: string) => walkOf(sideOf(before), sideOf(after))

// how each token ends: a side's tokens in order, one still here with its
// number
function ends(before: string, after: string): string {
  const step$ = walked(before, after), { settled } = step$.at(-1)!
  const place$ = [...new Map(step$.flatMap(({ cell$ }) => cell$.flatMap(({ place, beside$ }) => [place, ...beside$.map(({ place }) => place)])).map((place) => [place.key, place])).values()]
  const told = (when: string) => place$.filter((place) => place.when === when).sort((one, other) => [...one.path, one.at].join(".").localeCompare([...other.path, other.at].join("."))).map(({ key, text }) => { const state = settled.get(key)!; return `${text}${state.kind === "STILL_HERE" ? `=${state.number}` : state.kind === "NEW" ? "+" : "-"}` }).join(" ")
  return `${told("BEFORE")} | ${told("AFTER")}`
}

describe("what it does today", () => {
  test("a token in several places is told apart by what holds it, then by what's beside it", () => {
    expect(ends("const a = 7;\nload(7);", "load(7);\nconst a = 7;")).toBe("a=4 7=1 load=3 7=2 | load=3 7=2 a=4 7=1")
    expect(ends("load(7);\nsave(7);", "save(7);\nload(7);")).toMatch(/^load=(\d) 7=(\d) save=(\d) 7=(\d) \| save=\3 7=\4 load=\1 7=\2$/)
  })

  test("one nothing tells apart is still here all the same, only what's on one side gone or new, where it had gone with what holds it", () => {
    expect(ends("load(7);\nsave(7);", "open(7);\nsend(7);")).toBe("load- 7=1 save- 7=2 | open+ 7=1 send+ 7=2")
    expect(ends("load(1);", "save(1);")).toBe("load- 1=1 | save+ 1=1")
  })

  test("of copies the first's taken for the first, and any more are new, or gone", () => {
    expect(ends("run();", "run();\nrun();")).toBe("run=1 | run=1 run+")
    expect(ends("run();\nrun();", "run();")).toBe("run=1 run- | run=1")
  })

  test("a token on one side only, met on another's way, is settled there, and has no walk", () => {
    const step$ = walked("load(7);\nsave(7);", "open(7);\nsend(7);")
    expect(step$.filter(({ kind }) => kind === "START").map(({ root }) => root)).toEqual(["7"])
    expect(step$.find(({ kind }) => kind === "DOWN")!.settled.size).toBe(4)
  })

})

// structural$'s two snippets of a case each, both ways round
describe("whatever it becomes", () => {
  test("every token's settled, one still here with one of the same text on the other side", () => {
    const wrong$ = structural$.flatMap(({ file, read$ }) => [[read$[0]!, read$[1]!], [read$[1]!, read$[0]!]].flatMap(([one, other]) => {
      const step$ = walked(one!.snippet, other!.snippet), { settled } = step$.at(-1)!
      const text$ = new Map(step$.flatMap(({ cell$ }) => cell$.flatMap(({ place, beside$ }) => [place, ...beside$.map(({ place }) => place)])).map(({ key, text }) => [key, text]))
      const number$ = Map.groupBy([...settled].flatMap(([key, state]) => state.kind === "STILL_HERE" ? [{ key, number: state.number }] : []), ({ number }) => number)
      return [
        ...[...text$.keys()].filter((key) => !settled.has(key)).map((key) => `${file}: ${key} isn't settled`),
        ...[...number$.values()].filter((pair) => pair.length !== 2 || pair[0]!.key[0] === pair[1]!.key[0] || text$.get(pair[0]!.key) !== text$.get(pair[1]!.key)).map((pair) => `${file}: ${pair.map(({ key }) => key).join(" and ")}`)
      ]
    }))
    expect(wrong$.slice(0, 5)).toEqual([])
  })

  test("the same snippet twice has nothing new or gone", () => {
    const wrong$ = structural$.filter(({ read$ }) => [...walked(read$[0]!.snippet, read$[0]!.snippet).at(-1)!.settled.values()].some(({ kind }) => kind !== "STILL_HERE")).map(({ file }) => file)
    expect(wrong$).toEqual([])
  })
})
