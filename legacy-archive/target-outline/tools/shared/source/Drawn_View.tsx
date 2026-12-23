import { useState } from "preact/hooks"
import { Pair_Snippet } from "./Snippet_View.tsx"
import { Diffs_View } from "./Diffs_View.tsx"
import { Tree_View } from "./Tree_View.tsx"
import { TreeDiff_View } from "./TreeDiff_View.tsx"
import { Variant_View } from "./Variant_View.tsx"
import { Orientation_View } from "./Orientation_View.tsx"
import type { _Hover_View_ } from "./kinds.ts"
import type { _Drawn_ } from "./drawn.ts"

export { Drawn_View }

// a drawing, whatever its kind: a diff's two snippets, their boxes, and its
// diffs listed under them; a tree's snippet, its leaves, and its outline;
// a tree diff's diffs, on its snippets and on its two trees; or a
// variant's triangle, its snippet, its node and its description
function Drawn_View({
  drawn
}: {
  drawn: _Drawn_
}) {
  if (drawn.kind === "TREE") return <Tree_View drawn={drawn.tree} />
  if (drawn.kind === "TREE_DIFF") return <TreeDiff_View drawn={drawn.treeDiff} />
  if (drawn.kind === "VARIANT") return <Variant_View drawn={drawn.variant} />
  if (drawn.kind === "ORIENTATION") return <Orientation_View drawn={drawn.orientation} />
  return <Diff_View drawn={drawn} />
}

function Diff_View({
  drawn
}: {
  drawn: Extract<_Drawn_, { kind: "DIFF" }>
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  return (
    <>
      <Pair_Snippet case_SemanticDiff={drawn.diff} hover={hover} setHover={setHover} />
      <Diffs_View diff$={drawn.diff.diff$_target} hover={hover} setHover={setHover} />
    </>
  )
}
