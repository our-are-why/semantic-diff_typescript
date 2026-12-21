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
  fieldOf__Place,
  baseChainOf,
  standingLineOf,
  useNameOf,
  NOTHING_PROPOSED,
  type _Drawn_Tree_,
  type _Placed_Node_
} from "./loadCase_Tree.ts"
import { notationOf, axis$Of__Template } from "./template.ts"
import { binding$Of, bindingLineOf, type _Binding_ } from "./binding.ts"
import { Names_View } from "./Names_View.tsx"
import type { _Description_Language_ } from "../../../languages/Variant_Tree.ts"
import type { _Hover_View_ } from "./kinds.ts"
import "./styles/Tree_View.css"

export { Tree_View, baseLineOf }

// a tree drawn over its snippet: each token outlined in the snippet, its
// outline as dark as its text is free; under it, what each name used names,
// if the description says; and under that every node a box, the
// same rows in every box: the label of the slot it fills, or the axis of the
// attribute it is, the root neither; its variant; the bases it's under, if
// any; what it names, a name declared or used, if the description says; and
// its parts, in the order they're written, a token a chip, its text
// and its kind, a syntax token its freedom too, a node in a slot or an
// attribute a box of its own between them, told apart by its field. Under
// the tree, apart, its language's description of each variant the tree has,
// of the bases they're under and of the axes of their attributes, an entry
// the sketch brings in its place, once each, in the order they first come,
// and the names of the entries it takes out, with where each stood: only the
// tree in the boxes. Pointing at a box outlines its node's span in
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
  const binding$ = description === undefined ? new Map<number, _Binding_>() : binding$Of(root, description)
  const bindingLine = (index: number) => { const binding = binding$.get(index); return binding === undefined ? undefined : bindingLineOf(binding, node$, drawn.snippet) }
  const boxes = (
    <>
      <div class="skeleton-tree" onMouseLeave={() => setHover({ kind: "NONE" })}>
        <Node_Box node={root} description={description} bindingLine={bindingLine} hover={hover} setHover={setHover} />
      </div>
      <Description_View node$={node$} description={description} proposed={drawn.proposed} hovered={hovered} />
    </>
  )
  return (
    <div class="container-tree">
      <Snippet_View text={drawn.snippet} placed$={placed$} notched$={[]} hover={hover} setHover={setHover} />
      <Names_View node$={node$} binding$={binding$} snippet={drawn.snippet} title="names" />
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

// one node: a line of its label, or labels, or its axis, its variant and the
// bases it's under, and its parts under it, the whole width of the box, a
// node among them a box of its own; so each level nests only by its box's
// edge
function Node_Box({
  node,
  description,
  bindingLine,
  hover,
  setHover
}: {
  node: _Placed_Node_
  description: _Description_Language_ | undefined
  bindingLine: (index: number) => string | undefined
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  const field = fieldOf__Place(node.place, " & ")
  const base$ = description === undefined ? [] : baseChainOf(description, node.variant)
  const binding = bindingLine(node.index)
  return (
    <div
      class={hover.kind !== "NONE" && hover.index === node.index ? "box-node isHovered-node" : "box-node"}
      onMouseOver={(event) => {
        event.stopPropagation()
        setHover({ kind: "DIFF", index: node.index })
      }}
    >
      <div class="head-node">
        {field.kind === "NONE" ? null : <Field_Box name={field.name}><span class="label-node">{field.text}</span></Field_Box>}
        <Field_Box name="variant"><span class="variant-node">{node.variant}</span></Field_Box>
        {base$.length === 0 ? null : <Field_Box name="base"><span class="base-node">{base$.join(" on ")}</span></Field_Box>}
        {binding === undefined ? null : <Field_Box name="binding"><span class="binding-node">{binding}</span></Field_Box>}
      </div>
      <div class="parts-node">
        {node.part$.map((part) => holdsNode(part)
          ? <div class="child-node"><Node_Box node={part.node} description={description} bindingLine={bindingLine} hover={hover} setHover={setHover} /></div>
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
// the node pointed at's parts written under its template; then the bases
// they're under, each its members, the slots it shares and the axes it
// takes, and the axes of their attributes, each its options and what it
// means unwritten, if any
function Description_View({
  node$,
  description,
  proposed,
  hovered
}: {
  node$: Array<_Placed_Node_>
  description: _Description_Language_ | undefined
  proposed: _Drawn_Tree_["proposed"]
  hovered: _Placed_Node_ | undefined
}) {
  const standingOf = (name: string) => description === undefined ? null : <span class="standing-tree"> {standingLineOf(description, proposed, name)}</span>
  const variant$ = [...new Set(node$.map((node) => node.variant))]
  const base$ = description === undefined ? [] : [...new Set(variant$.flatMap((variant) => baseChainOf(description, variant)))].flatMap((name) => description.base$.filter((each) => each.base === name))
  const axisName$ = new Set([
    ...node$.flatMap((node) => node.part$.flatMap((part) => part.kind === "ATTRIBUTE" ? [part.axis] : [])),
    ...variant$.flatMap((variant) => [...axis$Of__Template(templateOf(description, variant) ?? [])]),
    ...base$.flatMap((base) => base.axis$)
  ])
  const axis$ = description === undefined ? [] : [...axisName$].flatMap((name) => description.axis$.filter((each) => each.axis === name))
  const token$ = description === undefined ? [] : description.token$.filter((token) => node$.some((node) => node.part$.some((part) => part.kind === token.kind)))
  const region$ = description === undefined ? [] : description.region$.filter((each) => variant$.includes(each.variant))
  const declaration$ = description === undefined ? [] : description.declaration$.filter((each) => variant$.includes(each.variant))
  const use$ = description === undefined ? [] : description.use$.filter((each) => variant$.includes(each.variant))
  return (
    <section class="description-tree" aria-label="Description">
      <h3 class="descriptionTitle-tree">description</h3>
      <dl class="templates-tree">
        {variant$.map((variant) => [
          <dt class={variant === hovered?.variant ? "templateVariant-tree isHovered-template" : "templateVariant-tree"}>{variant}</dt>,
          <dd class={variant === hovered?.variant ? "template-tree isHovered-template" : "template-tree"}>{templateLineOf(description, variant)}{standingOf(variant)}</dd>,
          ...(hovered !== undefined && variant === hovered.variant
            ? [<dt class="partsName-tree">this node</dt>, <dd class="parts-tree">{partsLineOf(hovered)}</dd>]
            : [])
        ])}
      </dl>
      {base$.length === 0 ? null : [
        <h3 class="descriptionTitle-tree descriptionPart-tree">bases</h3>,
        <dl class="templates-tree">
          {base$.map((base) => [
            <dt class="templateVariant-tree">{base.base}</dt>,
            <dd class="template-tree">{baseLineOf(description, base)}{standingOf(base.base)}</dd>
          ])}
        </dl>
      ]}
      {axis$.length === 0 ? null : [
        <h3 class="descriptionTitle-tree descriptionPart-tree">axes</h3>,
        <dl class="templates-tree">
          {axis$.map((axis) => [
            <dt class="templateVariant-tree">@{axis.axis}</dt>,
            <dd class="template-tree">{axis.option$.join(" | ")}, unwritten {axis.unwritten.kind === "OPTION" ? axis.unwritten.option : "none"}{standingOf(axis.axis)}</dd>
          ])}
        </dl>
      ]}
      {region$.length === 0 ? null : [
        <h3 class="descriptionTitle-tree descriptionPart-tree">regions</h3>,
        <dl class="templates-tree">
          {region$.map((region) => [
            <dt class="templateVariant-tree">{region.variant}</dt>,
            <dd class="template-tree">opens a region{standingOf(`region ${region.variant}`)}</dd>
          ])}
        </dl>
      ]}
      {declaration$.length === 0 ? null : [
        <h3 class="descriptionTitle-tree descriptionPart-tree">declarations</h3>,
        <dl class="templates-tree">
          {declaration$.map((declaration) => [
            <dt class="templateVariant-tree">{declaration.variant}</dt>,
            <dd class="template-tree">{declarationLineOf(declaration)}{standingOf(`declaration ${declaration.variant} ${declaration.label}`)}</dd>
          ])}
        </dl>
      ]}
      {use$.length === 0 ? null : [
        <h3 class="descriptionTitle-tree descriptionPart-tree">uses</h3>,
        <dl class="templates-tree">
          {use$.map((use) => [
            <dt class="templateVariant-tree">{use.variant}</dt>,
            <dd class="template-tree">uses a name{use.place.kind === "SLOT" ? ` in ${use.place.variant}'s ${use.place.label}` : ""}, looked up in {use.namespace}{standingOf(useNameOf(use))}</dd>
          ])}
        </dl>
      ]}
      {token$.length === 0 ? null : [
        <h3 class="descriptionTitle-tree descriptionPart-tree">tokens</h3>,
        <dl class="templates-tree">
          {token$.map((token) => [
            <dt class="templateVariant-tree">‹{token.kind.toLowerCase()}›</dt>,
            <dd class="template-tree">{token.rule}</dd>
          ])}
        </dl>
      ]}
      {proposed.removed$.length === 0 ? null : [
        <h3 class="descriptionTitle-tree descriptionPart-tree">taken out</h3>,
        <dl class="templates-tree">
          {proposed.removed$.map((name) => [
            <dt class="templateVariant-tree">{name}</dt>,
            <dd class="template-tree">taken out here{description === undefined ? null : <span class="standing-tree"> was {standingLineOf(description, NOTHING_PROPOSED, name)}</span>}</dd>
          ])}
        </dl>
      ]}
    </section>
  )
}

// a declaration's line: its slot and its names' variants; the region it
// declares into; its namespaces
function declarationLineOf(declaration: _Description_Language_["declaration$"][number]): string {
  const INTO: Record<_Description_Language_["declaration$"][number]["into"]["kind"], string> = { OWN: "its own region", NEAREST: "the nearest region", NEAREST_OF: "" }
  const into = declaration.into.kind === "NEAREST_OF" ? `the nearest ${declaration.into.region$.join(" or ")}` : INTO[declaration.into.kind]
  return `declares the ${declaration.name$.join(" or ")} in ${declaration.label}, into ${into}, in ${declaration.namespace$.join(" and ")}`
}

// a base's line: its members; the slots it shares and the axes it takes, if
// any; the base it's on, if any
function baseLineOf(description: _Description_Language_ | undefined, base: _Description_Language_["base$"][number]): string {
  const above = description === undefined ? [] : baseChainOf(description, base.base)
  return [
    `members ${base.member$.join(", ")}`,
    ...(base.label$.length === 0 ? [] : [`shares ${base.label$.join(", ")}`]),
    ...(base.axis$.length === 0 ? [] : [`takes ${base.axis$.map((axis) => `@${axis}`).join(", ")}`]),
    ...(above.length === 0 ? [] : [`on ${above.join(" on ")}`])
  ].join(", ")
}

// a node's parts written as a template's elements are: syntax quoted, a
// token said by its kind, a slot by its label, an attribute by its axis
function partsLineOf(node: _Placed_Node_): string {
  return node.part$.map((part) => part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join("&") : part.kind === "ATTRIBUTE" ? `@${part.axis}` : part.kind === "SYNTAX" ? JSON.stringify(part.token.text) : `‹${part.kind.toLowerCase()}›`).join("  ")
}

// a variant's template, if its language's description has it
function templateOf(description: _Description_Language_ | undefined, variant: string): _Description_Language_["variant$"][number]["template"] | undefined {
  return description?.variant$.find((each) => each.variant === variant)?.template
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
