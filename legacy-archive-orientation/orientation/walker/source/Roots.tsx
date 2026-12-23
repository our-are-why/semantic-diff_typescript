import type { _Step_Walk_ } from "../../walk.ts"
import { stateWordOf, token$Of } from "./shown.ts"

export { Roots }

// every token, in the order they're come to, with how many places it's in
// before and after, and how its places have been settled so far; one settled on
// another's way is set in, under it. Pressing one goes to where it's come to
function Roots({
  step$,
  at,
  go
}: {
  step$: Array<_Step_Walk_>
  at: number
  go: (to: number) => void
}) {
  const { root, settled } = step$[at]!
  return (
    <nav class="roots-walker" aria-label="Tokens">
      <h2 class="name-walker">Tokens, deepest first</h2>
      <ol class="rootList-walker">
        {token$Of(step$).map(({ text, index, isOnTheWay, place$ }) => {
          const state$ = [...new Set(place$.map(({ key }) => stateWordOf(settled.get(key))).filter((word) => word !== ""))]
          return (
            <li data-way={isOnTheWay ? "" : undefined}>
              <button type="button" class="rootButton-walker" aria-current={text === root ? "step" : undefined} onClick={() => go(index)}>
                <b>{text}</b>
                <span class="places-walker">{place$.filter(({ when }) => when === "BEFORE").length} → {place$.filter(({ when }) => when === "AFTER").length}</span>
                <span class="states-walker">{state$.map((word) => <span class="stateWord-walker" data-kind={word}>{word}</span>)}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
