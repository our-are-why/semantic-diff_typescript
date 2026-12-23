import type { ComponentChildren } from "preact"
import type { _Node_Tree_ } from "../../../../tree/Node.ts"
import type { _Part_Node_ } from "../../../../tree/Part.ts"
import type { _Fact_Token_, _Shape_Gap_, _Step_Seals_ } from "../../seals.ts"
import type { _When_Walk_ } from "../../walk.ts"

export {
  Passes,
  Gaps,
  Tree_Seals
}

const WORD__By_Kind: Record<_Step_Seals_["kind"], string> = {
  START: "start",
  ONCE: "once each",
  PLACE: "same place",
  SPREAD: "spread",
  LAST_ONE: "last one",
  GAPS: "gaps",
  DONE: "done"
}

const WORD__By_Shape: Record<_Shape_Gap_, string> = {
  PUT_IN: "nothing before: put in",
  TAKEN_OUT: "nothing after: taken out",
  ONE_FOR_ONE: "one for one, of a kind",
  ANOTHER_KIND: "one for one, another kind",
  ORDER: "another order",
  SEVERAL: "several: more than one way"
}

const KIND__By_Fact: Record<_Fact_Token_, string> = {
  GONE: "gone",
  NEW: "new",
  THERE_TOO: "there too"
}

// every pass over the gaps, its steps under it, the one shown marked; pressing
// one goes to it
function Passes({
  step$,
  at,
  go
}: {
  step$: Array<_Step_Seals_>
  at: number
  go: (to: number) => void
}) {
  return (
    <ol class="moves-walker">
      {step$.map(({ kind, pass, said }, index) => (
        <li>
          {pass > 0 && step$[index - 1]?.pass !== pass ? <h3 class="pass-walker">Pass {pass}</h3> : null}
          <button type="button" class="move-walker" aria-current={index === at ? "step" : undefined} data-later={index > at ? "" : undefined} onClick={() => go(index)}>
            <span class="moveKind-walker">{WORD__By_Kind[kind]}</span><span>{said}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

// the gaps there are now, before and after, and what each is by its two sides;
// and at the end the space changed between two seals
function Gaps({
  step
}: {
  step: _Step_Seals_
}) {
  const { gap$, space$, tokens } = step
  const shown = (text: string) => text === "" ? <i class="none-walker">nothing</i> : <code>{text.length > 160 ? `${text.slice(0, 150)}…` : text}</code>
  return (
    <section class="gaps-walker" aria-label="Gaps">
      <p class="tally-walker"><b>{gap$.length}</b> {gap$.length === 1 ? "gap" : "gaps"}, holding <b>{tokens.open}</b> of {tokens.all} tokens; the rest sealed</p>
      {gap$.length === 0 ? null : (
        <table class="gapTable-walker">
          <thead><tr><th scope="col">before</th><th scope="col">after</th><th scope="col">what its sides say</th></tr></thead>
          <tbody>{gap$.map(({ before, after, shape }) => <tr data-shape={shape}><td>{shown(before)}</td><td>{shown(after)}</td><td class="shape-walker">{WORD__By_Shape[shape]}</td></tr>)}</tbody>
        </table>
      )}
      {space$.length === 0 ? null : (
        <>
          <p class="tally-walker"><b>{space$.length}</b> {space$.length === 1 ? "space" : "spaces"} changed between two seals</p>
          <ul class="spaces-walker">{space$.slice(0, 20).map(({ before, after, between: [one, other] }) => <li><code>{one}</code> {JSON.stringify(before)} → {JSON.stringify(after)} <code>{other}</code></li>)}</ul>
        </>
      )}
    </section>
  )
}

// a tree, what's sealed in it a tile, those side by side one; a gap's pieces
// outlined, open; and, at the end, of each token left what's known of it
function Tree_Seals({
  node,
  path,
  slot,
  when,
  point$,
  step,
  gapKey$
}: {
  node: _Node_Tree_
  path: Array<number>
  slot: string
  when: _When_Walk_
  point$: Array<string>
  step: _Step_Seals_
  gapKey$: Map<string, _Shape_Gap_>
}) {
  const keyOf = (index: number) => `${when} ${[...path, index].join(".")}`, key = `${when} ${path.join(".")}`
  const shown$: Array<ComponentChildren> = []
  for (let index = 0; index < node.part$.length;) {
    const part = node.part$[index]!, tile = step.sealed.get(keyOf(index)), start = index
    if (tile !== undefined) {
      while (index < node.part$.length && step.sealed.get(keyOf(index)) === tile) index++
      const text = point$.slice(firstOf(node.part$[start]!), lastOf(node.part$[index - 1]!)).join(""), isNow = Array.from({ length: index - start }, (_, offset) => keyOf(start + offset)).some((key) => step.now.has(key))
      shown$.push(<span class="tile-walker" data-now={isNow ? "" : undefined}><sup>{tile + 1}</sup>{text.length > 120 ? `${text.slice(0, 70)} … ${text.slice(-30)}` : text}</span>)
      continue
    }
    index++
    if ("node" in part) {
      shown$.push(<Tree_Seals node={part.node} path={[...path, start]} slot={part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join(" & ") : part.axis} when={when} point$={point$} step={step} gapKey$={gapKey$} />)
      continue
    }
    const text = point$.slice(...part.span).join(""), fact = step.fact$.get(keyOf(start))
    shown$.push(part.kind === "SYNTAX"
      ? <span class="syntax-walker" data-shape={gapKey$.get(keyOf(start))}>{text}</span>
      : <span class="token-walker" data-kind={fact === undefined ? undefined : KIND__By_Fact[fact]} data-shape={gapKey$.get(keyOf(start))}>{text}</span>)
  }
  return (
    <div class="node-walker seals-walker" data-placed={step.placed.has(key) ? "" : undefined} data-now={step.now.has(key) ? "" : undefined} data-shape={gapKey$.get(key)}>
      <div class="head-walker">
        {slot === "" ? null : <span class="slot-walker">{slot}</span>}
        <span class="variant-walker">{node.variant}</span>
      </div>
      <div class="parts-walker">{shown$}</div>
    </div>
  )
}

// where a part starts, and where it ends
function firstOf(part: _Part_Node_): number {
  return "node" in part ? firstOf(part.node.part$[0]) : part.span[0]
}

function lastOf(part: _Part_Node_): number {
  return "node" in part ? lastOf(part.node.part$.at(-1)!) : part.span[1]
}
