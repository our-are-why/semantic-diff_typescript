// Another walk, a step at a time, to be looked at in the walker and talked
// over beside the first (walk.ts): nothing here is agreed.
//
// - An anchor: a token that's once on each side, what's sure. Where there's
//   none left, the rarest there is, the first taken for the first.
// - From it sideways: its siblings, each with the one in the same place on the
//   other side. In a list, one after another till they stop being the same; a
//   sibling in a slot of its own, whatever's in it, and down into it.
// - Then up, to the parent, where it's the same kind of node on both sides,
//   and sideways again; till the parent's another kind, or been reached.
// - What no anchor reached, in the end: what's left between two siblings
//   reached, in order, a kind with its kind; then the rest is gone, or new.
//
// A node reached is still here, though a token in it changed: that token's
// gone from there, and the one there now is new.

import { type _Node_Tree_ } from "../../tree/Node.ts"
import { type _Part_Node_ } from "../../tree/Part.ts"
import { type _Side_Walk_, type _State_Walk_, type _When_Walk_ } from "./walk.ts"

export {
  spreadOf,
  type _Step_Spread_,
  type _Order_Spread_,
  type _Level_Spread_,
  type _Beside_Spread_
}

// which anchor's first: the deepest anywhere, level by level from the bottom;
// or the first in the file, down its first path to the end and back, as a
// post-order visit comes to them
type _Order_Spread_ =
  | "DEEPEST"
  | "FIRST_PATH"

// a level of an anchor's climb, one to a level up: the node it's got to on each
// side, whether it's reached, only being looked at from, or where it stopped,
// and what's been looked at beside the way up
interface _Level_Spread_ {
  before: { variant: string, slot: string } | undefined
  after: { variant: string, slot: string } | undefined
  state:
    | "REACHED"
    | "LOOKED_AT"
    | "STOPPED"
  beside$: Array<_Beside_Spread_>
}

// two siblings, by their writer's tokens: the same; changed, only what's in
// it; to be gone down into; or not the same one
interface _Beside_Spread_ {
  before: string
  after: string
  how:
    | "SAME"
    | "CHANGED"
    | "INTO"
    | "NOT_THE_SAME"
}

interface _Step_Spread_ {
  kind:
    | "ANCHOR"
    | "SIDEWAYS"
    | "UP"
    | "STOP"
    | "LEFT_OVER"
    | "DONE"
  // the token the anchor's of, none once there are no more
  anchor: string
  said: string
  // the pair of nodes it's at, and the pair being looked at from there: their
  // places, none where there's no such node on a side
  at$: Array<string>
  beside$: Array<string>
  // the anchor's climb so far, from its own node up
  level$: Array<_Level_Spread_>
  settled: ReadonlyMap<string, _State_Walk_>
  // each node reached so far, by its place, and its pair's number
  reached: ReadonlyMap<string, number>
}

interface _Token_ {
  key: string
  when: _When_Walk_
  text: string
  node: _Spot_
}

// a node where it is in its tree
interface _Spot_ {
  key: string
  when: _When_Walk_
  variant: string
  slot: string
  depth: number
  whole: string
  parent: _Spot_ | undefined
  child$: Array<_Spot_>
  token$: Array<_Token_>
}

interface _Spread_ {
  anchor: string
  at$: Array<string>
  level$: Array<_Level_Spread_>
  twin: Map<_Spot_, _Spot_>
  reached: Map<string, number>
  settled: Map<string, _State_Walk_>
  token$: Array<_Token_>
  match_count: number
}

const GONE_OR_NEW: Record<_When_Walk_, _State_Walk_> = { BEFORE: { kind: "GONE" }, AFTER: { kind: "NEW" } }

function spreadOf(before: _Side_Walk_, after: _Side_Walk_, order: _Order_Spread_): Array<_Step_Spread_> {
  const one = spotOf(before, "BEFORE"), other = spotOf(after, "AFTER")
  const spread: _Spread_ = { anchor: "", at$: [], level$: [], twin: new Map(), reached: new Map(), settled: new Map(), token$: [...tokensIn(one), ...tokensIn(other)], match_count: 0 }
  return [...step$Of(spread, one, other, order)]
}

function* step$Of(spread: _Spread_, one: _Spot_, other: _Spot_, order: _Order_Spread_): Generator<_Step_Spread_> {
  for (let anchor = anchorOf(spread, order); anchor !== undefined; anchor = anchorOf(spread, order)) yield* from(spread, anchor)
  spread.anchor = ""
  spread.level$ = []
  yield* leftOver(spread, one, other)
  spread.at$ = []
  yield stepOf(spread, "DONE", [], "Every token's settled.")
}

// ----- an anchor, and out from it

interface _Anchor_ {
  one: _Token_
  other: _Token_
  before_count: number
  after_count: number
}

// the next: of the tokens on both sides in nodes not reached yet, one that's
// once on each, or, there being none, one of the fewest
function anchorOf({ token$, twin }: _Spread_, order: _Order_Spread_): _Anchor_ | undefined {
  const free$ = token$.filter(({ node }) => !twin.has(node))
  const root$ = [...Map.groupBy(free$, ({ text }) => text).values()].flatMap((place$) => {
    const before$ = place$.filter(({ when }) => when === "BEFORE"), after$ = place$.filter(({ when }) => when === "AFTER"), [one] = before$, [other] = after$
    return one === undefined || other === undefined ? [] : [{ one, other, before_count: before$.length, after_count: after$.length }]
  })
  const place = (anchor: _Anchor_) => order === "DEEPEST" ? -Math.max(anchor.one.node.depth, anchor.other.node.depth) : 0
  return root$.sort((a, b) => (a.before_count + a.after_count) - (b.before_count + b.after_count) || place(a) - place(b))[0]
}

function* from(spread: _Spread_, { one, other, before_count, after_count }: _Anchor_): Generator<_Step_Spread_> {
  spread.anchor = one.text
  spread.level$ = [levelOf(one.node, other.node, "REACHED")]
  reach(spread, one.node, other.node)
  at(spread, one.node, other.node)
  yield stepOf(spread, "ANCHOR", [], before_count + after_count === 2
    ? `${quoted(one.text)} is once on each side: an anchor.`
    : `${quoted(one.text)} is ${before_count} times before and ${after_count} after, and nothing left is surer: an anchor, the first taken for the first.`)
  let x = one.node, y = other.node
  while (true) {
    const X = x.parent, Y = y.parent
    if (X === undefined || Y === undefined) {
      yield stepOf(spread, "STOP", [], X === Y ? "Up at the file: done." : "One's up at the file and the other isn't: it stops here.")
      return
    }
    spread.level$.push(levelOf(X, Y, "LOOKED_AT"))
    const level = spread.level$.at(-1)!, stop = () => level.state = "STOPPED"
    if (spread.twin.get(X) === Y) {
      level.state = "REACHED"
      yield stepOf(spread, "STOP", [X, Y], `Its parent, the ${X.variant}, has been reached already: done.`)
      return
    }
    if (X.variant !== Y.variant) {
      stop()
      yield stepOf(spread, "STOP", [X, Y], `Its parent is ${anA(X.variant)} before and ${anA(Y.variant)} after, not the same kind: it stops here.`)
      return
    }
    if (x.slot !== y.slot) {
      stop()
      yield stepOf(spread, "STOP", [X, Y], `It's the ${x.slot} of its parent before and the ${y.slot} after, not the same place: it stops here.`)
      return
    }
    if (spread.twin.has(X) || spread.twin.has(Y)) {
      stop()
      yield stepOf(spread, "STOP", [X, Y], `Its parent, the ${X.variant}, has been reached already with another one: it stops here.`)
      return
    }
    yield* row(spread, X, Y, x, y)
    reach(spread, X, Y)
    level.state = "REACHED"
    at(spread, X, Y)
    yield stepOf(spread, "UP", [], `Up to its parent, ${anA(X.variant)} on both sides: still here.`)
    x = X
    y = Y
  }
}

// a parent's children, slot by slot: from a pair of them outward, where
// there's one, else from both ends in
function* row(spread: _Spread_, X: _Spot_, Y: _Spot_, x?: _Spot_, y?: _Spot_): Generator<_Step_Spread_> {
  const slot$ = [...new Set(X.child$.map(({ slot }) => slot))].filter((slot) => Y.child$.some((child) => child.slot === slot))
  for (const slot of slot$) {
    const one$ = X.child$.filter((child) => child.slot === slot), other$ = Y.child$.filter((child) => child.slot === slot)
    const i = x === undefined ? -1 : one$.indexOf(x), j = y === undefined ? -1 : other$.indexOf(y)
    if (one$.length === 1 && other$.length === 1) {
      if (i < 0) yield* inSlot(spread, one$[0]!, other$[0]!)
    } else if (i >= 0) {
      yield* along(spread, one$, other$, i, j, 1)
      yield* along(spread, one$, other$, i, j, -1)
    } else {
      yield* along(spread, one$, other$, -1, -1, 1)
      yield* along(spread, one$, other$, one$.length, other$.length, -1)
    }
  }
}

// the one sibling in a slot, with the one there on the other side
function* inSlot(spread: _Spread_, a: _Spot_, b: _Spot_): Generator<_Step_Spread_> {
  if (spread.twin.has(a) || spread.twin.has(b)) return
  if (a.variant !== b.variant) {
    beside(spread, a, b, "NOT_THE_SAME")
    yield stepOf(spread, "SIDEWAYS", [a, b], `Sideways to its ${a.slot}: ${anA(a.variant)} before and ${anA(b.variant)} after, not the same kind, so left.`)
    return
  }
  yield* pair(spread, a, b, `Sideways to its ${a.slot}`)
}

// one sibling after another in a list, one way, till they stop being the same
function* along(spread: _Spread_, one$: Array<_Spot_>, other$: Array<_Spot_>, i: number, j: number, way: 1 | -1): Generator<_Step_Spread_> {
  const side = way === 1 ? "right" : "left"
  for (let a = one$[i += way], b = other$[j += way]; a !== undefined && b !== undefined; a = one$[i += way], b = other$[j += way]) {
    if (spread.twin.get(a) === b) continue
    if (spread.twin.has(a) || spread.twin.has(b)) return
    if (!isSameItem(spread, a, b)) {
      beside(spread, a, b, "NOT_THE_SAME")
      yield stepOf(spread, "SIDEWAYS", [a, b], `Sideways, to the ${side}: ${quoted(shortOf(a))} and ${quoted(shortOf(b))} aren't the same, so no further this way.`)
      return
    }
    yield* pair(spread, a, b, `Sideways, to the ${side}`)
  }
}

// two in the same place, reached: all of them where they're the same, else
// their own tokens, and down into their children
function* pair(spread: _Spread_, a: _Spot_, b: _Spot_, how: string): Generator<_Step_Spread_> {
  if (a.whole === b.whole) {
    reachAll(spread, a, b)
    beside(spread, a, b, "SAME")
    yield stepOf(spread, "SIDEWAYS", [a, b], `${how}: ${quoted(shortOf(a))}, the same on both sides, all of it still here.`)
    return
  }
  reach(spread, a, b)
  const changed$ = [...a.token$, ...b.token$].filter(({ key }) => spread.settled.get(key)?.kind !== "STILL_HERE")
  const isLeaf = a.child$.length + b.child$.length === 0 && changed$.length > 0
  beside(spread, a, b, isLeaf ? "CHANGED" : "INTO")
  yield stepOf(spread, "SIDEWAYS", [a, b], isLeaf
    ? `${how}: ${anA(a.variant)} on both sides, still here, but ${quoted(shortOf(a))} is gone from it and ${quoted(shortOf(b))} is new.`
    : `${how}: ${anA(a.variant)} on both sides, still here, not all the same. Down into its children.`)
  yield* row(spread, a, b)
}

// whether two items of a list are the same one: the same whole; or a word in
// common, and none in either that's on the other side somewhere else, free
function isSameItem(spread: _Spread_, a: _Spot_, b: _Spot_): boolean {
  if (a.whole === b.whole) return true
  const free = (token: _Token_) => !spread.settled.has(token.key), one$ = tokensIn(a), other$ = tokensIn(b)
  const strays = (mine$: Array<_Token_>, theirs$: Array<_Token_>) => mine$.some(({ text }) => !theirs$.some((each) => each.text === text) && spread.token$.some((each) => each.text === text && each.when !== mine$[0]!.when && free(each)))
  return a.variant === b.variant && one$.some(({ text }) => other$.some((each) => each.text === text)) && !strays(one$, other$) && !strays(other$, one$)
}

// ----- what no anchor reached

function* leftOver(spread: _Spread_, one: _Spot_, other: _Spot_): Generator<_Step_Spread_> {
  if (!spread.twin.has(one)) reach(spread, one, other)
  const inside = function* (X: _Spot_): Generator<_Step_Spread_> {
    const Y = spread.twin.get(X)
    if (Y !== undefined) {
      const left$ = X.child$.filter((child) => !spread.twin.has(child)), right$ = Y.child$.filter((child) => !spread.twin.has(child))
      for (const a of left$) {
        const b = right$.find((each) => !spread.twin.has(each) && each.slot === a.slot && each.variant === a.variant && gapOf(spread, X, Y, a) === gapOf(spread, Y, X, each))
        if (b === undefined) continue
        at(spread, X, Y)
        yield* pair(spread, a, b, "Left over in the same place")
      }
      const rest$ = [...left$, ...right$].filter((each) => !spread.twin.has(each)), token$ = rest$.flatMap(tokensIn).filter(({ key }) => !spread.settled.has(key))
      for (const { key, when } of token$) spread.settled.set(key, GONE_OR_NEW[when])
      at(spread, X, Y)
      if (token$.length > 0) yield stepOf(spread, "LEFT_OVER", rest$, `Left over in the ${X.variant}, with nothing in their place: ${rest$.filter((each) => tokensIn(each).length > 0).map((each) => `${quoted(shortOf(each))} is ${GONE_OR_NEW[each.when].kind.toLowerCase()}`).join(", ")}.`)
    }
    for (const child of X.child$) yield* inside(child)
  }
  yield* inside(one)
  // in something new, what's inside may hold what's still here
  for (const { key, when } of spread.token$.filter(({ key }) => !spread.settled.has(key))) spread.settled.set(key, GONE_OR_NEW[when])
}

// which gap between the siblings reached a child's in: the number of the last
// one before it whose twin's in the other parent
function gapOf(spread: _Spread_, parent: _Spot_, other: _Spot_, child: _Spot_): number {
  const before = parent.child$.slice(0, parent.child$.indexOf(child)).findLast((each) => spread.twin.get(each)?.parent === other)
  return before === undefined ? 0 : spread.reached.get(before.key)!
}

// ----- reaching

// two nodes, each the other's: their own tokens still here where the other has
// the same text, else gone and new
function reach(spread: _Spread_, a: _Spot_, b: _Spot_): void {
  const number = spread.twin.size / 2 + 1
  spread.twin.set(a, b)
  spread.twin.set(b, a)
  spread.reached.set(a.key, number)
  spread.reached.set(b.key, number)
  const left$ = [...b.token$]
  for (const token of a.token$) {
    const found = left$.findIndex(({ text }) => text === token.text), [same] = found < 0 ? [] : left$.splice(found, 1)
    if (same !== undefined) spread.match_count++
    for (const { key } of same === undefined ? [] : [token, same]) spread.settled.set(key, { kind: "STILL_HERE", number: spread.match_count })
    if (same === undefined) spread.settled.set(token.key, GONE_OR_NEW.BEFORE)
  }
  for (const { key } of left$) spread.settled.set(key, GONE_OR_NEW.AFTER)
}

function reachAll(spread: _Spread_, a: _Spot_, b: _Spot_): void {
  if (!spread.twin.has(a) && !spread.twin.has(b)) reach(spread, a, b)
  a.child$.forEach((child, index) => reachAll(spread, child, b.child$[index]!))
}

function levelOf(one: _Spot_, other: _Spot_, state: _Level_Spread_["state"]): _Level_Spread_ {
  return { before: { variant: one.variant, slot: one.slot }, after: { variant: other.variant, slot: other.slot }, state, beside$: [] }
}

// what's been looked at from where the climb is, noted at the level it's
// going up to; past the climb, what's left over is at none
function beside(spread: _Spread_, a: _Spot_, b: _Spot_, how: _Beside_Spread_["how"]): void {
  spread.level$.at(-1)?.beside$.push({ before: how === "INTO" ? a.variant : shortOf(a), after: how === "INTO" ? b.variant : shortOf(b), how })
}

function at(spread: _Spread_, one: _Spot_, other: _Spot_): void {
  spread.at$ = [one.key, other.key]
}

function stepOf(spread: _Spread_, kind: _Step_Spread_["kind"], beside$: Array<_Spot_>, said: string): _Step_Spread_ {
  return { kind, anchor: spread.anchor, said, at$: spread.at$, beside$: beside$.map(({ key }) => key), level$: structuredClone(spread.level$), settled: new Map(spread.settled), reached: new Map(spread.reached) }
}

// ----- the trees

const SLOT__By_Kind: { [Kind in Extract<_Part_Node_, { node: _Node_Tree_ }>["kind"]]: (part: Extract<_Part_Node_, { kind: Kind }>) => string } = {
  SLOT: ({ label }) => label,
  SHARED: ({ label$ }) => label$.join(" & "),
  ATTRIBUTE: ({ axis }) => axis
}

type _Holder_ = Extract<_Part_Node_, { node: _Node_Tree_ }>

function slotOf<Kind extends _Holder_["kind"]>(part: Extract<_Holder_, { kind: Kind }>): string {
  return (SLOT__By_Kind[part.kind] as (part: Extract<_Holder_, { kind: Kind }>) => string)(part)
}

function spotOf({ snippet, tree }: _Side_Walk_, when: _When_Walk_): _Spot_ {
  const point$ = [...snippet]
  const spot = (node: _Node_Tree_, path: Array<number>, slot: string, parent: _Spot_ | undefined): _Spot_ => {
    const made: _Spot_ = { key: `${when} ${path.join(".")}`, when, variant: node.variant, slot, depth: path.length, whole: "", parent, child$: [], token$: [] }
    const said$ = node.part$.map((part, index) => {
      if ("node" in part) {
        const child = spot(part.node, [...path, index], slotOf(part), made)
        made.child$.push(child)
        return `${child.slot}:${child.whole}`
      }
      const text = point$.slice(...part.span).join("")
      if (part.kind === "CONTENT") made.token$.push({ key: `${when} ${[...path, index].join(".")}`, when, text, node: made })
      return text
    })
    made.whole = `${node.variant}(${said$.join(" ")})`
    return made
  }
  return spot(tree, [], "", undefined)
}

function tokensIn(spot: _Spot_): Array<_Token_> {
  return [...spot.token$, ...spot.child$.flatMap(tokensIn)]
}

// ----- words

function quoted(text: string): string {
  return `“${text}”`
}

function anA(word: string): string {
  return `${/^[AEIOU]/.test(word) ? "an" : "a"} ${word}`
}

// a node by its writer's tokens, the first few
function shortOf(spot: _Spot_): string {
  const text$ = tokensIn(spot).map(({ text }) => text)
  return text$.length === 0 ? spot.variant : `${text$.slice(0, 4).join(" ")}${text$.length > 4 ? " …" : ""}`
}
