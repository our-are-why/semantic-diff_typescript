import {
  overlay$Of__Diff,
  notch$Of__Diff
} from "./loadCase_SemanticDiff.ts"
import { shownText, drawnKindOf, variantChangeLineOf, type _Hover_View_, type _Look_Diff_ } from "./kinds.ts"
import type { _Diff_Case_ } from "../../../diff/Case_SemanticDiff.ts"
import "./styles/Diffs_View.css"

export { Diffs_View }

// each diff, its kind, in the colour of its look, and what its look says
// of it, a variant changed or which variant change it drove; and the text of
// each of its overlays on its side, cores among them; pointing at a diff
// lights its boxes in the snippets
function Diffs_View({
  diff$,
  look$ = [],
  hover,
  setHover
}: {
  diff$: Array<_Diff_Case_>
  look$?: Array<_Look_Diff_>
  hover: _Hover_View_
  setHover: (hover: _Hover_View_) => void
}) {
  return (
    <ol class="container-diffs">
      {diff$.map((diff, index) => (
        <li
          class={hover.kind !== "NONE" && hover.index === index ? "diff-diffs isHovered-diffs" : "diff-diffs"}
          tabIndex={0}
          onMouseEnter={() => setHover({ kind: "DIFF", index })}
          onMouseLeave={() => setHover({ kind: "NONE" })}
          onFocus={() => setHover({ kind: "DIFF", index })}
          onBlur={() => setHover({ kind: "NONE" })}
        >
          <span class="kind-diffs">
            <span class="label kind-label" data-kind={drawnKindOf(look$[index], diff.kind)}>{diff.kind}</span>
            {lookLineOf(look$[index]) === "" ? null : <span class="look-diffs" data-kind={drawnKindOf(look$[index], diff.kind)}>{lookLineOf(look$[index])}</span>}
          </span>
          <dl class="overlays-diffs">
            {overlay$Of__Diff(diff).map(({ side, role, overlay }) => [
              <dt class="side-diffs">{side === "ORIGINAL" ? "original" : "proposal"}{role === "CORE" ? " core" : ""} at {overlay.pointStart}</dt>,
              <dd class="text-diffs">{shownText(overlay.expectedText)}</dd>
            ])}
            {notch$Of__Diff(diff).map(({ side, notch }) => [
              <dt class="side-diffs">{side === "ORIGINAL" ? "original" : "proposal"} notch at {notch.point}</dt>,
              <dd class="text-diffs">{notch.kind === "BOUNDARY" ? "between lines" : "in a line"}</dd>
            ])}
          </dl>
        </li>
      ))}
    </ol>
  )
}

// what a diff's look says of it: a variant changed, on the base its nodes
// share or none, or the variant change it drove, by its number; a change of
// its own nothing
function lookLineOf(look: _Look_Diff_ | undefined): string {
  return look?.kind === "VARIANT_CHANGE" ? variantChangeLineOf(look.shared) : look?.kind === "DRIVER" ? `drives #${look.of + 1}` : ""
}
