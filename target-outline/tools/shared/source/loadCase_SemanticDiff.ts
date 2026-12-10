import type {
  _Case_SemanticDiff_,
  _Language_Case_,
  _Diff_Case_,
  _Overlay_Diff_
} from "../../../Case_SemanticDiff.ts"

export {
  loadCase_SemanticDiff,
  overlay$Of__Diff,
  NAME_KIND,
  LANGUAGE$,
  type _Loaded_Case_,
  type _UNPARSED_Loaded_,
  type _PARSED_Loaded_,
  type _Kind_Diff_,
  type _Drawn_Snippet_,
  type _Side_Overlay_,
  type _Placed_Overlay_
}

type _Loaded_Case_ =
  | _UNPARSED_Loaded_
  | _PARSED_Loaded_

interface _Base_Loaded_<__Kind__ extends string> {
  kind: __Kind__
  id: string
  text: string
  problem$: Array<string>
}

interface _UNPARSED_Loaded_ extends
  _Base_Loaded_<"UNPARSED"> {}

interface _PARSED_Loaded_ extends
  _Base_Loaded_<"PARSED"> {
  case_SemanticDiff: _Case_SemanticDiff_
}

type _Kind_Diff_ = _Diff_Case_["kind"]

// what a pair of snippets is drawn from: a case, or a sketch of one
type _Drawn_Snippet_ = Pick<_Case_SemanticDiff_, "snippet_original" | "snippet_proposed" | "diff$_target">

type _Side_Overlay_ =
  | "ORIGINAL"
  | "PROPOSED"

interface _Placed_Overlay_ {
  side: _Side_Overlay_
  overlay: _Overlay_Diff_
}

const NAME_KIND = {
  0: "REPLACE",
  1: "WRAP",
  2: "UNWRAP",
  3: "REWRAP",
  4: "MOVE",
  5: "SWAP",
  6: "INSERT",
  7: "REMOVE"
} satisfies Record<_Kind_Diff_, string>

const SHAPE_KIND = {
  0: "MAP",
  1: "MAP",
  2: "MAP",
  3: "MAP",
  4: "MAP",
  5: "PAIR_SWAP",
  6: "PROPOSED",
  7: "ORIGINAL"
} satisfies Record<_Kind_Diff_, "MAP" | "PAIR_SWAP" | "PROPOSED" | "ORIGINAL">

const LANGUAGE$: Array<_Language_Case_> = [
  "JAVASCRIPT",
  "TYPESCRIPT"
]

function loadCase_SemanticDiff({
  id,
  text
}: {
  id: string
  text: string
}): _Loaded_Case_ {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    return {
      kind: "UNPARSED",
      id,
      text,
      problem$: [`not JSON: ${error instanceof Error ? error.message : String(error)}`]
    }
  }
  const problem$: Array<string> = []
  const case_SemanticDiff = caseOf(value, problem$)
  if (problem$.length > 0) {
    return {
      kind: "UNPARSED",
      id,
      text,
      problem$
    }
  }
  return {
    kind: "PARSED",
    id,
    text,
    problem$: placementProblem$Of(case_SemanticDiff),
    case_SemanticDiff
  }
}

function caseOf(value: unknown, problem$: Array<string>): _Case_SemanticDiff_ {
  const record = recordOf(value, "the case", problem$)
  const language = stringOf(record["language"], "language", problem$)
  if (!LANGUAGE$.includes(language as _Language_Case_)) problem$.push(`language: ${JSON.stringify(language)} is none of ${LANGUAGE$.join(", ")}`)
  return {
    title: stringOf(record["title"], "title", problem$),
    description: stringOf(record["description"], "description", problem$),
    language: language as _Language_Case_,
    snippet_original: stringOf(record["snippet_original"], "snippet_original", problem$),
    snippet_proposed: stringOf(record["snippet_proposed"], "snippet_proposed", problem$),
    diff$_target: arrayOf(record["diff$_target"], "diff$_target", problem$).map((diff, index) => diffOf(diff, `diff$_target[${index}]`, problem$)),
    note$: arrayOf(record["note$"], "note$", problem$).map((note, index) => stringOf(note, `note$[${index}]`, problem$))
  }
}

function diffOf(value: unknown, where: string, problem$: Array<string>): _Diff_Case_ {
  const record = recordOf(value, where, problem$)
  const kind = record["kind"]
  if (typeof kind !== "number" || !(kind in SHAPE_KIND)) {
    problem$.push(`${where}.kind: ${JSON.stringify(kind)} is no kind, 0 to 7`)
    return { kind: 0, overlay_original: PLACEHOLDER_OVERLAY, overlay_proposed: PLACEHOLDER_OVERLAY }
  }
  const kind_Diff = kind as _Kind_Diff_
  const shape = SHAPE_KIND[kind_Diff]
  if (shape === "PAIR_SWAP") {
    const pair = arrayOf(record["pair_swap"], `${where}.pair_swap`, problem$)
    if (pair.length !== 2) problem$.push(`${where}.pair_swap: ${pair.length} maps, not 2`)
    const mapOf = (map: unknown, index: number) => {
      if (map === undefined) return { overlay_original: PLACEHOLDER_OVERLAY, overlay_proposed: PLACEHOLDER_OVERLAY }
      const recordMap = recordOf(map, `${where}.pair_swap[${index}]`, problem$)
      return {
        overlay_original: overlayOf(recordMap["overlay_original"], `${where}.pair_swap[${index}].overlay_original`, problem$),
        overlay_proposed: overlayOf(recordMap["overlay_proposed"], `${where}.pair_swap[${index}].overlay_proposed`, problem$)
      }
    }
    return { kind: 5, pair_swap: [mapOf(pair[0], 0), mapOf(pair[1], 1)] }
  }
  if (shape === "PROPOSED") {
    return { kind: 6, overlay_proposed: overlayOf(record["overlay_proposed"], `${where}.overlay_proposed`, problem$) }
  }
  if (shape === "ORIGINAL") {
    return { kind: 7, overlay_original: overlayOf(record["overlay_original"], `${where}.overlay_original`, problem$) }
  }
  return {
    kind: kind_Diff as 0 | 1 | 2 | 3 | 4,
    overlay_original: overlayOf(record["overlay_original"], `${where}.overlay_original`, problem$),
    overlay_proposed: overlayOf(record["overlay_proposed"], `${where}.overlay_proposed`, problem$)
  }
}

const PLACEHOLDER_OVERLAY: _Overlay_Diff_ = {
  pointStart: 0,
  expectedText: ""
}

function overlayOf(value: unknown, where: string, problem$: Array<string>): _Overlay_Diff_ {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    problem$.push(`${where}: missing, or not an object`)
    return PLACEHOLDER_OVERLAY
  }
  const record = value as Record<string, unknown>
  const pointStart = record["pointStart"]
  if (typeof pointStart !== "number" || !Number.isInteger(pointStart) || pointStart < 0) problem$.push(`${where}.pointStart: ${JSON.stringify(pointStart) ?? "missing"} is no whole number from 0`)
  const expectedText = record["expectedText"]
  if (typeof expectedText !== "string") problem$.push(`${where}.expectedText: missing, or not a string`)
  else if (expectedText === "") problem$.push(`${where}.expectedText: empty`)
  return {
    pointStart: typeof pointStart === "number" ? pointStart : 0,
    expectedText: typeof expectedText === "string" ? expectedText : ""
  }
}

function recordOf(value: unknown, where: string, problem$: Array<string>): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>
  problem$.push(`${where}: not an object`)
  return {}
}

function stringOf(value: unknown, where: string, problem$: Array<string>): string {
  if (typeof value === "string") return value
  problem$.push(`${where}: not a string`)
  return ""
}

function arrayOf(value: unknown, where: string, problem$: Array<string>): Array<unknown> {
  if (Array.isArray(value)) return value
  problem$.push(`${where}: not an array`)
  return []
}

function overlay$Of__Diff(diff: _Diff_Case_): Array<_Placed_Overlay_> {
  if (diff.kind === 5) {
    return diff.pair_swap.flatMap((map) => [
      { side: "ORIGINAL" as const, overlay: map.overlay_original },
      { side: "PROPOSED" as const, overlay: map.overlay_proposed }
    ])
  }
  if (diff.kind === 6) return [{ side: "PROPOSED", overlay: diff.overlay_proposed }]
  if (diff.kind === 7) return [{ side: "ORIGINAL", overlay: diff.overlay_original }]
  return [
    { side: "ORIGINAL", overlay: diff.overlay_original },
    { side: "PROPOSED", overlay: diff.overlay_proposed }
  ]
}

function placementProblem$Of(case_SemanticDiff: _Case_SemanticDiff_): Array<string> {
  const problem$: Array<string> = []
  const point$ = {
    ORIGINAL: [...case_SemanticDiff.snippet_original],
    PROPOSED: [...case_SemanticDiff.snippet_proposed]
  }
  const span$ = {
    ORIGINAL: [] as Array<{ from: number, to: number, where: string }>,
    PROPOSED: [] as Array<{ from: number, to: number, where: string }>
  }
  case_SemanticDiff.diff$_target.forEach((diff, index) => {
    for (const { side, overlay } of overlay$Of__Diff(diff)) {
      const where = `diff$_target[${index}] (${NAME_KIND[diff.kind]}), ${side.toLowerCase()}`
      const length = [...overlay.expectedText].length
      const from = overlay.pointStart
      const to = from + length
      if (to > point$[side].length) {
        problem$.push(`${where}: ${JSON.stringify(overlay.expectedText)} at ${from} runs past the snippet's end, ${point$[side].length}`)
        continue
      }
      const found = point$[side].slice(from, to).join("")
      if (found !== overlay.expectedText) {
        problem$.push(`${where}: expected ${JSON.stringify(overlay.expectedText)} at ${from}, found ${JSON.stringify(found)}`)
        continue
      }
      span$[side].push({ from, to, where })
    }
  })
  for (const side of ["ORIGINAL", "PROPOSED"] as const) {
    const spans = span$[side]
    spans.forEach((a, i) => {
      spans.slice(i + 1).forEach((b) => {
        const partly = a.from < b.to && b.from < a.to && !(a.from <= b.from && b.to <= a.to) && !(b.from <= a.from && a.to <= b.to)
        if (partly) problem$.push(`${a.where} and ${b.where}: partly over each other`)
      })
    })
  }
  return problem$
}
