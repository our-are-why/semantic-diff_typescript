// Two texts' lines side by side: those that hold the same sealed tokens on one
// row, and between them, what's left of each from the top.

export {
  rowsOf,
  type _Line_Lined_,
  type _Row_Lined_
}

// a line, its number from 1, and where it starts and ends, its line end not in
interface _Line_Lined_ {
  number: number
  from: number
  to: number
}

interface _Row_Lined_ {
  before: _Line_Lined_ | undefined
  after: _Line_Lined_ | undefined
}

function rowsOf(before: Array<string>, after: Array<string>, same$: Array<[number, number]>): Array<_Row_Lined_> {
  const one$ = linesOf(before), other$ = linesOf(after), row$: Array<_Row_Lined_> = []
  let i = 0, j = 0
  const upTo = (iTo: number, jTo: number) => {
    for (; i < iTo || j < jTo; i++, j++) row$.push({ before: i < iTo ? one$[i] : undefined, after: j < jTo ? other$[j] : undefined })
    i = iTo
    j = jTo
  }
  for (const [a, b] of inOrder(facing(one$, other$, same$))) {
    upTo(a, b)
    row$.push({ before: one$[i++], after: other$[j++] })
  }
  upTo(one$.length, other$.length)
  return row$
}

function linesOf(point$: Array<string>): Array<_Line_Lined_> {
  const line$: Array<_Line_Lined_> = []
  let from = 0
  point$.forEach((point, at) => {
    if (point !== "\n") return
    line$.push({ number: line$.length + 1, from, to: at })
    from = at + 1
  })
  if (from < point$.length) line$.push({ number: line$.length + 1, from, to: point$.length })
  return line$
}

// each line of the one with the line of the other that has the most of its
// sealed tokens
function facing(one$: Array<_Line_Lined_>, other$: Array<_Line_Lined_>, same$: Array<[number, number]>): Array<[number, number]> {
  const lineAt = (line$: Array<_Line_Lined_>) => { const at$ = line$.flatMap(({ from, to }, index) => Array.from({ length: to - from + 1 }, () => index)); return (place: number) => at$[place]! }
  const one = lineAt(one$), other = lineAt(other$)
  return [...Map.groupBy(same$, ([place]) => one(place))].map(([line, pair$]): [number, number] => {
    const most = [...Map.groupBy(pair$, ([, place]) => other(place))].sort(([, a], [, b]) => b.length - a.length)[0]!
    return [line, most[0]]
  }).sort(([a], [b]) => a - b)
}

// the longest run of them in order on both sides
function inOrder(pair$: Array<[number, number]>): Array<[number, number]> {
  interface _Run_ { pair: [number, number], last: _Run_ | undefined }
  const end$: Array<_Run_> = []
  for (const pair of pair$) {
    let low = 0, high = end$.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (end$[middle]!.pair[1] < pair[1]) low = middle + 1
      else high = middle
    }
    end$[low] = { pair, last: end$[low - 1] }
  }
  const run$: Array<[number, number]> = []
  for (let run = end$.at(-1); run !== undefined; run = run.last) run$.push(run.pair)
  return run$.reverse()
}
