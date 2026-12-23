// Two lists lined up: which of one's items is which of the other's, each item
// a number, alike where the numbers are the same.
//
// - The longest run they share, in order, is what lines them up, but there may
//   be several as long, and nothing to say which. So only what every one of
//   them needs is paired: two items trading places pair neither. Those are
//   then paired in order, first with first, so of an item's copies it's the
//   first that's paired.
// - An item's needed where the longest run is shorter without it. That's
//   asked of every item in one pass, from how long a run may be up to each
//   place and how long from it on.
// - An item that's in one list and not in the other pairs with nothing, so
//   it's set aside first: a list with every item changed leaves its commas.
// - A longest run strays from the straight line between the lists only as
//   far as they differ, so only a band about it is looked at, widened until
//   it's enough: two long lists with one change cost what one costs. And a
//   row of it is kept only every so often, those between worked out again
//   when they're come to: however long the lists, it's time they take, not
//   room.

export {
  lineUp,
  neededIn,
  holds,
  across,
  type _Pair_,
  type _Needed_
}

// an item of the one list and an item of the other, by their places
type _Pair_ = [
  number,
  number
]

// of each list, whether every longest run needs each item
interface _Needed_ {
  one$: Array<boolean>
  other$: Array<boolean>
}

// the lists, by how long each is, and which items may be paired: none past
// either's ends
interface _Lists_ {
  one: number
  other: number
  alike: (i: number, j: number) => boolean
}

// how far a row's first and last places are from its own: the row of the one
// list's place i holds the other's places from i + from to i + to. Some fall
// past the other's ends, where nothing pairs, so they say what its end does
interface _Band_ {
  from: number
  to: number
}

// for each place of the other list in a row's band, how long the longest run
// is, up to there or from there on: the place i + from + at's at at + 1, a
// cell more at each end for what's past the band's edge, which isn't known and
// is taken for 0, never more than it is
type _Row_ = Int32Array

function lineUp(one: Array<number>, other: Array<number>, needed = neededIn(one, other)): Array<_Pair_> {
  const { one$, other$, list$ } = sharedOf(one, other)
  return firstRun({ ...list$, alike: (i, j) => list$.alike(i, j) && holds(needed, [one$[i]!, other$[j]!]) })
    .map(([i, j]) => [one$[i]!, other$[j]!])
}

// whether a pair's to be made at all: one of its items is needed
function holds({ one$, other$ }: _Needed_, [i, j]: _Pair_): boolean {
  return one$[i]! || other$[j]!
}

// an item only one list has is needed by none
function neededIn(one: Array<number>, other: Array<number>): _Needed_ {
  const { one$, other$, list$ } = sharedOf(one, other), needed = neededOf(list$)
  const spread = (length: number, place$: Array<number>, needed$: Array<boolean>) => {
    const spread$ = new Array<boolean>(length).fill(false)
    place$.forEach((place, at) => spread$[place] = needed$[at]!)
    return spread$
  }
  return { one$: spread(one.length, one$, needed.one$), other$: spread(other.length, other$, needed.other$) }
}

// the places of the items both lists have, and the lists of those alone
function sharedOf(one: Array<number>, other: Array<number>): { one$: Array<number>, other$: Array<number>, list$: _Lists_ } {
  const one$ = placesShared(one, other), other$ = placesShared(other, one)
  const item$ = Int32Array.from(one$, (place) => one[place]!), otherItem$ = Int32Array.from(other$, (place) => other[place]!)
  return { one$, other$, list$: { one: one$.length, other: other$.length, alike: (i, j) => item$[i] === otherItem$[j] } }
}

// the places of a list's items that the other has too
function placesShared(list: Array<number>, other: Array<number>): Array<number> {
  const shared = new Set(other)
  return [...list.keys()].filter((place) => shared.has(list[place]!))
}

// of each list, whether every longest run needs each item: without it, one up
// to it and one from after it are shorter than the longest
function neededOf(list$: _Lists_): _Needed_ {
  const band = bandOf(list$), turned$ = turnedRound(list$)
  const one$ = new Int32Array(list$.one), other$ = new Int32Array(list$.other)
  // a row's places past the other list's ends set nothing: an array of this
  // kind takes no value there
  const withoutOther = (i: number, upTo: _Row_, on: _Row_) => {
    for (let cell = 1, j = i + band.from; cell < on.length - 1; cell++, j++) other$[j] = Math.max(other$[j]!, upTo.at(-1 - cell)! + on[cell + 1]!)
  }
  // how long a run may be up to each place, its last place first: the row of
  // the lists turned round, whose band's the same
  let upTo = emptyRow(band)
  for (const { i, on, next } of rowsOf(list$, band)) {
    withoutOther(i, upTo, on)
    for (let cell = 1; cell < on.length - 1; cell++) one$[i] = Math.max(one$[i]!, upTo.at(-1 - cell)! + next[cell - 1]!)
    upTo = rowBefore(turned$, band, list$.one - 1 - i, upTo)
  }
  withoutOther(list$.one, upTo, emptyRow(band))
  const longest = upTo[cellOf(band, 0, 0)]!
  const needs = (without: number) => without < longest
  return { one$: Array.from(one$, needs), other$: Array.from(other$, needs) }
}

function turnedRound({ one, other, alike }: _Lists_): _Lists_ {
  return { one, other, alike: (i, j) => alike(one - 1 - i, other - 1 - j) }
}

// the longest run, its items paired as early in both lists as they can be
function firstRun(list$: _Lists_): Array<_Pair_> {
  const band = bandOf(list$), pair$: Array<_Pair_> = []
  let j = 0
  for (const { i, on, next } of rowsOf(list$, band)) {
    const cell = () => cellOf(band, i, j)
    const pairs = () => list$.alike(i, j) && on[cell()] === next[cell()]! + 1
    while (!pairs() && on[cell() + 1]! > next[cell() - 1]!) j++
    if (pairs()) pair$.push([i, j++])
  }
  return pair$
}

// what some pairs come to, and each gap between them, before the first and
// after the last, in order. A gap's from a place of each list to before
// another
function across<Thing>(pair$: Array<_Pair_>, end: _Pair_, come: { pair: (pair: _Pair_) => Array<Thing>, gap: (from: _Pair_, to: _Pair_) => Array<Thing> }): Array<Thing> {
  const from$: Array<_Pair_> = [[0, 0], ...pair$.map(([i, j]): _Pair_ => [i + 1, j + 1])]
  return [...pair$.flatMap((pair, at) => [...come.gap(from$[at]!, pair), ...come.pair(pair)]), ...come.gap(from$.at(-1)!, end)]
}

// ----- the band

// the narrowest band, widened by doubling, that no longest run strays out of:
// what the longest found in it leaves unpaired is as far as any can stray
function bandOf(list$: _Lists_): _Band_ {
  const apart = list$.other - list$.one
  const about = (slack: number): _Band_ => ({ from: Math.min(0, apart) - slack, to: Math.max(0, apart) + slack })
  const strays = (band: _Band_) => (list$.one + list$.other - 2 * longestIn(list$, band) - Math.abs(apart)) / 2
  let slack = 1
  while (strays(about(slack)) > slack) slack *= 2
  return about(slack)
}

function longestIn(list$: _Lists_, band: _Band_): number {
  let row = emptyRow(band)
  for (let i = list$.one - 1; i >= 0; i--) row = rowBefore(list$, band, i, row)
  return row[cellOf(band, 0, 0)]!
}

// ----- the rows

// for each of the one list's items, from the first, how long a run may be
// from each place of its row on, and of the row after it. They're worked out
// from the last up, so one's kept every so often on the way, and each stretch
// worked out again from the one after it
function* rowsOf(list$: _Lists_, band: _Band_): Generator<{ i: number, on: _Row_, next: _Row_ }> {
  const every = Math.ceil(Math.sqrt(list$.one + 1)), stretch$ = Math.ceil(list$.one / every)
  // the rows of a stretch, its last first, from the one after it
  const stretchBefore = (after: _Row_, stretch: number): Array<_Row_> => {
    const row$ = [after]
    for (let i = Math.min((stretch + 1) * every, list$.one) - 1; i >= stretch * every; i--) row$.push(rowBefore(list$, band, i, row$.at(-1)!))
    return row$
  }
  const after$ = [emptyRow(band)]
  for (let stretch = stretch$ - 1; stretch > 0; stretch--) after$.push(stretchBefore(after$.at(-1)!, stretch).at(-1)!)
  for (let stretch = 0; stretch < stretch$; stretch++) {
    const row$ = stretchBefore(after$.pop()!, stretch).reverse()
    for (let at = 0; at + 1 < row$.length; at++) yield { i: stretch * every + at, on: row$[at]!, next: row$[at + 1]! }
  }
}

// before the lists' start or after their end, no run at all
function emptyRow(band: _Band_): _Row_ {
  return new Int32Array(band.to - band.from + 3)
}

// where row i has the other list's place j
function cellOf(band: _Band_, i: number, j: number): number {
  return j - i - band.from + 1
}

// row i, by the row after it: item i paired, or left, or the other's item left
function rowBefore({ alike }: _Lists_, band: _Band_, i: number, after: _Row_): _Row_ {
  const row = emptyRow(band)
  for (let cell = row.length - 2, j = i + band.to; cell > 0; cell--, j--) row[cell] = Math.max(alike(i, j) ? after[cell]! + 1 : 0, after[cell - 1]!, row[cell + 1]!)
  return row
}

