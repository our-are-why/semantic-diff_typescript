import { useEffect, useMemo, useRef, useState } from "preact/hooks"
import { readerOf } from "../../../../tree/read.ts"
import { TYPESCRIPT__Description_Language } from "../../../../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { walkOf, type _Side_Walk_, type _Step_Walk_ } from "../../walk.ts"
import { spreadOf, type _Order_Spread_, type _Step_Spread_ } from "../../spread.ts"
import { sealsOf, type _Shape_Gap_, type _Step_Seals_ } from "../../seals.ts"
import { addressOf, EXAMPLE$, shownOf, type _Shown_, type _Way_Walker_ } from "./address.ts"
import { Climb } from "./Climb.tsx"
import { Tree } from "./Tree.tsx"
import { Roots } from "./Roots.tsx"
import { Anchors, Stacks, Tree_Spread } from "./Spread.tsx"
import { Gaps, Passes, Tree_Seals } from "./Seals.tsx"
import { Result } from "./Result.tsx"
import "./styles/Walker.css"

export { Walker }

const read = readerOf(TYPESCRIPT__Description_Language)

type _Walked_ =
  | { way: "SEALS", step$: Array<_Step_Seals_> }
  | { way: "SPREAD", step$: Array<_Step_Spread_> }
  | { way: "TOLD_APART", step$: Array<_Step_Walk_> }

type _Read_Walker_ =
  | { kind: "READ", side: _Side_Walk_ }
  | { kind: "UNREAD", upTo: string }

function sideOf(snippet: string): _Read_Walker_ {
  const reading = read("SourceFile", snippet)
  return reading.kind === "READ" ? { kind: "READ", side: { snippet, tree: reading.tree } } : { kind: "UNREAD", upTo: [...snippet].slice(0, reading.at).join("") }
}

// the walk over two snippets, a step at a time: what's said of the step, the
// token's climb, and both trees with what's settled so far
function Walker() {
  const [shown, setShown] = useState<_Shown_>(() => shownOf(window.location.hash))
  const { before, after, way, order } = shown
  const one = useMemo(() => sideOf(before), [before]), other = useMemo(() => sideOf(after), [after])
  const walked = useMemo((): _Walked_ => {
    if (one.kind !== "READ" || other.kind !== "READ") return { way: "TOLD_APART", step$: [] }
    return way === "SEALS" ? { way, step$: sealsOf(one.side, other.side) } : way === "SPREAD" ? { way, step$: spreadOf(one.side, other.side, order) } : { way, step$: walkOf(one.side, other.side) }
  }, [one, other, way, order])
  const step$: Array<{ kind: string, said: string }> = walked.step$
  const at = Math.min(shown.at, Math.max(0, step$.length - 1)), step = step$[at]
  const change = (part: Partial<_Shown_>) => setShown((shown) => ({ ...shown, ...part }))
  useEffect(() => window.history.replaceState(null, "", addressOf({ ...shown, at })), [shown, at])
  useEffect(() => {
    const onHash = () => setShown(shownOf(window.location.hash))
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  const go = (to: number) => change({ at: Math.max(0, Math.min(step$.length - 1, to)) })
  const isStart = ({ kind }: { kind: string }) => ["START", "ANCHOR", "LEFT_OVER", "ONCE", "DONE"].includes(kind)
  const nextRoot = () => { const next = step$.findIndex((step, index) => index > at && isStart(step)); go(next < 0 ? step$.length - 1 : next) }
  const lastRoot = () => go(step$.findLastIndex((step, index) => index < at && isStart(step)))
  const current = useRef({ go, at, nextRoot, lastRoot })
  current.current = { go, at, nextRoot, lastRoot }
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return
      const { go, at, nextRoot, lastRoot } = current.current
      const move = { ArrowRight: () => go(at + 1), ArrowLeft: () => go(at - 1), ArrowDown: nextRoot, ArrowUp: lastRoot }[event.key]
      if (move === undefined) return
      event.preventDefault()
      move()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const snippet = (title: string, value: string, reading: _Read_Walker_, onInput: (value: string) => void) => (
    <label class="snippet-walker">
      <span class="name-walker">{title}</span>
      <textarea class="text-walker" rows={Math.max(3, value.split("\n").length)} spellcheck={false} value={value} onInput={(event) => onInput(event.currentTarget.value)} />
      {reading.kind === "READ" ? null : <span class="unread-walker">Can't be read past “{reading.upTo.slice(-30)}”. It may be something the description doesn't have yet.</span>}
    </label>
  )
  const wayChoice = (value: _Way_Walker_, words: string) => <label class="choice-walker"><input type="radio" name="way" checked={way === value} onChange={() => change({ way: value, at: 0 })} />{words}</label>
  const orderChoice = (value: _Order_Spread_, words: string) => <label class="choice-walker"><input type="radio" name="order" checked={order === value} onChange={() => change({ order: value, at: 0 })} />{words}</label>
  const result = useMemo(() => one.kind === "READ" && other.kind === "READ" ? sealsOf(one.side, other.side).at(-1) : undefined, [one, other])
  const root = walked.way === "SPREAD" ? walked.step$[at]?.anchor : walked.way === "TOLD_APART" ? walked.step$[at]?.root : ""
  const gapKey$ = new Map<string, _Shape_Gap_>(walked.way === "SEALS" ? walked.step$[at]?.gap$.flatMap(({ shape, before$, after$ }) => [...before$, ...after$].map((key) => [key, shape] as const)) : [])
  return (
    <main class="container-walker">
      <header class="header-walker">
        <h1 class="title-walker">Before and after</h1>
        <label class="examples-walker">
          <span class="name-walker">Examples</span>
          <select value={String(EXAMPLE$.findIndex((each) => each.before === before && each.after === after))} onChange={(event) => { const example = EXAMPLE$[Number(event.currentTarget.value)]; if (example !== undefined) change({ before: example.before, after: example.after, at: 0 }) }}>
            <option value="-1">your own</option>
            {EXAMPLE$.map(({ title }, index) => <option value={String(index)}>{title}</option>)}
          </select>
        </label>
      </header>
      {result === undefined ? null : <Result before={before} after={after} step={result} />}
      <div class="snippets-walker">
        {snippet("Before, to edit", before, one, (before) => change({ before, at: 0 }))}
        {snippet("After, to edit", after, other, (after) => change({ after, at: 0 }))}
      </div>
      <details class="how-walker">
      <summary class="name-walker">How it got there</summary>
      <div class="choices-walker">
        <fieldset class="choiceSet-walker">
          <legend class="name-walker">The way</legend>
          {wayChoice("SEALS", "seals and gaps")}
          {wayChoice("SPREAD", "sideways, then up")}
          {wayChoice("TOLD_APART", "each token on its own")}
        </fieldset>
        {way !== "SPREAD" ? null : (
          <fieldset class="choiceSet-walker">
            <legend class="name-walker">Which anchor first</legend>
            {orderChoice("DEEPEST", "the deepest anywhere")}
            {orderChoice("FIRST_PATH", "the first path's (post-order)")}
          </fieldset>
        )}
      </div>
      {step === undefined || one.kind !== "READ" || other.kind !== "READ" ? null : (
        <>
          <div class="bar-walker">
            <div class="buttons-walker">
              <button type="button" onClick={() => go(0)} disabled={at === 0} title="to the start">start</button>
              <button type="button" onClick={() => go(at - 1)} disabled={at === 0} title="←">← back</button>
              <button type="button" class="next-walker" onClick={() => go(at + 1)} disabled={at === step$.length - 1} title="→">next →</button>
              <button type="button" onClick={nextRoot} disabled={at === step$.length - 1} title="↓">{way === "SEALS" ? "next pass ↓" : way === "SPREAD" ? "next anchor ↓" : "next token ↓"}</button>
              <button type="button" onClick={() => go(step$.length - 1)} disabled={at === step$.length - 1} title="to the end">end</button>
              <span class="count-walker">step {at + 1} of {step$.length}</span>
            </div>
            <input class="slider-walker" type="range" min={0} max={step$.length - 1} value={at} aria-label="step" onInput={(event) => go(Number(event.currentTarget.value))} />
            <p class="said-walker" aria-live="polite">{root === "" || root === undefined ? null : <b class="root-walker">{root}</b>}{step.said}</p>
          </div>
          {walked.way === "SEALS" ? (
            <div class="spreadMiddle-walker">
              <Gaps step={walked.step$[at]!} />
              <Passes step$={walked.step$} at={at} go={go} />
            </div>
          ) : walked.way === "SPREAD"
            ? (
              <div class="spreadMiddle-walker">
                <Stacks step={walked.step$[at]!} />
                <Anchors step$={walked.step$} at={at} go={go} />
              </div>
            )
            : (
              <div class="middle-walker">
                <Roots step$={walked.step$} at={at} go={go} />
                <Climb step$={walked.step$} at={at} />
              </div>
            )}
          <div class="trees-walker">
            {([["Before", "BEFORE", one.side], ["After", "AFTER", other.side]] as const).map(([title, when, side]) => (
              <section class="tree-walker" aria-label={title}>
                <h2 class="name-walker">{title}</h2>
                {walked.way === "SEALS"
                  ? <Tree_Seals node={side.tree} path={[]} slot="" when={when} point$={[...side.snippet]} step={walked.step$[at]!} gapKey$={gapKey$} />
                  : walked.way === "SPREAD"
                  ? <Tree_Spread node={side.tree} path={[]} slot="" when={when} snippet={side.snippet} step={walked.step$[at]!} />
                  : <Tree node={side.tree} path={[]} slot="" when={when} snippet={side.snippet} step$={walked.step$} at={at} />}
              </section>
            ))}
          </div>
        </>
      )}
      </details>
    </main>
  )
}
