import type {
  _Case_SemanticDiff_,
  _Notch_Diff_,
  _Language_Case_,
  _Diff_Case_,
  _Overlay_Diff_,
  _Map_Overlay_,
  _Driver_Diff_,
  _Replace_Diff_
} from "../../../diff/Case_SemanticDiff.ts"

export {
  loadCase_SemanticDiff,
  overlay$Of__Diff,
  notch$Of__Diff,
  KIND$,
  LANGUAGE$,
  type _Loaded_Case_,
  type _UNPARSED_Loaded_,
  type _PARSED_Loaded_,
  type _Kind_Diff_,
  type _Drawn_Snippet_,
  type _Side_Overlay_,
  type _Role_Overlay_,
  type _Placed_Overlay_,
  type _Placed_Notch_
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
type _Drawn_Snippet_ = Pick<_Case_SemanticDiff_, "snippet_original" | "snippet_proposal" | "diff$_target">

type _Side_Overlay_ =
  | "ORIGINAL"
  | "PROPOSAL"

// an overlay is a diff's whole on a side, or, in a wrap, an unwrap or a
// rewrap, one piece of its core: the content the wrapper's round, kept,
// inside the whole
type _Role_Overlay_ =
  | "WHOLE"
  | "CORE"
  | "DRIVER"
  | "MOVED"

// part: which of a diff's parts the overlay is, pointed at together: a
// swap's first map or its second; 0 for any other diff, all one part
interface _Placed_Overlay_ {
  side: _Side_Overlay_
  role: _Role_Overlay_
  part: number
  overlay: _Overlay_Diff_
}

// a notch: on the side an insert's or a removal's text isn't on, where it
// goes in or went, a point in a line or a boundary between lines
interface _Placed_Notch_ {
  side: _Side_Overlay_
  notch: _Notch_Diff_
}

// each kind, in the kinds' order, with the shape of what it holds
const SHAPE_KIND = {
  REPLACE: "MAP",
  PAIR_REPLACE: "PAIR_REPLACE",
  RESPACE: "MAP",
  RESPACE_INSERT: "PROPOSAL",
  RESPACE_REMOVE: "ORIGINAL",
  WRAP: "WRAP",
  UNWRAP: "UNWRAP",
  REWRAP: "REWRAP",
  TOKEN_REPLACE: "MAP",
  NODE_REPLACE: "NODE_REPLACE",
  PAIR: "PAIR",
  MOVE: "MAP",
  SWAP: "PAIR_SWAP",
  COPY: "COPY",
  INSERT: "PROPOSAL",
  REMOVE: "ORIGINAL"
} satisfies Record<_Kind_Diff_, "MAP" | "WRAP" | "UNWRAP" | "REWRAP" | "NODE_REPLACE" | "PAIR" | "PAIR_REPLACE" | "PAIR_SWAP" | "COPY" | "PROPOSAL" | "ORIGINAL">

const KIND$ = Object.keys(SHAPE_KIND) as Array<_Kind_Diff_>

const NOTCH$: Array<_Notch_Diff_["kind"]> = [
  "POINT",
  "BOUNDARY"
]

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
    snippet_proposal: stringOf(record["snippet_proposal"], "snippet_proposal", problem$),
    diff$_target: arrayOf(record["diff$_target"], "diff$_target", problem$).map((diff, index) => diffOf(diff, `diff$_target[${index}]`, problem$)),
    note$: arrayOf(record["note$"], "note$", problem$).map((note, index) => stringOf(note, `note$[${index}]`, problem$))
  }
}

function diffOf(value: unknown, where: string, problem$: Array<string>): _Diff_Case_ {
  const record = recordOf(value, where, problem$)
  const kind = record["kind"]
  if (typeof kind !== "string" || !KIND$.includes(kind as _Kind_Diff_)) {
    problem$.push(`${where}.kind: ${JSON.stringify(kind) ?? "missing"} is none of ${KIND$.join(", ")}`)
    return { kind: "REPLACE", overlay_original: PLACEHOLDER_OVERLAY, overlay_proposal: PLACEHOLDER_OVERLAY }
  }
  const kind_Diff = kind as _Kind_Diff_
  const shape = SHAPE_KIND[kind_Diff]
  const overlayAt = (key: string) => overlayOf(record[key], `${where}.${key}`, problem$)
  // a list of overlays, at least the number given
  const overlay$At = (key: string, least: number): Array<_Overlay_Diff_> => {
    const list = arrayOf(record[key], `${where}.${key}`, problem$)
    if (Array.isArray(record[key]) && list.length < least) problem$.push(`${where}.${key}: ${list.length} overlays, not ${least} or more`)
    return list.map((overlay, index) => overlayOf(overlay, `${where}.${key}[${index}]`, problem$))
  }
  // a core: its pieces, one at least
  const pieceAt = (key: string): [_Overlay_Diff_, ...Array<_Overlay_Diff_>] => {
    const [first = PLACEHOLDER_OVERLAY, ...rest] = overlay$At(key, 1)
    return [first, ...rest]
  }
  // a pair of maps, a swap's or a paired replace's, by its field
  const pairAt = (key: "pair_swap" | "pair_replace"): [_Map_Overlay_, _Map_Overlay_] => {
    const pair = arrayOf(record[key], `${where}.${key}`, problem$)
    if (pair.length !== 2) problem$.push(`${where}.${key}: ${pair.length} maps, not 2`)
    const mapOf = (map: unknown, index: number) => {
      if (map === undefined) return { overlay_original: PLACEHOLDER_OVERLAY, overlay_proposal: PLACEHOLDER_OVERLAY }
      const recordMap = recordOf(map, `${where}.${key}[${index}]`, problem$)
      return {
        overlay_original: overlayOf(recordMap["overlay_original"], `${where}.${key}[${index}].overlay_original`, problem$),
        overlay_proposal: overlayOf(recordMap["overlay_proposal"], `${where}.${key}[${index}].overlay_proposal`, problem$)
      }
    }
    return [mapOf(pair[0], 0), mapOf(pair[1], 1)]
  }
  if (shape === "PAIR_SWAP") return { kind: "SWAP", pair_swap: pairAt("pair_swap") }
  if (shape === "PAIR") {
    const half$ = arrayOf(record["pair"], `${where}.pair`, problem$).flatMap((one, index): Array<_Replace_Diff_> => {
      const half = diffOf(one, `${where}.pair[${index}]`, problem$)
      if (half.kind === "TOKEN_REPLACE" || half.kind === "NODE_REPLACE") return [half]
      problem$.push(`${where}.pair[${index}]: a ${half.kind}, not a token replace or a node replace`)
      return []
    })
    const [first, second] = half$
    if (half$.length !== 2 || first === undefined || second === undefined) {
      problem$.push(`${where}.pair: not two replaces`)
      return { kind: "REPLACE", overlay_original: PLACEHOLDER_OVERLAY, overlay_proposal: PLACEHOLDER_OVERLAY }
    }
    if (first.kind !== second.kind) problem$.push(`${where}.pair: a ${first.kind} and a ${second.kind}, not two of one kind`)
    return { kind: "PAIR", pair: [first, second] }
  }
  if (shape === "PAIR_REPLACE") return { kind: "PAIR_REPLACE", pair_replace: pairAt("pair_replace") }
  if (shape === "COPY") {
    const [first = PLACEHOLDER_OVERLAY, second = PLACEHOLDER_OVERLAY, ...rest] = overlay$At("overlay$_proposal", 2)
    return { kind: "COPY", overlay_original: overlayAt("overlay_original"), overlay$_proposal: [first, second, ...rest] }
  }
  if (shape === "PROPOSAL") return { kind: kind_Diff as "INSERT" | "RESPACE_INSERT", overlay_proposal: overlayAt("overlay_proposal"), notch_original: notchOf(record["notch_original"], `${where}.notch_original`, problem$) }
  if (shape === "ORIGINAL") return { kind: kind_Diff as "REMOVE" | "RESPACE_REMOVE", overlay_original: overlayAt("overlay_original"), notch_proposal: notchOf(record["notch_proposal"], `${where}.notch_proposal`, problem$) }
  const map = {
    overlay_original: overlayAt("overlay_original"),
    overlay_proposal: overlayAt("overlay_proposal")
  }
  if (shape === "WRAP") return { kind: "WRAP", ...map, overlay$_core__proposal: pieceAt("overlay$_core__proposal") }
  if (shape === "UNWRAP") return { kind: "UNWRAP", ...map, overlay$_core__original: pieceAt("overlay$_core__original") }
  if (shape === "REWRAP") {
    return {
      kind: "REWRAP",
      ...map,
      overlay$_core__original: pieceAt("overlay$_core__original"),
      overlay$_core__proposal: pieceAt("overlay$_core__proposal")
    }
  }
  if (shape === "NODE_REPLACE") {
    const driver$ = arrayOf(record["driver$"], `${where}.driver$`, problem$).flatMap((one, index): Array<_Driver_Diff_> => {
      const driver = diffOf(one, `${where}.driver$[${index}]`, problem$)
      if (driver.kind === "TOKEN_REPLACE" || driver.kind === "NODE_REPLACE" || driver.kind === "INSERT" || driver.kind === "REMOVE" || driver.kind === "PAIR") return [driver]
      problem$.push(`${where}.driver$[${index}]: a ${driver.kind}, not a token replace, a node replace, an insert, a removal or a pair`)
      return []
    })
    const moved$ = arrayOf(record["moved$"], `${where}.moved$`, problem$).map((one, index) => {
      const piece = recordOf(one, `${where}.moved$[${index}]`, problem$)
      return { overlay_original: overlayOf(piece["overlay_original"], `${where}.moved$[${index}].overlay_original`, problem$), overlay_proposal: overlayOf(piece["overlay_proposal"], `${where}.moved$[${index}].overlay_proposal`, problem$) }
    })
    return { kind: "NODE_REPLACE", ...map, driver$, moved$ }
  }
  return { kind: kind_Diff as "REPLACE" | "RESPACE" | "MOVE" | "TOKEN_REPLACE", ...map }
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

const PLACEHOLDER_NOTCH: _Notch_Diff_ = {
  kind: "POINT",
  point: 0
}

function notchOf(value: unknown, where: string, problem$: Array<string>): _Notch_Diff_ {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    problem$.push(`${where}: missing, or not an object`)
    return PLACEHOLDER_NOTCH
  }
  const record = value as Record<string, unknown>
  const kind = record["kind"]
  if (!NOTCH$.includes(kind as _Notch_Diff_["kind"])) problem$.push(`${where}.kind: ${JSON.stringify(kind) ?? "missing"} is none of ${NOTCH$.join(", ")}`)
  const point = record["point"]
  if (typeof point !== "number" || !Number.isInteger(point) || point < 0) problem$.push(`${where}.point: ${JSON.stringify(point) ?? "missing"} is no whole number from 0`)
  return {
    kind: kind === "BOUNDARY" ? "BOUNDARY" : "POINT",
    point: typeof point === "number" ? point : 0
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

// a diff's overlays, each on its side, its whole and, for the wraps, its
// core's pieces, in order; a swap's and a paired replace's in its maps'
// order, each map's original then its proposal; a copy's original, then each place it
// stands in the proposal
function overlay$Of__Diff(diff: _Diff_Case_): Array<_Placed_Overlay_> {
  const placed = (side: _Side_Overlay_, role: _Role_Overlay_, overlay: _Overlay_Diff_, part = 0): _Placed_Overlay_ => ({ side, role, part, overlay })
  if (diff.kind === "SWAP" || diff.kind === "PAIR_REPLACE") {
    return (diff.kind === "SWAP" ? diff.pair_swap : diff.pair_replace).flatMap((map, part) => [
      placed("ORIGINAL", "WHOLE", map.overlay_original, part),
      placed("PROPOSAL", "WHOLE", map.overlay_proposal, part)
    ])
  }
  if (diff.kind === "NODE_REPLACE") {
    return [
      placed("ORIGINAL", "WHOLE", diff.overlay_original),
      placed("PROPOSAL", "WHOLE", diff.overlay_proposal),
      ...diff.driver$.flatMap((driver) => overlay$Of__Diff(driver).map((each) => each.role === "WHOLE" ? { ...each, role: "DRIVER" as const } : each)),
      ...diff.moved$.flatMap((piece) => [placed("ORIGINAL", "MOVED", piece.overlay_original), placed("PROPOSAL", "MOVED", piece.overlay_proposal)])
    ]
  }
  if (diff.kind === "PAIR") return diff.pair.flatMap((half, part) => overlay$Of__Diff(half).map((each) => ({ ...each, part })))
  if (diff.kind === "COPY") {
    return [
      placed("ORIGINAL", "WHOLE", diff.overlay_original),
      ...diff.overlay$_proposal.map((overlay) => placed("PROPOSAL", "WHOLE", overlay))
    ]
  }
  if ("notch_original" in diff) return [placed("PROPOSAL", "WHOLE", diff.overlay_proposal)]
  if ("notch_proposal" in diff) return [placed("ORIGINAL", "WHOLE", diff.overlay_original)]
  const whole$ = [
    placed("ORIGINAL", "WHOLE", diff.overlay_original),
    placed("PROPOSAL", "WHOLE", diff.overlay_proposal)
  ]
  const core$ = (side: _Side_Overlay_, piece$: Array<_Overlay_Diff_>) => piece$.map((piece) => placed(side, "CORE", piece))
  if (diff.kind === "WRAP") return [...whole$, ...core$("PROPOSAL", diff.overlay$_core__proposal)]
  if (diff.kind === "UNWRAP") return [...whole$, ...core$("ORIGINAL", diff.overlay$_core__original)]
  if (diff.kind === "REWRAP") {
    return [
      ...whole$,
      ...core$("ORIGINAL", diff.overlay$_core__original),
      ...core$("PROPOSAL", diff.overlay$_core__proposal)
    ]
  }
  return whole$
}

// a diff's notches, each on its side: an insert's, of whitespace or not, on
// the original, where its text goes in; a removal's, of whitespace or not,
// on the proposal, where its text went
function notch$Of__Diff(diff: _Diff_Case_): Array<_Placed_Notch_> {
  if (diff.kind === "NODE_REPLACE") return diff.driver$.flatMap((driver) => notch$Of__Diff(driver))
  if (diff.kind === "PAIR") return diff.pair.flatMap((half) => notch$Of__Diff(half))
  if ("notch_original" in diff) return [{ side: "ORIGINAL", notch: diff.notch_original }]
  if ("notch_proposal" in diff) return [{ side: "PROPOSAL", notch: diff.notch_proposal }]
  return []
}

// where the overlays don't hold: an overlay whose text isn't at its point,
// or runs past its snippet; two on a side partly over each other; a core's
// piece that isn't inside its whole, or is all of it, leaving no wrapper;
// pieces out of order or over each other; a rewrap's sides with different
// numbers of pieces, which pair in order; whitespace that doesn't hold, as
// spaceProblem$Of says; a notch past its snippet's end, or a boundary that
// isn't between lines
function placementProblem$Of(case_SemanticDiff: _Case_SemanticDiff_): Array<string> {
  const problem$: Array<string> = []
  const point$ = {
    ORIGINAL: [...case_SemanticDiff.snippet_original],
    PROPOSAL: [...case_SemanticDiff.snippet_proposal]
  }
  const span$ = {
    ORIGINAL: [] as Array<{ from: number, to: number, where: string }>,
    PROPOSAL: [] as Array<{ from: number, to: number, where: string }>
  }
  case_SemanticDiff.diff$_target.forEach((diff, index) => {
    const placed$: Array<{ side: _Side_Overlay_, role: _Role_Overlay_, from: number, to: number, where: string }> = []
    for (const { side, role, overlay } of overlay$Of__Diff(diff)) {
      const where = `diff$_target[${index}] (${diff.kind}), ${side.toLowerCase()}${role === "CORE" ? " core" : ""}`
      const from = overlay.pointStart
      const to = from + [...overlay.expectedText].length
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
      placed$.push({ side, role, from, to, where })
    }
    for (const { side, notch } of notch$Of__Diff(diff)) {
      const where = `diff$_target[${index}] (${diff.kind}), ${side.toLowerCase()} notch`
      const length = point$[side].length
      if (notch.point > length) problem$.push(`${where}: ${notch.point} is past the snippet's end, ${length}`)
      else if (notch.kind === "BOUNDARY" && notch.point !== 0 && notch.point !== length && point$[side][notch.point - 1] !== "\n") problem$.push(`${where}: a boundary at ${notch.point}, which isn't the start of a line`)
    }
    for (const side of ["ORIGINAL", "PROPOSAL"] as const) {
      const piece$ = placed$.filter((placed) => placed.role === "CORE" && placed.side === side)
      const whole = placed$.find((placed) => placed.role === "WHOLE" && placed.side === side)
      piece$.forEach((piece, order) => {
        const before = piece$[order - 1]
        if (before !== undefined && piece.from < before.to) problem$.push(`${piece.where}, piece ${order}: not after the piece before it`)
        if (whole === undefined) return
        if (piece.from < whole.from || piece.to > whole.to) problem$.push(`${piece.where}, piece ${order}: not inside its whole`)
        else if (piece.from === whole.from && piece.to === whole.to) problem$.push(`${piece.where}, piece ${order}: all of its whole, leaving no wrapper`)
      })
    }
    const nested$ = case_SemanticDiff.diff$_target.filter((other, at) => at !== index && isNested__Diff(other, diff)).flatMap(whole$Of__Diff)
    const own = (side: _Side_Overlay_, overlay: _Overlay_Diff_) => ownTextOf(overlay, nested$.filter((placed) => placed.side === side))
    problem$.push(...spaceProblem$Of(diff, own, `diff$_target[${index}] (${diff.kind})`))
    if (diff.kind === "REWRAP") {
      const original = diff.overlay$_core__original.length
      const proposal = diff.overlay$_core__proposal.length
      if (original !== proposal) problem$.push(`diff$_target[${index}] (${diff.kind}): ${original} pieces in the original's core, ${proposal} in the proposal's, which pair in order`)
    }
  })
  for (const side of ["ORIGINAL", "PROPOSAL"] as const) {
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

// where a diff's whitespace doesn't hold, in its boxes' own text, what's
// nested in them left to the diffs that draw it: a respace whose sides
// differ in more than their whitespace, or not at all; a respace's insert
// or removal that holds more than whitespace; an insert or a removal that
// holds only whitespace, which is a respace's
function spaceProblem$Of(diff: _Diff_Case_, own: (side: _Side_Overlay_, overlay: _Overlay_Diff_) => string, where: string): Array<string> {
  if (diff.kind === "RESPACE") {
    const original = own("ORIGINAL", diff.overlay_original)
    const proposal = own("PROPOSAL", diff.overlay_proposal)
    if (withoutSpace(original) !== withoutSpace(proposal)) return [`${where}: ${JSON.stringify(original)} and ${JSON.stringify(proposal)} differ in more than their whitespace`]
    if (original === proposal) return [`${where}: ${JSON.stringify(original)} is the same on both sides`]
    return []
  }
  const text = "notch_original" in diff ? own("PROPOSAL", diff.overlay_proposal) : "notch_proposal" in diff ? own("ORIGINAL", diff.overlay_original) : ""
  if (text === "") return []
  const only = withoutSpace(text) === ""
  const respace = diff.kind === "RESPACE_INSERT" || diff.kind === "RESPACE_REMOVE"
  if (respace && !only) return [`${where}: ${JSON.stringify(text)} is more than whitespace`]
  if (!respace && only) return [`${where}: ${JSON.stringify(text)} is only whitespace, a ${diff.kind === "INSERT" ? "RESPACE_INSERT" : "RESPACE_REMOVE"}`]
  return []
}

// whether one diff is nested in another: each of its boxes inside one of
// the other's on its side, and each of its notches within one, and not the
// other way round, as two diffs with the same boxes would be
function isNested__Diff(inner: _Diff_Case_, outer: _Diff_Case_): boolean {
  return isWithin__Diff(inner, outer) && !isWithin__Diff(outer, inner)
}

function isWithin__Diff(inner: _Diff_Case_, outer: _Diff_Case_): boolean {
  const box$ = whole$Of__Diff(outer)
  const holds = (side: _Side_Overlay_, start: number, end: number) => box$.some(({ side: sideBox, overlay }) => sideBox === side && overlay.pointStart <= start && end <= overlay.pointStart + [...overlay.expectedText].length)
  return whole$Of__Diff(inner).every(({ side, overlay }) => holds(side, overlay.pointStart, overlay.pointStart + [...overlay.expectedText].length))
    && notch$Of__Diff(inner).every(({ side, notch }) => holds(side, notch.point, notch.point))
}

// a diff's whole boxes, its cores left out, which lie inside them
function whole$Of__Diff(diff: _Diff_Case_): Array<_Placed_Overlay_> {
  return overlay$Of__Diff(diff).filter((placed) => placed.role === "WHOLE")
}

// a box's own text: its text less the points that the boxes of a diff
// nested in it hold, which that diff draws
function ownTextOf(overlay: _Overlay_Diff_, other$: Array<_Placed_Overlay_>): string {
  const from = overlay.pointStart
  const point$ = [...overlay.expectedText]
  const to = from + point$.length
  const inner$ = other$
    .map(({ overlay: other }) => ({ start: other.pointStart, end: other.pointStart + [...other.expectedText].length }))
    .filter(({ start, end }) => start >= from && end <= to)
  return point$.filter((_, offset) => !inner$.some(({ start, end }) => from + offset >= start && from + offset < end)).join("")
}

// text with its whitespace taken out: what a respace keeps
function withoutSpace(text: string): string {
  return text.replace(/\s/gu, "")
}
