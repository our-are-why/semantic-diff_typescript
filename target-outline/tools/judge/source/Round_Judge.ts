import type {
  _Case_SemanticDiff_,
  _Diff_Case_
} from "../../../Case_SemanticDiff.ts"

export {
  type _Round_Judge_,
  type _Stage_Round_,
  type _Frame_Round_,
  type _Origin_Frame_,
  type _NEW_Origin_,
  type _SETTLED_Origin_,
  type _Sketch_Frame_,
  type _Verdicts_Round_,
  type _Verdict_Frame_,
  type _SKETCHED_Verdict_,
  type _UNSKETCHED_Verdict_,
  type _Mark_Verdict_,
  type _Reconcile_Round_,
  type _Item_Reconcile_,
  type _Side_Item_,
  type _FRAME_Side_,
  type _CASE_Side_,
  type _Resolutions_Round_,
  type _Resolution_Item_,
  type _Choice_Resolution_
}

// target-outline/rounds/<n>/round.json, its author's: the frames to judge
interface _Round_Judge_ {
  title: string
  description: string
  frame$: Array<_Frame_Round_>
}

// where a round stands: being judged, its verdicts open to change; or
// submitted, target-outline/rounds/<n>/submitted.json there, its verdicts
// locked, for its author to go through
type _Stage_Round_ =
  | "JUDGING"
  | "SUBMITTED"

// a frame: a case to judge, and one or more sketches of the boxes it might
// get. Only the case and the sketches are shown while judging; where the
// frame comes from, and its author's rule, prediction and notes, are the
// author's own, never shown in the judge
interface _Frame_Round_ extends
  Pick<
    _Case_SemanticDiff_,
    | "title"
    | "description"
    | "language"
    | "snippet_original"
    | "snippet_proposal"
  > {
  id: string
  origin: _Origin_Frame_
  sketch$: [
    _Sketch_Frame_,
    ...Array<_Sketch_Frame_>
  ]
  rule: string
  prediction: string
  note$: Array<string>
}

type _Origin_Frame_ =
  | _NEW_Origin_
  | _SETTLED_Origin_

interface _Base_Origin_<__Kind__ extends string> {
  kind: __Kind__
  id_case: string
}

// a new case, settled under id_case if it's judged right: a random slug,
// eight lowercase letters and digits, the case file's name
interface _NEW_Origin_ extends
  _Base_Origin_<"NEW"> {}

// a settled case, id_case, judged again unmarked
interface _SETTLED_Origin_ extends
  _Base_Origin_<"SETTLED"> {}

interface _Sketch_Frame_ {
  label: string
  diff$_target: Array<_Diff_Case_>
}

// target-outline/rounds/<n>/verdicts.json, the judge's: each judged
// frame's verdict, by the frame's id; a frame not judged yet has none
interface _Verdicts_Round_ {
  verdict$: Record<string, _Verdict_Frame_>
}

// a verdict: on a sketch, its mark, the sketch, and the user's words; or an
// idk given without a sketch picked, where there's more than one, its mark
// and the user's words
type _Verdict_Frame_ =
  | _SKETCHED_Verdict_
  | _UNSKETCHED_Verdict_

interface _SKETCHED_Verdict_ {
  mark: _Mark_Verdict_
  sketch: string
  note: string
}

interface _UNSKETCHED_Verdict_ {
  mark: "IDK"
  note: string
}

// yay, right; kinda, acceptable, could be better; nay, wrong; maybe,
// undecided, could go either way; idk, can't say: the case isn't clear
// enough to judge
type _Mark_Verdict_ =
  | "YAY"
  | "KINDA"
  | "NAY"
  | "MAYBE"
  | "IDK"

// target-outline/rounds/<n>/reconcile.json, its author's, made once a round's
// judged: each place its verdicts disagree with each other or with a
// settled case, both sides to be shown together
interface _Reconcile_Round_ {
  item$: Array<_Item_Reconcile_>
}

interface _Item_Reconcile_ {
  id: string
  question: string
  side$: [
    _Side_Item_,
    _Side_Item_
  ]
}

type _Side_Item_ =
  | _FRAME_Side_
  | _CASE_Side_

// a frame, drawn with one of its sketches, by its label: the one its verdict's
// on, or, where it's on none, the one the item asks about
interface _FRAME_Side_ {
  kind: "FRAME"
  round: string
  frame: string
  sketch: string
}

interface _CASE_Side_ {
  kind: "CASE"
  id_case: string
}

// target-outline/rounds/<n>/resolutions.json, the judge's: how each
// item's settled, by the item's id
interface _Resolutions_Round_ {
  resolution$: Record<string, _Resolution_Item_>
}

interface _Resolution_Item_ {
  choice: _Choice_Resolution_
  note: string
}

// the first side's right, the second's, both, the two being different
// situations, or neither, the case to be drawn again in a later round
type _Choice_Resolution_ =
  | "FIRST"
  | "SECOND"
  | "BOTH"
  | "NEITHER"
