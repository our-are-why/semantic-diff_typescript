import type {
  _Case_SemanticDiff_,
  _Diff_Case_
} from "../../../diff/Case_SemanticDiff.ts"
import type {
  _Case_Tree_,
  _Language_Case_,
  _Node_Tree_
} from "../../../languages/Case_Tree.ts"
import type { _Proposal_Description_ } from "../../../languages/Variant_Tree.ts"
import type { _Node_Variant_ } from "../../../languages/Case_Variant.ts"
import type {
  _Case_TreeDiff_,
  _Diff_TreeDiff_
} from "../../../tree-diff/Case_TreeDiff.ts"
import type { _Case_Orientation_, _Match_Orientation_ } from "../../../../../legacy-archive-orientation/orientation/Case_Orientation.ts"
import type { _Kind_Drawn_ } from "../../shared/source/targets.ts"

export {
  type _Round_Judge_,
  type _Stage_Round_,
  type _Frame_Round_,
  type _Argument_Frame_,
  type _DIFF_Frame_,
  type _TREE_Frame_,
  type _TREE_DIFF_Frame_,
  type _VARIANT_Frame_,
  type _ORIENTATION_Frame_,
  type _Origin_Frame_,
  type _NEW_Origin_,
  type _SETTLED_Origin_,
  type _Sketch_Frame_,
  type _DIFF_Sketch_,
  type _TREE_Sketch_,
  type _TREE_DIFF_Sketch_,
  type _VARIANT_Sketch_,
  type _ORIENTATION_Sketch_,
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

// rounds/<n>/round.json in a target's folder, its author's: the frames to judge
interface _Round_Judge_ {
  title: string
  description: string
  frame$: Array<_Frame_Round_>
}

// where a round stands: being judged, its verdicts open to change; or
// submitted, rounds/<n>/submitted.json there, its verdicts
// locked, for its author to go through
type _Stage_Round_ =
  | "JUDGING"
  | "SUBMITTED"

// a frame: a case to judge, and one or more sketches of how it might be
// drawn. The case, its sketches and its author's argument for one are shown
// while judging; where the frame comes from, and its author's rule,
// prediction and notes, are the author's own, never shown in the judge. Its kind is its target's, not
// written in round.json: a diff's frame holds two snippets, each sketch the
// diffs between them; a tree's, a snippet, each sketch the tree it's read as;
// a tree diff's, two snippets, each sketch their trees, the templates it
// proposes and the diffs between the trees; sketches sharing their trees ask
// only of the diffs; a variant's, a snippet, each sketch one node read in it
// and what it proposes of the description it's read against; an
// orientation's, two snippets and their trees, each sketch which nodes of the
// one are still here in the other
type _Frame_Round_ =
  | _DIFF_Frame_
  | _TREE_Frame_
  | _TREE_DIFF_Frame_
  | _VARIANT_Frame_
  | _ORIENTATION_Frame_

interface _Base_Frame_<__Kind__ extends _Kind_Drawn_> {
  kind: __Kind__
  id: string
  origin: _Origin_Frame_
  title: string
  description: string
  language: _Language_Case_
  argument: _Argument_Frame_
  rule: string
  prediction: string
  note$: Array<string>
}

// the author's case for a frame, shown under its sketches: none, in a round
// written before cases were made; or the sketch it argues for, one of the
// frame's, why, a point each, one at least, and why not, a point each, where
// the author's unsure or the other side's worth hearing, none where it isn't
type _Argument_Frame_ =
  | { kind: "NONE" }
  | { kind: "MADE", sketch: string, for$: Array<string>, against$: Array<string> }

interface _DIFF_Frame_ extends
  _Base_Frame_<"DIFF">,
  Pick<
    _Case_SemanticDiff_,
    | "snippet_original"
    | "snippet_proposal"
  > {
  sketch$: [
    _DIFF_Sketch_,
    ...Array<_DIFF_Sketch_>
  ]
}

interface _TREE_Frame_ extends
  _Base_Frame_<"TREE">,
  Pick<
    _Case_Tree_,
    | "snippet"
  > {
  sketch$: [
    _TREE_Sketch_,
    ...Array<_TREE_Sketch_>
  ]
}

interface _VARIANT_Frame_ extends
  _Base_Frame_<"VARIANT"> {
  snippet: string
  sketch$: [
    _VARIANT_Sketch_,
    ...Array<_VARIANT_Sketch_>
  ]
}

interface _ORIENTATION_Frame_ extends
  _Base_Frame_<"ORIENTATION">,
  Pick<
    _Case_Orientation_,
    | "original"
    | "proposal"
  > {
  sketch$: [
    _ORIENTATION_Sketch_,
    ...Array<_ORIENTATION_Sketch_>
  ]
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

interface _TREE_DIFF_Frame_ extends
  _Base_Frame_<"TREE_DIFF"> {
  snippet_original: string
  snippet_proposal: string
  sketch$: [
    _TREE_DIFF_Sketch_,
    ...Array<_TREE_DIFF_Sketch_>
  ]
}

type _Sketch_Frame_ =
  | _DIFF_Sketch_
  | _TREE_Sketch_
  | _TREE_DIFF_Sketch_
  | _VARIANT_Sketch_
  | _ORIENTATION_Sketch_

interface _DIFF_Sketch_ {
  label: string
  diff$_target: Array<_Diff_Case_>
}

// a tree sketch: its tree, and what it proposes of its language's
// description, templates of variants its tree has, bases grouping them and
// axes of its attributes, drawn and held to in place of its language's of
// their names; picked, they go into its language's description, none where
// it proposes none
interface _TREE_Sketch_ {
  label: string
  tree: _Node_Tree_
  proposed: _Proposal_Description_
}

// a tree diff sketch: the tree each snippet is read as, what it proposes of
// the language's description for them, drawn and held to in place of the
// language's, and the diffs between the two trees
interface _TREE_DIFF_Sketch_ {
  label: string
  tree_original: _Node_Tree_
  tree_proposal: _Node_Tree_
  proposed: _Proposal_Description_
  diff$: Array<_Diff_TreeDiff_>
}

// a variant sketch: one node read in the frame's snippet, its parts each a
// token or a child by the text it covers, and what it proposes of the
// language's description, its variant's template, the bases it's under and
// the axes of its attributes; picked, they go into the language's
// description, the triangle into its cases
interface _VARIANT_Sketch_ {
  label: string
  node: _Node_Variant_
  proposed: _Proposal_Description_
}

// an orientation sketch: each node of the original's still here, and as which
// of the proposal's
interface _ORIENTATION_Sketch_ {
  label: string
  match$: Array<_Match_Orientation_>
}

// rounds/<n>/verdicts.json, the judge's: each judged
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

// rounds/<n>/reconcile.json, its author's, made once a round's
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

// rounds/<n>/resolutions.json, the judge's: how each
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
