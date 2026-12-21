// An issue of the tree diff target's: a case not settled yet, what's to come,
// with its snippets and trees and the sketches it might be drawn as, and its
// notes, so it can be drawn in a round again
import type {
  _Case_TreeDiff_,
  _Diff_TreeDiff_
} from "./Case_TreeDiff.ts"

export {
  type _Issue__Case_TreeDiff_,
  type _Sketch_Issue_
}

interface _Issue__Case_TreeDiff_ extends
  Pick<
    _Case_TreeDiff_,
    | "title"
    | "description"
    | "language"
    | "original"
    | "proposal"
  > {
  sketch$: Array<_Sketch_Issue_>
  note$: Array<string>
}

interface _Sketch_Issue_ {
  label: string
  diff$: Array<_Diff_TreeDiff_>
}
