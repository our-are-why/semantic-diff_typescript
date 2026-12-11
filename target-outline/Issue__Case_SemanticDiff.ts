import type {
  _Case_SemanticDiff_,
  _Diff_Case_
} from "./Case_SemanticDiff.ts"

export {
  type _Issue__Case_SemanticDiff_,
  type _Sketch_Issue_
}

interface _Issue__Case_SemanticDiff_ extends
  Pick<
    _Case_SemanticDiff_,
    | "title"
    | "description"
    | "language"
    | "snippet_original"
    | "snippet_proposal"
  > {
  sketch$: Array<_Sketch_Issue_>
  note$: Array<string>
}

interface _Sketch_Issue_ {
  label: string
  diff$_target: Array<_Diff_Case_>
}
