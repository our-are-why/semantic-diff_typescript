import { useEffect, useState } from "preact/hooks"
import {
  loadCase_SemanticDiff,
  type _Kind_Diff_,
  type _Loaded_Case_
} from "../../shared/source/loadCase_SemanticDiff.ts"
import type { _Language_Case_ } from "../../../diff/Case_SemanticDiff.ts"
import { KIND$, kind$Of__Loaded } from "../../shared/source/kinds.ts"
import { Card_Case } from "./Card_Case.tsx"
import { Filters_Gallery } from "./Filters_Gallery.tsx"
import { View_Case } from "./View_Case.tsx"
import { TARGET$, type _Target_ } from "../../shared/source/targets.ts"
import "./styles/Gallery.css"

export {
  Gallery,
  type _Shown_Case_
}

// a settled case, read, and the target it's in
interface _Shown_Case_ {
  target: _Target_
  loaded: _Loaded_Case_
}

const CASE_COUNT__PAGE = 10

type _State_Gallery_ =
  | { kind: "LOADING" }
  | { kind: "FAILED", message: string }
  | { kind: "LOADED", shown$: Array<_Shown_Case_> }

function Gallery() {
  const [state, setState] = useState<_State_Gallery_>({ kind: "LOADING" })
  const [id_shown, setId_shown] = useState(idOf__Hash())
  const [query, setQuery] = useState("")
  const [target$_selected, setTarget$_selected] = useState<Array<string>>([])
  const [kind$_selected, setKind$_selected] = useState<Array<_Kind_Diff_>>([])
  const [language$_selected, setLanguage$_selected] = useState<Array<_Language_Case_>>([])
  const [page, setPage] = useState(0)

  useEffect(() => {
    fetch("./cases.json")
      .then((response) => response.json() as Promise<{ target$: Array<{ id: string, case$: Array<{ id: string, text: string }> }> }>)
      .then((data) => setState({
        kind: "LOADED",
        shown$: TARGET$.flatMap((target) => ordered((data.target$.find((each) => each.id === target.id)?.case$ ?? []).map(loadCase_SemanticDiff)).map((loaded) => ({ target, loaded })))
      }))
      .catch((error) => setState({ kind: "FAILED", message: String(error) }))
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      setId_shown(idOf__Hash())
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  if (state.kind === "LOADING") return <main class="container-gallery"><p class="status-gallery">Loading the cases…</p></main>
  if (state.kind === "FAILED") return <main class="container-gallery"><p class="status-gallery">The cases didn't load: {state.message}</p></main>

  const one = state.shown$.find((shown) => hrefOf__Shown(shown) === `#${id_shown}`)
  if (one !== undefined) return <View_Case loaded={one.loaded} />

  const shown$ = state.shown$.filter((shown) => matches({ shown, query, target$_selected, kind$_selected, language$_selected }))
  const page_count = Math.max(1, Math.ceil(shown$.length / CASE_COUNT__PAGE))
  const page_shown = Math.min(page, page_count - 1)
  const onPage$ = shown$.slice(page_shown * CASE_COUNT__PAGE, (page_shown + 1) * CASE_COUNT__PAGE)
  const goTo = (page_next: number) => {
    setPage(page_next)
    window.scrollTo(0, 0)
  }

  return (
    <main class="container-gallery">
      <Filters_Gallery
        query={query}
        setQuery={(query_next) => {
          setQuery(query_next)
          setPage(0)
        }}
        target$_selected={target$_selected}
        toggleTarget={(id) => {
          setTarget$_selected(toggled(target$_selected, id))
          setPage(0)
        }}
        kind$_selected={kind$_selected}
        toggleKind={(kind) => {
          setKind$_selected(toggled(kind$_selected, kind))
          setPage(0)
        }}
        language$_selected={language$_selected}
        toggleLanguage={(language) => {
          setLanguage$_selected(toggled(language$_selected, language))
          setPage(0)
        }}
        clear={() => {
          setQuery("")
          setTarget$_selected([])
          setKind$_selected([])
          setLanguage$_selected([])
          setPage(0)
        }}
      />
      <section class="cards-gallery" aria-label="Cases">
        {state.shown$.length === 0 ? <p class="status-gallery">No settled cases yet.</p> : shown$.length === 0 ? <p class="status-gallery">No case matches.</p> : onPage$.map((shown) => <Card_Case key={hrefOf__Shown(shown)} loaded={shown.loaded} href={hrefOf__Shown(shown)} />)}
      </section>
      {page_count > 1
        ? (
          <nav class="pages-gallery" aria-label="Pages">
            <button type="button" class="pageButton-gallery" disabled={page_shown === 0} onClick={() => goTo(page_shown - 1)}>← previous</button>
            <span class="pageNumber-gallery">{page_shown + 1} of {page_count}</span>
            <button type="button" class="pageButton-gallery" disabled={page_shown === page_count - 1} onClick={() => goTo(page_shown + 1)}>next →</button>
          </nav>
        )
        : null}
    </main>
  )
}

// a kind's place in the kinds' order; no kind, a case without diffs, after
// every kind
function orderOf__Kind(kind: _Kind_Diff_ | undefined): number {
  return kind === undefined ? KIND$.length : KIND$.indexOf(kind)
}

// the cases that don't parse first, then by their first kind, in the kinds'
// order, then by title
function ordered(loaded$: Array<_Loaded_Case_>): Array<_Loaded_Case_> {
  const keyOf = (loaded: _Loaded_Case_): [number, string] =>
    loaded.kind === "UNPARSED" ? [-1, loaded.id] : [orderOf__Kind(kind$Of__Loaded(loaded)[0]), loaded.case_SemanticDiff.title]
  return [...loaded$].sort((a, b) => {
    const [kindA, titleA] = keyOf(a)
    const [kindB, titleB] = keyOf(b)
    return kindA - kindB || titleA.localeCompare(titleB)
  })
}

// #<target>/<case>, a case shown on its own
function idOf__Hash(): string {
  return decodeURIComponent(window.location.hash.slice(1))
}

function hrefOf__Shown(shown: _Shown_Case_): string {
  return `#${shown.target.id}/${shown.loaded.id}`
}

function toggled<__Item__>(item$: Array<__Item__>, item: __Item__): Array<__Item__> {
  return item$.includes(item) ? item$.filter((other) => other !== item) : [...item$, item]
}

// a case that didn't parse is always shown, its problems with it, whatever's
// searched for or selected: a filter never hides a broken case
function matches({
  shown,
  query,
  target$_selected,
  kind$_selected,
  language$_selected
}: {
  shown: _Shown_Case_
  query: string
  target$_selected: Array<string>
  kind$_selected: Array<_Kind_Diff_>
  language$_selected: Array<_Language_Case_>
}): boolean {
  const loaded = shown.loaded
  if (loaded.kind === "UNPARSED") return true
  if (target$_selected.length > 0 && !target$_selected.includes(shown.target.id)) return false
  const case_SemanticDiff = loaded.case_SemanticDiff
  const kind$ = kind$Of__Loaded(loaded)
  if (kind$_selected.length > 0 && !kind$_selected.some((kind) => kind$.includes(kind))) return false
  if (language$_selected.length > 0 && !language$_selected.includes(case_SemanticDiff.language)) return false
  const haystack = [
    loaded.id,
    case_SemanticDiff.title,
    case_SemanticDiff.description,
    case_SemanticDiff.language,
    case_SemanticDiff.snippet_original,
    case_SemanticDiff.snippet_proposal,
    ...case_SemanticDiff.note$,
    ...kind$
  ].join("\n").toLowerCase()
  return query.toLowerCase().split(/\s+/).filter((word) => word !== "").every((word) => haystack.includes(word))
}
