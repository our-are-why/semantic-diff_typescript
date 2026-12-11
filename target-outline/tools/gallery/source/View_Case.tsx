import { useState } from "preact/hooks"
import type { _Loaded_Case_ } from "../../shared/source/loadCase_SemanticDiff.ts"
import { nameOf__Kind, kind$Of__Loaded, type _Hover_View_ } from "../../shared/source/kinds.ts"
import { Pair_Snippet } from "../../shared/source/Snippet_View.tsx"
import { Diffs_View } from "../../shared/source/Diffs_View.tsx"
import "./styles/View_Case.css"

export { View_Case }

function View_Case({
  loaded
}: {
  loaded: _Loaded_Case_
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const back = <a class="back-view" href="#">← all cases</a>

  if (loaded.kind === "UNPARSED") {
    return (
      <main class="container-view">
        {back}
        <h1 class="title-view">{loaded.id}</h1>
        <Problems_View problem$={loaded.problem$} />
        <Raw_View text={loaded.text} />
      </main>
    )
  }

  const case_SemanticDiff = loaded.case_SemanticDiff

  return (
    <main class="container-view">
      {back}
      <h1 class="title-view">{case_SemanticDiff.title}</h1>
      <p class="description-view">{case_SemanticDiff.description}</p>
      <div class="labels-view">
        <span class="label">{case_SemanticDiff.language}</span>
        {kind$Of__Loaded(loaded).map((kind) => <span class="label kind-label" data-kind={nameOf__Kind(kind)}>{nameOf__Kind(kind)}</span>)}
        <span class="label id-label">{loaded.id}</span>
      </div>
      <Problems_View problem$={loaded.problem$} />
      <Pair_Snippet case_SemanticDiff={case_SemanticDiff} hover={hover} setHover={setHover} />
      <section class="section-view" aria-label="Diffs">
        <h2 class="sectionTitle-view">Diffs</h2>
        <Diffs_View diff$={case_SemanticDiff.diff$_target} hover={hover} setHover={setHover} />
      </section>
      {case_SemanticDiff.note$.length > 0
        ? (
          <section class="section-view" aria-label="Notes">
            <h2 class="sectionTitle-view">Notes</h2>
            <ul class="notes-view">
              {case_SemanticDiff.note$.map((note) => <li class="note-view">{note}</li>)}
            </ul>
          </section>
        )
        : null}
      <Raw_View text={loaded.text} />
    </main>
  )
}

function Problems_View({
  problem$
}: {
  problem$: Array<string>
}) {
  if (problem$.length === 0) return null
  return (
    <section class="problems-view" aria-label="Problems">
      <h2 class="sectionTitle-view">Problems</h2>
      <ul class="problemList-view">
        {problem$.map((problem) => <li>{problem}</li>)}
      </ul>
    </section>
  )
}

function Raw_View({
  text
}: {
  text: string
}) {
  return (
    <details class="raw-view">
      <summary class="rawSummary-view">The case's JSON</summary>
      <pre class="rawText-view">{text}</pre>
    </details>
  )
}
