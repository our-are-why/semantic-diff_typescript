import {
  overlay$Of__Diff,
  notch$Of__Diff
} from "./loadCase_SemanticDiff.ts"
import { nameOf__Kind, shownText, type _Hover_View_ } from "./kinds.ts"
import type { _Diff_Case_ } from "../../../Case_SemanticDiff.ts"
import "./styles/Diffs_View.css"

export { Diffs_View }

// each diff, its kind, and the text of each of its overlays on its side,
// cores among them; pointing at a diff lights its boxes in the snippets
function Diffs_View({
  diff$,
  hover,
  setHover
}: {
  diff$: Array<_Diff_Case_>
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
          <span class="label kind-label" data-kind={nameOf__Kind(diff.kind)}>{nameOf__Kind(diff.kind)}</span>
          <dl class="overlays-diffs">
            {overlay$Of__Diff(diff).map(({ side, role, overlay }) => [
              <dt class="side-diffs">{side === "ORIGINAL" ? "original" : "proposal"}{role === "CORE" ? " core" : ""} at {overlay.pointStart}</dt>,
              <dd class="text-diffs">{shownText(overlay.expectedText)}</dd>
            ])}
            {notch$Of__Diff(diff).map(({ side, notch }) => [
              <dt class="side-diffs">{side === "ORIGINAL" ? "original" : "proposal"} notch at {notch.point}</dt>,
              <dd class="text-diffs">{notch.kind === 1 ? "between lines" : "in a line"}</dd>
            ])}
          </dl>
        </li>
      ))}
    </ol>
  )
}
