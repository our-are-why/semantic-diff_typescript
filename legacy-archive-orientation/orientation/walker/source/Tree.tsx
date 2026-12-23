import type { _Node_Tree_ } from "../../../../tree/Node.ts"
import type { _Step_Walk_, _When_Walk_ } from "../../walk.ts"
import { colourOf, stateWordOf } from "./shown.ts"

export { Tree }

// a tree, its tokens marked and nothing else: gone or new in their colours, one
// still here plain. While a token's climbing, where each of its places has got
// to is outlined in its group's colour, and the words being looked at beside it
// dashed
function Tree({
  node,
  path,
  slot,
  when,
  snippet,
  step$,
  at
}: {
  node: _Node_Tree_
  path: Array<number>
  slot: string
  when: _When_Walk_
  snippet: string
  step$: Array<_Step_Walk_>
  at: number
}) {
  const { cell$, settled, kind } = step$[at]!
  const reached = kind !== "UP" && kind !== "DOWN" ? undefined : cell$.find(({ place, holder }) => place.when === when && holder.join(".") === path.join("."))
  return (
    <div class="node-walker" data-colour={reached === undefined ? undefined : colourOf(step$, at, reached.group)}>
      <div class="head-walker">
        {slot === "" ? null : <span class="slot-walker">{slot}</span>}
        <span class="variant-walker">{node.variant}</span>
      </div>
      <div class="parts-walker">
        {node.part$.map((part, index) => {
          if ("node" in part) return <Tree node={part.node} path={[...path, index]} slot={part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join(" & ") : part.axis} when={when} snippet={snippet} step$={step$} at={at} />
          const text = [...snippet].slice(...part.span).join("")
          if (part.kind === "SYNTAX") return <span class="syntax-walker">{text}</span>
          const key = `${when} ${[...path, index].join(".")}`, token = settled.get(key)
          const cell = cell$.find(({ place }) => place.key === key), isBeside = kind === "DOWN" && cell$.some(({ beside$ }) => beside$.some(({ place }) => place.key === key))
          return (
            <span class="token-walker" data-kind={stateWordOf(token)} data-walked={cell === undefined ? undefined : ""} data-colour={cell === undefined ? undefined : colourOf(step$, at, cell.group)} data-beside={isBeside ? "" : undefined}>
              {text}
            </span>
          )
        })}
      </div>
    </div>
  )
}
