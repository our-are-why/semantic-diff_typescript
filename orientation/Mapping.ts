// What's said of the two sides: these of before are those of after, one or
// several on either side.

import { type _Visited_ } from "./visitTree.ts"

export {
  type _Mapping_,
  type _Layer_
}

// - EXACT: exactly the same, and the only one of it on each side, wherever it
//   is. One and one.
// - STAYED: in the same place, the same or changed inside. One and one.
// - ALIKE: copies side by side, more on one side than the other, all of the
//   fewer still there, and nothing to say which is which. Several on one side at
//   least.
// - COPIED: after's are new, and exactly the same as before's, each of which has
//   its own mapping: it's still there. More than one of before's where nothing
//   says which it's from.
// - COPY_GONE: before's are gone, and exactly the same as after's, still there.
//
// The first two are said of every part, what's in one too; the rest of the
// whole one alone, what's in it going along.
interface _Mapping_ {
  kind:
    | "EXACT"
    | "STAYED"
    | "ALIKE"
    | "COPIED"
    | "COPY_GONE"
  before$: Array<_Visited_>
  after$: Array<_Visited_>
}

// a layer: from both sides, and all that's been said so far, what it says more
type _Layer_ = (before$: Array<_Visited_>, after$: Array<_Visited_>, mapping$: Array<_Mapping_>) => Array<_Mapping_>
