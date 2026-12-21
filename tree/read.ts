// A snippet read as a tree, by its language's description and nothing else:
// no language's name, word or rule is here.
//
// - The description's made into functions once, one for each leaf of each
//   template, each only what its leaf asks: a slot on its line and nothing
//   more, a slot cut from the text first. Reading is calling them.
// - Each gives all it finds at a place, nothing found an empty list, so none
//   asks another whether it found anything.
// - Each part is the longest it can be, the first one first: a token the
//   longest the text gives, a node the longest of what may fill its slot,
//   and a template going on wherever it can. So a statement goes on over a
//   line's end where it can, and a comment's the thing's it's directly
//   above. Where a longest part leaves the rest unreadable, the next longest
//   is tried.
// - A node that may start with a node like itself, a sum with a sum, is
//   grown: what's read so far is put first in whatever may start with it,
//   again and again, for as long as something can.
// - A snippet is valid code. One that can't be read has something in it the
//   description hasn't, and says how far it was read.

import {
  type _Description_Language_,
  type _Element_Leaf_,
  type _SLOT_Element_,
  type _Binds_Slot_,
  type _Line_Slot_,
  type _Text_Slot_
} from "./Description.ts"
import { type _Node_Tree_ } from "./Node.ts"
import { type _Part_Node_ } from "./Part.ts"
import { automatonOf, type _Automaton_, type _Read_Automaton_, type _Ending_State_ } from "./automaton.ts"
import { expandVariant } from "./expand.ts"

export {
  readerOf,
  type _Reader_,
  type _Reading_
}

// reads a snippet as a node of the variant given
type _Reader_ = (variant: string, snippet: string) => _Reading_

// a snippet's tree; or, where it can't be read, how far it was, the end of
// the furthest token read, in code points
type _Reading_ =
  | { kind: "READ", tree: _Node_Tree_ }
  | { kind: "UNREAD", at: number }

// what's found at a place in a text
type _Find_<Found> = (text: _Text_, at: number) => Array<Found>

// a text being read, as far as its end, and what's been found in it
interface _Text_ {
  text: string
  node$: Map<string, Array<_Found_Node_>>
  chain$: Map<string, Array<_Found_Node_>>
  // by a step's key, how it came out, the one option it's left with
  settled$: Map<string, [_Option_Step_]>
  cut$: Map<number, _Text_>
  furthest: { at: number }
}

// a node found, where it starts and ends in the text
interface _Found_Node_ {
  variant: string
  start: number
  end: number
  rest: _Found_Rest_
}

// what's left of a node's parts, one after another, and where they end
type _Found_Rest_ =
  | { kind: "PART", part: _Found_Part_, rest: _Found_Rest_, end: number }
  | { kind: "END", end: number }

// a part found: a token, a node held, or a syntax token left out
type _Found_Part_ =
  | { kind: "TOKEN", token: _Token_, start: number, end: number }
  | { kind: "NODE", holder: _Holder_, node: _Found_Node_, end: number }
  | { kind: "OMITTED", end: number }

// what a token's part is, but for its span; and a holder's, but for its node
type _Token_ = Omit<Extract<_Part_Node_, { kind: "SYNTAX" }>, "span"> | Omit<Extract<_Part_Node_, { kind: "CONTENT" }>, "span">
type _Holder_ = Omit<Extract<_Part_Node_, { kind: "SLOT" }>, "node"> | Omit<Extract<_Part_Node_, { kind: "SHARED" }>, "node"> | Omit<Extract<_Part_Node_, { kind: "ATTRIBUTE" }>, "node">

// a description made ready to read by
interface _Ready_ {
  variant$: Map<string, _Ready_Variant_>
  // the variants a variant or a base stands for
  under: (name: string) => Array<string>
  axis$: Map<string, Array<string>>
  // how tight each variant binds, its level, by its base's order: the
  // tightest least, those in no level nothing
  level$: Map<string, number>
  syntaxAt: _Find_<number>
  wordAt: _Find_<number>
}

interface _Ready_Variant_ {
  automaton: _Automaton_
  // by a leaf's place in the template, what it finds
  find$: Array<_Find_<_Found_Part_>>
  // the nodes of the variant at a place, no looser than a level
  nodesAt: (text: _Text_, at: number, loosest: number) => Array<_Found_Node_>
}

function readerOf(description: _Description_Language_): _Reader_ {
  const ready = readyOf(description)
  return (variant, snippet) => {
    const text = textOf(snippet, { at: 0 }), point$ = pointsOf(snippet)
    const read$ = nodesFrom(ready, text, variant, skipped(text, 0))
      .filter((node) => skipped(text, node.end) === snippet.length)
      .filter((node) => node.rest.kind === "PART")
      .map((node): _Reading_ => ({ kind: "READ", tree: treeOf(node, point$) }))
    const [reading] = [...read$, { kind: "UNREAD" as const, at: point$[text.furthest.at]! }]
    return reading!
  }
}

// ----- a description made ready

type _Of_Kind_<Kind extends _Element_Leaf_["kind"]> = Extract<_Element_Leaf_, { kind: Kind }>

// for each kind of leaf, in a node of the variant own, what finds it
const FIND__By_Kind: { [Kind in _Element_Leaf_["kind"]]: (ready: _Ready_, leaf: _Of_Kind_<Kind>, own: string) => _Find_<_Found_Part_> } = {
  SYNTAX: (ready, { text$ }) => syntax(ready, text$),
  SYNTAX_PATTERN: (_ready, { pattern }) => tokens(CHOSEN__Token, pattern),
  OMISSIBLE: (ready, { text$, before }) => either(syntax(ready, text$), omitted(before)),
  CONTENT: (_ready, { pattern, except$ }) => excepting(except$, tokens(CONTENT__Token, pattern)),
  SLOT: (ready, leaf, own) => held({ kind: "SLOT", label: leaf.label }, slot(ready, leaf, own)),
  SHARED: (ready, { label$, fill$ }) => held({ kind: "SHARED", label$ }, longest(filled(ready, fill$, Infinity))),
  ATTRIBUTE: (ready, { axis }) => held({ kind: "ATTRIBUTE", axis }, longest(filled(ready, ready.axis$.get(axis)!, Infinity)))
}

// what fills a slot: the longest of what may, where on its line it's asked to
// be, never starting with what it's never to, from the text as it is or cut
function slot(ready: _Ready_, { fill$, binds, line, never$, text }: _SLOT_Element_, own: string): _Find_<_Found_Node_> {
  const loosest = LOOSEST__By_Binds[binds](ready.level$.get(own)!)
  return readFrom(text, unless(syntax(ready, never$), longest(lying(line, filled(ready, fill$, loosest)))))
}

function readFrom<Kind extends _Text_Slot_["kind"]>(text: Extract<_Text_Slot_, { kind: Kind }>, find: _Find_<_Found_Node_>): _Find_<_Found_Node_> {
  return FROM__By_Text[text.kind](text, find)
}

const FROM__By_Text: { [Kind in _Text_Slot_["kind"]]: (text: Extract<_Text_Slot_, { kind: Kind }>, find: _Find_<_Found_Node_>) => _Find_<_Found_Node_> } = {
  AS_READ: (_text, find) => find,
  CUT: ({ pattern }, find) => cut(pattern, find)
}

// the loosest level that may fill a slot in a node of a level
const LOOSEST__By_Binds: Record<_Binds_Slot_, (own: number) => number> = {
  ANY: () => Infinity,
  AS_TIGHT: (own) => own,
  TIGHTER: (own) => own - 1
}

const LIES__By_Line: Record<_Line_Slot_, (text: string, node: _Found_Node_) => boolean> = {
  ANYWHERE: () => true,
  SAME: (text, { start }) => !startsLine(text, start),
  ABOVE: (text, { start, end }) => startsLine(text, start) && linesAfter(text, end) < 2
}

// the slot a node may start with, by the leaf it starts with: none where
// that's a token, or a slot whose text's cut first, which is read apart
const STARTS__By_Kind: { [Kind in _Element_Leaf_["kind"]]: (leaf: _Of_Kind_<Kind>) => Array<_SLOT_Element_> } = {
  SYNTAX: none,
  SYNTAX_PATTERN: none,
  OMISSIBLE: none,
  CONTENT: none,
  SLOT: (leaf) => ({ AS_READ: [leaf], CUT: [] })[leaf.text.kind],
  SHARED: none,
  ATTRIBUTE: none
}

// a leaf's syntax tokens' texts
const TEXTS__By_Kind: { [Kind in _Element_Leaf_["kind"]]: (leaf: _Of_Kind_<Kind>) => Array<string> } = {
  SYNTAX: ({ text$ }) => text$,
  SYNTAX_PATTERN: none,
  OMISSIBLE: ({ text$ }) => text$,
  CONTENT: none,
  SLOT: none,
  SHARED: none,
  ATTRIBUTE: none
}

function none(): [] {
  return []
}

function startsOf<Kind extends _Element_Leaf_["kind"]>(leaf: _Of_Kind_<Kind>): Array<_SLOT_Element_> {
  return STARTS__By_Kind[leaf.kind](leaf)
}

function textsOf<Kind extends _Element_Leaf_["kind"]>(leaf: _Of_Kind_<Kind>): Array<string> {
  return TEXTS__By_Kind[leaf.kind](leaf)
}

function findOf<Kind extends _Element_Leaf_["kind"]>(ready: _Ready_, leaf: _Of_Kind_<Kind>, own: string): _Find_<_Found_Part_> {
  return FIND__By_Kind[leaf.kind](ready, leaf, own)
}

function readyOf(description: _Description_Language_): _Ready_ {
  const name$ = description.variant$.map(({ variant }) => variant)
  const under$ = new Map<string, () => Array<string>>([
    ...name$.map((variant) => [variant, () => [variant]] as const),
    ...description.base$.map(({ base, member$ }) => [base, () => member$.flatMap(under)] as const)
  ])
  function under(name: string): Array<string> {
    return under$.get(name)!()
  }
  const automaton$ = new Map(description.variant$.map((variant) => [variant.variant, automatonOf(expandVariant(description, variant))]))
  const texts = [...new Set([...automaton$.values()].flatMap(({ leaf$ }) => leaf$.flatMap(textsOf)))].sort((one, other) => other.length - one.length)
  const ready: _Ready_ = {
    variant$: new Map(),
    under,
    axis$: new Map(description.axis$.map(({ axis, option$ }) => [axis, option$])),
    level$: new Map([...name$.map((variant) => [variant, 0] as const), ...description.order$.flatMap(({ level$ }) => level$.flatMap((level, index) => level.flatMap(under).map((variant) => [variant, index + 1] as const)))]),
    syntaxAt: matching(texts.map((text) => text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&")).join("|")),
    wordAt: matching(description.word)
  }
  const start$ = startSlotsOf(automaton$)
  const grown$ = new Set(name$.filter((variant) => reached(start$, under, variant).has(variant)))
  const chain = chained(ready, start$, grown$)
  // each variant found on its own, but those that are grown, in a chain
  const nodesAt$ = new Map<string, _Ready_Variant_["nodesAt"]>([
    ...name$.map((variant) => [variant, (text: _Text_, at: number) => nodesFrom(ready, text, variant, at)] as const),
    ...[...grown$].map((variant) => [variant, (text: _Text_, at: number, loosest: number) => chain(text, at, loosest).filter((node) => node.variant === variant)] as const)
  ])
  for (const [variant, automaton] of automaton$) ready.variant$.set(variant, { automaton, find$: automaton.leaf$.map((leaf) => findOf(ready, leaf, variant)), nodesAt: nodesAt$.get(variant)! })
  return ready
}

// a slot a variant may start with, and its place in the template
interface _Start_ {
  next: number
  leaf: _SLOT_Element_
}

function startSlotsOf(automaton$: Map<string, _Automaton_>): Map<string, Array<_Start_>> {
  return new Map([...automaton$].map(([variant, { leaf$, state$ }]) => [variant, state$.get("START")!.next$.flatMap((next) => startsOf(leaf$[next]!).map((leaf) => ({ next, leaf })))]))
}

// the variants one may start with, and those they may, on and on
function reached(start$: Map<string, Array<_Start_>>, under: _Ready_["under"], variant: string): Set<string> {
  const startsWith = (variant: string) => start$.get(variant)!.flatMap(({ leaf }) => leaf.fill$.flatMap(under))
  const reached$ = new Set(startsWith(variant))
  for (const each of reached$) for (const further of startsWith(each)) reached$.add(further)
  return reached$
}

// ----- finding: small functions, each round another

// the pattern's match from a place, where it ends
function matching(pattern: string): _Find_<number> {
  const sticky = new RegExp(pattern, "uy")
  return ({ text }, at) => {
    sticky.lastIndex = at
    return sticky.test(text) ? [sticky.lastIndex] : []
  }
}

const CONTENT__Token: _Token_ = { kind: "CONTENT" }
const CHOSEN__Token: _Token_ = { kind: "SYNTAX", freedom: "CHOSEN" }
const FIXED__Token: _Token_ = { kind: "SYNTAX", freedom: "FIXED" }

function tokens(token: _Token_, pattern: string): _Find_<_Found_Part_ & { kind: "TOKEN" }> {
  const match = matching(pattern)
  return (text, at) => {
    const start = skipped(text, at)
    return match(text, start).filter((end) => end > start).map((end) => tokenOf(text, token, start, end))
  }
}

// one of these texts, whole: neither the start of a longer syntax token nor
// of a longer word
function syntax(ready: _Ready_, text$: Array<string>): _Find_<_Found_Part_> {
  const token = text$.length === 1 ? FIXED__Token : CHOSEN__Token
  return (text, at) => {
    const start = skipped(text, at)
    return ready.syntaxAt(text, start)
      .filter((end) => text$.includes(text.text.slice(start, end)))
      .filter((end) => ready.wordAt(text, start).every((word) => word <= end))
      .map((end) => tokenOf(text, token, start, end))
  }
}

function tokenOf(text: _Text_, token: _Token_, start: number, end: number): _Found_Part_ & { kind: "TOKEN" } {
  text.furthest.at = Math.max(text.furthest.at, end)
  return { kind: "TOKEN", token, start, end }
}

function omitted(before: string): _Find_<_Found_Part_> {
  const match = matching(before)
  return (text, at) => match(text, at).map(() => ({ kind: "OMITTED", end: at }))
}

function either<Found>(one: _Find_<Found>, other: _Find_<Found>): _Find_<Found> {
  return (text, at) => [...one(text, at), ...other(text, at)]
}

function excepting(except$: Array<string>, find: _Find_<_Found_Part_ & { kind: "TOKEN" }>): _Find_<_Found_Part_> {
  return (text, at) => find(text, at).filter(({ start, end }) => !except$.includes(text.text.slice(start, end)))
}

// what's found, where nothing of the other is
function unless<Found>(other: _Find_<unknown>, find: _Find_<Found>): _Find_<Found> {
  return (text, at) => other(text, at).length > 0 ? [] : find(text, at)
}

// what's found in the text a pattern matches and nowhere else, all of it
function cut(pattern: string, find: _Find_<_Found_Node_>): _Find_<_Found_Node_> {
  const match = matching(pattern)
  return (text, at) => match(text, at).flatMap((end) => {
    const inside = kept(text.cut$, end, () => textOf(text.text.slice(0, end), text.furthest))
    return find(inside, at).filter((node) => skipped(inside, node.end) === end)
  })
}

// every node of these names, no looser than a level
function filled(ready: _Ready_, name$: Array<string>, loosest: number): _Find_<_Found_Node_> {
  const variant$ = name$.flatMap(ready.under)
  return (text, at) => {
    const start = skipped(text, at)
    return variant$.flatMap((variant) => ready.variant$.get(variant)!.nodesAt(text, start, loosest))
  }
}

function lying(line: _Line_Slot_, find: _Find_<_Found_Node_>): _Find_<_Found_Node_> {
  const lies = LIES__By_Line[line]
  return (text, at) => find(text, at).filter((node) => lies(text.text, node))
}

// the longest found, the first of two as long
function longest(find: _Find_<_Found_Node_>): _Find_<_Found_Node_> {
  return (text, at) => find(text, at).sort(longer).slice(0, 1)
}

function longer(one: { end: number }, other: { end: number }): number {
  return other.end - one.end
}

function held(holder: _Holder_, find: _Find_<_Found_Node_>): _Find_<_Found_Part_> {
  return (text, at) => find(text, at).map((node) => ({ kind: "NODE", holder, node, end: node.end }))
}

// ----- nodes

function nodesFrom(ready: _Ready_, text: _Text_, variant: string, at: number): Array<_Found_Node_> {
  return kept(text.node$, `${variant} ${at}`, () => restsAt(ready, text, variant, "START", at).map((rest) => ({ variant, start: at, end: rest.end, rest })))
}

// the nodes grown from a place, each from one before it: first those that
// aren't grown, that some grown one may start with. A node never starts with
// a looser one, so none looser than the level asked for is grown at all: the
// b of a + b + c is read no further than b
function chained(ready: _Ready_, start$: Map<string, Array<_Start_>>, grown$: Set<string>): _Ready_Variant_["nodesAt"] {
  const levelOf = (variant: string) => ready.level$.get(variant)!
  const from = [...grown$].flatMap((variant) => start$.get(variant)!.flatMap(({ next, leaf }) => leaf.fill$.flatMap(ready.under)
    .filter((first) => levelOf(first) <= LOOSEST__By_Binds[leaf.binds](levelOf(variant)))
    .map((first) => ({ first, variant, next, holder: { kind: "SLOT", label: leaf.label } as const }))))
  // by the variant started with, each that may be grown from it
  const from$ = new Map([...ready.level$.keys()].map((variant) => [variant, from.filter(({ first }) => first === variant)]))
  const seed$ = [...new Set(from.map(({ first }) => first))].filter((first) => !grown$.has(first))
  return (text, at, loosest) => kept(text.chain$, `${at} ${loosest}`, () => {
    const chain = seed$.flatMap((variant) => nodesFrom(ready, text, variant, at))
    for (const node of chain) chain.push(...from$.get(node.variant)!
      .filter(({ variant }) => levelOf(variant) <= loosest)
      .flatMap(({ variant, next, holder }) => restsAt(ready, text, variant, next, node.end).map((rest): _Found_Node_ => ({ variant, start: at, end: rest.end, rest: { kind: "PART", part: { kind: "NODE", holder, node, end: node.end }, rest, end: rest.end } }))))
    return chain
  })
}

// ----- a node's parts, a step at a time

// a step: a place in a variant's template and in the text, and what may be
// done there, the longest part first, always ending with a REST or a NONE
interface _Step_ {
  key: string
  option$: Array<_Option_Step_>
  tried: number
}

// what may be done at a step: read a part, and go on after it; take the rest,
// settled; or, with nothing left to do, go back
type _Option_Step_ =
  | { kind: "PART", next: number, part: _Found_Part_, end: number }
  | { kind: "REST", rest: _Found_Rest_ }
  | { kind: "NONE" }

// a variant's parts being read: the steps gone through, the part read between
// each two, and the rest, once it's found
interface _Walk_ {
  ready: _Ready_
  text: _Text_
  variant: string
  path: Array<_Step_>
  part$: Array<_Found_Part_>
  rest$: Array<_Found_Rest_>
}

const MOVE__By_Option: { [Kind in _Option_Step_["kind"]]: (walk: _Walk_, step: _Step_, option: Extract<_Option_Step_, { kind: Kind }>) => void } = {
  PART: (walk, _step, { next, part }) => {
    walk.part$.push(part)
    walk.path.push(stepOf(walk, next, part.end))
  },
  REST: (walk, step, option) => {
    settle(walk, step, option)
    walk.rest$.push(joined(walk, option.rest))
  },
  NONE: (walk, step, option) => {
    settle(walk, step, option)
    walk.part$.pop()
  }
}

// what's left to do at a step once every part's been tried
const LAST__By_Ending: Record<_Ending_State_, (at: number) => _Option_Step_> = {
  MAY_END: (at) => ({ kind: "REST", rest: { kind: "END", end: at } }),
  GOES_ON: () => ({ kind: "NONE" })
}

// the rest of a variant's parts from a place, a leaf of its template read, or
// none yet: the longest next part the rest can be read after. One step after
// another in a loop, so however long a list is, only what's nested goes
// deeper
function restsAt(ready: _Ready_, text: _Text_, variant: string, read: _Read_Automaton_, at: number): Array<_Found_Rest_> {
  const walk: _Walk_ = { ready, text, variant, path: [], part$: [], rest$: [] }
  walk.path.push(stepOf(walk, read, at))
  while (walk.path.length > 0) {
    const step = walk.path.at(-1)!
    move(walk, step, step.option$[step.tried++]!)
  }
  return walk.rest$
}

function move<Kind extends _Option_Step_["kind"]>(walk: _Walk_, step: _Step_, option: Extract<_Option_Step_, { kind: Kind }>): void {
  MOVE__By_Option[option.kind](walk, step, option)
}

function stepOf({ ready, text, variant }: _Walk_, read: _Read_Automaton_, at: number): _Step_ {
  const key = `${variant} ${read} ${at}`
  return { key, option$: text.settled$.get(key) ?? optionsAt(ready.variant$.get(variant)!, text, read, at), tried: 0 }
}

function optionsAt({ automaton, find$ }: _Ready_Variant_, text: _Text_, read: _Read_Automaton_, at: number): Array<_Option_Step_> {
  const { next$, ending } = automaton.state$.get(read)!
  const part$ = next$.flatMap((next) => find$[next]!(text, at).map((part) => ({ kind: "PART" as const, next, part, end: part.end })))
  return [...part$.sort(longer), LAST__By_Ending[ending](at)]
}

// a step done with, how it came out kept for whenever it's met again
function settle({ text, path }: _Walk_, { key }: _Step_, option: _Option_Step_): void {
  text.settled$.set(key, [option])
  path.pop()
}

// the parts read before a rest, back to the first, each step on the way
// settled with what's after it
function joined(walk: _Walk_, last: _Found_Rest_): _Found_Rest_ {
  return walk.part$.reduceRight<_Found_Rest_>((after, part) => {
    const rest: _Found_Rest_ = { kind: "PART", part, rest: after, end: after.end }
    settle(walk, walk.path.at(-1)!, { kind: "REST", rest })
    return rest
  }, last)
}

// ----- the text

function textOf(text: string, furthest: { at: number }): _Text_ {
  return { text, node$: new Map(), chain$: new Map(), settled$: new Map(), cut$: new Map(), furthest }
}

const SPACE = /\s*/y
const LINE_BREAK = /\r\n|[\n\r\u2028\u2029]/g
// a place with nothing but space before it on its line
const LINE_START = /(?<=(?:^|[\n\r\u2028\u2029])[^\S\n\r\u2028\u2029]*)/y

// the first place from here that isn't whitespace
function skipped({ text }: _Text_, at: number): number {
  return spaceEnd(text, at)
}

function spaceEnd(text: string, at: number): number {
  SPACE.lastIndex = at
  SPACE.test(text)
  return SPACE.lastIndex
}

function startsLine(text: string, at: number): boolean {
  LINE_START.lastIndex = at
  return LINE_START.test(text)
}

// how many lines end between a place and what comes next
function linesAfter(text: string, at: number): number {
  return [...text.slice(at, spaceEnd(text, at)).matchAll(LINE_BREAK)].length
}

// a value made once for its key, and kept
function kept<Key, Value>(kept$: Map<Key, Value>, key: Key, made: () => Value): Value {
  if (!kept$.has(key)) kept$.set(key, made())
  return kept$.get(key)!
}

// ----- the tree

const PART__By_Kind: { [Kind in _Found_Part_["kind"]]: (part: Extract<_Found_Part_, { kind: Kind }>, point$: Array<number>) => Array<_Part_Node_> } = {
  TOKEN: ({ token, start, end }, point$) => [{ ...token, span: [point$[start]!, point$[end]!] }],
  NODE: ({ holder, node }, point$) => [{ ...holder, node: treeOf(node, point$) }],
  OMITTED: () => []
}

function treeOf(node: _Found_Node_, point$: Array<number>): _Node_Tree_ {
  const part$: Array<_Part_Node_> = []
  for (let rest = node.rest; rest.kind === "PART"; rest = rest.rest) part$.push(...partOf(rest.part, point$))
  const [first, ...more] = part$
  return { variant: node.variant, part$: [first!, ...more] }
}

function partOf<Kind extends _Found_Part_["kind"]>(part: Extract<_Found_Part_, { kind: Kind }>, point$: Array<number>): Array<_Part_Node_> {
  return PART__By_Kind[part.kind](part, point$)
}

// each place in a text, its end too, as a place in its code points
function pointsOf(text: string): Array<number> {
  const character$ = [...text]
  return [...character$.flatMap((character, point) => Array.from({ length: character.length }, () => point)), character$.length]
}
