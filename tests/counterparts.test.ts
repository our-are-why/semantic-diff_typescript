// Which part is which (structural/counterparts.ts), held to its rule, worked
// out the slow way, by every way there is to pair short lists; and long lists.

import { describe, expect, test } from "bun:test"
import { counterparts, type _Item_ } from "../structural/counterparts.ts"

type _Pair_ = [number, number]
type _Alike_ = (pair: _Pair_) => boolean

// an item by its kind and what's said in it: "a" and "aab" of one kind, "A"
// and "AAB" of another; and a comma, which says nothing, and is a thing only
// its own list has
const kindOf = (item: string) => item.replace(/[a-z]+/, "small").replace(/[A-Z]+/, "capital")
const said = (item: string) => [...item.replace(",", "")]
const numberOf = (text: string) => [...text].reduce((sum, letter) => sum * 128 + letter.charCodeAt(0), 0)
const itemsOf = (list: Array<string>, comma: string) => list.map((item): _Item_ => ({ thing: numberOf(item.replace(",", comma)), kind: numberOf(kindOf(item)), said$: () => said(item).map(numberOf) }))
const paired = (one: Array<string>, other: Array<string>) => counterparts(itemsOf(one, "<"), itemsOf(other, ">"))

// how much two have in common, of one kind
function common(a: string, b: string): number {
  const times = (item: string, letter: string) => said(item).filter((each) => each === letter).length
  return kindOf(a) !== kindOf(b) ? 0 : [...new Set(said(a))].reduce((sum, letter) => sum + Math.min(times(a, letter), times(b, letter)), 0)
}

// whether a pair comes before another in both lists
const before = ([i, j]: _Pair_, [a, b]: _Pair_) => i < a && j < b

// every way to pair items that may be, in order
function every([iFrom, jFrom]: _Pair_, [iTo, jTo]: _Pair_, may: _Alike_): Array<Array<_Pair_>> {
  const first$ = Array.from({ length: Math.max(0, iTo - iFrom) }, (_, i) => Array.from({ length: Math.max(0, jTo - jFrom) }, (_, j): _Pair_ => [iFrom + i, jFrom + j])).flat().filter(may)
  return [[], ...first$.flatMap((pair) => every([pair[0] + 1, pair[1] + 1], [iTo, jTo], may).map((rest) => [pair, ...rest]))]
}

// where the lists shift against each other, from a gap's start to its end
const shifts = (pair$: Array<_Pair_>, from: _Pair_, to: _Pair_) => {
  const ahead$ = [from, ...pair$, to].map(([i, j]) => j - i)
  return ahead$.slice(1).filter((ahead, place) => ahead !== ahead$[place]).length
}

function wrongIn(one: Array<string>, other: Array<string>): Array<string> {
  const pair$ = paired(one, other), ends: [_Pair_, _Pair_] = [[0, 0], [one.length, other.length]]
  // each the other's one closest, of those only one list has
  const closest = (item: string, list: Array<string>, own: Array<string>) => {
    const count$ = list.map((each) => own.includes(each) ? 0 : common(item, each)), most = Math.max(0, ...count$)
    return most > 0 && count$.filter((count) => count === most).length === 1 ? count$.indexOf(most) : -1
  }
  const same: _Alike_ = ([i, j]) => (one[i] === other[j] && one[i] !== ",") || (!other.includes(one[i]!) && closest(one[i]!, other, one) === j && closest(other[j]!, one, other) === i)
  const run$ = every(...ends, same), longest = run$.filter(({ length }) => length === Math.max(...run$.map((run) => run.length)))
  const needsOne = (i: number) => longest.every((run) => run.some(([a]) => a === i)), needsOther = (j: number) => longest.every((run) => run.some(([, b]) => b === j))
  const held = longest[0]!.filter(([i, j]) => needsOne(i) && needsOther(j))
  const counts: _Alike_ = (pair) => common(one[pair[0]]!, other[pair[1]]!) > 0 && !(same(pair) && !needsOne(pair[0]) && !needsOther(pair[1]))
  const edge$ = [[-1, -1] as _Pair_, ...held, ends[1]]
  const inGap = (list: Array<_Pair_>, at: number) => list.filter((pair) => before(edge$[at]!, pair) && before(pair, edge$[at + 1]!))
  const total = (list: Array<_Pair_>) => list.reduce((sum, [i, j]) => sum + common(one[i]!, other[j]!), 0)
  return [
    ...pair$.slice(1).filter((pair, place) => !before(pair$[place]!, pair)).map((pair) => `${pair} is out of order`),
    ...held.filter(([i, j]) => !pair$.some(([a, b]) => a === i && b === j)).map((pair) => `${pair} surely held its place and isn't paired`),
    ...edge$.slice(1).flatMap((to, at) => {
      const from = edge$[at]!, way$ = every([from[0] + 1, from[1] + 1], to, counts), made = inGap(pair$, at).filter(counts), most = Math.max(...way$.map(total))
      const fewest = Math.min(...way$.filter((way) => total(way) === most).map((way) => shifts(way, from, to)))
      return total(made) === most && shifts(made, from, to) === fewest ? [] : [`from ${from} to ${to}: ${total(made)} in common, ${shifts(made, from, to)} shifts, where it may be ${most}, ${fewest}`]
    })
  ]
}

const list$Of = (item$: Array<string>, most: number) => Array.from({ length: most }).reduce<Array<Array<string>>>((made) => [[], ...made.flatMap((list) => item$.map((item) => [...list, item]))], [[]])

test("every two lists of up to three items pair what the rule says, by every way there is", () => {
  const list$ = list$Of(["a", "ab", "aac", "A", ","], 3)
  expect(list$.length).toBe(156)
  const wrong = list$.flatMap((one) => list$.flatMap((other) => wrongIn(one, other).map((what) => `${one.join(" ")} | ${other.join(" ")}: ${what}`)))
  expect(wrong.slice(0, 5)).toEqual([])
})

test("longer ones, one made from the other with items left out, put in and changed, do too", () => {
  // the same lists every time
  let seed = 20261222
  const next = (below: number) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % below
  const word = () => Array.from({ length: 1 + next(3) }, () => "abcde"[next(5)]!).join("")
  for (let turn = 0; turn < 300; turn++) {
    const one = Array.from({ length: next(7) }, word)
    const other = one.flatMap((item) => [[], [item], [item], [item, word()], [item, ","], [item + "abcde"[next(5)]!], [word()]][next(7)]!)
    expect({ one, other, wrong: wrongIn(one, other) }).toEqual({ one, other, wrong: [] })
  }
})

describe("by example", () => {
  test("two that trade places pair where they stand, as those of a kind do, though each has the other in common", () => {
    expect(paired(["ab", "cd"], ["cd", "ab"])).toEqual([[0, 0], [1, 1]])
    expect(paired(["ab", "cd"], ["cde", "abe"])).toEqual([[0, 0], [1, 1]])
  })

  test("the closest pairs, not the first, and two as close pair the first", () => {
    expect(paired(["abc"], ["a", "abd"])).toEqual([[0, 1]])
    expect(paired(["abc"], ["abd", "abe"])).toEqual([[0, 0]])
    expect(paired(["ab"], ["x", "abc", "abd", "y"])).toEqual([[0, 1]])
    expect(paired(["x", "abc", "abd", "y"], ["ab"])).toEqual([[1, 0]])
  })

  test("a comma holds no place of its own: the item that's the same does, whichever comma it's by", () => {
    expect(paired(["ab", ",", "cd"], ["cd", ",", "ef"])).toEqual([[2, 0]])
  })

  test("how often a thing's said counts", () => {
    expect(paired(["aab"], ["abc", "aac"])).toEqual([[0, 0]])
    expect(paired(["aaab"], ["abc", "aaac"])).toEqual([[0, 1]])
  })
})

describe("long lists", () => {
  const LONG = 1_000

  test("every item changed, alike in the rest, one put in first: each pairs with the one a place on", () => {
    const pair$ = paired(Array.from({ length: LONG }, () => "xy"), ["z", ...Array.from({ length: LONG }, () => "xw")])
    expect(pair$).toEqual(Array.from({ length: LONG }, (_, place): _Pair_ => [place, place + 1]))
  })

  test("nothing in common: they pair in order", () => {
    expect(paired(Array.from({ length: LONG }, () => "x"), Array.from({ length: LONG }, () => "y"))).toEqual(Array.from({ length: LONG }, (_, place): _Pair_ => [place, place]))
  })

  test("against none, they pair nothing", () => {
    expect(paired(["ab"], [])).toEqual([])
    expect(paired([], ["ab"])).toEqual([])
  })
})
