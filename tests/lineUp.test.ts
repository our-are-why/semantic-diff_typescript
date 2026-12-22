// Two lists lined up (structural/lineUp.ts), held to what it means, worked
// out the slow way, by leaving out each item in turn; and long lists.

import { describe, expect, test } from "bun:test"
import { lineUp } from "../structural/lineUp.ts"

type _Alike_ = (i: number, j: number) => boolean

// how long the longest run of pairs that may be made is, in order
function longest(one: number, other: number, alike: _Alike_): number {
  const row$ = Array.from({ length: one + 1 }, () => new Array<number>(other + 1).fill(0))
  for (let i = one - 1; i >= 0; i--) for (let j = other - 1; j >= 0; j--) row$[i]![j] = Math.max(alike(i, j) ? row$[i + 1]![j + 1]! + 1 : 0, row$[i + 1]![j]!, row$[i]![j + 1]!)
  return row$[0]![0]!
}

// what's wrong with two lists' pairs: each has to be of items alike, one of
// them needed by every longest run, shorter without it; all in order; and as
// many as there can be
function wrongIn(one: Array<number>, other: Array<number>): Array<string> {
  const pair$ = lineUp(one, other)
  const alike: _Alike_ = (i, j) => one[i] === other[j]
  const all = longest(one.length, other.length, alike)
  const needsOne = one.map((_, out) => longest(one.length, other.length, (i, j) => i !== out && alike(i, j)) < all)
  const needsOther = other.map((_, out) => longest(one.length, other.length, (i, j) => j !== out && alike(i, j)) < all)
  const may: _Alike_ = (i, j) => alike(i, j) && (needsOne[i]! || needsOther[j]!)
  return [
    ...pair$.filter(([i, j]) => !may(i, j)).map((pair) => `${pair} isn't to be paired`),
    ...pair$.filter(([i, j], place) => place > 0 && (i <= pair$[place - 1]![0] || j <= pair$[place - 1]![1])).map((pair) => `${pair} is out of order`),
    ...(pair$.length === longest(one.length, other.length, may) ? [] : [`${pair$.length} pairs, not as many as there can be`])
  ]
}

test("every two lists of up to four items, of three kinds, pair what every longest run needs", () => {
  const list$ = [[[]], [[]], [[]], [[]], [[]]].reduce<Array<Array<number>>>((made) => [...made, ...made.filter((list) => list.length === made.at(-1)!.length).flatMap((list) => [0, 1, 2].map((item) => [...list, item]))], [[]]).filter((list) => list.length <= 4)
  expect(list$.length).toBe(121)
  const wrong = list$.flatMap((one) => list$.flatMap((other) => wrongIn(one, other).map((what) => `${one} | ${other}: ${what}`)))
  expect(wrong.slice(0, 5)).toEqual([])
})

test("longer lists, one made from the other with items left out and put in, do too", () => {
  // the same lists every time
  let seed = 20261222
  const next = (below: number) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % below
  for (let turn = 0; turn < 400; turn++) {
    const kinds = 2 + next(8), one = Array.from({ length: next(24) }, () => next(kinds))
    const other = one.flatMap((item) => [[], [item], [item], [item], [item, next(kinds)]][next(5)]!)
    expect({ one, other, wrong: wrongIn(one, other) }).toEqual({ one, other, wrong: [] })
  }
})

describe("by example", () => {
  test("two items trading places pair neither, what's between them does", () => {
    expect(lineUp([1, 2], [2, 1])).toEqual([])
    expect(lineUp([1, 2, 3], [3, 2, 1])).toEqual([])
    expect(lineUp([1, 0, 2, 0, 3], [3, 0, 2, 0, 1])).toEqual([[1, 1], [2, 2], [3, 3]])
  })

  test("of an item's copies it's the first that pairs, with the first", () => {
    expect(lineUp([1], [1, 1])).toEqual([[0, 0]])
    expect(lineUp([1, 1], [1])).toEqual([[0, 0]])
    expect(lineUp([1], [2, 1, 1])).toEqual([[0, 1]])
  })
})

describe("long lists", () => {
  // items one after another, a comma, 0, after each
  const items = (count: number, of: (place: number) => number) => Array.from({ length: count * 2 }, (_, place) => place % 2 === 0 ? of(place / 2) : 0)
  const LONG = 20_000, long = items(LONG, (place) => place + 1)

  test("with one put in, every one before pairs in its place and every one after a place on", () => {
    const pair$ = lineUp(long, long.toSpliced(LONG, 0, -1, 0))
    expect(pair$.length).toBe(LONG * 2)
    expect(pair$.filter(([i, j]) => j !== (i < LONG ? i : i + 2))).toEqual([])
  })

  test("with every item changed, only the commas pair", () => {
    expect(lineUp(long, items(LONG, (place) => -place - 1)).every(([i, j], place) => i === place * 2 + 1 && j === i)).toBe(true)
  })

  test("with the last put first, all the others pair", () => {
    expect(lineUp(long, [LONG, 0, ...items(LONG - 1, (place) => place + 1)]).filter(([i]) => i % 2 === 0).length).toBe(LONG - 1)
  })

  test("against none, pair nothing", () => {
    expect(lineUp(long, [])).toEqual([])
    expect(lineUp([], long)).toEqual([])
  })
})
