import { useState } from "preact/hooks"
import { Snippet_View, type _Placed_Snippet_ } from "./Snippet_View.tsx"
import {
  orientedOf,
  type _Drawn_Orientation_,
  type _Node_Oriented_,
  type _Part_Oriented_,
  type _State_Oriented_,
  type _Which_Orientation_
} from "./loadCase_Orientation.ts"
import type { _Hover_View_ } from "./kinds.ts"
import "./styles/Tree_View.css"
import "./styles/Orientation_View.css"

export { Orientation_View }

const WORD__By_State: Record<_State_Oriented_, string> = {
  STILL_HERE: "still here",
  NEW: "new",
  GONE: "gone"
}

const SIDE$: Array<{ which: _Which_Orientation_, title: string }> = [
  { which: "original", title: "Before" },
  { which: "proposal", title: "After" }
]

// an orientation: before and after, side by side, the snippet over its tree.
// In the tree every node says it's still here, the same number on both sides,
// new or gone, and a token whose text isn't in its node's match says so too.
// On the snippet only what isn't as the thing round it is boxed: what's new
// or gone, and what's still here in something that isn't, or out of its old
// order. Pointing at a node lights its match
function Orientation_View({
  drawn
}: {
  drawn: _Drawn_Orientation_
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const oriented = orientedOf(drawn)
  return (
    <div class="container-orientation" onMouseLeave={() => setHover({ kind: "NONE" })}>
      {SIDE$.map(({ which, title }) => (
        <section class="side-orientation" aria-label={title}>
          <h2 class="sideTitle-orientation">{title}</h2>
          <Snippet_View text={drawn[which].snippet} placed$={placed$Of(oriented[which], drawn[which].snippet)} notched$={[]} hover={hover} setHover={setHover} />
          <Node_Orientation node={oriented[which]} hover={hover} setHover={setHover} />
        </section>
      ))}
    </div>
  )
}

function placed$Of(root: _Node_Oriented_, snippet: string): Array<_Placed_Snippet_> {
  const point$ = [...snippet]
  const placed = (index: number, kind: _State_Oriented_, tag: string, [from, to]: [number, number]): _Placed_Snippet_ => ({ index, part: 0, kind, role: "WHOLE", tag, overlay: { pointStart: from, expectedText: point$.slice(from, to).join("") } })
  const inside = (node: _Node_Oriented_): Array<_Placed_Snippet_> => node.part$.flatMap((part) => part.kind === "NODE"
    ? [...(part.node.state !== node.state || part.node.isElsewhere ? [placed(part.node.index, part.node.state, part.node.tag, part.node.span)] : []), ...inside(part.node)]
    : part.state !== node.state ? [placed(node.index, part.state, "", part.span)] : [])
  return inside(root)
}

function Node_Orientation({
  node,
  hover,
  setHover
}: {
  node: _Node_Oriented_
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  const isLit = hover.kind !== "NONE" && hover.index === node.index
  return (
    <div
      class={isLit ? "box-node isHovered-node" : "box-node"}
      data-kind={node.state}
      onMouseOver={(event) => {
        event.stopPropagation()
        setHover({ kind: "DIFF", index: node.index })
      }}
    >
      <div class="head-node">
        <span class="state-orientation" data-kind={node.state}>{node.tag === "" ? null : <b class="tag-orientation">{node.tag}</b>}{WORD__By_State[node.state]}</span>
        {node.field === "" ? null : <span class="label-node">{node.field}</span>}
        <span class="variant-node">{node.variant}</span>
      </div>
      <div class="parts-node">
        {node.part$.map((part) => part.kind === "NODE"
          ? <div class="child-node"><Node_Orientation node={part.node} hover={hover} setHover={setHover} /></div>
          : <Token_Orientation part={part} node={node} />)}
      </div>
    </div>
  )
}

// a token: said new or gone only in a node that's still here, one in a node
// that isn't being so with it
function Token_Orientation({
  part,
  node
}: {
  part: Extract<_Part_Oriented_, { kind: "TOKEN" }>
  node: _Node_Oriented_
}) {
  return part.state === node.state
    ? <span class="token-node"><span class="tokenText-node">{part.text}</span></span>
    : <span class="token-node token-orientation" data-kind={part.state}><span class="tokenText-node">{part.text}</span> <span class="state-orientation" data-kind={part.state}>{WORD__By_State[part.state]}</span></span>
}
