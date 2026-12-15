// The targets the tools serve: each a folder in target-outline holding its
// settled cases, its rounds and its issues, judged and shown alike. Its kind
// says what its cases hold, and so how they're read and drawn.

export {
  TARGET$,
  targetOf,
  type _Target_,
  type _Kind_Target_
}

// a diff: two snippets and the boxes of what changed between them; a tree:
// a snippet and the tree it's read as
type _Kind_Target_ =
  | "DIFF"
  | "TREE"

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
  { id: "typescript", kind: "TREE", title: "TypeScript trees", path: "languages/typescript" },
  { id: "markdown", kind: "TREE", title: "Markdown trees", path: "languages/markdown" },
  { id: "text", kind: "TREE", title: "Plain text trees", path: "languages/text" }
]

function targetOf(id: string): _Target_ | undefined {
  return TARGET$.find((target) => target.id === id)
}
