import {
  NAME_KIND,
  type _Kind_Diff_,
  type _Loaded_Case_
} from "./loadCase_SemanticDiff.ts"

export {
  KIND$,
  nameOf__Kind,
  kind$Of__Loaded,
  shownText,
  type _Hover_View_
}

const KIND$ = Object.keys(NAME_KIND).map(Number) as Array<_Kind_Diff_>

function nameOf__Kind(kind: _Kind_Diff_): string {
  return NAME_KIND[kind]
}

// a case's kinds, each once, in the kinds' order
function kind$Of__Loaded(loaded: _Loaded_Case_): Array<_Kind_Diff_> {
  if (loaded.kind === "UNPARSED") return []
  const kind$ = new Set(loaded.case_SemanticDiff.diff$_target.map((diff) => diff.kind))
  return KIND$.filter((kind) => kind$.has(kind))
}

// text as JSON writes it, its spacing and line ends seen
function shownText(text: string): string {
  return JSON.stringify(text)
}

// what's pointed at: nothing; a whole diff, from the list of diffs; or one
// part of a diff, from a box in a snippet, which for a swap is one of its two
// maps, and for any other diff the whole of it
type _Hover_View_ =
  | { kind: "NONE" }
  | { kind: "DIFF", index: number }
  | { kind: "PART", index: number, part: number }
