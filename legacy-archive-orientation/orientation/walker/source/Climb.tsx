import type { _Step_Walk_ } from "../../walk.ts"
import { climbOf, colourOf, stateWordOf } from "./shown.ts"

export { Climb }

// the token's own upside-down tree: the token at the top, a column for each
// place it's in, and under it what holds it there, a level at a time. Places
// still together have one colour. What else a holder has is shown once it's
// been gone down into, a word both sides have marked
function Climb({
  step$,
  at
}: {
  step$: Array<_Step_Walk_>
  at: number
}) {
  const { root, settled, level: level_now, kind } = step$[at]!
  const { place$, level$ } = climbOf(step$, at)
  if (kind === "DONE" || place$.length === 0) return <section class="climb-walker"><p class="done-walker">Every token's settled. In the trees below, only what's gone or new is marked.</p></section>
  const ordered$ = [...place$].sort((one, other) => Number(one.when === "AFTER") - Number(other.when === "AFTER"))
  return (
    <section class="climb-walker" aria-label={`The climb from ${root}`}>
      <table class="climbTable-walker">
        <thead>
          <tr>
            <th scope="col" class="level-walker" />
            {ordered$.map(({ when }, index) => <th scope="col" class="place-walker" data-first={when === "AFTER" && ordered$[index - 1]?.when === "BEFORE" ? "" : undefined}>{when === "BEFORE" ? "before" : "after"} {ordered$.slice(0, index + 1).filter((each) => each.when === when).length}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" class="level-walker">token</th>
            {ordered$.map(() => <td class="cell-walker"><b class="rootToken-walker">{root}</b></td>)}
          </tr>
          {level$.map(({ level, cell$ }) => (
            <tr data-now={level === level_now ? "" : undefined}>
              <th scope="row" class="level-walker">{level} up</th>
              {ordered$.map(({ key }) => {
                const cell = cell$.get(key)
                return cell === undefined ? <td class="cell-walker" /> : (
                  <td class="cell-walker" data-colour={colourOf(step$, at, cell.group)}>
                    <span class="variant-walker">{cell.variant}</span>
                    {cell.slot === "" ? null : <span class="slot-walker"> its {cell.slot}</span>}
                    {cell.beside$.length === 0 ? null : <span class="beside-walker">beside {cell.beside$.map(({ place, isShared }) => <span class="word-walker" data-shared={isShared ? "" : undefined} data-kind={stateWordOf(settled.get(place.key))}>{place.text}</span>)}</span>}
                  </td>
                )
              })}
            </tr>
          ))}
          <tr>
            <th scope="row" class="level-walker">so</th>
            {ordered$.map(({ key }) => {
              const state = settled.get(key)
              return <td class="cell-walker">{state === undefined ? null : <span class="stateWord-walker" data-kind={stateWordOf(state)}>{stateWordOf(state)}{state.kind === "STILL_HERE" ? ` ${state.number}` : ""}</span>}</td>
            })}
          </tr>
        </tbody>
      </table>
    </section>
  )
}
