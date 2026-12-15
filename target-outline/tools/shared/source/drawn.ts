// What the tools draw, whatever the target: a diff's two snippets and their
// diffs, or a tree's snippet and its tree; and a settled case of either kind,
// read. Drawn from a case or from a sketch of one alike, so two drawings are
// the same when what they're drawn from is.

import {
  loadCase_SemanticDiff,
  type _Drawn_Snippet_,
  type _Loaded_Case_
} from "./loadCase_SemanticDiff.ts"
import {
  loadCase_Tree,
  type _Drawn_Tree_,
  type _Loaded_Tree_
} from "./loadCase_Tree.ts"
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

type _Case_Target_ =
  | { kind: "DIFF", loaded: _Loaded_Case_ }
  | { kind: "TREE", loaded: _Loaded_Tree_ }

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
  TREE: (file) => ({ kind: "TREE", loaded: loadCase_Tree(file) })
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
  return undefined
}

function drawnOf__Case(case_Target: _Case_Target_): _Drawn_ | undefined {
  if (case_Target.kind === "DIFF" && case_Target.loaded.kind === "PARSED") return { kind: "DIFF", diff: case_Target.loaded.case_SemanticDiff }
  if (case_Target.kind === "TREE" && case_Target.loaded.kind === "PARSED") return { kind: "TREE", tree: { ...case_Target.loaded.case_Tree, template$: [] } }
  return undefined
}

// two drawings the same: the same snippets and the same diffs, or the same
// snippet, the same tree and the same templates of its own
function isSame__Drawn(a: _Drawn_, b: _Drawn_): boolean {
  const keyOf = (drawn: _Drawn_) => drawn.kind === "DIFF"
    ? JSON.stringify([drawn.diff.snippet_original, drawn.diff.snippet_proposal, drawn.diff.diff$_target])
    : JSON.stringify([drawn.tree.snippet, drawn.tree.tree, drawn.tree.template$])
  return a.kind === b.kind && keyOf(a) === keyOf(b)
}

// every variant in a tree, to be searched by
function variant$Of(node: _Drawn_Tree_["tree"]): Array<string> {
  return [node.variant, ...node.part$.flatMap((part) => part.kind === "SLOT" || part.kind === "SHARED" ? variant$Of(part.node) : [])]
}
