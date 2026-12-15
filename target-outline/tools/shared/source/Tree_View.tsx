import { useState } from "preact/hooks"
import type { ComponentChildren } from "preact"
import {
  Snippet_View,
  type _Placed_Snippet_
} from "./Snippet_View.tsx"
import {
  placedOf,
  describedOf,
  holdsNode,
  labelLineOf,
  type _Drawn_Tree_,
  type _Placed_Node_
} from "./loadCase_Tree.ts"
import { notationOf } from "./template.ts"
import type { _Description_Language_ } from "../../../languages/Variant_Tree.ts"
import type { _Hover_View_ } from "./kinds.ts"
import "./styles/Tree_View.css"

export { Tree_View }

// a tree drawn over its snippet: each token outlined in the snippet, its
// outline as dark as its text is free; and under it every node a box, the
// same rows in every box: the label of the slot it fills, the root none; its
// variant; and its parts, in the order they're written, a token a chip, its
// text and its kind, a syntax token its freedom too, a node in a slot a box
// of its own between them. Under the tree, apart, its language's description
// of each variant the tree has, a template the sketch brings in its place, once each, in the order they first come:
// only the tree in the boxes. Pointing at a box outlines its node's span in
// the snippet, lights its variant's line in the description, and writes the
// node's own parts under its template, the same way, to be read against it. Its boxes
// and description shown, or folded under a line saying how many nodes there
// are, as on a gallery's card
function Tree_View({
  drawn,
  outline = "SHOWN"
}: {
  drawn: _Drawn_Tree_
  outline?: "SHOWN" | "FOLDED"
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const root = placedOf(drawn).placed
  const node$ = flat(root)
  const hovered = hover.kind === "NONE" ? undefined : node$[hover.index]
  const placed$: Array<_Placed_Snippet_> = [
    ...(hovered === undefined ? [] : [{ index: hovered.index, part: 0, kind: "TREE_NODE", role: "WHOLE" as const, overlay: { pointStart: hovered.pointStart, expectedText: hovered.text } }]),
    ...node$.flatMap((node) => node.part$.flatMap((part) => holdsNode(part) ? [] : [{ index: node.index, part: 1, kind: `TREE_TOKEN_${part.token.freedom}`, role: "WHOLE" as const, overlay: { pointStart: part.token.pointStart, expectedText: part.token.text } }]))
  ]
  const description = describedOf(drawn)
  const boxes = (
    <>
      <div class="skeleton-tree" onMouseLeave={() => setHover({ kind: "NONE" })}>
        <Node_Box node={root} hover={hover} setHover={setHover} />
      </div>
      <Description_View variant$={[...new Set(node$.map((node) => node.variant))]} description={description} hovered={hovered} />
    </>
  )
  return (
    <div class="container-tree">
      <Snippet_View text={drawn.snippet} placed$={placed$} notched$={[]} hover={hover} setHover={setHover} />
      {outline === "SHOWN"
        ? boxes
        : (
          <details class="folded-tree">
            <summary class="foldedSummary-tree">{node$.length} nodes</summary>
            {boxes}
          </details>
        )}
    </div>
  )
}

// one node: a line of its label, or labels, and its variant, and its parts
// under it, the whole width of the box, a node among them a box of its own;
// so each level nests only by its box's edge
function Node_Box({
  node,
  hover,
  setHover
}: {
  node: _Placed_Node_
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  return (
    <div
      class={hover.kind !== "NONE" && hover.index === node.index ? "box-node isHovered-node" : "box-node"}
      onMouseOver={(event) => {
        event.stopPropagation()
        setHover({ kind: "DIFF", index: node.index })
      }}
    >
      <div class="head-node">
        {node.place.kind === "ROOT" ? null : <Field_Box name="label"><span class="label-node">{labelLineOf(node.place, " & ")}</span></Field_Box>}
        <Field_Box name="variant"><span class="variant-node">{node.variant}</span></Field_Box>
      </div>
      <div class="parts-node">
        {node.part$.map((part) => holdsNode(part)
          ? <div class="child-node"><Node_Box node={part.node} hover={hover} setHover={setHover} /></div>
          : (
            <span class="token-node" data-kind={part.kind} data-freedom={part.token.freedom}>
              <span class="tokenText-node">{part.token.text}</span> {part.kind === "SYNTAX" ? `syntax, ${part.token.freedom.toLowerCase()}` : part.kind.toLowerCase()}
            </span>
          ))}
      </div>
    </div>
  )
}

// a field of a node's: its name, small, then what it holds
function Field_Box({
  name,
  children
}: {
  name: string
  children: ComponentChildren
}) {
  return (
    <span class="field-node">
      <span class="name-node">{name}</span>
      {children}
    </span>
  )
}

// the description of the variants a tree has, each its template in grammar
// notation, or that the description hasn't it; the variant pointed at lit,
// the node pointed at's parts written under its template
function Description_View({
  variant$,
  description,
  hovered
}: {
  variant$: Array<string>
  description: _Description_Language_ | undefined
  hovered: _Placed_Node_ | undefined
}) {
  return (
    <section class="description-tree" aria-label="Description">
      <h3 class="descriptionTitle-tree">description</h3>
      <dl class="templates-tree">
        {variant$.map((variant) => [
          <dt class={variant === hovered?.variant ? "templateVariant-tree isHovered-template" : "templateVariant-tree"}>{variant}</dt>,
          <dd class={variant === hovered?.variant ? "template-tree isHovered-template" : "template-tree"}>{templateLineOf(description, variant)}</dd>,
          ...(hovered !== undefined && variant === hovered.variant
            ? [<dt class="partsName-tree">this node</dt>, <dd class="parts-tree">{partsLineOf(hovered)}</dd>]
            : [])
        ])}
      </dl>
    </section>
  )
}

// a node's parts written as a template's elements are: syntax quoted, a
// token said by its kind, a slot by its label
function partsLineOf(node: _Placed_Node_): string {
  return node.part$.map((part) => part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join("&") : part.kind === "SYNTAX" ? JSON.stringify(part.token.text) : `‹${part.kind.toLowerCase()}›`).join("  ")
}

// a variant's template in grammar notation, or that its language's
// description hasn't it
function templateLineOf(description: _Description_Language_ | undefined, variant: string): string {
  const described = description?.variant$.find((each) => each.variant === variant)
  return described === undefined ? "not described" : notationOf(described.template)
}

// the tree's nodes in order, parents before children, each at its index
function flat(node: _Placed_Node_): Array<_Placed_Node_> {
  return [node, ...node.part$.flatMap((part) => holdsNode(part) ? flat(part.node) : [])]
}
