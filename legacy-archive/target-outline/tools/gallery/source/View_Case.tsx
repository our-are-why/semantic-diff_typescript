import { useState } from "preact/hooks"
import { kind$Of__Loaded, type _Hover_View_ } from "../../shared/source/kinds.ts"
import { Pair_Snippet } from "../../shared/source/Snippet_View.tsx"
import { Orientation_View } from "../../shared/source/Orientation_View.tsx"
import { Diffs_View } from "../../shared/source/Diffs_View.tsx"
import { Tree_View } from "../../shared/source/Tree_View.tsx"
import { TreeDiff_View } from "../../shared/source/TreeDiff_View.tsx"
import { Variant_View } from "../../shared/source/Variant_View.tsx"
import type { _Case_Target_ } from "../../shared/source/drawn.ts"
import { NOTHING_PROPOSED } from "../../shared/source/loadCase_Tree.ts"
import "./styles/View_Case.css"

export { View_Case }

// a settled case on a page of its own: a diff's, its snippets and its diffs;
// a tree's, its snippet and its outline; its notes, and its JSON
function View_Case({
  case_Target
}: {
  case_Target: _Case_Target_
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const back = <a class="back-view" href="#">← all cases</a>
  const loaded = case_Target.loaded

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

  if (case_Target.kind === "TREE" && case_Target.loaded.kind === "PARSED") {
    const tree = case_Target.loaded
    return (
      <main class="container-view">
        {back}
        <h1 class="title-view">{tree.case_Tree.title}</h1>
        <p class="description-view">{tree.case_Tree.description}</p>
        <div class="labels-view">
          <span class="label">{tree.case_Tree.language}</span>
          <span class="label id-label">{tree.id}</span>
        </div>
        <Problems_View problem$={tree.problem$} />
        <section class="section-view" aria-label="Tree">
          <Tree_View drawn={{ ...tree.case_Tree, proposed: NOTHING_PROPOSED }} />
        </section>
        <Notes_View note$={tree.case_Tree.note$} />
        <Raw_View text={tree.text} />
      </main>
    )
  }
  if (case_Target.kind === "TREE_DIFF" && case_Target.loaded.kind === "PARSED") {
    const treeDiff = case_Target.loaded
    return (
      <main class="container-view">
        {back}
        <h1 class="title-view">{treeDiff.case_TreeDiff.title}</h1>
        <p class="description-view">{treeDiff.case_TreeDiff.description}</p>
        <div class="labels-view">
          <span class="label">{treeDiff.case_TreeDiff.language}</span>
          <span class="label id-label">{treeDiff.id}</span>
        </div>
        <Problems_View problem$={treeDiff.problem$} />
        <section class="section-view" aria-label="Tree diff">
          <TreeDiff_View drawn={{ ...treeDiff.case_TreeDiff, proposed: NOTHING_PROPOSED }} />
        </section>
        <Notes_View note$={treeDiff.case_TreeDiff.note$} />
        <Raw_View text={treeDiff.text} />
      </main>
    )
  }
  if (case_Target.kind === "VARIANT" && case_Target.loaded.kind === "PARSED") {
    const variant = case_Target.loaded
    return (
      <main class="container-view">
        {back}
        <h1 class="title-view">{variant.case_Variant.title}</h1>
        <p class="description-view">{variant.case_Variant.description}</p>
        <div class="labels-view">
          <span class="label">{variant.case_Variant.language}</span>
          <span class="label id-label">{variant.id}</span>
        </div>
        <Problems_View problem$={variant.problem$} />
        <section class="section-view" aria-label="Variant">
          <Variant_View drawn={{ ...variant.case_Variant, proposed: NOTHING_PROPOSED }} />
        </section>
        <Notes_View note$={variant.case_Variant.note$} />
        <Raw_View text={variant.text} />
      </main>
    )
  }
  if (case_Target.kind === "ORIENTATION" && case_Target.loaded.kind === "PARSED") {
    const orientation = case_Target.loaded
    return (
      <main class="container-view">
        {back}
        <h1 class="title-view">{orientation.case_Orientation.title}</h1>
        <p class="description-view">{orientation.case_Orientation.description}</p>
        <div class="labels-view">
          <span class="label">{orientation.case_Orientation.language}</span>
          <span class="label id-label">{orientation.id}</span>
        </div>
        <Problems_View problem$={orientation.problem$} />
        <section class="section-view" aria-label="Orientation">
          <Orientation_View drawn={orientation.case_Orientation} />
        </section>
        <Notes_View note$={orientation.case_Orientation.note$} />
        <Raw_View text={orientation.text} />
      </main>
    )
  }
  if (case_Target.kind !== "DIFF" || case_Target.loaded.kind !== "PARSED") return null
  const diff = case_Target.loaded
  const case_SemanticDiff = diff.case_SemanticDiff

  return (
    <main class="container-view">
      {back}
      <h1 class="title-view">{case_SemanticDiff.title}</h1>
      <p class="description-view">{case_SemanticDiff.description}</p>
      <div class="labels-view">
        <span class="label">{case_SemanticDiff.language}</span>
        {kind$Of__Loaded(diff).map((kind) => <span class="label kind-label" data-kind={kind}>{kind}</span>)}
        <span class="label id-label">{diff.id}</span>
      </div>
      <Problems_View problem$={diff.problem$} />
      <Pair_Snippet case_SemanticDiff={case_SemanticDiff} hover={hover} setHover={setHover} />
      <section class="section-view" aria-label="Diffs">
        <h2 class="sectionTitle-view">Diffs</h2>
        <Diffs_View diff$={case_SemanticDiff.diff$_target} hover={hover} setHover={setHover} />
      </section>
      <Notes_View note$={case_SemanticDiff.note$} />
      <Raw_View text={diff.text} />
    </main>
  )
}

function Notes_View({
  note$
}: {
  note$: Array<string>
}) {
  if (note$.length === 0) return null
  return (
    <section class="section-view" aria-label="Notes">
      <h2 class="sectionTitle-view">Notes</h2>
      <ul class="notes-view">
        {note$.map((note) => <li class="note-view">{note}</li>)}
      </ul>
    </section>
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
