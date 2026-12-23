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
import "./styles/Card_Case.css"

export { Card_Case }

// a settled case on a card: its title, its labels, and its drawing, a diff's
// two snippets with its diffs folded under them, or a tree's snippet with
// its outline folded under it
function Card_Case({
  case_Target,
  href
}: {
  case_Target: _Case_Target_
  href: string
}) {
  const loaded = case_Target.loaded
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
  return case_Target.kind === "DIFF" && case_Target.loaded.kind === "PARSED"
    ? <Diff_Card loaded={case_Target.loaded} href={href} />
    : case_Target.kind === "TREE" && case_Target.loaded.kind === "PARSED"
      ? <Tree_Card loaded={case_Target.loaded} href={href} />
      : case_Target.kind === "TREE_DIFF" && case_Target.loaded.kind === "PARSED"
        ? <TreeDiff_Card loaded={case_Target.loaded} href={href} />
        : case_Target.kind === "VARIANT" && case_Target.loaded.kind === "PARSED"
          ? <Variant_Card loaded={case_Target.loaded} href={href} />
          : case_Target.kind === "ORIENTATION" && case_Target.loaded.kind === "PARSED"
            ? <Orientation_Card loaded={case_Target.loaded} href={href} />
            : null
}

function Orientation_Card({
  loaded,
  href
}: {
  loaded: Extract<Extract<_Case_Target_, { kind: "ORIENTATION" }>["loaded"], { kind: "PARSED" }>
  href: string
}) {
  const { title, description, language } = loaded.case_Orientation
  return (
    <article class={loaded.problem$.length > 0 ? "container-card isBroken-card" : "container-card"}>
      <a class="title-card" href={href}>{title}</a>
      <p class="description-card">{description}</p>
      <div class="labels-card">
        <span class="label">{language}</span>
        {loaded.problem$.length > 0 ? <span class="label problem-label">{loaded.problem$.length} problems</span> : null}
      </div>
      <div class="snippets-card">
        <Orientation_View drawn={loaded.case_Orientation} />
      </div>
    </article>
  )
}

function Diff_Card({
  loaded,
  href
}: {
  loaded: Extract<Extract<_Case_Target_, { kind: "DIFF" }>["loaded"], { kind: "PARSED" }>
  href: string
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const case_SemanticDiff = loaded.case_SemanticDiff
  return (
    <article class={loaded.problem$.length > 0 ? "container-card isBroken-card" : "container-card"}>
      <a class="title-card" href={href}>{case_SemanticDiff.title}</a>
      <p class="description-card">{case_SemanticDiff.description}</p>
      <div class="labels-card">
        <span class="label">{case_SemanticDiff.language}</span>
        {kind$Of__Loaded(loaded).map((kind) => <span class="label kind-label" data-kind={kind}>{kind}</span>)}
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

function Tree_Card({
  loaded,
  href
}: {
  loaded: Extract<Extract<_Case_Target_, { kind: "TREE" }>["loaded"], { kind: "PARSED" }>
  href: string
}) {
  const case_Tree = loaded.case_Tree
  return (
    <article class={loaded.problem$.length > 0 ? "container-card isBroken-card" : "container-card"}>
      <a class="title-card" href={href}>{case_Tree.title}</a>
      <p class="description-card">{case_Tree.description}</p>
      <div class="labels-card">
        <span class="label">{case_Tree.language}</span>
        {loaded.problem$.length > 0 ? <span class="label problem-label">{loaded.problem$.length} problems</span> : null}
      </div>
      <div class="snippets-card">
        <Tree_View drawn={{ ...case_Tree, proposed: NOTHING_PROPOSED }} outline="FOLDED" />
      </div>
    </article>
  )
}

function Variant_Card({
  loaded,
  href
}: {
  loaded: Extract<Extract<_Case_Target_, { kind: "VARIANT" }>["loaded"], { kind: "PARSED" }>
  href: string
}) {
  const case_Variant = loaded.case_Variant
  return (
    <article class={loaded.problem$.length > 0 ? "container-card isBroken-card" : "container-card"}>
      <a class="title-card" href={href}>{case_Variant.title}</a>
      <p class="description-card">{case_Variant.description}</p>
      <div class="labels-card">
        <span class="label">{case_Variant.language}</span>
        <span class="label">{case_Variant.node.variant}</span>
        {loaded.problem$.length > 0 ? <span class="label problem-label">{loaded.problem$.length} problems</span> : null}
      </div>
      <div class="snippets-card">
        <Variant_View drawn={{ ...case_Variant, proposed: NOTHING_PROPOSED }} />
      </div>
    </article>
  )
}

function TreeDiff_Card({
  loaded,
  href
}: {
  loaded: Extract<Extract<_Case_Target_, { kind: "TREE_DIFF" }>["loaded"], { kind: "PARSED" }>
  href: string
}) {
  const case_TreeDiff = loaded.case_TreeDiff
  return (
    <article class={loaded.problem$.length > 0 ? "container-card isBroken-card" : "container-card"}>
      <a class="title-card" href={href}>{case_TreeDiff.title}</a>
      <p class="description-card">{case_TreeDiff.description}</p>
      <div class="labels-card">
        <span class="label">{case_TreeDiff.language}</span>
        {loaded.problem$.length > 0 ? <span class="label problem-label">{loaded.problem$.length} problems</span> : null}
      </div>
      <div class="snippets-card">
        <TreeDiff_View drawn={{ ...case_TreeDiff, proposed: NOTHING_PROPOSED }} outline="FOLDED" />
      </div>
    </article>
  )
}
