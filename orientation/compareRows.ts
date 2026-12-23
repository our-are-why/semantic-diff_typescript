// Two rows of parts side by side, before's and after's: the cheapest ways from
// the start of both to the end of both. What's found on them stayed.
//
// - Two that are the same are met for nothing.
// - Two of a kind, some of the same words in both, are met for what it costs to
//   go through what's in them, by the same rule.
// - Any other's left out, for each word in it. A part an earlier layer has
//   mapped is one word however big: it's found, and only isn't here.
// - Of ways that cost the same, those with the fewest gaps: a gap's a run of
//   parts left out, on either side.
//
// Only places near a cheapest way are ever looked at.

import { put, take, type _Waiting_ } from "./queue.ts"
import { kept } from "../tree/kept.ts"
import { type _Visited_ } from "./visitTree.ts"

export {
  compareRows,
  bestSteps,
  isSame,
  type _Compared_,
  type _Known_,
  type _Step_
}

// what's been said already, and what's been worked out on the way, kept
interface _Known_ {
  partner: Map<_Visited_, _Visited_>
  wordsLeft: Map<_Visited_, number>
  word$: Map<_Visited_, Map<string, number>>
  compared: Map<_Visited_, Map<_Visited_, _Compared_>>
}

// two rows compared: what the cheapest way costs, and from each place looked
// at, what it cost to get there and the steps on from it
interface _Compared_ {
  before$: Array<_Visited_>
  after$: Array<_Visited_>
  cost: number
  reached: Map<_Place_, number>
  onward: Map<_Place_, Array<_Step_>>
}

// how far along both rows, and whether a gap's open there, in one number
type _Place_ = number

// a step from one place to another: two met, or one left out
interface _Step_ {
  kind:
    | "MEET"
    | "LEAVE_BEFORE"
    | "LEAVE_AFTER"
  before: number
  after: number
  from: _Place_
  to: _Place_
  cost: number
}

// a place to go on from, or two to be gone into, waiting at the least they can
// cost
interface _Look_ extends _Waiting_ {
  kind:
    | "GO_ON"
    | "GO_INTO"
  place: _Place_
}

// a word left out, beside which a gap is next to nothing
const WORD = 2 ** 20

function compareRows(before$: Array<_Visited_>, after$: Array<_Visited_>, known: _Known_): _Compared_ {
  const compared: _Compared_ = { before$, after$, cost: Infinity, reached: new Map([[0, 0]]), onward: new Map() }
  const queue: Array<_Look_> = [{ kind: "GO_ON", cost: 0, place: 0 }]
  for (let look = take(queue); look !== undefined && look.cost <= compared.cost; look = take(queue)) MAP__LOOK[look.kind](look, compared, queue, known)
  return compared
}

const MAP__LOOK: Record<_Look_["kind"], (look: _Look_, compared: _Compared_, queue: Array<_Look_>, known: _Known_) => void> = {
  // a place come to again has been gone on from already
  GO_ON: (look, compared, queue, known) => {
    if (!compared.onward.has(look.place)) goOn(look, compared, queue, known)
  },
  // two of a kind gone into, now it's come to it. Met with no word staying they
  // cost no less than left out, so no way needs them
  GO_INTO: ({ place }, compared, queue, known) => {
    const { before, after } = readPlace(place, compared), x = compared.before$[before]!, y = compared.after$[after]!
    go({ kind: "MEET", before, after, from: place, to: placeOf(before + 1, after + 1, 0, compared), cost: compareInside(x, y, known).cost }, compared, queue)
  }
}

// every step on from a place
function goOn({ cost, place }: _Look_, compared: _Compared_, queue: Array<_Look_>, known: _Known_): void {
  compared.onward.set(place, [])
  const { before, after, isGap } = readPlace(place, compared), x = compared.before$[before], y = compared.after$[after]
  if (x === undefined && y === undefined) compared.cost = cost
  if (x !== undefined && y !== undefined) meet(x, y, place, compared, queue, known)
  if (x !== undefined) go({ kind: "LEAVE_BEFORE", before, after, from: place, to: placeOf(before + 1, after, 1, compared), cost: countLeft(x, known) * WORD + 1 - isGap }, compared, queue)
  if (y !== undefined) go({ kind: "LEAVE_AFTER", before, after, from: place, to: placeOf(before, after + 1, 1, compared), cost: countLeft(y, known) * WORD + 1 - isGap }, compared, queue)
}

function meet(x: _Visited_, y: _Visited_, place: _Place_, compared: _Compared_, queue: Array<_Look_>, known: _Known_): void {
  const { before, after } = readPlace(place, compared)
  if (isSame(x, y)) go({ kind: "MEET", before, after, from: place, to: placeOf(before + 1, after + 1, 0, compared), cost: 0 }, compared, queue)
  else if (isOfKind(x, y, known)) put(queue, { kind: "GO_INTO", cost: compared.reached.get(place)! + countApart(x, y, known) * WORD + 1, place })
}

function go(step: _Step_, { reached, onward }: _Compared_, queue: Array<_Look_>): void {
  onward.get(step.from)!.push(step)
  const cost = reached.get(step.from)! + step.cost
  if (cost < (reached.get(step.to) ?? Infinity)) {
    reached.set(step.to, cost)
    put(queue, { kind: "GO_ON", cost, place: step.to })
  }
}

function compareInside(x: _Visited_, y: _Visited_, known: _Known_): _Compared_ {
  return kept(kept(known.compared, x, () => new Map()), y, () => compareRows(x.inner$, y.inner$, known))
}

// ----- the steps on the cheapest ways

// every step some cheapest way takes, once each, from the end back
function bestSteps(compared: _Compared_): Array<_Step_> {
  const { before$, after$, cost, reached, onward } = compared
  const left = new Map<_Place_, number>([0, 1].map((isGap) => [placeOf(before$.length, after$.length, isGap, compared), 0]))
  const step$ = [...onward.entries()].sort(([one], [other]) => alongOf(other, compared) - alongOf(one, compared)).flatMap(([place, step$]) => {
    left.set(place, Math.min(left.get(place) ?? Infinity, ...step$.map((step) => step.cost + (left.get(step.to) ?? Infinity))))
    return step$.filter((step) => reached.get(place)! + step.cost + (left.get(step.to) ?? Infinity) === cost)
  })
  // a gap open or not where it's taken from, it's the same step
  return [...new Map(step$.map((step) => [`${step.kind} ${step.before} ${step.after}`, step])).values()]
}

// ----- places

function placeOf(before: number, after: number, isGap: number, { after$ }: _Compared_): _Place_ {
  return (before * (after$.length + 1) + after) * 2 + isGap
}

function readPlace(place: _Place_, { after$ }: _Compared_): { before: number, after: number, isGap: number } {
  const isGap = place % 2, both = (place - isGap) / 2, after = both % (after$.length + 1)
  return { before: (both - after) / (after$.length + 1), after, isGap }
}

function alongOf(place: _Place_, compared: _Compared_): number {
  const { before, after } = readPlace(place, compared)
  return before + after
}

// ----- parts

// one that's mapped already is the only one of it on each side, so the same as
// its partner and nothing else
function isSame(x: _Visited_, y: _Visited_): boolean {
  return x.key === y.key
}

// two of a kind, and some word in both: a word itself has none but its own
function isOfKind(x: _Visited_, y: _Visited_, known: _Known_): boolean {
  return x.variant === y.variant && countApart(x, y, known) < countLeft(x, known) + countLeft(y, known)
}

// a part's words, one that's mapped already being one
function countLeft(visited: _Visited_, known: _Known_): number {
  return kept(known.wordsLeft, visited, () => [...listWords(visited, known).values()].reduce((sum, count) => sum + count, 0))
}

// the words of two that can't be met, however they're gone through
function countApart(x: _Visited_, y: _Visited_, known: _Known_): number {
  const other = listWords(y, known)
  return [...listWords(x, known)].reduce((sum, [word, count]) => sum - 2 * Math.min(count, other.get(word) ?? 0), countLeft(x, known) + countLeft(y, known))
}

// each word in a part and how many times it's there, one that's mapped already
// a word of its own, by its key, its partner's too
function listWords(visited: _Visited_, known: _Known_): Map<string, number> {
  return kept(known.word$, visited, () => known.partner.has(visited) || visited.variant === "CONTENT"
    ? new Map([[visited.key, 1]])
    : addWords(visited.inner$.map((inner) => listWords(inner, known))))
}

function addWords(word$$: Array<Map<string, number>>): Map<string, number> {
  const word$ = new Map<string, number>()
  for (const [word, count] of word$$.flatMap((each) => [...each])) word$.set(word, (word$.get(word) ?? 0) + count)
  return word$
}
