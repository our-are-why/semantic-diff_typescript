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
  type _Variant_Relation_,
  type _Movement_,
  variantChangeLineOf,
  relationLineOf,
  movementLineOf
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
  | { kind: "NODE_REPLACE", relation: _Variant_Relation_, movement$: Array<_Movement_ | { kind: "IN_PLACE" }> }

// a node replace's two nodes, read from the trees: the same variant, where a
// piece moved up or down; on the nearest base both are built on; two options
// of one axis; or none of these, mutually exclusive
type _Variant_Relation_ =
  | { kind: "SAME_VARIANT" }
  | { kind: "SHARED_BASE", base: string }
  | { kind: "SHARED_AXIS", axis: string }
  | { kind: "NO_BASE" }

// where a node replace's moved piece went, read from its two places
type _Movement_ =
  | { kind: "DEEPER", level$: number }
  | { kind: "SHALLOWER", level$: number }
  | { kind: "SIDEWAYS" }

// a node replace's relation in words
function relationLineOf(relation: _Variant_Relation_): string {
  return relation.kind === "SAME_VARIANT" ? "the same variant" : relation.kind === "SHARED_BASE" ? `on ${relation.base}` : relation.kind === "SHARED_AXIS" ? `options of @${relation.axis}` : "no base shared"
}

// a moved piece's movement in words
function movementLineOf(movement: _Movement_ | { kind: "IN_PLACE" }): string {
  const levels = (n: number) => `${n} level${n === 1 ? "" : "s"}`
  return movement.kind === "DEEPER" ? `moved ${levels(movement.level$)} deeper` : movement.kind === "SHALLOWER" ? `moved ${levels(movement.level$)} up` : movement.kind === "SIDEWAYS" ? "moved sideways" : "in place"
}

// the nearest base a variant change's two nodes are both built on, or none,
// the two mutually exclusive
type _Shared_Base_ =
  | { kind: "BASE", base: string }
  | { kind: "NONE" }

// a variant change in words: on the base its two nodes share, or none
function variantChangeLineOf(shared: _Shared_Base_): string {
  return shared.kind === "BASE" ? `variant replaced on ${shared.base}` : "variant replaced, no base shared"
}

// the kind a diff's boxes are drawn as: a variant change's, what drove
// one's, or its own kind
function drawnKindOf(look: _Look_Diff_ | undefined, kind: string, role: string = "WHOLE"): string {
  return role === "DRIVER" || look?.kind === "DRIVER" ? "VARIANT_DRIVER" : look?.kind === "VARIANT_CHANGE" || look?.kind === "NODE_REPLACE" ? "VARIANT_CHANGE" : kind
}

// what's pointed at: nothing; a whole diff, from the list of diffs; or one
// part of a diff, from a box in a snippet, which for a swap is one of its two
// maps, and for any other diff the whole of it
type _Hover_View_ =
  | { kind: "NONE" }
  | { kind: "DIFF", index: number }
  | { kind: "PART", index: number, part: number }
