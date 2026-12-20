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
// tree, and the diffs between the two trees, its facts or informed by them;
// a variant: a snippet, one node read in it and the description it's read
// against
type _Kind_Target_ =
  | "DIFF"
  | "TREE"
  | "TREE_DIFF_FACTS"
  | "TREE_DIFF_INFORMED"
  | "VARIANT"

// how a target's cases and frames are drawn: a tree diff's two layers alike
type _Kind_Drawn_ =
  | "DIFF"
  | "TREE"
  | "TREE_DIFF"
  | "VARIANT"

interface _Target_ {
  // its name in the judge's and the gallery's addresses
  id: string
  kind: _Kind_Target_
  title: string
  // its folder, from target-outline
  path: string
}

const TARGET$: Array<_Target_> = [
  { id: "diff", kind: "DIFF", title: "Diffs", path: "diff" },
  { id: "typescript-variants", kind: "VARIANT", title: "TypeScript variants", path: "languages/typescript/variants" },
  { id: "typescript", kind: "TREE", title: "TypeScript trees", path: "languages/typescript" },
  { id: "markdown", kind: "TREE", title: "Markdown trees", path: "languages/markdown" },
  { id: "text", kind: "TREE", title: "Plain text trees", path: "languages/text" },
  { id: "tree-diff-facts", kind: "TREE_DIFF_FACTS", title: "Tree diffs, facts", path: "tree-diff/facts" },
  { id: "tree-diff-informed", kind: "TREE_DIFF_INFORMED", title: "Tree diffs, informed", path: "tree-diff/informed" }
]

function targetOf(id: string): _Target_ | undefined {
  return TARGET$.find((target) => target.id === id)
}
