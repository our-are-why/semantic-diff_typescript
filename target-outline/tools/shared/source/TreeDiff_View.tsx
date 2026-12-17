import { useState } from "preact/hooks"
import { Pair_Snippet } from "./Snippet_View.tsx"
import { Diffs_View } from "./Diffs_View.tsx"
import {
  placedOf__TreeDiff,
  SIDE$,
  type _Drawn_TreeDiff_,
  type _Which_Side_,
  type _Placed_Side_,
  type _Mark_Part_,
  type _Mark_Place_
} from "./loadCase_TreeDiff.ts"
import {
  describedOf,
  holdsNode,
  fieldOf__Place,
  baseChainOf,
  type _Placed_Node_
} from "./loadCase_Tree.ts"
import type { _Description_Language_ } from "../../../languages/Variant_Tree.ts"
import type { _Hover_View_ } from "./kinds.ts"
import "./styles/Tree_View.css"
import "./styles/TreeDiff_View.css"

export { TreeDiff_View }

const SIDE_NAME: Record<_Which_Side_, string> = {
  ORIGINAL: "original",
  PROPOSAL: "proposal"
}

// a tree diff: its diffs drawn on the two snippets as a snippet diff draws
// them, each run the stretch of text from its first part to its last, each
// place a notch, and listed under them; and under those, the two trees side
// by side, every part a diff takes marked with the diff's number and kind,
// in the kind's colour, a wrap's core said so, every place a diff notches a
// notch among the parts. Pointing at a diff, anywhere, lights it everywhere.
// Shown, or folded under a line saying how many diffs there are, as on a
// gallery's card
function TreeDiff_View({
  drawn,
  outline = "SHOWN"
}: {
  drawn: _Drawn_TreeDiff_
  outline?: "SHOWN" | "FOLDED"
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const placed = placedOf__TreeDiff(drawn)
  const description = describedOf(drawn)
  const whole = (
    <>
      <Pair_Snippet case_SemanticDiff={placed.snippetDiff} hover={hover} setHover={setHover} />
      <Diffs_View diff$={placed.snippetDiff.diff$_target} hover={hover} setHover={setHover} />
      <div class="sides-treeDiff" onMouseLeave={() => setHover({ kind: "NONE" })}>
        {SIDE$.map((side) => (
          <section class="side-treeDiff" aria-label={`${SIDE_NAME[side]}'s tree`}>
            <h3 class="sideName-treeDiff">{SIDE_NAME[side]}'s tree</h3>
            <NodeDiff_Box node={placed.side[side].root} placed={placed.side[side]} description={description} mark$={[]} hover={hover} setHover={setHover} />
          </section>
        ))}
      </div>
    </>
  )
  return (
    <div class="container-treeDiff">
      {outline === "SHOWN"
        ? whole
        : (
          <details class="folded-tree">
            <summary class="foldedSummary-tree">{drawn.diff$.length} diffs</summary>
            {whole}
          </details>
        )}
    </div>
  )
}

// a node's box: its label, or labels, or its axis, its variant, the bases
// it's under, and the marks of the diffs that take it; and its parts under
// them, a token a chip, a node a box of its own, each with its marks, a
// diff's place a notch between them
function NodeDiff_Box({
  node,
  placed,
  description,
  mark$,
  hover,
  setHover
}: {
  node: _Placed_Node_
  placed: _Placed_Side_
  description: _Description_Language_ | undefined
  mark$: Array<_Mark_Part_>
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  const field = fieldOf__Place(node.place, " & ")
  const base$ = description === undefined ? [] : baseChainOf(description, node.variant)
  const placeAt = (before: number) => (placed.place$.get(`${node.index}:${before}`) ?? []).map((mark) => <Place_Notch mark={mark} hover={hover} setHover={setHover} />)
  return (
    <div
      class={isLit(mark$, hover) ? "box-node isHovered-node" : "box-node"}
      data-kind={mark$[0]?.kind}
      onMouseOver={(event) => {
        const first = mark$[0]
        if (first === undefined) return
        event.stopPropagation()
        setHover({ kind: "DIFF", index: first.diff })
      }}
    >
      <div class="head-node">
        {field.kind === "NONE" ? null : <span class="field-node"><span class="name-node">{field.name}</span><span class="label-node">{field.text}</span></span>}
        <span class="field-node"><span class="name-node">variant</span><span class="variant-node">{node.variant}</span></span>
        {base$.length === 0 ? null : <span class="field-node"><span class="name-node">base</span><span class="base-node">{base$.join(" on ")}</span></span>}
        {mark$.map((mark) => <Diff_Mark mark={mark} />)}
      </div>
      <div class="parts-node">
        {node.part$.flatMap((part, at) => {
          const marked = placed.mark$.get(`${node.index}:${at}`) ?? []
          const shown = holdsNode(part)
            ? <div class="child-node"><NodeDiff_Box node={part.node} placed={placed} description={description} mark$={marked} hover={hover} setHover={setHover} /></div>
            : (
              <span
                class={isLit(marked, hover) ? "token-node tokenDiff-node isHovered-token" : "token-node tokenDiff-node"}
                data-kind={marked[0]?.kind}
                onMouseOver={(event) => {
                  const first = marked[0]
                  if (first === undefined) return
                  event.stopPropagation()
                  setHover({ kind: "DIFF", index: first.diff })
                }}
              >
                <span class="tokenText-node">{part.token.text}</span>{marked.map((mark) => <> <Diff_Mark mark={mark} /></>)}
              </span>
            )
          return [...placeAt(at), shown]
        })}
        {placeAt(node.part$.length)}
      </div>
    </div>
  )
}

// a diff's notch among a node's parts: its number and kind
function Place_Notch({
  mark,
  hover,
  setHover
}: {
  mark: _Mark_Place_
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  return (
    <span
      class={hover.kind !== "NONE" && hover.index === mark.diff ? "notch-treeDiff isHovered-notchTree" : "notch-treeDiff"}
      data-kind={mark.kind}
      onMouseOver={(event) => {
        event.stopPropagation()
        setHover({ kind: "DIFF", index: mark.diff })
      }}
    >
      ▾ #{mark.diff + 1} {mark.kind.toLowerCase()}
    </span>
  )
}

// a part's mark: its diff's number and kind, and core where it's what a wrap
// keeps inside it
function Diff_Mark({
  mark
}: {
  mark: _Mark_Part_
}) {
  return <span class="mark-treeDiff" data-kind={mark.kind}>#{mark.diff + 1} {mark.kind.toLowerCase()}{mark.role === "CORE" ? " core" : ""}</span>
}

function isLit(mark$: Array<_Mark_Part_>, hover: _Hover_View_): boolean {
  return hover.kind !== "NONE" && mark$.some((mark) => mark.diff === hover.index)
}
