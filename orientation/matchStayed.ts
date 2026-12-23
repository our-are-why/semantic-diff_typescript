// The second layer: what stayed where it was. The parts of two files, or of two
// that are the same one, are two rows side by side (compareRows.ts), and what
// every cheapest way through them meets is the same one, and gone into in its
// turn.
//
// It declines what the cheapest ways don't agree on: two that traded places,
// either of which might have stayed. Copies side by side, one more or fewer
// than there were, are all still there but for that one, and which it is there's
// no saying: they're said together.

import { bestSteps, compareRows, isSame, type _Compared_, type _Known_, type _Step_ } from "./compareRows.ts"
import { type _Mapping_ } from "./Mapping.ts"
import { matchWhole } from "./matchExact.ts"
import { type _Visited_ } from "./visitTree.ts"

export { matchStayed }

function matchStayed(before$: Array<_Visited_>, after$: Array<_Visited_>, mapping$: Array<_Mapping_>): Array<_Mapping_> {
  const known: _Known_ = { partner: new Map(mapping$.flatMap(({ before$: [before], after$: [after] }) => [[before!, after!], [after!, before!]])), wordsLeft: new Map(), word$: new Map(), compared: new Map() }
  return matchRows(compareRows(before$, after$, known), known)
}

function matchRows(compared: _Compared_, known: _Known_): Array<_Mapping_> {
  const step$ = bestSteps(compared), way$ = countWays(step$, compared), meet$ = step$.filter(({ kind }) => kind === "MEET")
  const isCertain = ({ before, after }: _Step_) => way$[before + after] === 1 && way$[before + after + 1] === 1
  return [
    ...meet$.filter(isCertain).reverse().flatMap((step) => matchMet(compared.before$[step.before]!, compared.after$[step.after]!, known)),
    ...groupAlike(meet$.filter((step) => !isCertain(step)), step$, compared)
  ]
}

function matchMet(before: _Visited_, after: _Visited_, known: _Known_): Array<_Mapping_> {
  // one that's mapped already has been said, and all that's in it
  if (known.partner.has(before)) return []
  if (isSame(before, after)) return matchWhole("STAYED", before, after)
  return [{ kind: "STAYED", before$: [before], after$: [after] }, ...matchRows(known.compared.get(before)!.get(after)!, known)]
}

// how many of the steps pass over each point along the two rows: one that's
// alone there is on every way
function countWays(step$: Array<_Step_>, { before$, after$ }: _Compared_): Array<number> {
  const change$ = new Array<number>(before$.length + after$.length + 2).fill(0)
  for (const { kind, before, after } of step$) {
    change$[before + after]!++
    change$[before + after + (kind === "MEET" ? 2 : 1)]!--
  }
  let way = 0
  return change$.map((change) => way += change)
}

// ----- copies side by side

// those that might each be met with several, together with all they might be;
// where every one of a side's is met on every way, only with which isn't said
function groupAlike(meet$: Array<_Step_>, step$: Array<_Step_>, { before$, after$ }: _Compared_): Array<_Mapping_> {
  const left = { before: new Set(step$.filter(({ kind }) => kind === "LEAVE_BEFORE").map(({ before }) => before)), after: new Set(step$.filter(({ kind }) => kind === "LEAVE_AFTER").map(({ after }) => after)) }
  return joinMet(meet$.filter(({ before, after }) => isSame(before$[before]!, after$[after]!)))
    .filter((group) => [...group.before].every((at) => !left.before.has(at)) || [...group.after].every((at) => !left.after.has(at)))
    .map((group) => ({ kind: "ALIKE", before$: inOrder(group.before).map((at) => before$[at]!), after$: inOrder(group.after).map((at) => after$[at]!) }))
}

interface _Group_ {
  before: Set<number>
  after: Set<number>
}

// each step's two in one group with whatever else either's met with
function joinMet(meet$: Array<_Step_>): Array<_Group_> {
  const byBefore = new Map<number, _Group_>(), byAfter = new Map<number, _Group_>()
  for (const { before, after } of meet$) {
    const one = byBefore.get(before) ?? { before: new Set([before]), after: new Set() }, other = byAfter.get(after) ?? { before: new Set(), after: new Set([after]) }
    const [small, big] = [one, other].sort((a, b) => a.before.size + a.after.size - b.before.size - b.after.size) as [_Group_, _Group_]
    for (const at of small.before) big.before.add(at)
    for (const at of small.after) big.after.add(at)
    for (const at of [...small.before, before]) byBefore.set(at, big)
    for (const at of [...small.after, after]) byAfter.set(at, big)
  }
  return [...new Set(byBefore.values())]
}

function inOrder(at$: Set<number>): Array<number> {
  return [...at$].sort((one, other) => one - other)
}
