import { useEffect, useRef } from "preact/hooks"
import type { _Kind_Diff_ } from "../../shared/source/loadCase_SemanticDiff.ts"
import { LANGUAGE$ } from "../../shared/source/loadCase_Tree.ts"
import type { _Language_Case_ } from "../../../languages/Case_Tree.ts"
import { KIND$ } from "../../shared/source/kinds.ts"
import { TARGET$ } from "../../shared/source/targets.ts"
import "./styles/Filters_Gallery.css"

export { Filters_Gallery }

// the search and the filters, in a panel of their own above the cases: the
// search takes / from anywhere on the page, and Escape empties it
function Filters_Gallery({
  query,
  setQuery,
  target$_selected,
  toggleTarget,
  kind$_selected,
  toggleKind,
  language$_selected,
  toggleLanguage,
  clear
}: {
  query: string
  setQuery: (query: string) => void
  target$_selected: Array<string>
  toggleTarget: (id: string) => void
  kind$_selected: Array<_Kind_Diff_>
  toggleKind: (kind: _Kind_Diff_) => void
  language$_selected: Array<_Language_Case_>
  toggleLanguage: (language: _Language_Case_) => void
  clear: () => void
}) {
  const inputElement = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
      event.preventDefault()
      inputElement.current?.focus()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])
  const isFiltered = query !== "" || target$_selected.length > 0 || kind$_selected.length > 0 || language$_selected.length > 0

  return (
    <section class="container-filters" role="search" aria-label="Search and filters">
      <div class="field-filters">
        <svg class="icon-filters" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="4.75" fill="none" stroke="currentColor" stroke-width="1.5" />
          <line x1="10" y1="10" x2="14.25" y2="14.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <input
          ref={inputElement}
          class="input-filters"
          type="text"
          value={query}
          placeholder="Search titles, descriptions, notes, snippets"
          aria-label="Search the cases"
          onInput={(event) => setQuery(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setQuery("")
          }}
        />
        {query === ""
          ? <kbd class="hint-filters" aria-hidden="true">/</kbd>
          : <button type="button" class="empty-filters" aria-label="Empty the search" onClick={() => {
            setQuery("")
            inputElement.current?.focus()
          }}>×</button>}
      </div>
      <div class="row-filters">
        <span class="name-filters">Targets</span>
        <div class="chips-filters">
          {TARGET$.map((target) => (
            <button
              type="button"
              class="chip-filters"
              aria-pressed={target$_selected.includes(target.id)}
              onClick={() => toggleTarget(target.id)}
            >
              {target.title}
            </button>
          ))}
        </div>
      </div>
      <div class="row-filters">
        <span class="name-filters">Kinds</span>
        <div class="chips-filters">
          {KIND$.map((kind) => (
            <button
              type="button"
              class="chip-filters"
              data-kind={kind}
              aria-pressed={kind$_selected.includes(kind)}
              onClick={() => toggleKind(kind)}
            >
              {kind}
            </button>
          ))}
        </div>
      </div>
      <div class="row-filters">
        <span class="name-filters">Languages</span>
        <div class="chips-filters">
          {LANGUAGE$.map((language) => (
            <button
              type="button"
              class="chip-filters"
              aria-pressed={language$_selected.includes(language)}
              onClick={() => toggleLanguage(language)}
            >
              {language}
            </button>
          ))}
        </div>
      </div>
      {isFiltered
        ? <button type="button" class="clear-filters" onClick={clear}>clear search and filters</button>
        : null}
    </section>
  )
}
