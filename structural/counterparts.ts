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

// a part, by a number for the thing it is, the same whole the same thing, and
// one for its kind; and what the writer says in it, its names, numbers and
// words, a number each. A delimiter is a thing the other list never has
interface _Item_ {
  thing: number
  kind: number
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
// every pair that may be made on the way in it, and then it's the next. The
// lists' end is a run of none, and the next of itself
interface _Run_ {
  pair: _Pair_
  until: number
  common: number
  shifts: number
  next: _Run_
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

// a number for the thing each part is, and, of those the other list hasn't,
// the same one for two that are each the other's one closest
function thingsOf(one: Array<_Item_>, other: Array<_Item_>): { one: Array<number>, other: Array<number> } {
  const thing$ = { one: one.map(({ thing }) => thing), other: other.map(({ thing }) => thing) }
  const one$ = placesOnlyIn(thing$.one, thing$.other), other$ = placesOnlyIn(thing$.other, thing$.one)
  const some = one$.map((place) => one[place]!), others = other$.map((place) => other[place]!)
  const back = new Map(closestIn(others, some))
  for (const [i, j] of closestIn(some, others).filter(([i, j]) => back.get(j) === i)) thing$.one[one$[i]!] = thing$.other[other$[j]!] = -1 - i
  return thing$
}

function placesOnlyIn(list: Array<number>, other: Array<number>): Array<number> {
  const inOther = new Set(other)
  return [...list.keys()].filter((place) => !inOther.has(list[place]!))
}

// each part with the one that has the most in common with it, where one has
// and no other has as much: two that do are enough to tell
function closestIn(one: Array<_Item_>, other: Array<_Item_>): Array<_Pair_> {
  const commonWith = commonIn(other)
  return one.map((item, place) => mostOf(commonWith(item)).slice(0, 2).map((most): _Pair_ => [place, most.place])).filter(({ length }) => length === 1).flat()
}

function mostOf(common$: Array<_Common_>): Array<_Common_> {
  const most = common$.reduce((top, { count }) => Math.max(top, count), 0)
  return common$.filter(({ count }) => count === most)
}

// ----- what's in common

// for a part, those of a list, of its kind, that have something said in
// common with it, in no order, and how much
function commonIn(list: Array<_Item_>): (item: _Item_) => Array<_Common_> {
  // of each kind, by what's said, where, and how many times
  const saying = new Map<number, Map<number, Array<_Common_>>>()
  const where = (kind: number, said: number) => kept(kept(saying, kind, () => new Map<number, Array<_Common_>>()), said, () => [])
  list.forEach((item, place) => countsOf(item).forEach((count, said) => where(item.kind, said).push({ place, count })))
  // counted in place, and only what's met looked at after: by a map it's four
  // times as long
  const total$ = new Int32Array(list.length)
  return (item) => {
    const place$: Array<number> = []
    countsOf(item).forEach((most, said) => {
      for (const { place, count } of where(item.kind, said)) {
        if (total$[place] === 0) place$.push(place)
        total$[place]! += Math.min(most, count)
      }
    })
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
// best run from each pair that may be made: straight on along both lists, or
// on to the best of those after it in both, the better of the two
function mostInCommon(one: Array<_Item_>, other: Array<_Item_>, trades: (pair: _Pair_) => boolean): Array<_Pair_> {
  const end = endOf(one.length, other.length)
  const commonWith = commonIn(other), after = bestAfter(end), along = alongFrom(end)
  const mayBe = (i: number) => commonWith(one[i]!).filter(({ place }) => !trades([i, place]))
  const runFrom = (pair: _Pair_, count: number) => better(straightOn(pair, count, along.from(pair)), shifted(pair, count, after.from(pair[1] + 1)))
  for (let i = one.length - 1; i >= 0; i--) {
    for (const run of mayBe(i).map(({ place, count }) => runFrom([i, place], count))) {
      after.keep(run)
      along.keep(run)
    }
  }
  const pair$: Array<_Pair_> = []
  // from before both lists' first, which is no pair itself
  for (let run = runFrom([-1, -1], 0); run !== end; run = run.next) {
    const ahead = aheadOf(run.pair)
    for (let i = Math.max(run.pair[0], 0); i < run.until; i++) pair$.push(...mayBe(i).filter(({ place }) => place - i === ahead).map(({ place }): _Pair_ => [i, place]))
  }
  return pair$
}

// a pair before a run that's as far along in both, and before one that isn't
function straightOn(pair: _Pair_, count: number, run: _Run_): _Run_ {
  return { pair, until: run.until, common: count + run.common, shifts: run.shifts, next: run.next }
}

function shifted(pair: _Pair_, count: number, run: _Run_): _Run_ {
  return { pair, until: pair[0] + 1, common: count + run.common, shifts: run.shifts + 1, next: run }
}

function endOf(one: number, other: number): _Run_ {
  return { pair: [one, other], until: one, common: 0, shifts: 0, get next() { return this } }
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

// the last run kept of those as far along as a pair, or, where there's none,
// one worse than any
function alongFrom(end: _Run_): { keep: (run: _Run_) => void, from: (pair: _Pair_) => _Run_ } {
  const [one, other] = end.pair, run$ = new Array<_Run_>(one + other + 1).fill({ ...end, common: -Infinity })
  const keep = (run: _Run_) => {
    run$[one + aheadOf(run.pair)] = run
  }
  keep(end)
  return { keep, from: (pair) => run$[one + aheadOf(pair)]! }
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
