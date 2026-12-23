// The first layer: a part that's exactly the same on both sides, and the only
// one of it on each. All that's in it is mapped with it, place by place.
//
// It declines a copy, however many on each side, and a word by itself: with
// nothing beside it that came along, it may as well be another.
//
// No order it's done in could say otherwise: what's in an only one is in the
// other at the same place, and is there or nowhere.

import { type _Mapping_ } from "./Mapping.ts"
import { groupByKey, type _Visited_ } from "./visitTree.ts"

export {
  matchExact,
  matchWhole
}

function matchExact(before$: Array<_Visited_>, after$: Array<_Visited_>): Array<_Mapping_> {
  const beforeByKey = groupByKey(before$), afterByKey = groupByKey(after$)
  return before$.flatMap((visited) => matchOnly(visited, beforeByKey, afterByKey))
}

function matchOnly(visited: _Visited_, beforeByKey: Map<string, Array<_Visited_>>, afterByKey: Map<string, Array<_Visited_>>): Array<_Mapping_> {
  const before$ = beforeByKey.get(visited.key)!, after$ = afterByKey.get(visited.key) ?? []
  return before$.length === 1 && after$.length === 1 && visited.wordCount > 1
    ? matchWhole("EXACT", visited, after$[0]!)
    : visited.inner$.flatMap((inner) => matchOnly(inner, beforeByKey, afterByKey))
}

// two exactly the same, and each part in the one with the one at its place in
// the other
function matchWhole(kind: _Mapping_["kind"], before: _Visited_, after: _Visited_): Array<_Mapping_> {
  return [{ kind, before$: [before], after$: [after] }, ...before.inner$.flatMap((inner, at) => matchWhole(kind, inner, after.inner$[at]!))]
}
