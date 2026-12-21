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
import { binding$Of, bindingLineOf } from "./binding.ts"
import { Names_View } from "./Names_View.tsx"
import { drawnKindOf, variantChangeLineOf, relationLineOf, type _Hover_View_, type _Look_Diff_ } from "./kinds.ts"
import "./styles/Tree_View.css"
import "./styles/TreeDiff_View.css"

export { TreeDiff_View }

const SIDE_NAME: Record<_Which_Side_, string> = {
  ORIGINAL: "original",
  PROPOSAL: "proposal"
}

// a tree diff: each name on each side with what it names, if the
// description says, listed under the snippets and on its box; its diffs drawn on the two snippets as a snippet diff draws
// them, each run the stretch of text from its first part to its last, each
// place a notch, and listed under them; and under those, the two trees side
// by side, every part a diff takes marked with the diff's number and kind,
// in the kind's colour, a wrap's core said so, every place a diff notches a
// notch among the parts. A variant change is drawn dashed, its cores not,
// being the same, and what drove it solid, both in a variant change's
// colour, each said so; a change of its own in its kind's. Pointing at a
// diff, anywhere, lights it everywhere.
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
      <Pair_Snippet case_SemanticDiff={placed.snippetDiff} look$={placed.look$__Snippet} hover={hover} setHover={setHover} />
      <Diffs_View diff$={placed.snippetDiff.diff$_target} look$={placed.look$__Snippet} hover={hover} setHover={setHover} />
      {description === undefined ? null : (
        <div class="sides-treeDiff">
          {SIDE$.map((side) => <Names_View node$={flat(placed.side[side].root)} binding$={binding$Of(placed.side[side].root, description)} snippet={placed.side[side].snippet} title={`${SIDE_NAME[side]}'s names`} />)}
        </div>
      )}
      <div class="sides-treeDiff" onMouseLeave={() => setHover({ kind: "NONE" })}>
        {SIDE$.map((side) => (
          <section class="side-treeDiff" aria-label={`${SIDE_NAME[side]}'s tree`}>
            <h3 class="sideName-treeDiff">{SIDE_NAME[side]}'s tree</h3>
            <NodeDiff_Box node={placed.side[side].root} placed={placed.side[side]} look$={placed.look$} description={description} bindingLine={bindingLineFor(placed.side[side], description)} mark$={[]} hover={hover} setHover={setHover} />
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

// each name's binding on one side, in words, by its node's index
function bindingLineFor(side: _Placed_Side_, description: _Description_Language_ | undefined): (index: number) => string | undefined {
  if (description === undefined) return () => undefined
  const binding$ = binding$Of(side.root, description)
  const node$ = flat(side.root)
  return (index) => { const binding = binding$.get(index); return binding === undefined ? undefined : bindingLineOf(binding, node$, side.snippet) }
}

// a tree's nodes in order, parents before children, each at its index
function flat(node: _Placed_Node_): Array<_Placed_Node_> {
  return [node, ...node.part$.flatMap((part) => holdsNode(part) ? flat(part.node) : [])]
}

// a node's box: its label, or labels, or its axis, its variant, the bases
// it's under, what it names, and the marks of the diffs that take it; and its parts under
// them, a token a chip, a node a box of its own, each with its marks, a
// diff's place a notch between them
function NodeDiff_Box({
  node,
  placed,
  look$,
  description,
  bindingLine,
  mark$,
  hover,
  setHover
}: {
  node: _Placed_Node_
  placed: _Placed_Side_
  look$: Array<_Look_Diff_>
  description: _Description_Language_ | undefined
  bindingLine: (index: number) => string | undefined
  mark$: Array<_Mark_Part_>
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  const field = fieldOf__Place(node.place, " & ")
  const base$ = description === undefined ? [] : baseChainOf(description, node.variant)
  const placeAt = (before: number) => (placed.place$.get(`${node.index}:${before}`) ?? []).map((mark) => <Place_Notch mark={mark} look$={look$} hover={hover} setHover={setHover} />)
  const shown$ = (mark$: Array<_Mark_Part_>) => mark$.filter((mark) => !(mark.role === "CORE" && look$[mark.diff]?.kind === "VARIANT_CHANGE"))
  const own$ = shown$(mark$)
  const binding = bindingLine(node.index)
  return (
    <div
      class={isLit(own$, hover) ? "box-node isHovered-node" : "box-node"}
      data-kind={own$[0] === undefined ? undefined : drawnKindOf(look$[own$[0].diff], own$[0].kind, own$[0].role)}
      onMouseOver={(event) => {
        const first = own$[0]
        if (first === undefined) return
        event.stopPropagation()
        setHover({ kind: "DIFF", index: first.diff })
      }}
    >
      <div class="head-node">
        {field.kind === "NONE" ? null : <span class="field-node"><span class="name-node">{field.name}</span><span class="label-node">{field.text}</span></span>}
        <span class="field-node"><span class="name-node">variant</span><span class="variant-node">{node.variant}</span></span>
        {base$.length === 0 ? null : <span class="field-node"><span class="name-node">base</span><span class="base-node">{base$.join(" on ")}</span></span>}
        {binding === undefined ? null : <span class="field-node"><span class="name-node">binding</span><span class="binding-node">{binding}</span></span>}
        {own$.map((mark) => <Diff_Mark mark={mark} look={look$[mark.diff]} />)}
      </div>
      <div class="parts-node">
        {node.part$.flatMap((part, at) => {
          const marked = shown$(placed.mark$.get(`${node.index}:${at}`) ?? [])
          const shown = holdsNode(part)
            ? <div class="child-node"><NodeDiff_Box node={part.node} placed={placed} look$={look$} description={description} bindingLine={bindingLine} mark$={marked} hover={hover} setHover={setHover} /></div>
            : (
              <span
                class={isLit(marked, hover) ? "token-node tokenDiff-node isHovered-token" : "token-node tokenDiff-node"}
                data-kind={marked[0] === undefined ? undefined : drawnKindOf(look$[marked[0].diff], marked[0].kind, marked[0].role)}
                onMouseOver={(event) => {
                  const first = marked[0]
                  if (first === undefined) return
                  event.stopPropagation()
                  setHover({ kind: "DIFF", index: first.diff })
                }}
              >
                <span class="tokenText-node">{part.token.text}</span>{marked.map((mark) => <> <Diff_Mark mark={mark} look={look$[mark.diff]} /></>)}
              </span>
            )
          return [...placeAt(at), shown]
        })}
        {placeAt(node.part$.length)}
      </div>
    </div>
  )
}

// a diff's notch among a node's parts: its number and kind, and the
// variant change it drove, if it drove one
function Place_Notch({
  mark,
  look$,
  hover,
  setHover
}: {
  mark: _Mark_Place_
  look$: Array<_Look_Diff_>
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  const look = look$[mark.diff]
  return (
    <span
      class={hover.kind !== "NONE" && hover.index === mark.diff ? "notch-treeDiff isHovered-notchTree" : "notch-treeDiff"}
      data-kind={drawnKindOf(look, mark.kind, mark.role)}
      onMouseOver={(event) => {
        event.stopPropagation()
        setHover({ kind: "DIFF", index: mark.diff })
      }}
    >
      ▾ #{mark.diff + 1} {mark.kind.toLowerCase()}{mark.role === "DRIVER" ? ", drove it" : look?.kind === "DRIVER" ? `, drives #${look.of + 1}` : ""}
    </span>
  )
}

// a part's mark: its diff's number and kind, and core where it's what a wrap
// keeps inside it; a variant change said so, what drove one the variant
// change it drove
function Diff_Mark({
  mark,
  look
}: {
  mark: _Mark_Part_
  look: _Look_Diff_ | undefined
}) {
  const said = mark.role === "DRIVER" ? `${mark.kind.toLowerCase()}, drove it` : mark.role === "MOVED" ? "moved" : look?.kind === "NODE_REPLACE" ? `node replace, ${relationLineOf(look.relation)}` : look?.kind === "VARIANT_CHANGE" ? variantChangeLineOf(look.shared) : `${mark.kind.toLowerCase()}${mark.role === "CORE" ? " core" : ""}${look?.kind === "DRIVER" ? `, drives #${look.of + 1}` : ""}`
  return <span class="mark-treeDiff" data-kind={drawnKindOf(look, mark.kind)}>#{mark.diff + 1} {said}</span>
}

function isLit(mark$: Array<_Mark_Part_>, hover: _Hover_View_): boolean {
  return hover.kind !== "NONE" && mark$.some((mark) => mark.diff === hover.index)
}
