import type { _Node_Tree_ } from "../../../../tree/Node.ts"
import type { _Beside_Spread_, _Level_Spread_, _Step_Spread_ } from "../../spread.ts"
import type { _When_Walk_ } from "../../walk.ts"
import { stateWordOf } from "./shown.ts"

export {
  Anchors,
  Stacks,
  Tree_Spread
}

const WORD__By_Kind: Record<_Step_Spread_["kind"], string> = {
  ANCHOR: "anchor",
  SIDEWAYS: "sideways",
  UP: "up",
  STOP: "stop",
  LEFT_OVER: "left over",
  DONE: "done"
}

const COLOUR__By_State: Record<_Level_Spread_["state"], number> = { REACHED: 1, LOOKED_AT: 0, STOPPED: 2 }

const KIND__By_How: Record<_Beside_Spread_["how"], { before: string | undefined, after: string | undefined }> = {
  SAME: { before: undefined, after: undefined },
  CHANGED: { before: "gone", after: "new" },
  INTO: { before: undefined, after: undefined },
  NOT_THE_SAME: { before: undefined, after: undefined }
}

// the anchor's two stacks, before and after: its token at the top, and under
// it each parent on the way up, matched in one colour, where it stopped in
// another, with what it's spread to beside it at each
function Stacks({
  step
}: {
  step: _Step_Spread_
}) {
  if (step.level$.length === 0) return <p class="done-walker">{step.kind === "DONE" ? "Every token's settled. In the trees below, only what's gone or new is marked." : "No anchor left: what's still over, by where it is."}</p>
  const cell = (level: _Level_Spread_, side: "before" | "after") => (
    <td class="cell-walker" data-colour={COLOUR__By_State[level.state]}>
      <span class="variant-walker">{level[side]?.variant}</span>
      {level[side]?.slot ? <span class="slot-walker"> as {level[side].slot}</span> : null}
      {level.beside$.length === 0 ? null : <span class="beside-walker">{level.beside$.map((each) => <span class="word-walker" data-how={each.how} data-kind={KIND__By_How[each.how][side]}>{each[side]}</span>)}</span>}
    </td>
  )
  return (
    <section class="climb-walker" aria-label={`The stacks from ${step.anchor}`}>
      <table class="climbTable-walker stacks-walker">
        <thead><tr><th /><th scope="col" class="place-walker">before</th><th scope="col" class="place-walker">after</th></tr></thead>
        <tbody>
          <tr><th scope="row" class="level-walker">anchor</th>{["before", "after"].map(() => <td class="cell-walker"><b class="rootToken-walker">{step.anchor}</b></td>)}</tr>
          {step.level$.map((level, index) => (
            <tr data-now={index === step.level$.length - 1 ? "" : undefined}>
              <th scope="row" class="level-walker">{index === 0 ? "its node" : `${index} up`}</th>
              {cell(level, "before")}
              {cell(level, "after")}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

// every anchor in turn, each the steps out from it, the one shown marked;
// pressing a step goes to it
function Anchors({
  step$,
  at,
  go
}: {
  step$: Array<_Step_Spread_>
  at: number
  go: (to: number) => void
}) {
  const start$ = step$.flatMap(({ kind, anchor }, index) => kind === "ANCHOR" || (anchor === "" && step$[index - 1]?.anchor !== "") ? [index] : [])
  return (
    <ol class="anchors-walker">
      {start$.map((start, index) => {
        const end = start$[index + 1] ?? step$.length, isNow = at >= start && at < end
        return (
          <li class="anchor-walker" data-now={isNow ? "" : undefined}>
            <button type="button" class="anchorName-walker" onClick={() => go(start)}>{step$[start]!.anchor === "" ? "what's left" : <b class="root-walker">{step$[start]!.anchor}</b>} <span class="places-walker">{end - start} {end - start === 1 ? "step" : "steps"}</span></button>
            {!isNow ? null : (
              <ol class="moves-walker">
                {step$.slice(start, end).map(({ kind, said }, offset) => (
                  <li><button type="button" class="move-walker" aria-current={start + offset === at ? "step" : undefined} data-later={start + offset > at ? "" : undefined} onClick={() => go(start + offset)}><span class="moveKind-walker" data-move={kind}>{WORD__By_Kind[kind]}</span><span>{said}</span></button></li>
                ))}
              </ol>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// a tree: a node not reached yet faint; the one it's at outlined, the one
// being looked at from there dashed; and of the tokens only those gone or new
// marked
function Tree_Spread({
  node,
  path,
  slot,
  when,
  snippet,
  step
}: {
  node: _Node_Tree_
  path: Array<number>
  slot: string
  when: _When_Walk_
  snippet: string
  step: _Step_Spread_
}) {
  const key = `${when} ${path.join(".")}`
  const isReached = step.kind === "DONE" || step.reached.has(key)
  return (
    <div class="node-walker spread-walker" data-reached={isReached ? "" : undefined} data-at={step.at$.includes(key) ? "" : undefined} data-looked={step.beside$.includes(key) ? "" : undefined}>
      <div class="head-walker">
        {slot === "" ? null : <span class="slot-walker">{slot}</span>}
        <span class="variant-walker">{node.variant}</span>
      </div>
      <div class="parts-walker">
        {node.part$.map((part, index) => {
          if ("node" in part) return <Tree_Spread node={part.node} path={[...path, index]} slot={part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join(" & ") : part.axis} when={when} snippet={snippet} step={step} />
          const text = [...snippet].slice(...part.span).join("")
          return part.kind === "SYNTAX"
            ? <span class="syntax-walker">{text}</span>
            : <span class="token-walker" data-kind={stateWordOf(step.settled.get(`${when} ${[...path, index].join(".")}`))}>{text}</span>
        })}
      </div>
    </div>
  )
}
