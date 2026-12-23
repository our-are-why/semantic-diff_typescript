// The third layer: what's left on one side and exactly the same as what's still
// there. New on after's, it's copied from before's; gone from before's, a copy
// went.
//
// The one it's a copy of isn't changed by it: it has its own mapping. Where
// several might be the one, all of them are said. It declines a word by itself,
// as the first layer does, and one there's another of left on the other side
// too: that one may be it, moved.

import { type _Mapping_ } from "./Mapping.ts"
import { groupByKey, listAll, type _Visited_ } from "./visitTree.ts"

export { matchCopies }

function matchCopies(before$: Array<_Visited_>, after$: Array<_Visited_>, mapping$: Array<_Mapping_>): Array<_Mapping_> {
  const mapped = new Set(mapping$.flatMap((mapping) => [...mapping.before$, ...mapping.after$].flatMap(MAP__LIST_SAID[mapping.kind])))
  return [
    ...listCopies(after$, before$, mapped).map(([copy$, source$]): _Mapping_ => ({ kind: "COPIED", before$: source$, after$: copy$ })),
    ...listCopies(before$, after$, mapped).map(([copy$, source$]): _Mapping_ => ({ kind: "COPY_GONE", before$: copy$, after$: source$ }))
  ]
}

// what a mapping has said something of: itself, or all that's in it too
const MAP__LIST_SAID: Record<_Mapping_["kind"], (visited: _Visited_) => Array<_Visited_>> = {
  EXACT: (visited) => [visited],
  STAYED: (visited) => [visited],
  ALIKE: listAll,
  COPIED: listAll,
  COPY_GONE: listAll
}

// one side's parts nothing's been said of, the same ones together, each with
// all those the other side has of it, where every one of those is spoken for
function listCopies(side$: Array<_Visited_>, other$: Array<_Visited_>, mapped: Set<_Visited_>): Array<[Array<_Visited_>, Array<_Visited_>]> {
  const otherByKey = groupByKey(other$)
  const copy$ = side$.flatMap((visited) => findCopies(visited, otherByKey, mapped))
  return [...Map.groupBy(copy$, ({ key }) => key)].map(([key, copy$]) => [copy$, otherByKey.get(key)!])
}

function findCopies(visited: _Visited_, otherByKey: Map<string, Array<_Visited_>>, mapped: Set<_Visited_>): Array<_Visited_> {
  const source$ = otherByKey.get(visited.key) ?? []
  return !mapped.has(visited) && visited.wordCount > 1 && source$.length > 0 && source$.every((source) => mapped.has(source))
    ? [visited]
    : visited.inner$.flatMap((inner) => findCopies(inner, otherByKey, mapped))
}
