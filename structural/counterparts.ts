// Which part of a node is which of another's, of the same kind: pairs, in
// order. What's in no pair is only in the one or only in the other.
//
// A change is to be as deep as it can be, so a part's counterpart is the one
// that leaves the most inside it as it is. Three times over, each between the
// pairs the last one made:
//
// - what surely held its place: the parts that are the same thing on both
//   sides, where every longest run of those needs both. The same thing is the
//   same whole, or each the other's one closest. A delimiter's none: a comma
//   goes with what's beside it;
// - what has the most in common, all told, of what the writer says in it, and of the ways to have as much,
//   the one where the lists shift against each other the fewest times, so
//   what's put in or taken out is together. Two things trading places have
//   nothing in common by this: neither's surely the one that moved, so each
//   place is kept, and what's in it changed;
// - what's of the same kind, in order.

import { kept } from "../tree/kept.ts"
import { across, lineUp, neededIn, type _Pair_ } from "./lineUp.ts"

export {
  counterparts,
  type _Item_
}

// a part, by a number for what it is whole and one for its kind; whether it's
// a delimiter; and what the writer says in it, its names, numbers and words, a
// number each
interface _Item_ {
  whole: number
  kind: number
  delimiter: boolean
  said$: () => Array<number>
}

// how much a part has in common with one of the other list's, by its place
interface _Common_ {
  place: number
  count: number
}

// a run of pairs, from its first to the lists' ends: how much they have in
// common, and how many times the lists shift against each other. Only where
// it shifts is kept, so a long run takes no more room than a short one: from
// its first pair it's as far along in both until a place of the one list,
// every pair that may be made on the way in it, and then it's the next
interface _Run_ {
  pair: _Pair_
  until: number
  common: number
  shifts: number
  next?: _Run_
}

function counterparts(one: Array<_Item_>, other: Array<_Item_>): Array<_Pair_> {
  const thing$ = thingsOf(one, other), needed = neededIn(thing$.one, thing$.other)
  const held = lineUp(thing$.one, thing$.other, needed).filter(([i, j]) => needed.one$[i]! && needed.other$[j]!)
  const trades = ([i, j]: _Pair_) => thing$.one[i] === thing$.other[j] && !needed.one$[i]! && !needed.other$[j]!
  // the pairs, and what's paired in each gap between them
  const filled = (pair$: Array<_Pair_>, paired: (one: Array<_Item_>, other: Array<_Item_>, at: _Pair_) => Array<_Pair_>) => across(pair$, [one.length, other.length], {
    pair: (pair) => [pair],
    gap: ([i, j], [iTo, jTo]) => paired(one.slice(i, iTo), other.slice(j, jTo), [i, j]).map(([some, others]): _Pair_ => [i + some, j + others])
  })
  const inCommon = filled(held, (some, others, at) => mostInCommon(some, others, ([i, j]) => trades([at[0] + i, at[1] + j])))
  return filled(inCommon, (some, others) => lineUp(some.map(({ kind }) => kind), others.map(({ kind }) => kind)))
}

// ----- the same things

// a delimiter's number, one the other list has for nothing
const DELIMITER__By_List = { one: -1, other: -2 }

// a number for what each part is: the same for the same whole, and, of those
// the other list hasn't, for two that are each the other's one closest
function thingsOf(one: Array<_Item_>, other: Array<_Item_>): { one: Array<number>, other: Array<number> } {
  const wholes = (list: Array<_Item_>, none: number) => list.map(({ whole, delimiter }) => delimiter ? none : whole)
  const thing$ = { one: wholes(one, DELIMITER__By_List.one), other: wholes(other, DELIMITER__By_List.other) }
  const one$ = placesOnlyIn(thing$.one, thing$.other), other$ = placesOnlyIn(thing$.other, thing$.one)
  const some = one$.map((place) => one[place]!), others = other$.map((place) => other[place]!)
  const closest = closestIn(some, others), closestBack = closestIn(others, some)
  closest.forEach((j, i) => {
    if (closestBack[j] === i) thing$.one[one$[i]!] = thing$.other[other$[j]!] = -3 - i
  })
  return thing$
}

function placesOnlyIn(list: Array<number>, other: Array<number>): Array<number> {
  const inOther = new Set(other)
  return [...list.keys()].filter((place) => !inOther.has(list[place]!))
}

// for each part, the place of the one that has the most in common with it,
// or none, -1, where none has or several have as much
function closestIn(one: Array<_Item_>, other: Array<_Item_>): Array<number> {
  const commonWith = commonIn(other)
  return one.map((item) => {
    const common$ = commonWith(item), most = common$.reduce((top, { count }) => Math.max(top, count), 0)
    const [first, second] = common$.filter(({ count }) => count === most)
    return first !== undefined && second === undefined ? first.place : -1
  })
}

// ----- what's in common

// for a part, those of a list, of its kind, that have something said in
// common with it, in no order, and how much
function commonIn(list: Array<_Item_>): (item: _Item_) => Array<_Common_> {
  // of each kind, by what's said, where, and how many times
  const saying = new Map<number, Map<number, Array<_Common_>>>()
  list.forEach((item, place) => {
    const ofKind = kept(saying, item.kind, () => new Map<number, Array<_Common_>>())
    for (const [said, count] of countsOf(item)) kept(ofKind, said, () => []).push({ place, count })
  })
  const total$ = new Int32Array(list.length)
  return (item) => {
    const place$: Array<number> = [], ofKind = kept(saying, item.kind, () => new Map<number, Array<_Common_>>())
    for (const [said, most] of countsOf(item)) {
      for (const { place, count } of ofKind.get(said) ?? []) {
        if (total$[place] === 0) place$.push(place)
        total$[place]! += Math.min(most, count)
      }
    }
    const common$ = place$.map((place) => ({ place, count: total$[place]! }))
    for (const place of place$) total$[place] = 0
    return common$
  }
}

function countsOf({ said$ }: _Item_): Map<number, number> {
  const count$ = new Map<number, number>()
  for (const said of said$()) count$.set(said, (count$.get(said) ?? 0) + 1)
  return count$
}

// the pairs with the most in common, in order. From the last part back, the
// best run from each pair that may be made: it goes on with the best of those
// after it in both lists, a shift more unless it's as far along in both
function mostInCommon(one: Array<_Item_>, other: Array<_Item_>, trades: (pair: _Pair_) => boolean): Array<_Pair_> {
  const end: _Run_ = { pair: [one.length, other.length], until: one.length, common: 0, shifts: 0 }
  const commonWith = commonIn(other), after = bestAfter(end), along = new Map([[aheadOf(end.pair), end]])
  const mayBe = (i: number) => commonWith(one[i]!).filter(({ place }) => !trades([i, place]))
  // what's best after a pair: going straight on, where that's as good
  const nextOf = (pair: _Pair_): _Run_ => {
    const best = after.from(pair[1] + 1), straight = along.get(aheadOf(pair)) ?? best
    return straight.common === best.common && straight.shifts <= best.shifts + 1 ? straight : best
  }
  const runFrom = (pair: _Pair_, count: number): _Run_ => {
    const next = nextOf(pair), common = count + next.common
    return aheadOf(next.pair) === aheadOf(pair) ? { ...next, pair, common } : { pair, until: pair[0] + 1, common, shifts: next.shifts + 1, next }
  }
  for (let i = one.length - 1; i >= 0; i--) {
    for (const run of mayBe(i).map(({ place, count }) => runFrom([i, place], count))) {
      after.keep(run)
      along.set(aheadOf(run.pair), run)
    }
  }
  const pair$: Array<_Pair_> = []
  for (let run: _Run_ | undefined = nextOf([-1, -1]); run !== undefined; run = run.next) {
    const ahead = aheadOf(run.pair)
    for (let i = run.pair[0]; i < run.until; i++) pair$.push(...mayBe(i).filter(({ place }) => place - i === ahead).map(({ place }): _Pair_ => [i, place]))
  }
  return pair$
}

// how much further along the other list a pair is than the one
function aheadOf([i, j]: _Pair_): number {
  return j - i
}

// the better of two runs: more in common, then fewer shifts, then the first
function better(a: _Run_, b: _Run_): _Run_ {
  const by = b.common - a.common || a.shifts - b.shifts || a.pair[0] - b.pair[0] || a.pair[1] - b.pair[1]
  return by <= 0 ? a : b
}

// the best run kept so far of those from a place of the other list on, the
// end if there's none. Each place of best$ has the best of a stretch, the next
// one's holding it, so few are looked at however long the list, and one that
// has a better run ends it
function bestAfter(end: _Run_): { keep: (run: _Run_) => void, from: (place: number) => _Run_ } {
  const length = end.pair[1], best$ = new Array<_Run_>(length + 2).fill(end)
  return {
    keep: (run) => {
      for (let at = length - run.pair[1] + 1; at < best$.length && better(run, best$[at]!) === run; at += at & -at) best$[at] = run
    },
    from: (place) => {
      let best = end
      for (let at = length - place + 1; at > 0; at -= at & -at) best = better(best$[at]!, best)
      return best
    }
  }
}
