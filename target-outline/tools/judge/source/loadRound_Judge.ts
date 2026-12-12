import {
  loadCase_SemanticDiff,
  type _Drawn_Snippet_
} from "../../shared/source/loadCase_SemanticDiff.ts"
import type {
  _Round_Judge_,
  _Stage_Round_,
  _Frame_Round_,
  _Sketch_Frame_,
  _Verdicts_Round_,
  _Verdict_Frame_,
  _Mark_Verdict_,
  _Reconcile_Round_,
  _Item_Reconcile_,
  _Side_Item_,
  _Resolutions_Round_,
  _Resolution_Item_,
  _Choice_Resolution_
} from "./Round_Judge.ts"

export {
  loadRound_Judge,
  verdictOf,
  resolutionOf,
  caseOf__Sketch,
  MARK$,
  CHOICE$,
  type _File_Round_,
  type _Loaded_Round_,
  type _UNPARSED_Loaded_,
  type _PARSED_Loaded_
}

const MARK$: Array<_Mark_Verdict_> = [
  "YAY",
  "KINDA",
  "NAY",
  "MAYBE",
  "IDK"
]

const CHOICE$: Array<_Choice_Resolution_> = [
  "FIRST",
  "SECOND",
  "BOTH",
  "NEITHER"
]

// a round's files as the server reads them, each the text of its file, or,
// where there's no file yet, of its empty form
interface _File_Round_ {
  id: string
  stage: _Stage_Round_
  text_round: string
  text_verdicts: string
  text_reconcile: string
  text_resolutions: string
}

type _Loaded_Round_ =
  | _UNPARSED_Loaded_
  | _PARSED_Loaded_

interface _UNPARSED_Loaded_ {
  kind: "UNPARSED"
  id: string
  problem$: Array<string>
}

interface _PARSED_Loaded_ {
  kind: "PARSED"
  id: string
  stage: _Stage_Round_
  round: _Round_Judge_
  verdicts: _Verdicts_Round_
  reconcile: _Reconcile_Round_
  resolutions: _Resolutions_Round_
  // what's wrong in a round that still parses: a sketch whose overlays don't
  // fit its snippets
  problem$: Array<string>
}

function loadRound_Judge(file: _File_Round_): _Loaded_Round_ {
  const problem$: Array<string> = []
  const placement$: Array<string> = []
  const round = roundOf(jsonOf(file.text_round, "round.json", problem$), problem$, placement$)
  const verdicts = verdictsOf(jsonOf(file.text_verdicts, "verdicts.json", problem$), round, problem$)
  const reconcile = reconcileOf(jsonOf(file.text_reconcile, "reconcile.json", problem$), problem$)
  const resolutions = resolutionsOf(jsonOf(file.text_resolutions, "resolutions.json", problem$), reconcile, problem$)
  if (problem$.length > 0) return { kind: "UNPARSED", id: file.id, problem$ }
  return { kind: "PARSED", id: file.id, stage: file.stage, round, verdicts, reconcile, resolutions, problem$: placement$ }
}

// what a sketch is drawn from: the frame's snippets and the sketch's diffs
function caseOf__Sketch(frame: _Frame_Round_, sketch: _Sketch_Frame_): _Drawn_Snippet_ {
  return {
    snippet_original: frame.snippet_original,
    snippet_proposal: frame.snippet_proposal,
    diff$_target: sketch.diff$_target
  }
}

function jsonOf(text: string, where: string, problem$: Array<string>): unknown {
  try {
    return JSON.parse(text)
  } catch (error) {
    problem$.push(`${where}: not JSON: ${error instanceof Error ? error.message : String(error)}`)
    return {}
  }
}

function roundOf(value: unknown, problem$: Array<string>, placement$: Array<string>): _Round_Judge_ {
  const record = recordOf(value, "round.json", problem$)
  const frame$ = arrayOf(record["frame$"], "frame$", problem$).map((frame, index) => frameOf(frame, `frame$[${index}]`, problem$, placement$))
  const id$ = frame$.map((frame) => frame.id)
  id$.forEach((id, index) => {
    if (id$.indexOf(id) !== index) problem$.push(`frame$[${index}].id: ${JSON.stringify(id)} is another frame's too`)
  })
  return {
    title: stringOf(record["title"], "title", problem$),
    description: stringOf(record["description"], "description", problem$),
    frame$
  }
}

function frameOf(value: unknown, where: string, problem$: Array<string>, placement$: Array<string>): _Frame_Round_ {
  const record = recordOf(value, where, problem$)
  const id = stringOf(record["id"], `${where}.id`, problem$)
  const origin = recordOf(record["origin"], `${where}.origin`, problem$)
  const kind_Origin = origin["kind"]
  if (kind_Origin !== "NEW" && kind_Origin !== "SETTLED") problem$.push(`${where}.origin.kind: ${JSON.stringify(kind_Origin)} is neither NEW nor SETTLED`)
  const sketch$ = arrayOf(record["sketch$"], `${where}.sketch$`, problem$)
  if (sketch$.length === 0) problem$.push(`${where}.sketch$: empty, not one sketch`)
  const frame: _Frame_Round_ = {
    id,
    origin: { kind: kind_Origin === "SETTLED" ? "SETTLED" : "NEW", id_case: stringOf(origin["id_case"], `${where}.origin.id_case`, problem$) },
    title: stringOf(record["title"], `${where}.title`, problem$),
    description: stringOf(record["description"], `${where}.description`, problem$),
    language: record["language"] as _Frame_Round_["language"],
    snippet_original: stringOf(record["snippet_original"], `${where}.snippet_original`, problem$),
    snippet_proposal: stringOf(record["snippet_proposal"], `${where}.snippet_proposal`, problem$),
    sketch$: [{ label: "", diff$_target: [] }],
    rule: stringOf(record["rule"], `${where}.rule`, problem$),
    prediction: stringOf(record["prediction"], `${where}.prediction`, problem$),
    note$: arrayOf(record["note$"], `${where}.note$`, problem$).map((note, index) => stringOf(note, `${where}.note$[${index}]`, problem$))
  }
  const label$: Array<string> = []
  const parsed$ = sketch$.map((sketch, index) => {
    const where_Sketch = `${where}.sketch$[${index}]`
    const recordSketch = recordOf(sketch, where_Sketch, problem$)
    const label = stringOf(recordSketch["label"], `${where_Sketch}.label`, problem$)
    if (label === "") problem$.push(`${where_Sketch}.label: empty`)
    if (label$.includes(label)) problem$.push(`${where_Sketch}.label: ${JSON.stringify(label)} is another sketch's too`)
    label$.push(label)
    // the sketch read as a case, so its diffs are checked as a case's are:
    // their shape, and where their overlays fall in the snippets
    const loaded = loadCase_SemanticDiff({
      id: `${id}/${label}`,
      text: JSON.stringify({
        title: frame.title,
        description: frame.description,
        language: record["language"],
        snippet_original: frame.snippet_original,
        snippet_proposal: frame.snippet_proposal,
        diff$_target: recordSketch["diff$_target"],
        note$: []
      })
    })
    if (loaded.kind === "UNPARSED") {
      problem$.push(...loaded.problem$.map((problem) => `${where_Sketch} (${label}): ${problem}`))
      return { label, diff$_target: [] }
    }
    placement$.push(...loaded.problem$.map((problem) => `frame ${id}, sketch ${label}: ${problem}`))
    return { label, diff$_target: loaded.case_SemanticDiff.diff$_target }
  })
  const [first, ...rest] = parsed$
  if (first !== undefined) frame.sketch$ = [first, ...rest]
  return frame
}

function verdictsOf(value: unknown, round: _Round_Judge_, problem$: Array<string>): _Verdicts_Round_ {
  const record = recordOf(recordOf(value, "verdicts.json", problem$)["verdict$"], "verdict$", problem$)
  const verdict$: Record<string, _Verdict_Frame_> = {}
  for (const [id, verdict] of Object.entries(record)) {
    const checked = verdictOf({ round, id, value: verdict })
    if (checked.kind === "REFUSED") problem$.push(...checked.problem$.map((problem) => `verdict$.${id}: ${problem}`))
    else verdict$[id] = checked.verdict
  }
  return { verdict$ }
}

// a verdict on one of a round's frames, checked against the frame: its mark
// one of the four, its sketch one of the frame's, its note words
function verdictOf({
  round,
  id,
  value
}: {
  round: _Round_Judge_
  id: string
  value: unknown
}): { kind: "ACCEPTED", verdict: _Verdict_Frame_ } | { kind: "REFUSED", problem$: Array<string> } {
  const problem$: Array<string> = []
  const frame = round.frame$.find((frame) => frame.id === id)
  if (frame === undefined) problem$.push(`no frame ${JSON.stringify(id)}`)
  const record = recordOf(value, "the verdict", problem$)
  const mark = record["mark"]
  if (!MARK$.includes(mark as _Mark_Verdict_)) problem$.push(`mark: ${JSON.stringify(mark)} is none of ${MARK$.join(", ")}`)
  const note = stringOf(record["note"], "note", problem$)
  // an idk needs no sketch; any other mark is on one of the frame's
  if (mark === "IDK" && !("sketch" in record)) {
    if (problem$.length > 0) return { kind: "REFUSED", problem$ }
    return { kind: "ACCEPTED", verdict: { mark: "IDK", note } }
  }
  const sketch = stringOf(record["sketch"], "sketch", problem$)
  if (frame !== undefined && !frame.sketch$.some((each) => each.label === sketch)) problem$.push(`sketch: ${JSON.stringify(sketch)} is none of the frame's`)
  if (problem$.length > 0) return { kind: "REFUSED", problem$ }
  return { kind: "ACCEPTED", verdict: { mark: mark as _Mark_Verdict_, sketch, note } }
}

function reconcileOf(value: unknown, problem$: Array<string>): _Reconcile_Round_ {
  const record = recordOf(value, "reconcile.json", problem$)
  const item$ = arrayOf(record["item$"], "item$", problem$).map((item, index): _Item_Reconcile_ => {
    const where = `item$[${index}]`
    const recordItem = recordOf(item, where, problem$)
    const side$ = arrayOf(recordItem["side$"], `${where}.side$`, problem$)
    if (side$.length !== 2) problem$.push(`${where}.side$: ${side$.length} sides, not 2`)
    return {
      id: stringOf(recordItem["id"], `${where}.id`, problem$),
      question: stringOf(recordItem["question"], `${where}.question`, problem$),
      side$: [sideOf(side$[0], `${where}.side$[0]`, problem$), sideOf(side$[1], `${where}.side$[1]`, problem$)]
    }
  })
  return { item$ }
}

function sideOf(value: unknown, where: string, problem$: Array<string>): _Side_Item_ {
  const record = recordOf(value, where, problem$)
  if (record["kind"] === "CASE") return { kind: "CASE", id_case: stringOf(record["id_case"], `${where}.id_case`, problem$) }
  if (record["kind"] !== "FRAME") problem$.push(`${where}.kind: ${JSON.stringify(record["kind"])} is neither FRAME nor CASE`)
  return {
    kind: "FRAME",
    round: stringOf(record["round"], `${where}.round`, problem$),
    frame: stringOf(record["frame"], `${where}.frame`, problem$),
    sketch: stringOf(record["sketch"], `${where}.sketch`, problem$)
  }
}

function resolutionsOf(value: unknown, reconcile: _Reconcile_Round_, problem$: Array<string>): _Resolutions_Round_ {
  const record = recordOf(recordOf(value, "resolutions.json", problem$)["resolution$"], "resolution$", problem$)
  const resolution$: Record<string, _Resolution_Item_> = {}
  for (const [id, resolution] of Object.entries(record)) {
    const checked = resolutionOf({ reconcile, id, value: resolution })
    if (checked.kind === "REFUSED") problem$.push(...checked.problem$.map((problem) => `resolution$.${id}: ${problem}`))
    else resolution$[id] = checked.resolution
  }
  return { resolution$ }
}

// how an item's settled, checked against the round's items
function resolutionOf({
  reconcile,
  id,
  value
}: {
  reconcile: _Reconcile_Round_
  id: string
  value: unknown
}): { kind: "ACCEPTED", resolution: _Resolution_Item_ } | { kind: "REFUSED", problem$: Array<string> } {
  const problem$: Array<string> = []
  if (!reconcile.item$.some((item) => item.id === id)) problem$.push(`no item ${JSON.stringify(id)}`)
  const record = recordOf(value, "the resolution", problem$)
  const choice = record["choice"]
  if (!CHOICE$.includes(choice as _Choice_Resolution_)) problem$.push(`choice: ${JSON.stringify(choice)} is none of ${CHOICE$.join(", ")}`)
  const note = stringOf(record["note"], "note", problem$)
  if (problem$.length > 0) return { kind: "REFUSED", problem$ }
  return { kind: "ACCEPTED", resolution: { choice: choice as _Choice_Resolution_, note } }
}

function recordOf(value: unknown, where: string, problem$: Array<string>): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>
  problem$.push(`${where}: missing, or not an object`)
  return {}
}

function stringOf(value: unknown, where: string, problem$: Array<string>): string {
  if (typeof value === "string") return value
  problem$.push(`${where}: missing, or not a string`)
  return ""
}

function arrayOf(value: unknown, where: string, problem$: Array<string>): Array<unknown> {
  if (Array.isArray(value)) return value
  problem$.push(`${where}: missing, or not an array`)
  return []
}
