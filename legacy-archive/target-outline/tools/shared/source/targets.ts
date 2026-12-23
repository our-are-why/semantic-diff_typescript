// The targets the tools serve: each a folder in target-outline holding its
// settled cases, its rounds and its issues, judged and shown alike. Its kind
// says what its cases hold, and so how they're read and drawn.

export {
  TARGET$,
  targetOf,
  type _Target_,
  type _Kind_Target_,
  type _Kind_Drawn_
}

// a diff: two snippets and the boxes of what changed between them; a tree:
// a snippet and the tree it's read as; a tree diff: two snippets, each's
// tree, and the diffs between the two trees, structural, semantic binary or
// semantic taxonomic;
// a variant: a snippet, one node read in it and the description it's read
// against; an orientation: two snippets, each's tree, and which nodes of the
// one are still here in the other
type _Kind_Target_ =
  | "DIFF"
  | "TREE"
  | "TREE_DIFF_STRUCTURAL"
  | "TREE_DIFF_SEMANTIC_BINARY"
  | "TREE_DIFF_SEMANTIC_TAXONOMIC"
  | "VARIANT"
  | "ORIENTATION"

// how a target's cases and frames are drawn: a tree diff's two layers alike
type _Kind_Drawn_ =
  | "DIFF"
  | "TREE"
  | "TREE_DIFF"
  | "VARIANT"
  | "ORIENTATION"

interface _Target_ {
  // its name in the judge's and the gallery's addresses
  id: string
  kind: _Kind_Target_
  title: string
  // its folder, from target-outline
  path: string
}

const TARGET$: Array<_Target_> = [
  { id: "orientation", kind: "ORIENTATION", title: "Orientation", path: "../../legacy-archive-orientation/orientation" },
  { id: "diff", kind: "DIFF", title: "Diffs", path: "diff" },
  { id: "typescript-variants", kind: "VARIANT", title: "TypeScript variants", path: "languages/typescript/variants" },
  { id: "typescript", kind: "TREE", title: "TypeScript trees", path: "languages/typescript" },
  { id: "markdown", kind: "TREE", title: "Markdown trees", path: "languages/markdown" },
  { id: "text", kind: "TREE", title: "Plain text trees", path: "languages/text" },
  { id: "tree-diff-structural", kind: "TREE_DIFF_STRUCTURAL", title: "Tree diffs, structural", path: "tree-diff/structural" },
  { id: "tree-diff-semantic-binary", kind: "TREE_DIFF_SEMANTIC_BINARY", title: "Tree diffs, semantic binary", path: "tree-diff/semantic-binary" },
  { id: "tree-diff-semantic-taxonomic", kind: "TREE_DIFF_SEMANTIC_TAXONOMIC", title: "Tree diffs, semantic taxonomic", path: "tree-diff/semantic-taxonomic" }
]

function targetOf(id: string): _Target_ | undefined {
  return TARGET$.find((target) => target.id === id)
}
