import {
  KIND$,
  type _Kind_Diff_,
  type _Loaded_Case_
} from "./loadCase_SemanticDiff.ts"

export {
  KIND$,
  kind$Of__Loaded,
  shownText,
  drawnKindOf,
  type _Hover_View_,
  type _Look_Diff_,
  type _Shared_Base_,
  variantChangeLineOf
}

// a case's kinds, each once, in the kinds' order
function kind$Of__Loaded(loaded: _Loaded_Case_): Array<_Kind_Diff_> {
  if (loaded.kind === "UNPARSED") return []
  const kind$ = new Set(loaded.case_SemanticDiff.diff$_target.map((diff) => diff.kind))
  return KIND$.filter((kind) => kind$.has(kind))
}

// text as JSON writes it, its spacing and line ends seen
function shownText(text: string): string {
  return JSON.stringify(text)
}

// how a diff is drawn: as its kind, a change of its own; as a variant
// change, a rewrap round one node on each side whose variants differ, with
// the nearest base both are built on, or none, the two mutually exclusive,
// its whole dashed and its cores, being the same, not drawn; or as what drove
// a variant change, a diff inside its whole and outside its cores, by the
// variant change's index, in its colour
type _Look_Diff_ =
  | { kind: "OWN" }
  | { kind: "VARIANT_CHANGE", shared: _Shared_Base_ }
  | { kind: "DRIVER", of: number }

// the nearest base a variant change's two nodes are both built on, or none,
// the two mutually exclusive
type _Shared_Base_ =
  | { kind: "BASE", base: string }
  | { kind: "NONE" }

// a variant change in words: on the base its two nodes share, or none
function variantChangeLineOf(shared: _Shared_Base_): string {
  return shared.kind === "BASE" ? `variant changed on ${shared.base}` : "variant changed, no base shared"
}

// the kind a diff's boxes are drawn as: a variant change's, what drove
// one's, or its own kind
function drawnKindOf(look: _Look_Diff_ | undefined, kind: string): string {
  return look?.kind === "VARIANT_CHANGE" ? "VARIANT_CHANGE" : look?.kind === "DRIVER" ? "VARIANT_DRIVER" : kind
}

// what's pointed at: nothing; a whole diff, from the list of diffs; or one
// part of a diff, from a box in a snippet, which for a swap is one of its two
// maps, and for any other diff the whole of it
type _Hover_View_ =
  | { kind: "NONE" }
  | { kind: "DIFF", index: number }
  | { kind: "PART", index: number, part: number }
