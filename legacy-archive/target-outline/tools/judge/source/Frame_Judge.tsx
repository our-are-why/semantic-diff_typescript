import { useEffect, useRef, useState } from "preact/hooks"
import { Drawn_View } from "../../shared/source/Drawn_View.tsx"
import type { _Drawn_ } from "../../shared/source/drawn.ts"
import {
  drawn$Of__Frame,
  MARK$,
  type _PARSED_Loaded_
} from "./loadRound_Judge.ts"
import type {
  _Frame_Round_,
  _Verdict_Frame_,
  _Mark_Verdict_
} from "./Round_Judge.ts"
import type { _Save_Judge_ } from "./Judge.tsx"
import type { _Target_ } from "../../shared/source/targets.ts"
import "./styles/Frame_Judge.css"

export { Frame_Judge }

// which sketch the verdict is on: none picked yet, where there's more than
// one, or one
type _Pick_Frame_ =
  | { kind: "NONE" }
  | { kind: "PICKED", label: string }

const KEY_MARK: Record<string, _Mark_Verdict_> = {
  y: "YAY",
  k: "KINDA",
  n: "NAY",
  m: "MAYBE",
  i: "IDK"
}

const WORD_MARK: Record<_Mark_Verdict_, string> = {
  YAY: "yay",
  KINDA: "kinda",
  NAY: "nay",
  MAYBE: "maybe",
  IDK: "idk"
}

// one frame, judged blind: the case, its sketches and, under them, its
// author's case for one, why and why not, and nothing else, the verdict
// saved as soon as it's given. y, k, n, m, i mark it; a sketch's
// letter picks it; ← and → go to the frame before and after
function Frame_Judge({
  target,
  round,
  frame,
  save,
  saveVerdict,
  submitRound
}: {
  target: _Target_
  round: _PARSED_Loaded_
  frame: _Frame_Round_
  save: _Save_Judge_
  saveVerdict: (verdict: _Verdict_Frame_) => Promise<void>
  submitRound: () => Promise<void>
}) {
  const verdict = round.verdicts.verdict$[frame.id]
  const [pick, setPick] = useState<_Pick_Frame_>(
    verdict !== undefined && "sketch" in verdict ? { kind: "PICKED", label: verdict.sketch }
      : frame.sketch$.length === 1 ? { kind: "PICKED", label: frame.sketch$[0].label }
      : { kind: "NONE" }
  )
  const [note, setNote] = useState(verdict?.note ?? "")
  const frame$ = round.round.frame$
  const index = frame$.findIndex((each) => each.id === frame.id)
  const hrefOf = (id: string) => `#${encodeURIComponent(target.id)}/${encodeURIComponent(round.id)}/${encodeURIComponent(id)}`
  const before = frame$[index - 1]
  const after = frame$[index + 1]
  const judged_count = frame$.filter((each) => round.verdicts.verdict$[each.id] !== undefined).length
  const isLocked = round.stage === "SUBMITTED"
  const drawn$ = drawn$Of__Frame(frame)

  const mark = (mark_next: _Mark_Verdict_) => {
    if (isLocked) return
    if (pick.kind === "NONE") {
      // nothing picked: only an idk can be given, on no sketch
      if (mark_next === "IDK") void saveVerdict({ mark: "IDK", note })
      return
    }
    void saveVerdict({ mark: mark_next, sketch: pick.label, note })
  }
  const choose = (label: string) => {
    if (isLocked) return
    setPick({ kind: "PICKED", label })
    if (verdict !== undefined && (!("sketch" in verdict) || verdict.sketch !== label)) void saveVerdict({ mark: verdict.mark, sketch: label, note })
  }
  const keepNote = () => {
    if (isLocked) return
    if (verdict !== undefined && verdict.note !== note) void saveVerdict({ ...verdict, note })
  }

  // the latest of each, for the keys
  const current = useRef({ mark, choose, before, after })
  current.current = { mark, choose, before, after }
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement) return
      const { mark, choose, before, after } = current.current
      const mark_Key = KEY_MARK[event.key]
      if (mark_Key !== undefined) {
        mark(mark_Key)
        return
      }
      const sketch = frame.sketch$.find((each) => each.label.toLowerCase() === event.key)
      if (sketch !== undefined && frame.sketch$.length > 1) {
        choose(sketch.label)
        return
      }
      if (event.key === "ArrowLeft" && before !== undefined) window.location.hash = hrefOf(before.id)
      if (event.key === "ArrowRight" && after !== undefined) window.location.hash = hrefOf(after.id)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [frame.id])

  return (
    <main class="container-judge">
      <nav class="top-frame" aria-label="Frames">
        <a class="back-frame" href={`#${encodeURIComponent(target.id)}`}>← {target.title}, {round.round.title}</a>
        <div class="progress-frame">
          <span class="position-frame">{index + 1} of {frame$.length}</span>
          <ol class="dots-frame" style={{ "--dotGap": frame$.length > 80 ? "0px" : frame$.length > 40 ? "1px" : frame$.length > 20 ? "3px" : "6px" }}>
            {frame$.map((each, index_Each) => (
              <li>
                <a
                  class="dot-frame"
                  href={hrefOf(each.id)}
                  aria-label={`frame ${index_Each + 1}`}
                  aria-current={each.id === frame.id ? "page" : undefined}
                  data-mark={round.verdicts.verdict$[each.id]?.mark}
                />
              </li>
            ))}
          </ol>
          {isLocked
            ? <span class="submitted-frame">submitted</span>
            : (
              <button
                type="button"
                class="submitButton-frame"
                disabled={judged_count < frame$.length}
                title={judged_count < frame$.length ? `${frame$.length - judged_count} frames left to judge` : `submit ${round.round.title}`}
                onClick={() => void submitRound()}
              >
                submit
              </button>
            )}
        </div>
      </nav>
      <header class="header-frame">
        <h1 class="title-frame">{frame.title}</h1>
        <p class="description-frame">{frame.description}</p>
        <div class="labels-frame"><span class="label">{frame.language}</span></div>
      </header>
      <div class="sketches-frame">
        {drawn$.length === 1
          ? <Sketch_Frame drawn={drawn$[0]!.drawn} />
          : drawn$.map((sketch) => (
            <section class={pick.kind === "PICKED" && pick.label === sketch.label ? "sketch-frame isPicked-sketch" : "sketch-frame"} aria-label={`Sketch ${sketch.label}`}>
              <label class="pickRow-frame">
                <input
                  type="radio"
                  name={`sketch-${frame.id}`}
                  checked={pick.kind === "PICKED" && pick.label === sketch.label}
                  disabled={isLocked}
                  onChange={() => choose(sketch.label)}
                />
                <span class="sketchName-frame">Sketch {sketch.label}</span>
                <kbd class="key-frame">{sketch.label.toLowerCase()}</kbd>
              </label>
              <Sketch_Frame drawn={sketch.drawn} />
            </section>
          ))}
      </div>
      {frame.argument.kind === "NONE" ? null : (
        <section class="argument-frame" aria-label="The author's case">
          <h2 class="argumentTitle-frame">{drawn$.length === 1 ? "The author's case" : `The author's case: sketch ${frame.argument.sketch}`}</h2>
          <ul class="points-frame">{frame.argument.for$.map((point) => <li class="point-frame">{point}</li>)}</ul>
          {frame.argument.against$.length === 0 ? null : [
            <h3 class="againstTitle-frame">Why not</h3>,
            <ul class="points-frame">{frame.argument.against$.map((point) => <li class="point-frame">{point}</li>)}</ul>
          ]}
        </section>
      )}
      <section class="verdict-frame" aria-label="Verdict">
        <div class="marks-frame">
          {MARK$.map((mark_Each) => (
            <button
              type="button"
              class="mark-frame"
              data-mark={mark_Each}
              aria-pressed={verdict?.mark === mark_Each}
              disabled={(pick.kind === "NONE" && mark_Each !== "IDK") || isLocked}
              onClick={() => mark(mark_Each)}
            >
              {WORD_MARK[mark_Each]}
            </button>
          ))}
        </div>
        {pick.kind === "NONE" ? <p class="hint-frame">Pick a sketch first, or give idk without one.</p> : null}
        <label class="note-frame">
          <span class="noteName-frame">Note</span>
          <textarea
            class="noteText-frame"
            rows={3}
            value={note}
            placeholder="why, in your words"
            readOnly={isLocked}
            onInput={(event) => setNote(event.currentTarget.value)}
            onBlur={keepNote}
          />
        </label>
        <p class="save-frame" data-save={save.kind}>
          {isLocked ? "submitted: the verdicts are locked"
            : save.kind === "SAVING" ? "saving…" : save.kind === "SAVED" ? "saved" : save.kind === "FAILED" ? `not saved: ${save.message}` : verdict !== undefined ? "judged" : "not judged yet"}
        </p>
      </section>
      <nav class="bottom-frame" aria-label="Frame before and after">
        {before !== undefined ? <a href={hrefOf(before.id)}>← frame {index}</a> : <span />}
        {after !== undefined ? <a href={hrefOf(after.id)}>frame {index + 2} →</a> : <a href={`#${encodeURIComponent(target.id)}`}>rounds</a>}
      </nav>
    </main>
  )
}

function Sketch_Frame({
  drawn
}: {
  drawn: _Drawn_
}) {
  return (
    <div class="drawn-frame">
      <Drawn_View drawn={drawn} />
    </div>
  )
}
