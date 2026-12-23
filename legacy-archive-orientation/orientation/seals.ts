// What's beyond question the same on both sides, sealed, and the gaps left
// between: a step at a time, to be looked at in the walker and talked over.
// Nothing here is agreed.
//
// - A piece is a node with all that's in it, or a token. Whether two are
//   exactly the same is all that's ever asked of what's in them.
// - A gap is what lies between two neighbours that are fixed, before and
//   after, in a pair of parents that are the same place. At the start there's
//   one: all that's in the two files.
// - In a gap, a piece once on each side has one of its own on the other.
// - From those up: each says which parent its own has there, and a parent's
//   own is the one more of its children say than say all the others, and that
//   says the same of it. It's then a child that says so in its turn. What came
//   from under another kind of parent has no say.
// - A piece is sealed where each parent up to the gap is the other's own: one
//   there exactly, but somewhere else, isn't.
// - Then from what's fixed, and from a place's own ends, on to the next while
//   it's exactly the same. One that could be sealed two ways isn't.
// - One left on each side of a gap, of a kind, is the same place.
// - And the same again in every gap left, till nothing more is sealed.
//
// No order anything's done in changes what's sealed: nothing's ever chosen.

import { type _Node_Tree_ } from "../../tree/Node.ts"
import { type _Part_Node_ } from "../../tree/Part.ts"
import { kept } from "../../tree/kept.ts"
import { type _Side_Walk_, type _When_Walk_ } from "./walk.ts"

export {
  sealsOf,
  type _Step_Seals_,
  type _Gap_Seals_,
  type _Shape_Gap_,
  type _Space_Seals_,
  type _Fact_Token_
}

// what a gap is by what's on each side of it: nothing before; nothing after;
// one thing each side, of one kind or of two; fixed ones in it, in another
// order; or several, with more than one way to pair them
type _Shape_Gap_ =
  | "PUT_IN"
  | "TAKEN_OUT"
  | "ONE_FOR_ONE"
  | "ANOTHER_KIND"
  | "ORDER"
  | "SEVERAL"

// a gap's pieces, by their places, and as they're written; and the stretch of
// text it is on each side, an empty one where there's nothing, after the
// neighbour before it
interface _Gap_Seals_ {
  shape: _Shape_Gap_
  span$: [_Span_Seals_, _Span_Seals_]
  before$: Array<string>
  after$: Array<string>
  before: string
  after: string
}

type _Span_Seals_ = [
  number,
  number
]

// two sealed tokens side by side on both sides, and the space between them,
// not the same
interface _Space_Seals_ {
  before: string
  after: string
  between: [string, string]
  // where the space is on each side
  span$: [_Span_Seals_, _Span_Seals_]
}

// a writer's token not sealed: in no gap on the other side, so gone, or new;
// or in one there too, which says nothing of which it is
type _Fact_Token_ =
  | "GONE"
  | "NEW"
  | "THERE_TOO"

interface _Step_Seals_ {
  kind:
    | "START"
    | "ONCE"
    | "PLACE"
    | "SPREAD"
    | "LAST_ONE"
    | "GAPS"
    | "DONE"
  pass: number
  said: string
  // each sealed piece, by its place, and its seal's number, one for all that
  // lie side by side on both sides; each place's parents, and their pair's
  sealed: ReadonlyMap<string, number>
  placed: ReadonlyMap<string, number>
  // what this step's about
  now: ReadonlySet<string>
  gap$: Array<_Gap_Seals_>
  // the writer's tokens there are, and those in gaps
  tokens: { all: number, open: number }
  // at the end, what's known of each left, and the space changed between seals
  fact$: ReadonlyMap<string, _Fact_Token_>
  space$: Array<_Space_Seals_>
  // and where each sealed token starts, before and after
  same$: Array<[number, number]>
}

interface _Piece_ {
  key: string
  when: _When_Walk_
  variant: string
  // a number for what it is, whole, the same for the same
  whole: number
  // how many of the writer's tokens it holds, or is
  weight: number
  parent: _Piece_ | undefined
  at: number
  child$: Array<_Piece_>
  from: number
  to: number
}

type _Pair_ = [
  _Piece_,
  _Piece_
]

interface _Gap_ {
  before$: Array<_Piece_>
  after$: Array<_Piece_>
  isOrder: boolean
  // where it starts on each side, for one with nothing there
  from$: [number, number]
}

interface _Seals_ {
  root: _Pair_
  point$: Record<_When_Walk_, Array<string>>
  // each fixed piece's own on the other side: sealed, or the same place
  sealed: Map<_Piece_, _Piece_>
  placed: Map<_Piece_, _Piece_>
  pass: number
}

function sealsOf(before: _Side_Walk_, after: _Side_Walk_): Array<_Step_Seals_> {
  const number$ = new Map<string, number>(), numbered = (said: string) => kept(number$, said, () => number$.size)
  const root: _Pair_ = [pieceOf(before, "BEFORE", numbered), pieceOf(after, "AFTER", numbered)]
  const seals: _Seals_ = { root, point$: { BEFORE: [...before.snippet], AFTER: [...after.snippet] }, sealed: new Map(), placed: new Map(), pass: 0 }
  fix(seals.placed, root)
  return [...step$Of(seals)]
}

function* step$Of(seals: _Seals_): Generator<_Step_Seals_> {
  yield stepOf(seals, "START", [], "Nothing's sealed: one gap, all there is.")
  for (let gap$ = gapsOf(seals), isMore = true; isMore; gap$ = gapsOf(seals)) {
    seals.pass++
    isMore = yield* passOver(seals, gap$)
  }
  seals.pass = 0
  yield stepOf(seals, "DONE", [], "Nothing more can be sealed. What's left is in the gaps, and each says what it is by what's on its two sides.")
}

// ----- one pass, over every gap there is

function* passOver(seals: _Seals_, gap$: Array<_Gap_>): Generator<_Step_Seals_, boolean> {
  const once$ = gap$.map((gap) => onceIn(seals, gap)), all$ = once$.flat()
  if (all$.length > 0) yield stepOf(seals, "ONCE", all$, `${seals.pass === 1 ? "" : "The same again in each gap. "}Exactly the same, and once on each side: ${counted(all$.length, "piece")}, ${listed(seals, all$)}.`)
  const settled$ = gap$.map((gap, index) => settle(seals, gap, once$[index]!)), seal$ = settled$.flatMap(({ seal$ }) => seal$), place$ = settled$.flatMap(({ place$ }) => place$)
  for (const pair of seal$) fix(seals.sealed, pair)
  for (const pair of place$) fix(seals.placed, pair)
  const loose = all$.length - seal$.length
  if (all$.length > 0) yield stepOf(seals, "PLACE", [...seal$, ...place$], `${seal$.length === 0 ? "None" : seal$.length === all$.length ? "All" : `${seal$.length}`} of them held by the same place on both sides: sealed.${loose === 0 ? "" : ` ${loose === 1 ? "One is" : `${loose} are`} there exactly, but somewhere else: left.`}`)
  const grown = yield* grow(seals)
  const isMore = seal$.length + place$.length > 0 || grown, left$ = gapsOf(seals)
  if (isMore) yield stepOf(seals, "GAPS", [], left$.length === 0 ? "No gap's left: all of it is the same." : `${counted(left$.length, "gap")} left.`)
  return isMore && left$.length > 0
}

// the biggest pieces of a gap that are once on each side of it
function onceIn(seals: _Seals_, { before$, after$ }: _Gap_): Array<_Pair_> {
  const open$ = (piece: _Piece_): Array<_Piece_> => fixedOf(seals, piece) !== undefined ? [] : [piece, ...piece.child$.flatMap(open$)]
  const here$ = Map.groupBy([...before$, ...after$].flatMap(open$), ({ whole }) => whole)
  const inside = (piece: _Piece_): Array<_Pair_> => {
    if (fixedOf(seals, piece) !== undefined) return []
    const same$ = here$.get(piece.whole)!, [one, other] = same$
    return piece.weight > 0 && same$.length === 2 && one!.when !== other!.when ? [[one!, other!]] : piece.child$.flatMap(inside)
  }
  return before$.flatMap(inside)
}

// from a gap's candidates up, children before their parent: the parents that
// are each other's own; and of the candidates and of them, those whose parents
// are all the way to the gap
function settle(seals: _Seals_, { before$, after$ }: _Gap_, once$: Array<_Pair_>): { seal$: Array<_Pair_>, place$: Array<_Pair_> } {
  const own = new Map<_Piece_, _Piece_>(), say = new Map<_Piece_, number>(), place$: Array<_Pair_> = [], top$ = new Set([...before$, ...after$])
  const join = (pair: _Pair_, weight: number) => {
    fix(own, pair)
    for (const piece of pair) say.set(piece, weight)
  }
  // the parent more of a piece's children say than say all the others, and
  // how much says so
  const saidOf = (piece: _Piece_): [_Piece_, number] | undefined => {
    const said$ = new Map<_Piece_, number>()
    for (const child of piece.child$) {
      const other = own.get(child)
      if (other?.parent?.variant === piece.variant && !top$.has(other)) said$.set(other.parent, (said$.get(other.parent) ?? 0) + say.get(child)!)
    }
    const all = [...said$.values()].reduce((sum, each) => sum + each, 0)
    return [...said$].find(([, each]) => 2 * each > all)
  }
  const up = (piece: _Piece_) => {
    if (own.has(piece)) return
    piece.child$.forEach(up)
    const [other, weight] = saidOf(piece) ?? []
    if (other === undefined || own.has(other) || saidOf(other)?.[0] !== piece) return
    join([piece, other], weight!)
    place$.push([piece, other])
  }
  const isHeld = ([one, other]: _Pair_): boolean => top$.has(one) || top$.has(other) ? top$.has(one) && top$.has(other) : own.get(one.parent!) === other.parent && isHeld([one.parent!, other.parent!])
  for (const pair of once$) join(pair, pair[0].weight)
  before$.filter((piece) => fixedOf(seals, piece) === undefined).forEach(up)
  return { seal$: once$.filter(isHeld), place$: place$.filter(isHeld) }
}

// on from what's fixed, and in from each place's ends, while it's the same;
// then the last one left on each side; and again, till neither gives more
function* grow(seals: _Seals_): Generator<_Step_Seals_, boolean> {
  let isGrown = false
  while (true) {
    const next$ = placePair$(seals).flatMap(([x, y]) => nextTo(seals, x, y))
    for (const pair of next$) fix(seals.sealed, pair)
    if (next$.length > 0) yield stepOf(seals, "SPREAD", next$, `On to their neighbours, and in from the ends of what holds them, while it's exactly the same: ${counted(next$.length, "piece")} more, ${listed(seals, next$)}.`)
    const last$ = gapsOf(seals).filter(({ isOrder }) => !isOrder).flatMap(({ before$: [one, ...one$], after$: [other, ...other$] }): Array<_Pair_> => one !== undefined && other !== undefined && one$.length + other$.length === 0 && one.variant === other.variant && one.child$.length > 0 ? [[one, other]] : [])
    for (const pair of last$) fix(seals.placed, pair)
    if (last$.length > 0) yield stepOf(seals, "LAST_ONE", last$, `The only one left on each side between the same neighbours, and of a kind: the same place. ${listed(seals, last$)}. Into ${last$.length === 1 ? "it" : "them"}.`)
    if (next$.length + last$.length === 0) return isGrown
    isGrown = true
  }
}

// what can be sealed in a pair of parents by being next to what's fixed, or
// to their ends; each run from there goes as far as it can by itself, and a
// piece two runs would seal differently isn't
function nextTo(seals: _Seals_, x: _Piece_, y: _Piece_): Array<_Pair_> {
  const claim$ = new Map<_Piece_, Set<_Piece_>>()
  const run = (i: number, j: number, way: 1 | -1) => {
    for (let one = x.child$[i], other = y.child$[j]; one !== undefined && other !== undefined && one.whole === other.whole && fixedOf(seals, one) === undefined && fixedOf(seals, other) === undefined; one = x.child$[i += way], other = y.child$[j += way]) {
      kept(claim$, one, () => new Set()).add(other)
      kept(claim$, other, () => new Set()).add(one)
    }
  }
  run(0, 0, 1)
  run(x.child$.length - 1, y.child$.length - 1, -1)
  for (const [one, other] of x.child$.flatMap((one) => { const other = fixedOf(seals, one); return other?.parent === y ? [[one, other] as const] : [] })) {
    run(one.at + 1, other.at + 1, 1)
    run(one.at - 1, other.at - 1, -1)
  }
  return [...claim$].flatMap(([one, other$]): Array<_Pair_> => { const [other] = other$; return one.when === "BEFORE" && other$.size === 1 && claim$.get(other!)!.size === 1 ? [[one, other!]] : [] })
}

// ----- the gaps

function gapsOf(seals: _Seals_): Array<_Gap_> {
  return placePair$(seals).sort(([a], [b]) => a.from - b.from || b.to - a.to).flatMap(([x, y]) => gapsIn(seals, x, y))
}

// in a pair of parents, what's between each two fixed neighbours; where fixed
// ones changed order, all of them from the first out of place to where both
// sides have had the same ones
function gapsIn(seals: _Seals_, x: _Piece_, y: _Piece_): Array<_Gap_> {
  const placeOf = (piece: _Piece_, other: _Piece_) => { const mate = fixedOf(seals, piece); return mate?.parent === other ? mate.at : -1 }
  const one$ = x.child$.map((piece) => placeOf(piece, y)), other$ = y.child$.map((piece) => placeOf(piece, x)), gap$: Array<_Gap_> = []
  const fresh = (): _Gap_ => ({ before$: [], after$: [], isOrder: false, from$: [x.child$[i - 1]?.to ?? x.from, y.child$[j - 1]?.to ?? y.from] })
  let i = 0, j = 0, gap = fresh()
  const close = () => {
    if (gap.before$.length + gap.after$.length > 0) gap$.push(gap)
  }
  while (i < one$.length || j < other$.length) {
    if (one$[i] === -1) gap.before$.push(x.child$[i++]!)
    else if (other$[j] === -1) gap.after$.push(y.child$[j++]!)
    else if (one$[i] === j) {
      close()
      i++
      j++
      gap = fresh()
    } else {
      let iTo = i, jTo = j
      for (let a = i, b = j; a <= iTo || b <= jTo;) {
        for (; a <= iTo; a++) jTo = Math.max(jTo, one$[a]!)
        for (; b <= jTo; b++) iTo = Math.max(iTo, other$[b]!)
      }
      gap.before$.push(...x.child$.slice(i, iTo + 1))
      gap.after$.push(...y.child$.slice(j, jTo + 1))
      gap.isOrder = true
      i = iTo + 1
      j = jTo + 1
    }
  }
  close()
  return gap$
}

function shapeOf({ before$, after$, isOrder }: _Gap_): _Shape_Gap_ {
  return isOrder ? "ORDER"
    : before$.length === 0 ? "PUT_IN"
    : after$.length === 0 ? "TAKEN_OUT"
    : before$.length > 1 || after$.length > 1 ? "SEVERAL"
    : before$[0]!.variant === after$[0]!.variant ? "ONE_FOR_ONE"
    : "ANOTHER_KIND"
}

// ----- what's known at the end

// of each of the writer's tokens in the gaps, whether its text is in one on
// the other side
function factOf(seals: _Seals_): Map<string, _Fact_Token_> {
  const open$ = (piece: _Piece_): Array<_Piece_> => seals.sealed.has(piece) ? [] : piece.child$.length === 0 ? piece.weight === 0 ? [] : [piece] : piece.child$.flatMap(open$)
  const token$ = seals.root.flatMap(open$), there = { BEFORE: new Set(token$.filter(({ when }) => when === "AFTER").map(({ whole }) => whole)), AFTER: new Set(token$.filter(({ when }) => when === "BEFORE").map(({ whole }) => whole)) }
  return new Map(token$.map(({ key, when, whole }) => [key, there[when].has(whole) ? "THERE_TOO" : when === "BEFORE" ? "GONE" : "NEW"]))
}

function leaf$(piece: _Piece_): Array<_Piece_> {
  return piece.child$.length === 0 ? [piece] : piece.child$.flatMap(leaf$)
}

// each sealed token's own on the other side
function mate$Of({ sealed }: _Seals_): Map<_Piece_, _Piece_> {
  return new Map([...sealed].flatMap(([one, other]) => { const other$ = leaf$(other); return leaf$(one).map((leaf, index) => [leaf, other$[index]!] as const) }))
}

// each two tokens side by side on both sides, sealed there, with another
// space between them now
function spacesOf(seals: _Seals_): Array<_Space_Seals_> {
  const mate = mate$Of(seals)
  const [one$, other$] = seals.root.map(leaf$) as [Array<_Piece_>, Array<_Piece_>], next = new Map(other$.map((leaf, index) => [leaf, other$[index + 1]]))
  const between = (a: _Piece_, b: _Piece_) => seals.point$[a.when].slice(a.to, b.from).join("")
  return one$.slice(1).flatMap((leaf, index): Array<_Space_Seals_> => {
    const last = one$[index]!, a = mate.get(last), b = mate.get(leaf)
    return a === undefined || b === undefined || next.get(a) !== b || between(last, leaf) === between(a, b) ? [] : [{ before: between(last, leaf), after: between(a, b), between: [textOf(seals, last), textOf(seals, leaf)], span$: [[last.to, leaf.from], [a.to, b.from]] }]
  })
}

// ----- helpers

function fix(fixed: Map<_Piece_, _Piece_>, [one, other]: _Pair_): void {
  fixed.set(one, other)
  fixed.set(other, one)
}

function fixedOf({ sealed, placed }: _Seals_, piece: _Piece_): _Piece_ | undefined {
  return sealed.get(piece) ?? placed.get(piece)
}

function placePair$({ placed }: _Seals_): Array<_Pair_> {
  return [...placed].filter(([{ when }]) => when === "BEFORE")
}

function stepOf(seals: _Seals_, kind: _Step_Seals_["kind"], now$: Array<_Pair_>, said: string): _Step_Seals_ {
  const isDone = kind === "DONE", gap$ = gapsOf(seals), weightOf = (piece: _Piece_): number => seals.sealed.has(piece) ? 0 : piece.child$.length === 0 ? piece.weight : piece.child$.reduce((sum, child) => sum + weightOf(child), 0)
  const spanOf = (piece$: Array<_Piece_>, from: number): _Span_Seals_ => piece$.length === 0 ? [from, from] : [piece$[0]!.from, piece$.at(-1)!.to]
  const written = (piece$: Array<_Piece_>) => piece$.length === 0 ? "" : seals.point$[piece$[0]!.when].slice(piece$[0]!.from, piece$.at(-1)!.to).join("")
  return {
    kind,
    pass: seals.pass,
    said,
    sealed: tilesOf(seals),
    placed: new Map(placePair$(seals).flatMap(([one, other], index) => [[one.key, index], [other.key, index]])),
    now: new Set(now$.flat().map(({ key }) => key)),
    gap$: gap$.map((gap) => ({ shape: shapeOf(gap), span$: [spanOf(gap.before$, gap.from$[0]), spanOf(gap.after$, gap.from$[1])], before$: gap.before$.map(({ key }) => key), after$: gap.after$.map(({ key }) => key), before: written(gap.before$), after: written(gap.after$) })),
    tokens: { all: seals.root[0].weight + seals.root[1].weight, open: weightOf(seals.root[0]) + weightOf(seals.root[1]) },
    fact$: isDone ? factOf(seals) : new Map(),
    space$: isDone ? spacesOf(seals) : [],
    same$: isDone ? [...mate$Of(seals)].flatMap(([one, other]): Array<[number, number]> => one.when === "BEFORE" && one.weight > 0 ? [[one.from, other.from]] : []) : []
  }
}

// each sealed piece's number, one next to another on both sides having its
function tilesOf({ sealed }: _Seals_): Map<string, number> {
  const tile$ = new Map<string, number>()
  let count = 0
  for (const [one, other] of [...sealed].filter(([{ when }]) => when === "BEFORE").sort(([a], [b]) => a.from - b.from || b.to - a.to)) {
    const last = one.parent?.child$[one.at - 1], isNext = last !== undefined && sealed.get(last)?.parent === other.parent && sealed.get(last)?.at === other.at - 1
    const number = isNext ? tile$.get(last.key)! : count++
    tile$.set(one.key, number)
    tile$.set(other.key, number)
  }
  return tile$
}

const SLOT__By_Kind: { [Kind in _Part_Node_["kind"]]: (part: Extract<_Part_Node_, { kind: Kind }>) => string } = {
  SYNTAX: () => "",
  CONTENT: () => "",
  SLOT: ({ label }) => label,
  SHARED: ({ label$ }) => label$.join(" & "),
  ATTRIBUTE: ({ axis }) => axis
}

function slotOf<Kind extends _Part_Node_["kind"]>(part: Extract<_Part_Node_, { kind: Kind }>): string {
  return SLOT__By_Kind[part.kind](part)
}

function pieceOf({ snippet, tree }: _Side_Walk_, when: _When_Walk_, numbered: (said: string) => number): _Piece_ {
  const point$ = [...snippet]
  const piece = (node: _Node_Tree_, path: Array<number>, parent: _Piece_ | undefined, at: number): _Piece_ => {
    const made: _Piece_ = { key: `${when} ${path.join(".")}`, when, variant: node.variant, whole: -1, weight: 0, parent, at, child$: [], from: 0, to: 0 }
    made.child$ = node.part$.map((part, index): _Piece_ => {
      if ("node" in part) return piece(part.node, [...path, index], made, index)
      const [from, to] = part.span
      return { key: `${when} ${[...path, index].join(".")}`, when, variant: part.kind, whole: numbered(`${part.kind} ${point$.slice(from, to).join("")}`), weight: part.kind === "CONTENT" ? 1 : 0, parent: made, at: index, child$: [], from, to }
    })
    made.whole = numbered(`${node.variant}(${made.child$.map(({ whole }, index) => `${slotOf(node.part$[index]!)}:${whole}`).join(" ")})`)
    made.weight = made.child$.reduce((sum, { weight }) => sum + weight, 0)
    made.from = made.child$[0]!.from
    made.to = made.child$.at(-1)!.to
    return made
  }
  return piece(tree, [], undefined, 0)
}

function textOf({ point$ }: _Seals_, { when, from, to }: _Piece_): string {
  return point$[when].slice(from, to).join("")
}

// ----- words

function counted(count: number, what: string): string {
  return `${count} ${what}${count === 1 ? "" : "s"}`
}

// the first few pairs, as they're written
function listed(seals: _Seals_, pair$: Array<_Pair_>): string {
  const said$ = pair$.filter(([{ weight }]) => weight > 0).slice(0, 4).map(([one]) => { const text = textOf(seals, one).replace(/\s+/g, " "); return `“${text.length > 24 ? `${text.slice(0, 22)}…` : text}”` })
  return said$.length === 0 ? "marks only" : `${said$.join(", ")}${pair$.length > said$.length ? " and others" : ""}`
}
