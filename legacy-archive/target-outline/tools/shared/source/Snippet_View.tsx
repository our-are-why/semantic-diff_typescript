import type { ComponentChildren } from "preact"
import type {
  _Overlay_Diff_,
  _Notch_Diff_
} from "../../../diff/Case_SemanticDiff.ts"
import {
  overlay$Of__Diff,
  notch$Of__Diff,
  type _Drawn_Snippet_,
  type _Role_Overlay_,
  type _Side_Overlay_
} from "./loadCase_SemanticDiff.ts"
import { drawnKindOf, type _Hover_View_, type _Look_Diff_ } from "./kinds.ts"
import "./styles/Snippet_View.css"

export {
  Pair_Snippet,
  Snippet_View,
  type _Placed_Snippet_,
  type _Notched_Snippet_
}

// a box on this side, with what it's from: for a diff's overlay, its index
// among the case's diffs, which part of the diff it is, as the parser places
// it, and its kind; for a tree's node, its index in the tree, and a kind
// saying how it's drawn
interface _Placed_Snippet_ {
  index: number
  part: number
  kind: string
  role: _Role_Overlay_
  // a word before its text, on its first line: none unless given
  tag?: string
  overlay: _Overlay_Diff_
}

// a notch on this side, with the diff it's from: its index and its kind
interface _Notched_Snippet_ {
  index: number
  kind: string
  notch: _Notch_Diff_
}

interface _Box_Snippet_ {
  placed: _Placed_Snippet_
  from: number
  to: number
  child$: Array<_Box_Snippet_>
}

// a case's two snippets, the original over the proposal, each with its
// overlays drawn, each diff as its look has it, its own kind where it has
// none; pointing at a box lights its counterpart
function Pair_Snippet({
  case_SemanticDiff,
  look$ = [],
  hover,
  setHover
}: {
  case_SemanticDiff: _Drawn_Snippet_
  look$?: Array<_Look_Diff_>
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  return (
    <div class="pair-snippet">
      <section class="pane-snippet" aria-label="Original">
        <h2 class="paneTitle-snippet">Original</h2>
        <Snippet_View text={case_SemanticDiff.snippet_original} placed$={placed$Of({ case_SemanticDiff, look$, side: "ORIGINAL" })} notched$={notched$Of({ case_SemanticDiff, look$, side: "ORIGINAL" })} hover={hover} setHover={setHover} />
      </section>
      <section class="pane-snippet" aria-label="Proposal">
        <h2 class="paneTitle-snippet">Proposal</h2>
        <Snippet_View text={case_SemanticDiff.snippet_proposal} placed$={placed$Of({ case_SemanticDiff, look$, side: "PROPOSAL" })} notched$={notched$Of({ case_SemanticDiff, look$, side: "PROPOSAL" })} hover={hover} setHover={setHover} />
      </section>
    </div>
  )
}

// the overlays on one side, each with its diff's index and the kind it's
// drawn as, and its part; a variant change's cores not, being the same
function placed$Of({
  case_SemanticDiff,
  look$,
  side
}: {
  case_SemanticDiff: _Drawn_Snippet_
  look$: Array<_Look_Diff_>
  side: _Side_Overlay_
}): Array<_Placed_Snippet_> {
  return case_SemanticDiff.diff$_target.flatMap((diff, index) =>
    overlay$Of__Diff(diff).flatMap((placed) =>
      placed.side === side && !(placed.role === "CORE" && look$[index]?.kind === "VARIANT_CHANGE")
        ? [{ index, part: placed.part, kind: drawnKindOf(look$[index], diff.kind, placed.role), role: placed.role, overlay: placed.overlay }]
        : []
    )
  )
}

// the notches on one side, each with its diff's index and the kind it's
// drawn as
function notched$Of({
  case_SemanticDiff,
  look$,
  side
}: {
  case_SemanticDiff: _Drawn_Snippet_
  look$: Array<_Look_Diff_>
  side: _Side_Overlay_
}): Array<_Notched_Snippet_> {
  return case_SemanticDiff.diff$_target.flatMap((diff, index) =>
    notch$Of__Diff(diff).flatMap((placed) => placed.side === side ? [{ index, kind: drawnKindOf(look$[index], diff.kind, diff.kind === "NODE_REPLACE" ? "DRIVER" : "WHOLE"), notch: placed.notch }] : [])
  )
}

// a snippet with each overlay drawn as a box round the text it covers, a box
// inside another where its overlay lies inside the other's. Each line is a
// row of its own, its number beside it, and a long line wraps in its row; a
// box over more than one line is drawn a piece in each. An overlay that
// doesn't fit the snippet, or lies partly over another, isn't drawn: the
// case's problems name it. A notch, where a removal's text went, is a
// wedge that takes no room: a point's over the row, its tip down on the
// point; a boundary's in the gutter, on the line between two rows, its tip
// toward the text.
function Snippet_View({
  text,
  placed$,
  notched$,
  hover,
  setHover
}: {
  text: string
  placed$: Array<_Placed_Snippet_>
  notched$: Array<_Notched_Snippet_>
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  const point$ = [...text]
  const box$ = boxesOf({ point$, placed$ })
  const row$ = rowsOf(point$)
  const fitting$ = notched$.filter(({ notch }) => notch.point <= point$.length)
  const notchMark = (notched: _Notched_Snippet_, at: "POINT" | "BEFORE" | "AFTER") => (
    <span
      class={hover.kind !== "NONE" && hover.index === notched.index ? "notch-snippet isHovered-notch" : "notch-snippet"}
      data-at={at}
      data-kind={notched.kind}
      aria-hidden="true"
      onMouseEnter={() => setHover({ kind: "DIFF", index: notched.index })}
      onMouseLeave={() => setHover({ kind: "NONE" })}
    />
  )
  // text, a line end in it a mark inside a box, so a box that takes a line
  // end shows it, and nothing outside one: the row ends the line
  const pieceOf = (from: number, to: number, isInBox: boolean): Array<ComponentChildren> =>
    point$.slice(from, to).join("").split("\n").flatMap((piece, index) =>
      index === 0 ? [piece] : isInBox ? [<span class="lineEnd-snippet" aria-hidden="true">¬</span>, piece] : [piece]
    )
  // the text between from and to, and a point's notch where it falls in it,
  // or right after it, at the snippet's very end
  const textOf = (from: number, to: number, isInBox: boolean): Array<ComponentChildren> => {
    const part$: Array<ComponentChildren> = []
    let at = from
    const inside$ = fitting$
      .filter(({ notch }) => notch.kind === "POINT" && ((notch.point >= from && notch.point < to) || (notch.point === to && to === point$.length)))
      .sort((a, b) => a.notch.point - b.notch.point)
    for (const notched of inside$) {
      if (notched.notch.point > at) part$.push(...pieceOf(at, notched.notch.point, isInBox))
      part$.push(notchMark(notched, "POINT"))
      at = notched.notch.point
    }
    if (at < to) part$.push(...pieceOf(at, to, isInBox))
    return part$
  }
  // what lies between from and to, each box cut to it
  const draw = (from: number, to: number, child$: Array<_Box_Snippet_>, isInBox: boolean): Array<ComponentChildren> => {
    const part$: Array<ComponentChildren> = []
    let at = from
    for (const box of child$) {
      if (box.to <= from || box.from >= to) continue
      const start = Math.max(box.from, from)
      const end = Math.min(box.to, to)
      if (start > at) part$.push(...textOf(at, start, isInBox))
      const isHovered = (hover.kind === "DIFF" && hover.index === box.placed.index)
        || (hover.kind === "PART" && hover.index === box.placed.index && hover.part === box.placed.part)
      part$.push(
        <span
          class={[
            "box-snippet",
            box.placed.role === "CORE" || box.placed.role === "MOVED" ? "isCore-box" : "",
            box.child$.some((child) => child.from === box.from && child.to === box.to) ? "holdsSame-box" : "",
            isHovered ? "isHovered-box" : ""
          ].filter((name) => name !== "").join(" ")}
          data-kind={box.placed.kind}
          data-tag={start === box.from && box.placed.tag !== "" ? box.placed.tag : undefined}
          onMouseEnter={() => setHover({ kind: "PART", index: box.placed.index, part: box.placed.part })}
          onMouseLeave={() => setHover({ kind: "NONE" })}
        >
          {draw(start, end, box.child$, true)}
        </span>
      )
      at = end
    }
    if (at < to) part$.push(...textOf(at, to, isInBox))
    return part$
  }
  return (
    <div class="container-snippet" style={{ "--digitCount": String(String(row$.length).length) }}>
      {row$.map((row, index) => (
        <div class="row-snippet">
          <span class="number-snippet" aria-hidden="true">
            {index + 1}
            {fitting$.filter(({ notch }) => notch.kind === "BOUNDARY" && notch.point === row.from).map((notched) => notchMark(notched, "BEFORE"))}
            {index === row$.length - 1 && row.to === point$.length && point$.at(-1) === "\n"
              ? fitting$.filter(({ notch }) => notch.kind === "BOUNDARY" && notch.point === point$.length).map((notched) => notchMark(notched, "AFTER"))
              : null}
          </span>
          <span class="text-snippet">{draw(row.from, row.to, box$, false)}</span>
        </div>
      ))}
    </div>
  )
}

// each line's points, its line end with it; no row for the nothing after a
// last line end
function rowsOf(point$: Array<string>): Array<{ from: number, to: number }> {
  const row$: Array<{ from: number, to: number }> = []
  let from = 0
  point$.forEach((point, index) => {
    if (point !== "\n") return
    row$.push({ from, to: index + 1 })
    from = index + 1
  })
  if (from < point$.length || row$.length === 0) row$.push({ from, to: point$.length })
  return row$
}

function boxesOf({
  point$,
  placed$
}: {
  point$: Array<string>
  placed$: Array<_Placed_Snippet_>
}): Array<_Box_Snippet_> {
  const fitting$ = placed$
    .map((placed) => ({ placed, from: placed.overlay.pointStart, to: placed.overlay.pointStart + [...placed.overlay.expectedText].length }))
    .filter(({ placed, from, to }) => to <= point$.length && point$.slice(from, to).join("") === placed.overlay.expectedText)
    .sort((a, b) => a.from - b.from || b.to - a.to)
  const root$: Array<_Box_Snippet_> = []
  const open$: Array<_Box_Snippet_> = []
  for (const fitting of fitting$) {
    let isPartly = false
    while (open$.length > 0) {
      const open = open$.at(-1)!
      if (fitting.from >= open.from && fitting.to <= open.to) break
      if (fitting.from < open.to) {
        isPartly = true
        break
      }
      open$.pop()
    }
    if (isPartly) continue
    const box: _Box_Snippet_ = { ...fitting, child$: [] }
    const parent = open$.at(-1)
    if (parent === undefined) root$.push(box)
    else parent.child$.push(box)
    open$.push(box)
  }
  return root$
}
