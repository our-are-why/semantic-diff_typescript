import { useState } from "preact/hooks"
import {
  Snippet_View,
  type _Placed_Snippet_
} from "./Snippet_View.tsx"
import {
  placedOf__Variant,
  type _Drawn_Variant_,
  type _Placed_Part_
} from "./loadCase_Variant.ts"
import { baseChainOf, standingLineOf, NOTHING_PROPOSED } from "./loadCase_Tree.ts"
import { baseLineOf } from "./Tree_View.tsx"
import { notationOf, notationOf__Element, axis$Of__Template, type _Cell_Reading_ } from "./template.ts"
import type { _Hover_View_ } from "./kinds.ts"
import "./styles/Tree_View.css"
import "./styles/Variant_View.css"

export { Variant_View }

// a variant case drawn as its triangle: the snippet, the node's stretch
// outlined and each of its parts in it, a token as dark as its text is
// free, a child dashed; the node's variant and the bases it's under; then a
// column for each element of its template's one reading, in the template's
// order, three rows down it: the element as the description writes it,
// what fills it in the AST, a child's variant, an attribute's option, a
// token itself, and the text of the snippet it covers, an element read no
// times a dash in the two rows under it; and under them the entries it's
// read against, its template, its bases, the axes of its attributes, the rules of
// the tokens it says, the templates of the variants its children are, as
// the AST's row names them, and the names of the entries its sketch takes
// out of the description, with where each stood. Pointing at a column outlines its part in the
// snippet, and at a part in the snippet, lights its column
function Variant_View({
  drawn
}: {
  drawn: _Drawn_Variant_
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const { placed } = placedOf__Variant(drawn)
  const lit = (part: number) => (hover.kind === "DIFF" || hover.kind === "PART") && hover.index === part
  const placed$: Array<_Placed_Snippet_> = [
    { index: placed.part$.length, part: 0, kind: "TREE_NODE", role: "WHOLE", overlay: { pointStart: placed.pointStart, expectedText: [...drawn.snippet].slice(placed.pointStart, placed.pointEnd).join("") } },
    ...placed.part$.map((each, at): _Placed_Snippet_ => ({ index: at, part: 0, kind: boxKindOf(each), role: "WHOLE", overlay: { pointStart: each.pointStart, expectedText: each.text } }))
  ]
  const description = placed.description
  const variant = description?.variant$.find((each) => each.variant === placed.variant)
  const base$ = description === undefined ? [] : baseChainOf(description, placed.variant)
  const axis$ = variant === undefined || description === undefined ? [] : [...axis$Of__Template(variant.template)].flatMap((name) => description.axis$.filter((each) => each.axis === name))
  const token$ = description === undefined ? [] : description.token$.filter((token) => placed.part$.some(({ part }) => part.kind === token.kind))
  const child$ = [...new Set(placed.part$.flatMap(({ part }) => part.kind === "SLOT" || part.kind === "SHARED" ? [part.variant] : part.kind === "ATTRIBUTE" ? [part.option] : []))]
    .filter((name) => name !== placed.variant)
    .map((name) => ({ name, template: description?.variant$.find((each) => each.variant === name)?.template }))
  const column$: Array<{ cell: _Cell_Reading_ | undefined, part: _Placed_Part_ | undefined, at: number | undefined }> = placed.cell$ === undefined
    ? placed.part$.map((part, at) => ({ cell: undefined, part, at }))
    : placed.cell$.map((cell) => cell.kind === "PART" ? { cell, part: placed.part$[cell.part], at: cell.part } : { cell, part: undefined, at: undefined })
  return (
    <div class="container-variant">
      <Snippet_View text={drawn.snippet} placed$={placed$} notched$={[]} hover={hover} setHover={setHover} />
      <div class="head-node">
        <span class="field-node"><span class="name-node">variant</span><span class="variant-node">{placed.variant}</span></span>
        {base$.length === 0 ? null : <span class="field-node"><span class="name-node">base</span><span class="base-node">{base$.join(" on ")}</span></span>}
      </div>
      <div class="scroll-variant">
        <div class="triangle-variant" style={{ gridTemplateColumns: `max-content repeat(${column$.length}, max-content)` }} onMouseLeave={() => setHover({ kind: "NONE" })}>
          <span class="row-variant">description</span>
          {column$.map((column) => <Cell_View column={column} row="DESCRIPTION" lit={column.at !== undefined && lit(column.at)} setHover={setHover} />)}
          <span class="row-variant">AST</span>
          {column$.map((column) => <Cell_View column={column} row="NODE" lit={column.at !== undefined && lit(column.at)} setHover={setHover} />)}
          <span class="row-variant">snippet</span>
          {column$.map((column) => <Cell_View column={column} row="SNIPPET" lit={column.at !== undefined && lit(column.at)} setHover={setHover} />)}
        </div>
      </div>
      <section class="description-tree" aria-label="Description">
        <h3 class="descriptionTitle-tree">description</h3>
        <dl class="templates-tree">
          <dt class="templateVariant-tree">{placed.variant}</dt>
          <dd class="template-tree">{variant === undefined ? "not described" : notationOf(variant.template)}{description === undefined ? null : <span class="standing-tree"> {standingLineOf(description, drawn.proposed, placed.variant)}</span>}</dd>
        </dl>
        {base$.length === 0 || description === undefined ? null : [
          <h3 class="descriptionTitle-tree descriptionPart-tree">bases</h3>,
          <dl class="templates-tree">
            {base$.flatMap((name) => description.base$.filter((each) => each.base === name)).map((base) => [
              <dt class="templateVariant-tree">{base.base}</dt>,
              <dd class="template-tree">{baseLineOf(description, base)}<span class="standing-tree"> {standingLineOf(description, drawn.proposed, base.base)}</span></dd>
            ])}
          </dl>
        ]}
        {axis$.length === 0 ? null : [
          <h3 class="descriptionTitle-tree descriptionPart-tree">axes</h3>,
          <dl class="templates-tree">
            {axis$.map((axis) => [
              <dt class="templateVariant-tree">@{axis.axis}</dt>,
              <dd class="template-tree">{axis.option$.join(" | ")}, unwritten {axis.unwritten.kind === "OPTION" ? axis.unwritten.option : "none"}{description === undefined ? null : <span class="standing-tree"> {standingLineOf(description, drawn.proposed, axis.axis)}</span>}</dd>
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
        {child$.length === 0 ? null : [
          <h3 class="descriptionTitle-tree descriptionPart-tree">children</h3>,
          <dl class="templates-tree">
            {child$.map((child) => [
              <dt class="templateVariant-tree">{child.name}</dt>,
              <dd class="template-tree">{child.template === undefined ? "not described" : notationOf(child.template)}{description === undefined ? null : <span class="standing-tree"> {standingLineOf(description, drawn.proposed, child.name)}</span>}</dd>
            ])}
          </dl>
        ]}
        {drawn.proposed.removed$.length === 0 ? null : [
          <h3 class="descriptionTitle-tree descriptionPart-tree">taken out</h3>,
          <dl class="templates-tree">
            {drawn.proposed.removed$.map((name) => [
              <dt class="templateVariant-tree">{name}</dt>,
              <dd class="template-tree">taken out here{description === undefined ? null : <span class="standing-tree"> was {standingLineOf(description, NOTHING_PROPOSED, name)}</span>}</dd>
            ])}
          </dl>
        ]}
      </section>
    </div>
  )
}

// one cell of the triangle: in the description's row, the element as the
// template writes it; in the AST's, what fills it, a child's variant, an
// attribute's option, a token itself; in the snippet's, the text it covers;
// an element read no times a dash under it; a part read no one way what it
// is and its text with nothing over it
function Cell_View({
  column,
  row,
  lit,
  setHover
}: {
  column: { cell: _Cell_Reading_ | undefined, part: _Placed_Part_ | undefined, at: number | undefined }
  row: "DESCRIPTION" | "NODE" | "SNIPPET"
  lit: boolean
  setHover: (hover: _Hover_View_) => void
}) {
  const shown = row === "DESCRIPTION"
    ? column.cell === undefined ? "—" : notationOf__Element(column.cell.element)
    : column.part === undefined ? "—" : row === "NODE" ? partLineOf(column.part) : column.part.text
  return (
    <span
      class={[`cell-variant`, `is${row === "DESCRIPTION" ? "Description" : row === "NODE" ? "Node" : "Snippet"}-cell`, column.cell?.kind === "ABSENT" ? "isAbsent-cell" : "", lit ? "isHovered-cell" : ""].filter((name) => name !== "").join(" ")}
      onMouseEnter={() => setHover(column.at === undefined ? { kind: "NONE" } : { kind: "DIFF", index: column.at })}
    >
      {shown}
    </span>
  )
}

// what fills an element in the AST: a child's variant, an attribute's
// option, a token itself, its text
function partLineOf(placed: _Placed_Part_): string {
  const part = placed.part
  if (part.kind === "SLOT" || part.kind === "SHARED") return part.variant
  if (part.kind === "ATTRIBUTE") return part.option
  return placed.text
}

// how a part's box is drawn in the snippet: a token as dark as its text is
// free, a syntax token's as it's said, a reference bounded, a name, a
// literal or a word open; a child dashed
function boxKindOf(placed: _Placed_Part_): string {
  const part = placed.part
  if (part.kind === "SLOT" || part.kind === "SHARED" || part.kind === "ATTRIBUTE") return "TREE_CHILD"
  return `TREE_TOKEN_${part.kind === "SYNTAX" ? part.freedom : part.kind === "REFERENCE" ? "BOUNDED" : "OPEN"}`
}
