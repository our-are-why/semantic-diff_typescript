// Two trees, before and after: which part of the one is which of the other. The
// one reading of the two texts, whatever was really done to them.
//
// It's read in layers, the surest first. Each says what it can for certain, by
// what those before it have said, and declines the rest, which is the next
// one's.

import { matchCopies } from "./matchCopies.ts"
import { matchExact } from "./matchExact.ts"
import { matchStayed } from "./matchStayed.ts"
import { type _Layer_, type _Mapping_ } from "./Mapping.ts"
import { visitTree, type _Side_ } from "./visitTree.ts"

export { orient }

const LAYER$: Array<_Layer_> = [
  matchExact,
  matchStayed,
  matchCopies
]

// the two trees are the same place, given as that: it's their parts that are
// asked about
function orient(before: _Side_, after: _Side_): Array<_Mapping_> {
  const before$ = visitTree(before), after$ = visitTree(after)
  return LAYER$.reduce((mapping$: Array<_Mapping_>, layer) => [...mapping$, ...layer(before$, after$, mapping$)], [])
}
