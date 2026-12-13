import { useState } from "preact/hooks"
import { Pair_Snippet } from "../../shared/source/Snippet_View.tsx"
import { Diffs_View } from "../../shared/source/Diffs_View.tsx"
import type { _Hover_View_ } from "../../shared/source/kinds.ts"
import type {
  _Drawn_Snippet_,
  _Loaded_Case_
} from "../../shared/source/loadCase_SemanticDiff.ts"
import {
  caseOf__Sketch,
  CHOICE$,
  type _Loaded_Round_,
  type _PARSED_Loaded_
} from "./loadRound_Judge.ts"
import type {
  _Frame_Round_,
  _Item_Reconcile_,
  _Side_Item_,
  _Resolution_Item_,
  _Choice_Resolution_,
  _Verdict_Frame_
} from "./Round_Judge.ts"
import type { _Save_Judge_ } from "./Judge.tsx"
import "./styles/Reconcile_Judge.css"

export { Reconcile_Judge }

const WORD_CHOICE: Record<_Choice_Resolution_, string> = {
  FIRST: "the first is right",
  SECOND: "the second is right",
  BOTH: "both: different situations",
  NEITHER: "neither: back to a round"
}

// once a round's judged, each place its author found its verdicts disagreeing,
// with each other or with a settled case: both sides drawn, one over the
// other, each with its verdict and the user's words, to settle
function Reconcile_Judge({
  round,
  round$,
  case$,
  save,
  saveResolution
}: {
  round: _PARSED_Loaded_
  round$: Array<_Loaded_Round_>
  case$: Array<_Loaded_Case_>
  save: _Save_Judge_
  saveResolution: (id: string, resolution: _Resolution_Item_) => Promise<void>
}) {
  const item$ = round.reconcile.item$
  const settled_count = item$.filter((item) => round.resolutions.resolution$[item.id] !== undefined).length
  return (
    <main class="container-judge">
      <nav class="top-reconcile">
        <a class="back-reconcile" href="#">← rounds</a>
        <span class="where-reconcile">{round.round.title}, reconciling: {settled_count} of {item$.length} settled</span>
      </nav>
      {item$.length === 0 ? <p class="status-judge">Nothing to reconcile in this round.</p> : null}
      {item$.map((item, index) => (
        <Item_Reconcile
          item={item}
          number={index + 1}
          resolution={round.resolutions.resolution$[item.id]}
          round$={round$}
          case$={case$}
          save={save}
          saveResolution={(resolution) => saveResolution(item.id, resolution)}
        />
      ))}
    </main>
  )
}

function Item_Reconcile({
  item,
  number,
  resolution,
  round$,
  case$,
  save,
  saveResolution
}: {
  item: _Item_Reconcile_
  number: number
  resolution: _Resolution_Item_ | undefined
  round$: Array<_Loaded_Round_>
  case$: Array<_Loaded_Case_>
  save: _Save_Judge_
  saveResolution: (resolution: _Resolution_Item_) => Promise<void>
}) {
  const [note, setNote] = useState(resolution?.note ?? "")
  return (
    <article class="item-reconcile">
      <h2 class="question-reconcile">{number}. {item.question}</h2>
      {item.side$.map((side, index) => <Side_Reconcile side={side} name={index === 0 ? "First" : "Second"} round$={round$} case$={case$} />)}
      <div class="choices-reconcile">
        {CHOICE$.map((choice) => (
          <button
            type="button"
            class="choice-reconcile"
            aria-pressed={resolution?.choice === choice}
            onClick={() => void saveResolution({ choice, note })}
          >
            {WORD_CHOICE[choice]}
          </button>
        ))}
      </div>
      <textarea
        class="noteText-reconcile"
        rows={2}
        value={note}
        placeholder="why, in your words"
        onInput={(event) => setNote(event.currentTarget.value)}
        onBlur={() => {
          if (resolution !== undefined && resolution.note !== note) void saveResolution({ ...resolution, note })
        }}
      />
      {save.kind === "FAILED" ? <p class="failed-reconcile">not saved: {save.message}</p> : null}
    </article>
  )
}

// one side: a frame, drawn with the sketch the item names, its verdict saying
// which sketch it's on, if any; or a settled case, with every verdict given
// on it, each saying whether it was on the drawing shown; each with its diffs
// listed, their kinds named, as a frame's are, so two sides drawn alike are
// told apart
function Side_Reconcile({
  side,
  name,
  round$,
  case$
}: {
  side: _Side_Item_
  name: string
  round$: Array<_Loaded_Round_>
  case$: Array<_Loaded_Case_>
}) {
  const [hover, setHover] = useState<_Hover_View_>({ kind: "NONE" })
  const found = foundOf({ side, round$, case$ })
  return (
    <section class="side-reconcile" aria-label={name}>
      <p class="sideName-reconcile">{name}: {found.where}</p>
      {found.kind === "MISSING"
        ? <p class="missing-reconcile">Not found.</p>
        : (
          <>
            <p class="sideTitle-reconcile">{found.title}</p>
            <Pair_Snippet case_SemanticDiff={found.drawn} hover={hover} setHover={setHover} />
            <Diffs_View diff$={found.drawn.diff$_target} hover={hover} setHover={setHover} />
            {found.verdict$.map(({ where, verdict }) => (
              <p class="verdict-reconcile" data-mark={verdict.mark}>
                {where}: <strong>{verdict.mark.toLowerCase()}</strong>{verdict.note !== "" ? `, “${verdict.note}”` : ""}
              </p>
            ))}
          </>
        )}
    </section>
  )
}

type _Found_Side_ =
  | { kind: "MISSING", where: string }
  | { kind: "FOUND", where: string, title: string, drawn: _Drawn_Snippet_, verdict$: Array<{ where: string, verdict: _Verdict_Frame_ }> }

function foundOf({
  side,
  round$,
  case$
}: {
  side: _Side_Item_
  round$: Array<_Loaded_Round_>
  case$: Array<_Loaded_Case_>
}): _Found_Side_ {
  if (side.kind === "FRAME") {
    const where = `round ${side.round}, frame ${side.frame}`
    const round = round$.find((each) => each.id === side.round)
    if (round === undefined || round.kind === "UNPARSED") return { kind: "MISSING", where }
    const frame = round.round.frame$.find((each) => each.id === side.frame)
    if (frame === undefined) return { kind: "MISSING", where }
    const verdict = round.verdicts.verdict$[frame.id]
    const sketch = frame.sketch$.find((each) => each.label === side.sketch)
    if (sketch === undefined) return { kind: "MISSING", where: `${where}, sketch ${side.sketch}` }
    return {
      kind: "FOUND",
      where: frame.sketch$.length > 1 ? `${where}, sketch ${sketch.label}` : where,
      title: frame.title,
      drawn: caseOf__Sketch(frame, sketch),
      verdict$: verdict === undefined ? [] : [{ where: whereOf__Verdict(frame, verdict), verdict }]
    }
  }
  const where = `settled case ${side.id_case}`
  const loaded = case$.find((each) => each.id === side.id_case)
  if (loaded === undefined || loaded.kind === "UNPARSED") return { kind: "MISSING", where }
  // every verdict given on the case, in any round, as new or judged again,
  // each saying whether it was given on the drawing shown
  const verdict$ = round$.flatMap((round) => round.kind === "UNPARSED" ? [] : round.round.frame$.flatMap((frame) => {
    const verdict = round.verdicts.verdict$[frame.id]
    if (frame.origin.id_case !== side.id_case || verdict === undefined) return []
    return [{ where: `round ${round.id}, frame ${frame.id}${drawingOf__Verdict(frame, verdict, loaded.case_SemanticDiff)}`, verdict }]
  }))
  return { kind: "FOUND", where, title: loaded.case_SemanticDiff.title, drawn: loaded.case_SemanticDiff, verdict$ }
}

// which drawing a verdict on a settled case was given on: the case as it's
// drawn now, or another, a sketch beside it or the case before it was redrawn
function drawingOf__Verdict(frame: _Frame_Round_, verdict: _Verdict_Frame_, drawn: _Drawn_Snippet_): string {
  const label = "sketch" in verdict ? verdict.sketch : frame.sketch$.length === 1 ? frame.sketch$[0]?.label : undefined
  const sketch = frame.sketch$.find((each) => each.label === label)
  if (sketch === undefined) return ", on no sketch"
  const same = frame.snippet_original === drawn.snippet_original
    && frame.snippet_proposal === drawn.snippet_proposal
    && JSON.stringify(sketch.diff$_target) === JSON.stringify(drawn.diff$_target)
  const named = frame.sketch$.length > 1 ? `, on sketch ${sketch.label}` : ""
  if (same) return named === "" ? "" : `${named}, this drawing`
  return `${named === "" ? ", on" : `${named},`} another drawing`
}

// a verdict, the sketch it's on said where there's more than one to be on
function whereOf__Verdict(frame: _Frame_Round_, verdict: _Verdict_Frame_): string {
  if (frame.sketch$.length === 1) return "verdict"
  return "sketch" in verdict ? `verdict, on sketch ${verdict.sketch}` : "verdict, on no sketch"
}
