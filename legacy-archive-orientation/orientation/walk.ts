// A walk from the tokens up, a step at a time, to be looked at in the walker
// (walker/) and talked over: nothing here is agreed.
//
// - Every different token is a root, and from it hang all the places it's in,
//   before and after. The deepest roots are walked first.
// - A token on one side only is gone, or new.
// - One in several places climbs: up to what holds each place, and where that's
//   the same, down into whatever else it holds, to its tokens. Places that
//   have a token in common there, one not all of them have, go together, by
//   the rarest first. A token met on the way that's on one side only is gone,
//   or new, there and then.
// - What nothing tells apart is still here all the same, the first taken for
//   the first: it's on both sides. Any more of it than the other side has are
//   gone, or new.
// - The language's own tokens, a ( or a const, are no roots: they say nothing
//   of which is which. Nor does the file, which holds everything.

import { type _Node_Tree_ } from "../../tree/Node.ts"
import { type _Part_Node_ } from "../../tree/Part.ts"

export {
  walkOf,
  type _Side_Walk_,
  type _When_Walk_,
  type _Place_Walk_,
  type _Step_Walk_,
  type _Cell_Walk_,
  type _State_Walk_
}

interface _Side_Walk_ {
  snippet: string
  tree: _Node_Tree_
}

type _When_Walk_ =
  | "BEFORE"
  | "AFTER"

// a place a token's in: the node that holds it, by the parts to follow from the
// file down, and its own among that node's
interface _Place_Walk_ {
  key: string
  when: _When_Walk_
  text: string
  path: Array<number>
  at: number
}

// a token settled: still here, with a number its match has too; new; or gone
type _State_Walk_ =
  | { kind: "STILL_HERE", number: number }
  | { kind: "NEW" }
  | { kind: "GONE" }

// where a place has got to: what holds it there, in which slot it's held, what
// else is in that, each word with whether the other side's places have it too,
// and which of the groups it's in
interface _Cell_Walk_ {
  place: _Place_Walk_
  holder: Array<number>
  variant: string
  slot: string
  beside$: Array<{ place: _Place_Walk_, isShared: boolean }>
  group: number
}

// one step: what's said of it, the root it's of, where each of its places has
// got to, how far up, and every token settled so far, by its place
interface _Step_Walk_ {
  kind:
    | "START"
    | "UP"
    | "DOWN"
    | "SETTLED"
    | "DONE"
  root: string
  level: number
  said: string
  cell$: Array<_Cell_Walk_>
  settled: ReadonlyMap<string, _State_Walk_>
}

interface _Group_ {
  id: number
  place$: Array<_Place_Walk_>
}

interface _Walk_ {
  tree$: Record<_When_Walk_, _Node_Tree_>
  root$: Map<string, Array<_Place_Walk_>>
  settled: Map<string, _State_Walk_>
  group_count: number
  match_count: number
}

const GONE_OR_NEW: Record<_When_Walk_, _State_Walk_> = { BEFORE: { kind: "GONE" }, AFTER: { kind: "NEW" } }

function walkOf(before: _Side_Walk_, after: _Side_Walk_): Array<_Step_Walk_> {
  const place$ = [...place$Of(before, "BEFORE"), ...place$Of(after, "AFTER")]
  const walk: _Walk_ = { tree$: { BEFORE: before.tree, AFTER: after.tree }, root$: Map.groupBy(place$, ({ text }) => text), settled: new Map(), group_count: 0, match_count: 0 }
  const deepest = (place$: Array<_Place_Walk_>) => Math.max(...place$.map(({ path }) => path.length))
  const root$ = [...walk.root$].sort(([, one], [, other]) => deepest(other) - deepest(one))
  return [...root$.flatMap(([text, place$]) => [...rootStep$(walk, text, place$)]), stepOf(walk, "DONE", "", 0, [], "Every token's settled.")]
}

// ----- a root

function* rootStep$(walk: _Walk_, text: string, all$: Array<_Place_Walk_>): Generator<_Step_Walk_> {
  const place$ = all$.filter(({ key }) => !walk.settled.has(key))
  if (place$.length === 0) return
  const [before, after] = sidesOf(place$), group = groupOf(walk, place$)
  yield stepOf(walk, "START", text, 0, cell$Of(walk, group, 1), `${quoted(text)} is in ${counted(before.length)} before and ${counted(after.length)} after.`)
  yield* before.length === 0 || after.length === 0 ? alone(walk, text, 0, group, "It's on one side only") : climb(walk, text, group, 1)
}

// a group on both sides, from a level up
function* climb(walk: _Walk_, text: string, group: _Group_, level: number): Generator<_Step_Walk_> {
  const [before, after] = sidesOf(group.place$)
  if (before.length === 1 && after.length === 1) {
    yield* matched(walk, text, level - 1, group, "Only one left on each side")
    return
  }
  const cell$ = cell$Of(walk, group, level), all = counted(group.place$.length)
  if (cell$.every(({ holder }) => holder.length === 0)) {
    yield* matched(walk, text, level - 1, group, "Up at the file, and nothing told them apart: the first taken for the first")
    return
  }
  // up: those held by the same kind of thing, in the same slot of it, together
  const kind$ = [...Map.groupBy(cell$, ({ variant, slot }) => `${variant} ${slot}`).values()].map((cell$) => ({ ...group, place$: cell$.map(({ place }) => place) }))
  if (kind$.length > 1) {
    const { together$, lone$ } = parted(walk, kind$)
    yield stepOf(walk, "UP", text, level, coloured(cell$, [...together$, ...lone$]), together$.length === 0
      ? "Up. What holds them isn't the same kind of thing before and after."
      : `Up. Not all of them are held by the same kind of thing: ${kind$.length} kinds.`)
    for (const lone of lone$) yield* alone(walk, text, level, lone, "Nothing on the other side is held like it")
    for (const each of together$) yield* climb(walk, text, each, level)
    return
  }
  const holder = `${cell$[0]!.variant}, the same for ${all}`
  if (cell$.every(({ beside$ }) => beside$.length === 0)) {
    yield stepOf(walk, "UP", text, level, cell$, `Up to ${holder}. Nothing else in it to tell them apart by.`)
    yield* climb(walk, text, group, level + 1)
    return
  }
  yield stepOf(walk, "UP", text, level, cell$, `Up to ${holder}. There's more in it: down into that.`)
  yield* down(walk, text, group, level, cell$)
}

// what else each place's holder has, down to its tokens
function* down(walk: _Walk_, text: string, group: _Group_, level: number, cell$: Array<_Cell_Walk_>): Generator<_Step_Walk_> {
  const met$ = unique(cell$.flatMap(({ beside$ }) => beside$.map(({ place }) => place)).filter(({ text, key }) => !walk.settled.has(key) && sidesOf(walk.root$.get(text)!).some((side) => side.length === 0)))
  for (const { key, when } of met$) walk.settled.set(key, GONE_OR_NEW[when])
  const met = met$.length === 0 ? "" : ` On the way, ${wordsOf(met$)} ${met$.length === 1 ? "is" : "are"} on one side only: ${[...new Set(met$.map(({ when }) => GONE_OR_NEW[when].kind.toLowerCase()))].join(" and ")}.`
  const shared$ = new Set(cell$.flatMap(({ beside$ }) => beside$.filter(({ isShared }) => isShared).map(({ place }) => place.text)))
  const { found$, rest$ } = byRarest(cell$)
  if (found$.length === 0) {
    yield stepOf(walk, "DOWN", text, level, cell$, `Down. ${shared$.size > 0 ? `They all have ${wordsOf([...shared$].map((text) => ({ text })))} beside them, so that doesn't tell them apart` : "Nothing beside them is the same before and after"}: up again.${met}`)
    yield* climb(walk, text, group, level + 1)
    return
  }
  const told$ = found$.map(({ place$ }) => ({ ...group, place$ })), left$ = rest$.length === 0 ? [] : [{ ...group, place$: rest$ }]
  const { together$, lone$ } = parted(walk, [...told$, ...left$])
  yield stepOf(walk, "DOWN", text, level, coloured(cell$, [...together$, ...lone$]), `Down. ${found$.map(({ word, place$ }) => `${counted(place$.length)} ${place$.length === 1 ? "has" : "have"} ${quoted(word)} beside it`).join(", ")}: that tells them apart.${met}`)
  for (const lone of lone$) yield* alone(walk, text, level, lone, "What's beside it is beside none on the other side")
  for (const each of together$) yield* climb(walk, text, each, level + 1)
}

// the places a word beside them tells from the rest, a word the other side has
// too and not all of them have: by the rarest first, each place once
function byRarest(cell$: Array<_Cell_Walk_>): { found$: Array<{ word: string, place$: Array<_Place_Walk_> }>, rest$: Array<_Place_Walk_> } {
  const having = (cell$: Array<_Cell_Walk_>) => [...Map.groupBy(cell$.flatMap((cell) => [...new Set(cell.beside$.map(({ place }) => place.text))].map((word) => ({ word, place: cell.place }))), ({ word }) => word)]
    .map(([word, each$]) => ({ word, place$: each$.map(({ place }) => place) }))
    .filter(({ place$ }) => place$.length < cell$.length && sidesOf(place$).every((side) => side.length > 0))
    .sort((one, other) => one.place$.length - other.place$.length)
  const found$: Array<{ word: string, place$: Array<_Place_Walk_> }> = []
  let left$ = cell$
  for (let [first] = having(left$); first !== undefined; [first] = having(left$)) {
    const { place$ } = first
    found$.push(first)
    left$ = left$.filter(({ place }) => !place$.includes(place))
  }
  return { found$, rest$: left$.map(({ place }) => place) }
}

// ----- how a group's settled

function* alone(walk: _Walk_, text: string, level: number, group: _Group_, why: string): Generator<_Step_Walk_> {
  for (const { key, when } of group.place$) walk.settled.set(key, GONE_OR_NEW[when])
  const said$ = [...new Set(group.place$.map(({ when }) => GONE_OR_NEW[when].kind.toLowerCase()))]
  yield stepOf(walk, "SETTLED", text, level, cell$Of(walk, group, Math.max(level, 1)), `${why}: ${said$.join(" and ")}.`)
}

function* matched(walk: _Walk_, text: string, level: number, group: _Group_, why: string): Generator<_Step_Walk_> {
  const [before, after] = sidesOf(group.place$), pair$ = before.slice(0, after.length).map((place, at) => [place, after[at]!])
  for (const pair of pair$) {
    walk.match_count++
    for (const { key } of pair) walk.settled.set(key, { kind: "STILL_HERE", number: walk.match_count })
  }
  for (const { key, when } of [...before.slice(after.length), ...after.slice(before.length)]) walk.settled.set(key, GONE_OR_NEW[when])
  const more = before.length === after.length ? "" : before.length > after.length ? ", and what's more of it is gone" : ", and what's more of it is new"
  yield stepOf(walk, "SETTLED", text, level, cell$Of(walk, group, Math.max(level, 1)), `${why}: still here${more}.`)
}

// ----- groups and cells

function groupOf(walk: _Walk_, place$: Array<_Place_Walk_>): _Group_ {
  return { id: walk.group_count++, place$ }
}

// groups each given a number of its own: those with places on both sides, and
// those on one
function parted(walk: _Walk_, group$: Array<_Group_>): { together$: Array<_Group_>, lone$: Array<_Group_> } {
  const numbered$ = group$.map((group) => ({ ...group, id: walk.group_count++ }))
  const isTogether = ({ place$ }: _Group_) => sidesOf(place$).every((side) => side.length > 0)
  return { together$: numbered$.filter(isTogether), lone$: numbered$.filter((group) => !isTogether(group)) }
}

function sidesOf(place$: Array<_Place_Walk_>): [Array<_Place_Walk_>, Array<_Place_Walk_>] {
  return [place$.filter(({ when }) => when === "BEFORE"), place$.filter(({ when }) => when === "AFTER")]
}

// where each of a group's places is, a level up: at 1, what holds the token
function cell$Of(walk: _Walk_, group: _Group_, level: number): Array<_Cell_Walk_> {
  const bare$ = group.place$.map((place) => {
    const holder = place.path.slice(0, Math.max(0, place.path.length - level + 1)), node = nodeAt(walk.tree$[place.when], holder)
    const from = level === 1 ? place.at : place.path[holder.length]
    const isFile = holder.length === 0
    return { place, holder, variant: node.variant, slot: isFile || level === 1 ? "" : slotOf(node.part$[from!]!), beside$: isFile ? [] : node.part$.flatMap((part, at) => at === from ? [] : place$In(part, place.when, holder, at, walk)), group: group.id }
  })
  const word$ = (when: _When_Walk_) => new Set(bare$.filter(({ place }) => place.when === when).flatMap(({ beside$ }) => beside$.map(({ text }) => text)))
  const before = word$("BEFORE"), after = word$("AFTER")
  return bare$.map((bare) => ({ ...bare, beside$: bare.beside$.map((place) => ({ place, isShared: before.has(place.text) && after.has(place.text) })) }))
}

function coloured(cell$: Array<_Cell_Walk_>, group$: Array<_Group_>): Array<_Cell_Walk_> {
  return cell$.map((cell) => ({ ...cell, group: group$.find(({ place$ }) => place$.includes(cell.place))!.id }))
}

function stepOf(walk: _Walk_, kind: _Step_Walk_["kind"], root: string, level: number, cell$: Array<_Cell_Walk_>, said: string): _Step_Walk_ {
  return { kind, root, level, said, cell$, settled: new Map(walk.settled) }
}

// ----- the trees

function nodeAt(tree: _Node_Tree_, path: Array<number>): _Node_Tree_ {
  return path.reduce((node, at) => (node.part$[at] as Extract<_Part_Node_, { node: _Node_Tree_ }>).node, tree)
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

function place$Of({ snippet, tree }: _Side_Walk_, when: _When_Walk_): Array<_Place_Walk_> {
  const point$ = [...snippet]
  const inside = (node: _Node_Tree_, path: Array<number>): Array<_Place_Walk_> => node.part$.flatMap((part, at) => "node" in part
    ? inside(part.node, [...path, at])
    : part.kind === "CONTENT" ? [{ key: `${when} ${[...path, at].join(".")}`, when, text: point$.slice(...part.span).join(""), path, at }] : [])
  return inside(tree, [])
}

// the places in one of a holder's parts
function place$In(part: _Part_Node_, when: _When_Walk_, holder: Array<number>, at: number, walk: _Walk_): Array<_Place_Walk_> {
  const start = `${when} ${[...holder, at].join(".")}`
  return [...walk.root$.values()].flat().filter(({ key }) => key === start || ("node" in part && key.startsWith(`${start}.`))).sort((one, other) => inOrder(one, other))
}

function inOrder(one: _Place_Walk_, other: _Place_Walk_): number {
  const a = [...one.path, one.at], b = [...other.path, other.at], at = a.findIndex((part, index) => part !== b[index])
  return at < 0 ? 0 : a[at]! - (b[at] ?? -1)
}

// ----- words

function quoted(text: string): string {
  return `“${text}”`
}

function counted(count: number): string {
  return `${count} ${count === 1 ? "place" : "places"}`
}

function wordsOf(place$: Array<{ text: string }>): string {
  return [...new Set(place$.map(({ text }) => quoted(text)))].join(", ")
}

function unique(place$: Array<_Place_Walk_>): Array<_Place_Walk_> {
  return [...new Map(place$.map((place) => [place.key, place])).values()]
}
