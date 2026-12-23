// Two texts' lines side by side (orientation/walker/source/lined.ts).

import { expect, test } from "bun:test"
import { rowsOf } from "../orientation/walker/source/lined.ts"

// each row, its line numbers, - where there's none; same$ by where a word is
// once in each
function told(before: string, after: string): string {
  const same$ = [...before.matchAll(/\w+/g)].flatMap(({ 0: word, index }): Array<[number, number]> => { const there = [...after.matchAll(new RegExp(`\\b${word}\\b`, "g"))]; return there.length === 1 ? [[index, there[0]!.index]] : [] })
  return rowsOf([...before], [...after], same$).map((row) => `${row.before?.number ?? "-"}:${row.after?.number ?? "-"}`).join(" ")
}

test("lines with the same tokens face each other, one put in facing nothing", () => {
  expect(told("a\nb\nc", "a\nx\nb\nc")).toBe("1:1 -:2 2:3 3:4")
  expect(told("a\nx\nb", "a\nb")).toBe("1:1 2:- 3:2")
})

test("what's between two that do is side by side from the top, blank lines too", () => {
  expect(told("a\nx\ny\n\nb", "a\nz\n\nb")).toBe("1:1 2:2 3:3 4:- 5:4")
})

test("of lines in another order, those that keep it face each other", () => {
  expect(told("a\nb\nc", "b\nc\na")).toBe("1:- 2:1 3:2 -:3")
})

test("nothing the same, and nothing at all", () => {
  expect(told("a", "b")).toBe("1:1")
  expect(told("", "")).toBe("")
})
