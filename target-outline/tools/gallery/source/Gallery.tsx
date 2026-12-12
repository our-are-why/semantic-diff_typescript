import { useEffect, useState } from "preact/hooks"
import {
  loadCase_SemanticDiff,
  type _Kind_Diff_,
  type _Loaded_Case_
} from "../../shared/source/loadCase_SemanticDiff.ts"
import type { _Language_Case_ } from "../../../Case_SemanticDiff.ts"
import { KIND$, kind$Of__Loaded } from "../../shared/source/kinds.ts"
import { Card_Case } from "./Card_Case.tsx"
import { Filters_Gallery } from "./Filters_Gallery.tsx"
import { View_Case } from "./View_Case.tsx"
import "./styles/Gallery.css"

export { Gallery }

const CASE_COUNT__PAGE = 10

type _State_Gallery_ =
  | { kind: "LOADING" }
  | { kind: "FAILED", message: string }
  | { kind: "LOADED", loaded$: Array<_Loaded_Case_> }

function Gallery() {
  const [state, setState] = useState<_State_Gallery_>({ kind: "LOADING" })
  const [id_shown, setId_shown] = useState(idOf__Hash())
  const [query, setQuery] = useState("")
  const [kind$_selected, setKind$_selected] = useState<Array<_Kind_Diff_>>([])
  const [language$_selected, setLanguage$_selected] = useState<Array<_Language_Case_>>([])
  const [page, setPage] = useState(0)

  useEffect(() => {
    fetch("./cases.json")
      .then((response) => response.json() as Promise<Array<{ id: string, text: string }>>)
      .then((file$) => setState({ kind: "LOADED", loaded$: ordered(file$.map(loadCase_SemanticDiff)) }))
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

  const loaded_shown = state.loaded$.find((loaded) => loaded.id === id_shown)
  if (loaded_shown !== undefined) return <View_Case loaded={loaded_shown} />

  const shown$ = state.loaded$.filter((loaded) => matches({ loaded, query, kind$_selected, language$_selected }))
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
          setKind$_selected([])
          setLanguage$_selected([])
          setPage(0)
        }}
      />
      <section class="cards-gallery" aria-label="Cases">
        {state.loaded$.length === 0 ? <p class="status-gallery">No settled cases yet.</p> : shown$.length === 0 ? <p class="status-gallery">No case matches.</p> : onPage$.map((loaded) => <Card_Case key={loaded.id} loaded={loaded} />)}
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

function idOf__Hash(): string {
  return decodeURIComponent(window.location.hash.slice(1))
}

function toggled<__Item__>(item$: Array<__Item__>, item: __Item__): Array<__Item__> {
  return item$.includes(item) ? item$.filter((other) => other !== item) : [...item$, item]
}

// a case that didn't parse is always shown, its problems with it, whatever's
// searched for or selected: a filter never hides a broken case
function matches({
  loaded,
  query,
  kind$_selected,
  language$_selected
}: {
  loaded: _Loaded_Case_
  query: string
  kind$_selected: Array<_Kind_Diff_>
  language$_selected: Array<_Language_Case_>
}): boolean {
  if (loaded.kind === "UNPARSED") return true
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
