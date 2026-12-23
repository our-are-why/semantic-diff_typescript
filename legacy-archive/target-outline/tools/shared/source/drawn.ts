// What the tools draw, whatever the target: a diff's two snippets and their
// diffs, a tree's snippet and its tree, a tree diff's two snippets, their
// trees and its diffs, or a variant's snippet, its node and the description
// it's read against; and a settled case of any kind, read. Drawn from a case or from a sketch of one alike, so two drawings are
// the same when what they're drawn from is.

import {
  loadCase_SemanticDiff,
  type _Drawn_Snippet_,
  type _Loaded_Case_
} from "./loadCase_SemanticDiff.ts"
import {
  loadCase_Tree,
  holdsNode,
  NOTHING_PROPOSED,
  type _Drawn_Tree_,
  type _Loaded_Tree_
} from "./loadCase_Tree.ts"
import {
  loadCase_TreeDiff,
  type _Drawn_TreeDiff_,
  type _Loaded_TreeDiff_
} from "./loadCase_TreeDiff.ts"
import {
  loadCase_Variant,
  type _Drawn_Variant_,
  type _Loaded_Variant_
} from "./loadCase_Variant.ts"
import {
  loadCase_Orientation,
  type _Drawn_Orientation_,
  type _Loaded_Orientation_
} from "./loadCase_Orientation.ts"
import type { _Kind_Target_ } from "./targets.ts"
import type { _Language_Case_ } from "../../../languages/Case_Tree.ts"

export {
  loadCase_Target,
  aboutOf,
  drawnOf__Case,
  isSame__Drawn,
  type _Drawn_,
  type _Case_Target_,
  type _About_Case_
}

type _Drawn_ =
  | { kind: "DIFF", diff: _Drawn_Snippet_ }
  | { kind: "TREE", tree: _Drawn_Tree_ }
  | { kind: "TREE_DIFF", treeDiff: _Drawn_TreeDiff_ }
  | { kind: "VARIANT", variant: _Drawn_Variant_ }
  | { kind: "ORIENTATION", orientation: _Drawn_Orientation_ }

type _Case_Target_ =
  | { kind: "DIFF", loaded: _Loaded_Case_ }
  | { kind: "TREE", loaded: _Loaded_Tree_ }
  | { kind: "TREE_DIFF", loaded: _Loaded_TreeDiff_ }
  | { kind: "VARIANT", loaded: _Loaded_Variant_ }
  | { kind: "ORIENTATION", loaded: _Loaded_Orientation_ }

// what every case says of itself, whatever its kind
interface _About_Case_ {
  title: string
  description: string
  language: _Language_Case_
  note$: Array<string>
  // the text it's searched by: its snippets, and its diffs' or its nodes' kinds
  search$: Array<string>
}

const LOAD_KIND: { [__Kind__ in _Kind_Target_]: (file: { id: string, text: string }) => _Case_Target_ } = {
  DIFF: (file) => ({ kind: "DIFF", loaded: loadCase_SemanticDiff(file) }),
  TREE: (file) => ({ kind: "TREE", loaded: loadCase_Tree(file) }),
  TREE_DIFF_STRUCTURAL: (file) => ({ kind: "TREE_DIFF", loaded: loadCase_TreeDiff(file, "STRUCTURAL") }),
  TREE_DIFF_SEMANTIC_BINARY: (file) => ({ kind: "TREE_DIFF", loaded: loadCase_TreeDiff(file, "SEMANTIC_BINARY") }),
  TREE_DIFF_SEMANTIC_TAXONOMIC: (file) => ({ kind: "TREE_DIFF", loaded: loadCase_TreeDiff(file, "SEMANTIC_TAXONOMIC") }),
  VARIANT: (file) => ({ kind: "VARIANT", loaded: loadCase_Variant(file) }),
  ORIENTATION: (file) => ({ kind: "ORIENTATION", loaded: loadCase_Orientation(file) })
}

function loadCase_Target(kind: _Kind_Target_, file: { id: string, text: string }): _Case_Target_ {
  return LOAD_KIND[kind](file)
}

function aboutOf(case_Target: _Case_Target_): _About_Case_ | undefined {
  if (case_Target.loaded.kind === "UNPARSED") return undefined
  if (case_Target.kind === "DIFF" && case_Target.loaded.kind === "PARSED") {
    const each = case_Target.loaded.case_SemanticDiff
    return { title: each.title, description: each.description, language: each.language, note$: each.note$, search$: [each.snippet_original, each.snippet_proposal, ...each.diff$_target.map((diff) => diff.kind)] }
  }
  if (case_Target.kind === "TREE" && case_Target.loaded.kind === "PARSED") {
    const each = case_Target.loaded.case_Tree
    return { title: each.title, description: each.description, language: each.language, note$: each.note$, search$: [each.snippet, ...variant$Of(each.tree)] }
  }
  if (case_Target.kind === "TREE_DIFF" && case_Target.loaded.kind === "PARSED") {
    const each = case_Target.loaded.case_TreeDiff
    return { title: each.title, description: each.description, language: each.language, note$: each.note$, search$: [each.original.snippet, each.proposal.snippet, ...each.diff$.map((diff) => diff.kind), ...variant$Of(each.original.tree), ...variant$Of(each.proposal.tree)] }
  }
  if (case_Target.kind === "VARIANT" && case_Target.loaded.kind === "PARSED") {
    const each = case_Target.loaded.case_Variant
    return { title: each.title, description: each.description, language: each.language, note$: each.note$, search$: [each.snippet, each.node.variant] }
  }
  if (case_Target.kind === "ORIENTATION" && case_Target.loaded.kind === "PARSED") {
    const each = case_Target.loaded.case_Orientation
    return { title: each.title, description: each.description, language: each.language, note$: each.note$, search$: [each.original.snippet, each.proposal.snippet] }
  }
  return undefined
}

function drawnOf__Case(case_Target: _Case_Target_): _Drawn_ | undefined {
  if (case_Target.kind === "DIFF" && case_Target.loaded.kind === "PARSED") return { kind: "DIFF", diff: case_Target.loaded.case_SemanticDiff }
  if (case_Target.kind === "TREE" && case_Target.loaded.kind === "PARSED") return { kind: "TREE", tree: { ...case_Target.loaded.case_Tree, proposed: NOTHING_PROPOSED } }
  if (case_Target.kind === "TREE_DIFF" && case_Target.loaded.kind === "PARSED") return { kind: "TREE_DIFF", treeDiff: { ...case_Target.loaded.case_TreeDiff, proposed: NOTHING_PROPOSED } }
  if (case_Target.kind === "VARIANT" && case_Target.loaded.kind === "PARSED") return { kind: "VARIANT", variant: { ...case_Target.loaded.case_Variant, proposed: NOTHING_PROPOSED } }
  if (case_Target.kind === "ORIENTATION" && case_Target.loaded.kind === "PARSED") return { kind: "ORIENTATION", orientation: case_Target.loaded.case_Orientation }
  return undefined
}

// two drawings the same: the same snippets and the same diffs; the same
// snippet, the same tree and the same entries of its own; the same two
// sides and the same diffs; or the same snippet, the same node and the same
// entries of its own
function isSame__Drawn(a: _Drawn_, b: _Drawn_): boolean {
  const keyOf = (drawn: _Drawn_) => drawn.kind === "DIFF"
    ? JSON.stringify([drawn.diff.snippet_original, drawn.diff.snippet_proposal, drawn.diff.diff$_target])
    : drawn.kind === "TREE"
      ? JSON.stringify([drawn.tree.snippet, drawn.tree.tree, drawn.tree.proposed])
      : drawn.kind === "TREE_DIFF"
        ? JSON.stringify([drawn.treeDiff.original, drawn.treeDiff.proposal, drawn.treeDiff.proposed, drawn.treeDiff.diff$])
        : drawn.kind === "VARIANT"
          ? JSON.stringify([drawn.variant.snippet, drawn.variant.node, drawn.variant.proposed])
          : JSON.stringify([drawn.orientation.original, drawn.orientation.proposal, drawn.orientation.match$])
  return a.kind === b.kind && keyOf(a) === keyOf(b)
}

// every variant in a tree, to be searched by
function variant$Of(node: _Drawn_Tree_["tree"]): Array<string> {
  return [node.variant, ...node.part$.flatMap((part) => holdsNode(part) ? variant$Of(part.node) : [])]
}
