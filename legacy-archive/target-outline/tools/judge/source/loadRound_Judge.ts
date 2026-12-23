import { loadCase_SemanticDiff } from "../../shared/source/loadCase_SemanticDiff.ts"
import {
  nodeOf,
  placedOf,
  proposedOf,
  NOTHING_PROPOSED,
  LANGUAGE$
} from "../../shared/source/loadCase_Tree.ts"
import {
  diff$Of__TreeDiff, LAYER__Kind,
  placedOf__TreeDiff
} from "../../shared/source/loadCase_TreeDiff.ts"
import {
  nodeOf__Variant,
  placedOf__Variant
} from "../../shared/source/loadCase_Variant.ts"
import { match$Of, problem$Of__Orientation, sideOf__Orientation } from "../../shared/source/loadCase_Orientation.ts"
import type { _Drawn_ } from "../../shared/source/drawn.ts"
import type { _Kind_Target_ } from "../../shared/source/targets.ts"
import type { _Language_Case_ } from "../../../languages/Case_Tree.ts"
import type {
  _Round_Judge_,
  _Stage_Round_,
  _Frame_Round_,
  _Argument_Frame_,
  _DIFF_Frame_,
  _TREE_Frame_,
  _TREE_DIFF_Frame_,
  _VARIANT_Frame_,
  _ORIENTATION_Frame_,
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
  drawn$Of__Frame,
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

// a round of a target's, its frames read as the target's kind
function loadRound_Judge(file: _File_Round_, kind: _Kind_Target_): _Loaded_Round_ {
  const problem$: Array<string> = []
  const placement$: Array<string> = []
  const round = roundOf(jsonOf(file.text_round, "round.json", problem$), kind, problem$, placement$)
  const verdicts = verdictsOf(jsonOf(file.text_verdicts, "verdicts.json", problem$), round, problem$)
  const reconcile = reconcileOf(jsonOf(file.text_reconcile, "reconcile.json", problem$), problem$)
  const resolutions = resolutionsOf(jsonOf(file.text_resolutions, "resolutions.json", problem$), reconcile, problem$)
  if (problem$.length > 0) return { kind: "UNPARSED", id: file.id, problem$ }
  return { kind: "PARSED", id: file.id, stage: file.stage, round, verdicts, reconcile, resolutions, problem$: placement$ }
}

// each of a frame's sketches, by its label, and what it's drawn from: the
// frame's snippets and the sketch's diffs, or the frame's snippet and the
// sketch's tree and what it proposes; or the frame's two sides, the
// sketch's trees, what it proposes and its diffs
function drawn$Of__Frame(frame: _Frame_Round_): Array<{ label: string, drawn: _Drawn_ }> {
  if (frame.kind === "TREE_DIFF") {
    return frame.sketch$.map((sketch) => ({ label: sketch.label, drawn: { kind: "TREE_DIFF", treeDiff: { language: frame.language, original: { snippet: frame.snippet_original, tree: sketch.tree_original }, proposal: { snippet: frame.snippet_proposal, tree: sketch.tree_proposal }, proposed: sketch.proposed, diff$: sketch.diff$ } } }))
  }
  if (frame.kind === "VARIANT") {
    return frame.sketch$.map((sketch) => ({ label: sketch.label, drawn: { kind: "VARIANT", variant: { language: frame.language, snippet: frame.snippet, node: sketch.node, proposed: sketch.proposed } } }))
  }
  if (frame.kind === "ORIENTATION") {
    return frame.sketch$.map((sketch) => ({ label: sketch.label, drawn: { kind: "ORIENTATION", orientation: { original: frame.original, proposal: frame.proposal, match$: sketch.match$ } } }))
  }
  if (frame.kind === "DIFF") {
    return frame.sketch$.map((sketch) => ({
      label: sketch.label,
      drawn: { kind: "DIFF", diff: { snippet_original: frame.snippet_original, snippet_proposal: frame.snippet_proposal, diff$_target: sketch.diff$_target } }
    }))
  }
  return frame.sketch$.map((sketch) => ({ label: sketch.label, drawn: { kind: "TREE", tree: { language: frame.language, snippet: frame.snippet, tree: sketch.tree, proposed: sketch.proposed } } }))
}

function jsonOf(text: string, where: string, problem$: Array<string>): unknown {
  try {
    return JSON.parse(text)
  } catch (error) {
    problem$.push(`${where}: not JSON: ${error instanceof Error ? error.message : String(error)}`)
    return {}
  }
}

function roundOf(value: unknown, kind: _Kind_Target_, problem$: Array<string>, placement$: Array<string>): _Round_Judge_ {
  const record = recordOf(value, "round.json", problem$)
  const frame$ = arrayOf(record["frame$"], "frame$", problem$).map((frame, index) => frameOf(frame, `frame$[${index}]`, kind, problem$, placement$))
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

// the author's case for a frame: none, or the sketch it argues for, why, one
// point at least, and why not; the sketch checked one of the frame's where
// the frame's read
function argumentOf(value: unknown, where: string, problem$: Array<string>): _Argument_Frame_ {
  const record = recordOf(value, where, problem$)
  if (record["kind"] === "NONE") return { kind: "NONE" }
  if (record["kind"] !== "MADE") problem$.push(`${where}.kind: ${JSON.stringify(record["kind"])} is neither NONE nor MADE`)
  const for$ = arrayOf(record["for$"], `${where}.for$`, problem$).map((point, index) => stringOf(point, `${where}.for$[${index}]`, problem$))
  if (for$.length === 0) problem$.push(`${where}.for$: empty, not one point`)
  return {
    kind: "MADE",
    sketch: stringOf(record["sketch"], `${where}.sketch`, problem$),
    for$,
    against$: arrayOf(record["against$"], `${where}.against$`, problem$).map((point, index) => stringOf(point, `${where}.against$[${index}]`, problem$))
  }
}

// a frame: what every frame holds, then its snippets and sketches as its
// kind has them; a sketch read as a case of its kind is, so its shape and
// where it falls in the snippets are checked as a case's are
function frameOf(value: unknown, where: string, kind: _Kind_Target_, problem$: Array<string>, placement$: Array<string>): _Frame_Round_ {
  const record = recordOf(value, where, problem$)
  const id = stringOf(record["id"], `${where}.id`, problem$)
  const origin = recordOf(record["origin"], `${where}.origin`, problem$)
  const kind_Origin = origin["kind"]
  if (kind_Origin !== "NEW" && kind_Origin !== "SETTLED") problem$.push(`${where}.origin.kind: ${JSON.stringify(kind_Origin)} is neither NEW nor SETTLED`)
  const language = record["language"]
  if (!LANGUAGE$.includes(language as _Language_Case_)) problem$.push(`${where}.language: ${JSON.stringify(language)} is none of ${LANGUAGE$.join(", ")}`)
  const base = {
    id,
    origin: { kind: kind_Origin === "SETTLED" ? "SETTLED" as const : "NEW" as const, id_case: stringOf(origin["id_case"], `${where}.origin.id_case`, problem$) },
    title: stringOf(record["title"], `${where}.title`, problem$),
    description: stringOf(record["description"], `${where}.description`, problem$),
    language: language as _Language_Case_,
    argument: argumentOf(record["argument"], `${where}.argument`, problem$),
    rule: stringOf(record["rule"], `${where}.rule`, problem$),
    prediction: stringOf(record["prediction"], `${where}.prediction`, problem$),
    note$: arrayOf(record["note$"], `${where}.note$`, problem$).map((note, index) => stringOf(note, `${where}.note$[${index}]`, problem$))
  }
  const sketch$ = arrayOf(record["sketch$"], `${where}.sketch$`, problem$)
  if (sketch$.length === 0) problem$.push(`${where}.sketch$: empty, not one sketch`)
  const label$: Array<string> = []
  const labelled$ = sketch$.map((sketch, index) => {
    const where_Sketch = `${where}.sketch$[${index}]`
    const recordSketch = recordOf(sketch, where_Sketch, problem$)
    const label = stringOf(recordSketch["label"], `${where_Sketch}.label`, problem$)
    if (label === "") problem$.push(`${where_Sketch}.label: empty`)
    if (label$.includes(label)) problem$.push(`${where_Sketch}.label: ${JSON.stringify(label)} is another sketch's too`)
    label$.push(label)
    return { label, where: where_Sketch, record: recordSketch }
  })
  if (base.argument.kind === "MADE" && !label$.includes(base.argument.sketch)) problem$.push(`${where}.argument.sketch: ${JSON.stringify(base.argument.sketch)} is none of the frame's sketches, ${label$.join(", ")}`)
  if (kind === "TREE_DIFF_STRUCTURAL" || kind === "TREE_DIFF_SEMANTIC_BINARY" || kind === "TREE_DIFF_SEMANTIC_TAXONOMIC") {
    const layer = LAYER__Kind[kind]
    const snippet_original = stringOf(record["snippet_original"], `${where}.snippet_original`, problem$)
    const snippet_proposal = stringOf(record["snippet_proposal"], `${where}.snippet_proposal`, problem$)
    const diffed$ = labelled$.map(({ label, where: where_Sketch, record: recordSketch }) => {
      const tree_original = nodeOf(recordSketch["tree_original"], `${where_Sketch}.tree_original`, problem$)
      const tree_proposal = nodeOf(recordSketch["tree_proposal"], `${where_Sketch}.tree_proposal`, problem$)
      const proposed = proposedOf(recordSketch["proposed"], `${where_Sketch}.proposed`, problem$)
      const diff$ = diff$Of__TreeDiff(recordSketch["diff$"], `${where_Sketch}.diff$`, problem$, layer)
      placement$.push(...placedOf__TreeDiff({ language: language as _Language_Case_, original: { snippet: snippet_original, tree: tree_original }, proposal: { snippet: snippet_proposal, tree: tree_proposal }, proposed, diff$ }).problem$.map((problem) => `frame ${id}, sketch ${label}: ${problem}`))
      return { label, tree_original, tree_proposal, proposed, diff$ }
    })
    const [first, ...rest] = diffed$
    const frame: _TREE_DIFF_Frame_ = { kind: "TREE_DIFF", ...base, snippet_original, snippet_proposal, sketch$: first === undefined
      ? [{ label: "", tree_original: { variant: "", part$: [{ kind: "SYNTAX", span: [0, 1], freedom: "FIXED" }] }, tree_proposal: { variant: "", part$: [{ kind: "SYNTAX", span: [0, 1], freedom: "FIXED" }] }, proposed: NOTHING_PROPOSED, diff$: [] }]
      : [first, ...rest] }
    return frame
  }
  if (kind === "TREE") {
    const snippet = stringOf(record["snippet"], `${where}.snippet`, problem$)
    const tree$ = labelled$.map(({ label, where: where_Sketch, record: recordSketch }) => {
      const tree = nodeOf(recordSketch["tree"], `${where_Sketch}.tree`, problem$)
      const proposed = proposedOf(recordSketch["proposed"], `${where_Sketch}.proposed`, problem$)
      placement$.push(...placedOf({ language: language as _Language_Case_, snippet, tree, proposed }).problem$.map((problem) => `frame ${id}, sketch ${label}: ${problem}`))
      return { label, tree, proposed }
    })
    const [first, ...rest] = tree$
    const frame: _TREE_Frame_ = { kind: "TREE", ...base, snippet, sketch$: first === undefined ? [{ label: "", tree: { variant: "", part$: [{ kind: "SYNTAX", span: [0, 1], freedom: "FIXED" }] }, proposed: NOTHING_PROPOSED }] : [first, ...rest] }
    return frame
  }
  if (kind === "VARIANT") {
    const snippet = stringOf(record["snippet"], `${where}.snippet`, problem$)
    const read$ = labelled$.map(({ label, where: where_Sketch, record: recordSketch }) => {
      const node = nodeOf__Variant(recordSketch["node"], `${where_Sketch}.node`, problem$)
      const proposed = proposedOf(recordSketch["proposed"], `${where_Sketch}.proposed`, problem$)
      placement$.push(...placedOf__Variant({ language: language as _Language_Case_, snippet, node, proposed }).problem$.map((problem) => `frame ${id}, sketch ${label}: ${problem}`))
      return { label, node, proposed }
    })
    const [first, ...rest] = read$
    const frame: _VARIANT_Frame_ = { kind: "VARIANT", ...base, snippet, sketch$: first === undefined ? [{ label: "", node: { variant: "", part$: [{ kind: "SYNTAX", span: [0, 1], freedom: "FIXED" }] }, proposed: NOTHING_PROPOSED }] : [first, ...rest] }
    return frame
  }
  if (kind === "ORIENTATION") {
    const original = sideOf__Orientation(record["original"], `${where}.original`, problem$), proposal = sideOf__Orientation(record["proposal"], `${where}.proposal`, problem$)
    const oriented$ = labelled$.map(({ label, where: where_Sketch, record: recordSketch }) => {
      const match$ = match$Of(recordSketch["match$"], `${where_Sketch}.match$`, problem$)
      placement$.push(...problem$Of__Orientation({ original, proposal, match$ }).map((problem) => `frame ${id}, sketch ${label}: ${problem}`))
      return { label, match$ }
    })
    const [first, ...rest] = oriented$
    const frame: _ORIENTATION_Frame_ = { kind: "ORIENTATION", ...base, original, proposal, sketch$: first === undefined ? [{ label: "", match$: [] }] : [first, ...rest] }
    return frame
  }
  const snippet_original = stringOf(record["snippet_original"], `${where}.snippet_original`, problem$)
  const snippet_proposal = stringOf(record["snippet_proposal"], `${where}.snippet_proposal`, problem$)
  const diff$ = labelled$.map(({ label, record: recordSketch }) => {
    const loaded = loadCase_SemanticDiff({
      id: `${id}/${label}`,
      text: JSON.stringify({
        title: base.title,
        description: base.description,
        language,
        snippet_original,
        snippet_proposal,
        diff$_target: recordSketch["diff$_target"],
        note$: []
      })
    })
    if (loaded.kind === "UNPARSED") {
      problem$.push(...loaded.problem$.map((problem) => `${where}.sketch$ (${label}): ${problem}`))
      return { label, diff$_target: [] }
    }
    placement$.push(...loaded.problem$.map((problem) => `frame ${id}, sketch ${label}: ${problem}`))
    return { label, diff$_target: loaded.case_SemanticDiff.diff$_target }
  })
  const [first, ...rest] = diff$
  const frame: _DIFF_Frame_ = { kind: "DIFF", ...base, snippet_original, snippet_proposal, sketch$: first === undefined ? [{ label: "", diff$_target: [] }] : [first, ...rest] }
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
