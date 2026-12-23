// What the walker's parts each need of the steps up to the one shown.

import type { _Cell_Walk_, _Place_Walk_, _State_Walk_, _Step_Walk_ } from "../../walk.ts"

export {
  token$Of,
  climbOf,
  colourOf,
  stateWordOf
}

// every token there is, all its places, and the step it's first come to: where
// its walk starts, or, where it's settled on another's way, that step
interface _Token_Walker_ {
  text: string
  index: number
  isOnTheWay: boolean
  place$: Array<_Place_Walk_>
}

function token$Of(step$: Array<_Step_Walk_>): Array<_Token_Walker_> {
  const start$ = step$.flatMap(({ kind, root, cell$ }, index) => kind === "START" ? [{ text: root, index, isOnTheWay: false, place$: cell$.map(({ place }) => place) }] : [])
  const met$ = [...Map.groupBy(new Map(step$.flatMap(({ cell$ }) => cell$.flatMap(({ beside$ }) => beside$.map(({ place }) => [place.key, place] as const)))).values(), ({ text }) => text)]
    .filter(([text]) => !start$.some((start) => start.text === text))
    .map(([text, place$]) => ({ text, index: step$.findIndex(({ settled }) => place$.some(({ key }) => settled.has(key))), isOnTheWay: true, place$ }))
  return [...start$, ...met$].sort((one, other) => one.index - other.index)
}

// the climb so far of the token at a step: each level it's got to, and where
// each place was there, as last seen
function climbOf(step$: Array<_Step_Walk_>, at: number): { place$: Array<_Place_Walk_>, level$: Array<{ level: number, cell$: Map<string, _Cell_Walk_> }> } {
  const start = step$.findLastIndex(({ kind }, index) => index <= at && kind === "START"), climbed$ = start < 0 ? [] : step$.slice(start, at + 1)
  const level$ = new Map<number, Map<string, _Cell_Walk_>>()
  for (const { kind, level, cell$ } of climbed$.filter(({ kind }) => kind === "UP" || kind === "DOWN")) {
    const row = level$.get(level) ?? new Map<string, _Cell_Walk_>()
    // what's beside is shown once it's been gone down into
    for (const cell of cell$) row.set(cell.place.key, kind === "DOWN" ? cell : { ...cell, beside$: row.get(cell.place.key)?.beside$ ?? [] })
    level$.set(level, row)
  }
  return { place$: climbed$[0]?.cell$.map(({ place }) => place) ?? [], level$: [...level$].map(([level, cell$]) => ({ level, cell$ })).sort((one, other) => one.level - other.level) }
}

// a group's colour among those of its token's climb, the first plain
function colourOf(step$: Array<_Step_Walk_>, at: number, group: number): number {
  const start = step$.findLastIndex(({ kind }, index) => index <= at && kind === "START")
  const group$ = [...new Set(step$.slice(Math.max(0, start), at + 1).flatMap(({ cell$ }) => cell$.map(({ group }) => group)))]
  return group$.indexOf(group) % 7
}

function stateWordOf(state: _State_Walk_ | undefined): string {
  return state === undefined ? "" : { STILL_HERE: "still here", NEW: "new", GONE: "gone" }[state.kind]
}
