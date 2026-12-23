import { useState } from "preact/hooks"
import type { ComponentChildren } from "preact"
import type { _Step_Seals_ } from "../../seals.ts"
import { rowsOf, type _Line_Lined_ } from "./lined.ts"

export { Result }

// what came out of it and nothing of how: the two snippets side by side, what's
// sealed plain, a gap red before and green after, or blue where it's the same
// things in another order. Pointing at one lights it on both
function Result({
  before,
  after,
  step
}: {
  before: string
  after: string
  step: _Step_Seals_
}) {
  const [hover, setHover] = useState(-1)
  const point$: [Array<string>, Array<string>] = [[...before], [...after]], { gap$, space$, same$, tokens } = step
  // each character's gap, the innermost it's in; a line's indentation's in none
  const mark$ = point$.map((point$, side) => {
    const mark$ = new Int32Array(point$.length).fill(-1), byWidth = gap$.map(({ span$ }, index) => ({ span: span$[side]!, index })).sort((a, b) => (b.span[1] - b.span[0]) - (a.span[1] - a.span[0]))
    for (const { span: [from, to], index } of byWidth) mark$.fill(index, from, to)
    for (const { index, 0: { length } } of point$.join("").matchAll(/^[ \t]+/gm)) mark$.fill(-1, index, index + length)
    return mark$
  })
  const colourOf = (index: number, side: 0 | 1) => gap$[index]!.shape === "ORDER" ? "order" : side === 0 ? "before" : "after"
  const cell = (side: 0 | 1, line: _Line_Lined_ | undefined) => {
    if (line === undefined) return <><span class="lineNumber-result" /><span class="line-result" data-none="" /></>
    const text$ = point$[side], shown$: Array<ComponentChildren> = []
    // where there's nothing on this side, a tick where it'd be
    const tickAt = (place: number) => gap$.flatMap(({ span$ }, index) => span$[side]![0] === span$[side]![1] && span$[side]![0] === place ? [<span class="tick-result" data-colour={colourOf(index, side === 0 ? 1 : 0)} data-lit={hover === index ? "" : undefined} />] : [])
    const spaced = new Set(space$.flatMap(({ span$ }) => { const [from, to] = span$[side]!; return Array.from({ length: to - from }, (_, offset) => from + offset) }))
    for (let from = line.from; from < line.to;) {
      const gap = mark$[side]![from]!, isSpace = spaced.has(from)
      let to = from + 1
      while (to < line.to && mark$[side]![to] === gap && spaced.has(to) === isSpace && tickAt(to).length === 0) to++
      const text = text$.slice(from, to).join("")
      shown$.push(...tickAt(from), gap >= 0
        ? <span class="gap-result" data-colour={colourOf(gap, side)} data-lit={hover === gap ? "" : undefined} onMouseEnter={() => setHover(gap)} onMouseLeave={() => setHover(-1)}>{text}</span>
        : isSpace ? <span class="space-result">{text}</span> : text)
      from = to
    }
    shown$.push(...tickAt(line.to))
    return <><span class="lineNumber-result">{line.number}</span><span class="line-result">{shown$}</span></>
  }
  return (
    <section class="result-walker" aria-label="Result">
      <div class="code-result">
        {rowsOf(point$[0], point$[1], same$).map((row) => <div class="row-result">{cell(0, row.before)}{cell(1, row.after)}</div>)}
      </div>
      <p class="legend-result">
        <span><span class="gap-result" data-colour="before">red</span> only before</span>
        <span><span class="gap-result" data-colour="after">green</span> only after</span>
        <span><span class="gap-result" data-colour="order">blue</span> the same things, in another order</span>
        <span>plain: the same on both sides</span>
      </p>
      <p class="tally-walker">{gap$.length === 0 && space$.length === 0 ? "The same." : `${gap$.length} ${gap$.length === 1 ? "gap" : "gaps"}, ${tokens.open} of ${tokens.all} tokens in them${space$.length === 0 ? "" : `; ${space$.length} ${space$.length === 1 ? "space" : "spaces"} changed`}`}</p>
    </section>
  )
}
