import { useState } from "preact/hooks"
import type { _Loaded_Case_ } from "../../shared/source/loadCase_SemanticDiff.ts"
import { nameOf__Kind, kind$Of__Loaded, type _Hover_View_ } from "../../shared/source/kinds.ts"
import { Pair_Snippet } from "../../shared/source/Snippet_View.tsx"
import { Diffs_View } from "../../shared/source/Diffs_View.tsx"
import "./styles/Card_Case.css"

export { Card_Case }

function Card_Case({
  loaded
}: {
  loaded: _Loaded_Case_
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const href = `#${encodeURIComponent(loaded.id)}`
  if (loaded.kind === "UNPARSED") {
    return (
      <article class="container-card isBroken-card">
        <a class="title-card" href={href}>{loaded.id}</a>
        <p class="description-card">Doesn't parse.</p>
        <div class="labels-card">
          <span class="label problem-label">{loaded.problem$.length} problems</span>
        </div>
      </article>
    )
  }
  const case_SemanticDiff = loaded.case_SemanticDiff
  return (
    <article class={loaded.problem$.length > 0 ? "container-card isBroken-card" : "container-card"}>
      <a class="title-card" href={href}>{case_SemanticDiff.title}</a>
      <p class="description-card">{case_SemanticDiff.description}</p>
      <div class="labels-card">
        <span class="label">{case_SemanticDiff.language}</span>
        {kind$Of__Loaded(loaded).map((kind) => <span class="label kind-label" data-kind={nameOf__Kind(kind)}>{nameOf__Kind(kind)}</span>)}
        {loaded.problem$.length > 0 ? <span class="label problem-label">{loaded.problem$.length} problems</span> : null}
      </div>
      <div class="snippets-card">
        <Pair_Snippet case_SemanticDiff={case_SemanticDiff} hover={hover} setHover={setHover} />
      </div>
      <details class="diffs-card">
        <summary class="diffsSummary-card">
          {case_SemanticDiff.diff$_target.length} {case_SemanticDiff.diff$_target.length === 1 ? "diff" : "diffs"}
        </summary>
        <Diffs_View diff$={case_SemanticDiff.diff$_target} hover={hover} setHover={setHover} />
      </details>
    </article>
  )
}
