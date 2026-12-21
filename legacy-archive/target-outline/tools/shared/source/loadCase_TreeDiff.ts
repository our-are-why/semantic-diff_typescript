import type {
  _Case_TreeDiff_,
  _Layer_TreeDiff_,
  _Kind_Structural_TreeDiff_,
  _Side_TreeDiff_,
  _Diff_TreeDiff_,
  _Kind_TreeDiff_,
  _Map_TreeDiff_,
  _NODE_REPLACE_TreeDiff_,
  _Driver_TreeDiff_,
  _Replace_TreeDiff_,
  _Half_Pair_TreeDiff_,
  _Run_TreeDiff_,
  _Place_TreeDiff_,
  _Path_TreeDiff_
} from "../../../tree-diff/Case_TreeDiff.ts"
import type {
  _Diff_Case_,
  _Driver_Diff_,
  _Replace_Diff_,
  _Half_Pair_Diff_,
  _Overlay_Diff_,
  _Notch_Diff_
} from "../../../diff/Case_SemanticDiff.ts"
import type { _Language_Case_ } from "../../../languages/Case_Tree.ts"
import type { _Entries_Description_, _Proposal_Description_ } from "../../../languages/Variant_Tree.ts"
import {
  nodeOf,
  placedOf,
  holdsNode,
  describedOf,
  baseChainOf,
  NOTHING_PROPOSED,
  recordOf,
  stringOf,
  arrayOf,
  LANGUAGE$,
  type _Placed_Node_
} from "./loadCase_Tree.ts"
import type { _Drawn_Snippet_ } from "./loadCase_SemanticDiff.ts"
import type { _Look_Diff_, _Shared_Base_, _Variant_Relation_, _Movement_ } from "./kinds.ts"

export {
  loadCase_TreeDiff,
  sideOf__TreeDiff,
  diff$Of__TreeDiff,
  placedOf__TreeDiff,
  look$Of__TreeDiff,
  SIDE$,
  KIND$__TreeDiff,
  KIND$__Layer,
  LAYER__Kind,
  type _Loaded_TreeDiff_,
  type _Drawn_TreeDiff_,
  type _Which_Side_,
  type _Placed_TreeDiff_,
  type _Placed_Side_,
  type _Mark_Part_,
  type _Mark_Place_
}

type _Loaded_TreeDiff_ =
  | { kind: "UNPARSED", id: string, text: string, problem$: Array<string> }
  | { kind: "PARSED", id: string, text: string, problem$: Array<string>, case_TreeDiff: _Case_TreeDiff_ }

// what a tree diff is drawn from: a case, or a sketch of one; and the
// entries of a description it brings of its own, a sketch's templates, bases
// and axes it proposes, held to and drawn in place of its language's, a case
// none
type _Drawn_TreeDiff_ = Pick<_Case_TreeDiff_, "language" | "original" | "proposal" | "diff$"> & {
  proposed: _Proposal_Description_
}

type _Which_Side_ =
  | "ORIGINAL"
  | "PROPOSAL"

const SIDE$: Array<_Which_Side_> = [
  "ORIGINAL",
  "PROPOSAL"
]

const KIND$__TreeDiff: Array<_Kind_TreeDiff_> = [
  "REPLACE",
  "MOVE",
  "SWAP",
  "COPY",
  "INSERT",
  "REMOVE",
  "WRAP",
  "UNWRAP",
  "REWRAP",
  "TOKEN_REPLACE",
  "NODE_REPLACE",
  "PAIR"
]

// the kinds the structural and the semantic binary layers take: what's taken out
// and what's put in
const KIND$__Structural: Array<_Kind_Structural_TreeDiff_> = [
  "INSERT",
  "REMOVE"
]

// the kinds each layer's records may be: removals and inserts for the
// structural and the semantic binary, every kind for the semantic taxonomic
const KIND$__Layer: Record<_Layer_TreeDiff_, Array<_Kind_TreeDiff_>> = {
  STRUCTURAL: KIND$__Structural,
  SEMANTIC_BINARY: KIND$__Structural,
  SEMANTIC_TAXONOMIC: KIND$__TreeDiff
}

// each layer as a problem names it
const NAME__Layer: Record<_Layer_TreeDiff_, string> = {
  STRUCTURAL: "structural",
  SEMANTIC_BINARY: "semantic binary",
  SEMANTIC_TAXONOMIC: "semantic taxonomic"
}

// the layer a tree diff target's kind reads its cases at
const LAYER__Kind: Record<"TREE_DIFF_STRUCTURAL" | "TREE_DIFF_SEMANTIC_BINARY" | "TREE_DIFF_SEMANTIC_TAXONOMIC", _Layer_TreeDiff_> = {
  TREE_DIFF_STRUCTURAL: "STRUCTURAL",
  TREE_DIFF_SEMANTIC_BINARY: "SEMANTIC_BINARY",
  TREE_DIFF_SEMANTIC_TAXONOMIC: "SEMANTIC_TAXONOMIC"
}

// a part a diff takes: the diff, by its index, its kind, and whether the
// part is in its whole or in its core, what a wrap keeps inside it
interface _Mark_Part_ {
  diff: number
  kind: _Kind_TreeDiff_
  role: "WHOLE" | "CORE" | "DRIVER" | "MOVED"
}

// a place a diff notches: the diff, by its index, its kind, and whether
// it's the diff's own place or a place of a change that drove it
interface _Mark_Place_ {
  diff: number
  kind: _Kind_TreeDiff_
  role: "WHOLE" | "DRIVER"
}

// a side, placed: its snippet, its tree where it lies, and the parts and
// places each diff takes, each by its node's index and the part's index
interface _Placed_Side_ {
  snippet: string
  root: _Placed_Node_
  mark$: Map<string, Array<_Mark_Part_>>
  place$: Map<string, Array<_Mark_Place_>>
}

// a tree diff where it lies: each side placed; the diffs as a snippet diff
// has them, each run the stretch of text from its first part to its last,
// each place a point, or, where the run it stands for is whole lines, the
// start of its line, as a snippet diff notches a line put in or taken out;
// how each diff is drawn, by its index among the tree diff's diffs, and by
// its index among the snippet diff's; and its problems
interface _Placed_TreeDiff_ {
  side: Record<_Which_Side_, _Placed_Side_>
  snippetDiff: _Drawn_Snippet_
  look$: Array<_Look_Diff_>
  look$__Snippet: Array<_Look_Diff_>
  problem$: Array<string>
}

// a tree diff case read from its file at its target's layer: its shape
// checked, and then each side's tree where it lies and against its
// language's description, and its diffs against the two trees
function loadCase_TreeDiff({
  id,
  text
}: {
  id: string
  text: string
}, layer: _Layer_TreeDiff_): _Loaded_TreeDiff_ {
  const problem$: Array<string> = []
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    return { kind: "UNPARSED", id, text, problem$: [`not JSON: ${error instanceof Error ? error.message : String(error)}`] }
  }
  const record = recordOf(value, "the case", problem$)
  const language = record["language"]
  if (!LANGUAGE$.includes(language as _Language_Case_)) problem$.push(`language: ${JSON.stringify(language)} is none of ${LANGUAGE$.join(", ")}`)
  const case_TreeDiff: _Case_TreeDiff_ = {
    title: stringOf(record["title"], "title", problem$),
    description: stringOf(record["description"], "description", problem$),
    language: language as _Language_Case_,
    original: sideOf__TreeDiff(record["original"], "original", problem$),
    proposal: sideOf__TreeDiff(record["proposal"], "proposal", problem$),
    diff$: diff$Of__TreeDiff(record["diff$"], "diff$", problem$, layer),
    note$: arrayOf(record["note$"], "note$", problem$).map((note, index) => stringOf(note, `note$[${index}]`, problem$))
  }
  if (problem$.length > 0) return { kind: "UNPARSED", id, text, problem$ }
  return { kind: "PARSED", id, text, problem$: placedOf__TreeDiff({ ...case_TreeDiff, proposed: NOTHING_PROPOSED }).problem$, case_TreeDiff }
}

// a side's shape: its snippet, and its tree, as a tree case's
function sideOf__TreeDiff(value: unknown, where: string, problem$: Array<string>): _Side_TreeDiff_ {
  const record = recordOf(value, where, problem$)
  return {
    snippet: stringOf(record["snippet"], `${where}.snippet`, problem$),
    tree: nodeOf(record["tree"], `${where}.tree`, problem$)
  }
}

// the diffs' shape: each a kind its layer takes, and the runs and places its
// kind has
function diff$Of__TreeDiff(value: unknown, where: string, problem$: Array<string>, layer: _Layer_TreeDiff_): Array<_Diff_TreeDiff_> {
  return arrayOf(value, where, problem$).flatMap((each, index): Array<_Diff_TreeDiff_> => {
    const at = `${where}[${index}]`
    const record = recordOf(each, at, problem$)
    const run = (field: string) => runOf(record[field], `${at}.${field}`, problem$)
    const place = (field: string) => placeOf(record[field], `${at}.${field}`, problem$)
    const map = (from: Record<string, unknown>, where_Map: string): _Map_TreeDiff_ => ({
      run_original: runOf(from["run_original"], `${where_Map}.run_original`, problem$),
      run_proposal: runOf(from["run_proposal"], `${where_Map}.run_proposal`, problem$)
    })
    const runs = (field: string, least: 1 | 2) => {
      const run$ = arrayOf(record[field], `${at}.${field}`, problem$).map((one, index_Run) => runOf(one, `${at}.${field}[${index_Run}]`, problem$))
      if (run$.length < least) problem$.push(`${at}.${field}: fewer than ${least}`)
      return run$
    }
    const kind = record["kind"]
    if (KIND$__TreeDiff.includes(kind as _Kind_TreeDiff_) && !KIND$__Layer[layer].includes(kind as _Kind_TreeDiff_)) {
      problem$.push(`${at}.kind: a ${kind}, the semantic taxonomic layer's, not the ${NAME__Layer[layer]}'s`)
      return []
    }
    if (kind === "REPLACE" || kind === "MOVE") return [{ kind, ...map(record, at) }]
    // a swap's pair of maps
    const pair = (field: "pair_swap"): [_Map_TreeDiff_, _Map_TreeDiff_] | undefined => {
      const pair$ = arrayOf(record[field], `${at}.${field}`, problem$)
      if (pair$.length !== 2) problem$.push(`${at}.${field}: not two maps`)
      const [first, second] = pair$.map((one, index_Map) => map(recordOf(one, `${at}.${field}[${index_Map}]`, problem$), `${at}.${field}[${index_Map}]`))
      return first === undefined || second === undefined ? undefined : [first, second]
    }
    if (kind === "SWAP") {
      const pair_swap = pair("pair_swap")
      return pair_swap === undefined ? [] : [{ kind, pair_swap }]
    }
    if (kind === "COPY") {
      const [first, second, ...rest] = runs("run$_proposal", 2)
      return first === undefined || second === undefined ? [] : [{ kind, run_original: run("run_original"), run$_proposal: [first, second, ...rest] }]
    }
    if (kind === "TOKEN_REPLACE") return [{ kind, ...map(record, at) }]
    if (kind === "NODE_REPLACE") {
      const driver$ = diff$Of__TreeDiff(record["driver$"], `${at}.driver$`, problem$, layer).flatMap((driver, index_Driver): Array<_Driver_TreeDiff_> => {
        if (driver.kind === "TOKEN_REPLACE" || driver.kind === "NODE_REPLACE" || driver.kind === "INSERT" || driver.kind === "REMOVE" || driver.kind === "PAIR") return [driver]
        problem$.push(`${at}.driver$[${index_Driver}]: a ${driver.kind}, not a token replace, a node replace, an insert, a removal or a pair`)
        return []
      })
      const moved$ = arrayOf(record["moved$"], `${at}.moved$`, problem$).map((one, index_Moved) => map(recordOf(one, `${at}.moved$[${index_Moved}]`, problem$), `${at}.moved$[${index_Moved}]`))
      return [{ kind, ...map(record, at), driver$, moved$ }]
    }
    if (kind === "PAIR") {
      const half$ = diff$Of__TreeDiff(record["pair"], `${at}.pair`, problem$, layer).flatMap((half, index_Half): Array<_Half_Pair_TreeDiff_> => {
        if (half.kind === "TOKEN_REPLACE" || half.kind === "NODE_REPLACE" || half.kind === "MOVE") return [half]
        problem$.push(`${at}.pair[${index_Half}]: a ${half.kind}, not a token replace, a node replace or a move`)
        return []
      })
      const [first, second] = half$
      if (half$.length !== 2 || first === undefined || second === undefined) { problem$.push(`${at}.pair: not two replaces or moves`); return [] }
      if (first.kind !== second.kind) problem$.push(`${at}.pair: a ${first.kind} and a ${second.kind}, not two of one kind`)
      return [{ kind, pair: [first, second] }]
    }
    if (kind === "INSERT") return [{ kind, place_original: place("place_original"), run_proposal: run("run_proposal") }]
    if (kind === "REMOVE") return [{ kind, run_original: run("run_original"), place_proposal: place("place_proposal") }]
    if (kind === "WRAP") {
      const [first, ...rest] = runs("run$_core__proposal", 1)
      return first === undefined ? [] : [{ kind, ...map(record, at), run$_core__proposal: [first, ...rest] }]
    }
    if (kind === "UNWRAP") {
      const [first, ...rest] = runs("run$_core__original", 1)
      return first === undefined ? [] : [{ kind, ...map(record, at), run$_core__original: [first, ...rest] }]
    }
    if (kind === "REWRAP") {
      const [first_Original, ...rest_Original] = runs("run$_core__original", 1)
      const [first_Proposal, ...rest_Proposal] = runs("run$_core__proposal", 1)
      return first_Original === undefined || first_Proposal === undefined ? [] : [{ kind, ...map(record, at), run$_core__original: [first_Original, ...rest_Original], run$_core__proposal: [first_Proposal, ...rest_Proposal] }]
    }
    problem$.push(`${at}.kind: ${JSON.stringify(kind)} is none of ${KIND$__TreeDiff.join(", ")}`)
    return []
  })
}

// a run's shape: its node's path, and its parts, the first and the one after
// the last, the first before the one after the last
function runOf(value: unknown, where: string, problem$: Array<string>): _Run_TreeDiff_ {
  const record = recordOf(value, where, problem$)
  const part = arrayOf(record["part"], `${where}.part`, problem$)
  const [first, after] = part
  if (part.length !== 2 || !Number.isInteger(first) || !Number.isInteger(after) || (first as number) < 0 || (first as number) >= (after as number)) problem$.push(`${where}.part: ${JSON.stringify(record["part"])} isn't [first, after last], whole numbers, first before after last`)
  return { node: pathOf(record["node"], `${where}.node`, problem$), part: [Number(first), Number(after)] }
}

// a place's shape: its node's path, and the index of the part it's before
function placeOf(value: unknown, where: string, problem$: Array<string>): _Place_TreeDiff_ {
  const record = recordOf(value, where, problem$)
  const before = record["before"]
  if (!Number.isInteger(before) || (before as number) < 0) problem$.push(`${where}.before: ${JSON.stringify(before)} isn't a part's index`)
  return { node: pathOf(record["node"], `${where}.node`, problem$), before: Number(before) }
}

function pathOf(value: unknown, where: string, problem$: Array<string>): _Path_TreeDiff_ {
  const step$ = arrayOf(value, where, problem$)
  step$.forEach((step, index) => {
    if (!Number.isInteger(step) || (step as number) < 0) problem$.push(`${where}[${index}]: ${JSON.stringify(step)} isn't a part's index`)
  })
  return step$.map(Number)
}

// a tree diff where it lies: each side's tree placed and held to its
// language's description; each diff's runs and places found in their trees,
// a core inside its whole; each part and place a diff takes marked; and the
// diffs as a snippet diff has them
function placedOf__TreeDiff(drawn: _Drawn_TreeDiff_): _Placed_TreeDiff_ {
  const problem$: Array<string> = []
  const side = {
    ORIGINAL: placedOf__Side(drawn.language, drawn.original, drawn.proposed, "original", problem$),
    PROPOSAL: placedOf__Side(drawn.language, drawn.proposal, drawn.proposed, "proposal", problem$)
  }
  const diff$_target: Array<_Diff_Case_> = []
  const projected$: Array<number> = []
  drawn.diff$.forEach((diff, index) => {
    const where = `diff$[${index}]`
    const found: Array<boolean> = []
    // a run found on its side: its stretch of text, its parts marked
    const run = (which: _Which_Side_, each: _Run_TreeDiff_, field: string, role: _Mark_Part_["role"], kind: _Kind_TreeDiff_ = diff.kind): _Overlay_Diff_ => {
      const stretch = stretchOf(side[which], each)
      if (stretch === undefined) {
        problem$.push(`${where}.${field}: no node at [${each.node.join(", ")}] of the ${which.toLowerCase()}'s tree with parts ${each.part[0]} to ${each.part[1] - 1}`)
        found.push(false)
        return { pointStart: 0, expectedText: "" }
      }
      for (let at = each.part[0]; at < each.part[1]; at++) added(side[which].mark$, `${stretch.node.index}:${at}`, { diff: index, kind, role })
      return { pointStart: stretch.from, expectedText: [...side[which].snippet].slice(stretch.from, stretch.to).join("") }
    }
    // a place found on its side: its point, or the start of its line where
    // the run it stands for on the other side is whole lines; marked
    const place = (which: _Which_Side_, each: _Place_TreeDiff_, field: string, other: { which: _Which_Side_, run: _Run_TreeDiff_ }, role: _Mark_Place_["role"] = "WHOLE", kind: _Kind_TreeDiff_ = diff.kind): _Notch_Diff_ => {
      const node = nodeAt(side[which].root, each.node)
      if (node === undefined || each.before > node.part$.length) {
        problem$.push(`${where}.${field}: no place before part ${each.before} of a node at [${each.node.join(", ")}] of the ${which.toLowerCase()}'s tree`)
        found.push(false)
        return { kind: "POINT", point: 0 }
      }
      added(side[which].place$, `${node.index}:${each.before}`, { diff: index, kind, role })
      const next = node.part$[each.before]
      const point = next === undefined ? node.pointEnd : startOf(next)
      const stretch = stretchOf(side[other.which], other.run)
      const line = stretch !== undefined && isWholeLines([...side[other.which].snippet], stretch.from, stretch.to)
        ? lineStartOf([...side[which].snippet], point, next === undefined ? "AFTER" : "BEFORE")
        : undefined
      return line === undefined ? { kind: "POINT", point } : { kind: "BOUNDARY", point: line }
    }
    // a wrap's core inside its whole, on its side
    const inside = (which: _Which_Side_, whole: _Run_TreeDiff_, core$: Array<_Run_TreeDiff_>, field: string) => {
      const outer = stretchOf(side[which], whole)
      core$.forEach((core, at) => {
        const inner = stretchOf(side[which], core)
        if (outer !== undefined && inner !== undefined && (inner.from < outer.from || inner.to > outer.to)) problem$.push(`${where}.${field}[${at}]: not inside the whole it's the core of`)
      })
    }
    const map = (each: _Map_TreeDiff_, prefix: string) => ({
      overlay_original: run("ORIGINAL", each.run_original, `${prefix}run_original`, "WHOLE"),
      overlay_proposal: run("PROPOSAL", each.run_proposal, `${prefix}run_proposal`, "WHOLE")
    })
    // a token replace, a node replace with what drove it and its moved pieces,
    // a pair, an insert or a removal, as the diff target has it; its parts
    // and places marked as its own, or as what drove the node replace it's in
    const projectedOf = (each: _Diff_TreeDiff_, prefix: string, role: "WHOLE" | "DRIVER"): _Diff_Case_ => {
      const mapAs = (one: _Map_TreeDiff_, field: string, role_Map: _Mark_Part_["role"]) => ({
        overlay_original: run("ORIGINAL", one.run_original, `${field}run_original`, role_Map, each.kind),
        overlay_proposal: run("PROPOSAL", one.run_proposal, `${field}run_proposal`, role_Map, each.kind)
      })
      if (each.kind === "TOKEN_REPLACE") return { kind: "TOKEN_REPLACE", ...mapAs(each, prefix, role) }
      if (each.kind === "NODE_REPLACE") {
        return {
          kind: "NODE_REPLACE",
          ...mapAs(each, prefix, role),
          driver$: each.driver$.map((driver, at) => projectedOf(driver, `${prefix}driver$[${at}].`, "DRIVER") as _Driver_Diff_),
          moved$: each.moved$.map((piece, at) => mapAs(piece, `${prefix}moved$[${at}].`, "MOVED"))
        }
      }
      if (each.kind === "PAIR") return { kind: "PAIR", pair: [projectedOf(each.pair[0], `${prefix}pair[0].`, role) as _Half_Pair_Diff_, projectedOf(each.pair[1], `${prefix}pair[1].`, role) as _Half_Pair_Diff_] }
      if (each.kind === "INSERT") return { kind: "INSERT", notch_original: place("ORIGINAL", each.place_original, `${prefix}place_original`, { which: "PROPOSAL", run: each.run_proposal }, role, each.kind), overlay_proposal: run("PROPOSAL", each.run_proposal, `${prefix}run_proposal`, role, each.kind) }
      if (each.kind === "REMOVE") return { kind: "REMOVE", overlay_original: run("ORIGINAL", each.run_original, `${prefix}run_original`, role, each.kind), notch_proposal: place("PROPOSAL", each.place_proposal, `${prefix}place_proposal`, { which: "ORIGINAL", run: each.run_original }, role, each.kind) }
      return (PROJECT[each.kind] as (one: _Diff_TreeDiff_) => _Diff_Case_)(each)
    }
    const PROJECT: { [__Kind__ in _Kind_TreeDiff_]: (each: Extract<_Diff_TreeDiff_, { kind: __Kind__ }>) => _Diff_Case_ } = {
      REPLACE: (each) => ({ kind: "REPLACE", ...map(each, "") }),
      MOVE: (each) => ({ kind: "MOVE", ...map(each, "") }),
      SWAP: (each) => ({ kind: "SWAP", pair_swap: [map(each.pair_swap[0], "pair_swap[0]."), map(each.pair_swap[1], "pair_swap[1].")] }),
      COPY: (each) => {
        const [first, second, ...rest] = each.run$_proposal.map((one, at) => run("PROPOSAL", one, `run$_proposal[${at}]`, "WHOLE"))
        return { kind: "COPY", overlay_original: run("ORIGINAL", each.run_original, "run_original", "WHOLE"), overlay$_proposal: [first!, second!, ...rest] }
      },
      INSERT: (each) => ({ kind: "INSERT", notch_original: place("ORIGINAL", each.place_original, "place_original", { which: "PROPOSAL", run: each.run_proposal }), overlay_proposal: run("PROPOSAL", each.run_proposal, "run_proposal", "WHOLE") }),
      REMOVE: (each) => ({ kind: "REMOVE", overlay_original: run("ORIGINAL", each.run_original, "run_original", "WHOLE"), notch_proposal: place("PROPOSAL", each.place_proposal, "place_proposal", { which: "ORIGINAL", run: each.run_original }) }),
      WRAP: (each) => {
        inside("PROPOSAL", each.run_proposal, each.run$_core__proposal, "run$_core__proposal")
        const [first, ...rest] = each.run$_core__proposal.map((one, at) => run("PROPOSAL", one, `run$_core__proposal[${at}]`, "CORE"))
        return { kind: "WRAP", ...map(each, ""), overlay$_core__proposal: [first!, ...rest] }
      },
      UNWRAP: (each) => {
        inside("ORIGINAL", each.run_original, each.run$_core__original, "run$_core__original")
        const [first, ...rest] = each.run$_core__original.map((one, at) => run("ORIGINAL", one, `run$_core__original[${at}]`, "CORE"))
        return { kind: "UNWRAP", ...map(each, ""), overlay$_core__original: [first!, ...rest] }
      },
      TOKEN_REPLACE: (each) => projectedOf(each, "", "WHOLE"),
      NODE_REPLACE: (each) => projectedOf(each, "", "WHOLE"),
      PAIR: (each) => projectedOf(each, "", "WHOLE"),
      REWRAP: (each) => {
        inside("ORIGINAL", each.run_original, each.run$_core__original, "run$_core__original")
        inside("PROPOSAL", each.run_proposal, each.run$_core__proposal, "run$_core__proposal")
        const [first_Original, ...rest_Original] = each.run$_core__original.map((one, at) => run("ORIGINAL", one, `run$_core__original[${at}]`, "CORE"))
        const [first_Proposal, ...rest_Proposal] = each.run$_core__proposal.map((one, at) => run("PROPOSAL", one, `run$_core__proposal[${at}]`, "CORE"))
        return { kind: "REWRAP", ...map(each, ""), overlay$_core__original: [first_Original!, ...rest_Original], overlay$_core__proposal: [first_Proposal!, ...rest_Proposal] }
      }
    }
    const projected = (PROJECT[diff.kind] as (each: _Diff_TreeDiff_) => _Diff_Case_)(diff)
    if (found.includes(false)) return
    diff$_target.push(projected)
    projected$.push(index)
  })
  problem$.push(...replaceProblem$Of(drawn.diff$, side))
  const look$ = look$Of__TreeDiff(drawn.diff$, side, describedOf(drawn))
  const look$__Snippet = projected$.map((index): _Look_Diff_ => {
    const look = look$[index]!
    if (look.kind !== "DRIVER") return look
    const of = projected$.indexOf(look.of)
    return of === -1 ? { kind: "OWN" } : { kind: "DRIVER", of }
  })
  return {
    side: { ORIGINAL: side.ORIGINAL, PROPOSAL: side.PROPOSAL },
    snippetDiff: { snippet_original: drawn.original.snippet, snippet_proposal: drawn.proposal.snippet, diff$_target },
    look$,
    look$__Snippet,
    problem$
  }
}

// where a diff lies on a side: the node, by its path, and a run of its
// parts or a place among them
interface _Spot_Diff_ {
  which: _Which_Side_
  node: _Path_TreeDiff_
  at: { kind: "RUN", part: [number, number] } | { kind: "PLACE", before: number }
}

// how each diff is drawn. A node replace is one, with how its two nodes'
// variants stand, read from the trees, and each moved piece's movement; what
// drove it inside it; any other diff a change of its own. In the cases carried
// over, a rewrap round one node on each side, the two of variants that differ,
// is read as a variant change, a diff in its whole outside its cores driving it. A diff
// with a run or a place inside a variant change's whole and outside every
// core of it, on its side, drove it, the innermost such where they nest; a
// variant change is drawn as one whatever else it's inside. Any other diff
// is a change of its own
function look$Of__TreeDiff(diff$: Array<_Diff_TreeDiff_>, side: Record<_Which_Side_, Pick<_Placed_Side_, "root">>, description: _Entries_Description_ | undefined): Array<_Look_Diff_> {
  // the nearest base a run's node on each side is built on, the two of variants that differ
  const sharedOf = (run_original: _Run_TreeDiff_, run_proposal: _Run_TreeDiff_): _Shared_Base_ | undefined => {
    const path = { ORIGINAL: wholeOf(run_original), PROPOSAL: wholeOf(run_proposal) }
    const original = path.ORIGINAL === undefined ? undefined : nodeAt(side.ORIGINAL.root, path.ORIGINAL)
    const proposal = path.PROPOSAL === undefined ? undefined : nodeAt(side.PROPOSAL.root, path.PROPOSAL)
    if (original === undefined || proposal === undefined || original.variant === proposal.variant) return undefined
    if (description === undefined) return { kind: "NONE" }
    const proposalChain = baseChainOf(description, proposal.variant)
    const nearest = baseChainOf(description, original.variant).find((base) => proposalChain.includes(base))
    return nearest === undefined ? { kind: "NONE" } : { kind: "BASE", base: nearest }
  }
  const change$ = diff$.flatMap((diff, index) => {
    if (diff.kind !== "REWRAP" || description === undefined) return []
    const shared = sharedOf(diff.run_original, diff.run_proposal)
    if (shared === undefined) return []
    return [{ index, shared, whole: { ORIGINAL: wholeOf(diff.run_original)!, PROPOSAL: wholeOf(diff.run_proposal)! }, core: { ORIGINAL: diff.run$_core__original, PROPOSAL: diff.run$_core__proposal } }]
  })
  return diff$.map((diff, index): _Look_Diff_ => {
    if (diff.kind === "NODE_REPLACE") return { kind: "NODE_REPLACE", relation: relationOf(diff, side, description), movement$: diff.moved$.map((piece) => movementOf(diff, piece, side)) }
    const change = change$.find((each) => each.index === index)
    if (change !== undefined) return { kind: "VARIANT_CHANGE", shared: change.shared }
    const holding$ = change$.filter((change) => spot$Of(diff).some((spot) => isUnder(spot.node, change.whole[spot.which]) && !change.core[spot.which].some((core) => isInCore(spot, core))))
    const innermost = holding$.sort((a, b) => b.whole.ORIGINAL.length - a.whole.ORIGINAL.length)[0]
    return innermost === undefined ? { kind: "OWN" } : { kind: "DRIVER", of: innermost.index }
  })
}

// each run and place a diff has, on its side, a wrap's cores apart
function spot$Of(diff: _Diff_TreeDiff_): Array<_Spot_Diff_> {
  const run = (which: _Which_Side_, each: _Run_TreeDiff_): _Spot_Diff_ => ({ which, node: each.node, at: { kind: "RUN", part: each.part } })
  const place = (which: _Which_Side_, each: _Place_TreeDiff_): _Spot_Diff_ => ({ which, node: each.node, at: { kind: "PLACE", before: each.before } })
  const map = (each: _Map_TreeDiff_) => [run("ORIGINAL", each.run_original), run("PROPOSAL", each.run_proposal)]
  const SPOT: { [__Kind__ in _Kind_TreeDiff_]: (each: Extract<_Diff_TreeDiff_, { kind: __Kind__ }>) => Array<_Spot_Diff_> } = {
    REPLACE: map,
    MOVE: map,
    SWAP: (each) => [...map(each.pair_swap[0]), ...map(each.pair_swap[1])],
    COPY: (each) => [run("ORIGINAL", each.run_original), ...each.run$_proposal.map((one) => run("PROPOSAL", one))],
    INSERT: (each) => [place("ORIGINAL", each.place_original), run("PROPOSAL", each.run_proposal)],
    REMOVE: (each) => [run("ORIGINAL", each.run_original), place("PROPOSAL", each.place_proposal)],
    WRAP: map,
    UNWRAP: map,
    REWRAP: map,
    TOKEN_REPLACE: map,
    NODE_REPLACE: map,
    PAIR: (each) => [...spot$Of(each.pair[0]), ...spot$Of(each.pair[1])]
  }
  return (SPOT[diff.kind] as (each: _Diff_TreeDiff_) => Array<_Spot_Diff_>)(diff)
}

// whether a node is the one at a path or under it
function isUnder(node: _Path_TreeDiff_, path: _Path_TreeDiff_): boolean {
  return node.length >= path.length && path.every((step, at) => node[at] === step)
}

// the path of the one node a run takes, where it takes one part
function wholeOf(run: _Run_TreeDiff_): _Path_TreeDiff_ | undefined {
  return run.part[1] - run.part[0] === 1 ? [...run.node, run.part[0]] : undefined
}

// how a node replace's two nodes' variants stand: the same; on the nearest
// base both are built on; two options of one axis; or neither
function relationOf(diff: _NODE_REPLACE_TreeDiff_, side: Record<_Which_Side_, Pick<_Placed_Side_, "root">>, description: _Entries_Description_ | undefined): _Variant_Relation_ {
  const original = nodeOf__Run(side.ORIGINAL.root, diff.run_original), proposal = nodeOf__Run(side.PROPOSAL.root, diff.run_proposal)
  if (original === undefined || proposal === undefined) return { kind: "NO_BASE" }
  if (original.variant === proposal.variant) return { kind: "SAME_VARIANT" }
  if (description === undefined) return { kind: "NO_BASE" }
  const proposalChain = baseChainOf(description, proposal.variant)
  const nearest = baseChainOf(description, original.variant).find((base) => proposalChain.includes(base))
  if (nearest !== undefined) return { kind: "SHARED_BASE", base: nearest }
  const axis = description.axis$.find((each) => each.option$.includes(original.variant) && each.option$.includes(proposal.variant))
  return axis === undefined ? { kind: "NO_BASE" } : { kind: "SHARED_AXIS", axis: axis.axis }
}

// where a moved piece went, from its place in the original node to its place
// in the proposal's: deeper, shallower, or sideways at the same depth, into
// another slot; in place where nothing about its place differs
function movementOf(diff: _NODE_REPLACE_TreeDiff_, piece: _Map_TreeDiff_, side: Record<_Which_Side_, Pick<_Placed_Side_, "root">>): _Movement_ | { kind: "IN_PLACE" } {
  const label$Of = (which: _Which_Side_, whole: _Run_TreeDiff_, run: _Run_TreeDiff_): Array<string> => {
    const from = [...whole.node, whole.part[0]], to = [...run.node, run.part[0]]
    const label$: Array<string> = []
    let node = nodeAt(side[which].root, from)
    for (const step of to.slice(from.length)) {
      const part = node?.part$[step]
      label$.push(part === undefined ? "?" : part.kind === "SLOT" ? part.label : part.kind === "SHARED" ? part.label$.join("&") : part.kind === "ATTRIBUTE" ? `@${part.axis}` : `token ${step}`)
      node = part !== undefined && holdsNode(part) ? part.node : undefined
    }
    return label$
  }
  const original = label$Of("ORIGINAL", diff.run_original, piece.run_original), proposal = label$Of("PROPOSAL", diff.run_proposal, piece.run_proposal)
  if (proposal.length > original.length) return { kind: "DEEPER", level$: proposal.length - original.length }
  if (proposal.length < original.length) return { kind: "SHALLOWER", level$: original.length - proposal.length }
  return original.join("/") === proposal.join("/") ? { kind: "IN_PLACE" } : { kind: "SIDEWAYS" }
}

// the node a run takes, where it takes one part and that part holds a node
function nodeOf__Run(root: _Placed_Node_, run: _Run_TreeDiff_): _Placed_Node_ | undefined {
  const whole = wholeOf(run)
  return whole === undefined ? undefined : nodeAt(root, whole)
}

// the replaces held to what they say: a token replace's runs tokens only; a
// node replace's one node each side, of variants that differ unless a piece
// moved up or down or it's a retarget, what drove it and its moved pieces inside it, none of
// them in place; a pair's two of one kind; each inside a pair or a node
// replace held to the same
function replaceProblem$Of(diff$: Array<_Diff_TreeDiff_>, side: Record<_Which_Side_, Pick<_Placed_Side_, "root">>): Array<string> {
  const tokensOnly = (which: _Which_Side_, run: _Run_TreeDiff_) => {
    const node = nodeAt(side[which].root, run.node)
    return node === undefined || node.part$.slice(run.part[0], run.part[1]).every((part) => !holdsNode(part))
  }
  const check = (diff: _Diff_TreeDiff_, where: string): Array<string> => {
    if (diff.kind === "TOKEN_REPLACE") return tokensOnly("ORIGINAL", diff.run_original) && tokensOnly("PROPOSAL", diff.run_proposal) ? [] : [`${where}: a token replace takes tokens only`]
    if (diff.kind === "PAIR") return [...check(diff.pair[0], `${where}.pair[0]`), ...check(diff.pair[1], `${where}.pair[1]`)]
    if (diff.kind !== "NODE_REPLACE") return []
    const original = nodeOf__Run(side.ORIGINAL.root, diff.run_original), proposal = nodeOf__Run(side.PROPOSAL.root, diff.run_proposal)
    if (original === undefined || proposal === undefined) return [`${where}: a node replace takes one node on each side`]
    const problem$: Array<string> = []
    const movement$ = diff.moved$.map((piece) => movementOf(diff, piece, side))
    if (original.variant === proposal.variant && !isRetarget(original, proposal) && !movement$.some((movement) => movement.kind === "DEEPER" || movement.kind === "SHALLOWER")) problem$.push(`${where}: both nodes are ${original.variant} and nothing moved up or down: the change belongs inside the node`)
    const whole = { ORIGINAL: wholeOf(diff.run_original)!, PROPOSAL: wholeOf(diff.run_proposal)! }
    diff.driver$.forEach((driver, at) => {
      if (!spot$Of(driver).every((spot) => isUnder(spot.node, whole[spot.which]))) problem$.push(`${where}.driver$[${at}]: not inside the node replaced`)
      problem$.push(...check(driver, `${where}.driver$[${at}]`))
    })
    diff.moved$.forEach((piece, at) => {
      if (!isUnder([...piece.run_original.node, piece.run_original.part[0]], whole.ORIGINAL) || !isUnder([...piece.run_proposal.node, piece.run_proposal.part[0]], whole.PROPOSAL)) problem$.push(`${where}.moved$[${at}]: not inside the node replaced`)
      if (movement$[at]!.kind === "IN_PLACE") problem$.push(`${where}.moved$[${at}]: in the same place on both sides, kept in place, not moved`)
    })
    return problem$
  }
  return diff$.flatMap((diff, index) => check(diff, `diff$[${index}]`))
}

// whether a spot lies inside a core: under one of its parts, or, on its
// node, a run within its parts or a place between two of them
function isInCore(spot: _Spot_Diff_, core: _Run_TreeDiff_): boolean {
  if (!isUnder(spot.node, core.node)) return false
  if (spot.node.length > core.node.length) {
    const step = spot.node[core.node.length]!
    return step >= core.part[0] && step < core.part[1]
  }
  return spot.at.kind === "RUN"
    ? spot.at.part[0] >= core.part[0] && spot.at.part[1] <= core.part[1]
    : spot.at.before > core.part[0] && spot.at.before < core.part[1]
}

// a side's tree placed and checked, its problems said as its side's, no
// part or place marked yet
function placedOf__Side(language: _Language_Case_, side: _Side_TreeDiff_, proposed: _Proposal_Description_, name: string, problem$: Array<string>): _Placed_Side_ {
  const placed = placedOf({ language, snippet: side.snippet, tree: side.tree, proposed })
  problem$.push(...placed.problem$.map((problem) => `${name}: ${problem}`))
  return { snippet: side.snippet, root: placed.placed, mark$: new Map(), place$: new Map() }
}

// the node at a path: each step a part holding a node
// a use made to name another binding, a retarget: two nodes of one variant,
// each of reference tokens only, their text differing. Whether the use names
// another binding, or its binding was renamed, a token replace, is binding
// resolution's to say; either is written
function isRetarget(original: _Placed_Node_, proposal: _Placed_Node_): boolean {
  const name$Of = (node: _Placed_Node_) => node.part$.map((part) => holdsNode(part) || part.kind !== "REFERENCE" ? undefined : part.token.text)
  const name$_Original = name$Of(original), name$_Proposal = name$Of(proposal)
  return original.variant === proposal.variant && name$_Original.length > 0
    && [...name$_Original, ...name$_Proposal].every((name) => name !== undefined)
    && name$_Original.join(" ") !== name$_Proposal.join(" ")
}

function nodeAt(root: _Placed_Node_, path: _Path_TreeDiff_): _Placed_Node_ | undefined {
  let node: _Placed_Node_ | undefined = root
  for (const step of path) {
    const part: _Placed_Node_["part$"][number] | undefined = node?.part$[step]
    node = part !== undefined && holdsNode(part) ? part.node : undefined
  }
  return node
}

// a run's node, and the stretch of text from its first part's start to its
// last part's end
function stretchOf(placed: _Placed_Side_, run: _Run_TreeDiff_): { node: _Placed_Node_, from: number, to: number } | undefined {
  const node = nodeAt(placed.root, run.node)
  const first = node?.part$[run.part[0]], last = node?.part$[run.part[1] - 1]
  if (node === undefined || first === undefined || last === undefined) return undefined
  return { node, from: startOf(first), to: endOf(last) }
}

function startOf(part: _Placed_Node_["part$"][number]): number {
  return holdsNode(part) ? part.node.pointStart : part.token.pointStart
}

function endOf(part: _Placed_Node_["part$"][number]): number {
  return holdsNode(part) ? part.node.pointEnd : part.token.pointEnd
}

// whether a stretch of text is whole lines: nothing but whitespace between
// its line's start and its first point, or its last and its line's end
function isWholeLines(point$: Array<string>, from: number, to: number): boolean {
  const before = point$.slice(0, from).join(""), after = point$.slice(to).join("")
  return /(^|\n)[^\S\n]*$/u.test(before) && /^[^\S\n]*(\n|$)/u.test(after)
}

// the start of the line a point is on, where only whitespace is before it on
// its line, for a place before a part; or of the line after it, where only
// whitespace is after it on its line, for a place after a node's last part,
// the snippet's end where there's no line after it; none where the point is
// mid-line
function lineStartOf(point$: Array<string>, point: number, side: "BEFORE" | "AFTER"): number | undefined {
  if (side === "BEFORE") {
    let at = point
    while (at > 0 && /[^\S\n]/u.test(point$[at - 1]!)) at--
    return at === 0 || point$[at - 1] === "\n" ? at : undefined
  }
  let at = point
  while (at < point$.length && /[^\S\n]/u.test(point$[at]!)) at++
  if (at === point$.length) return at
  return point$[at] === "\n" ? at + 1 : undefined
}

function added<__Mark__>(mark$: Map<string, Array<__Mark__>>, key: string, mark: __Mark__) {
  mark$.set(key, [...(mark$.get(key) ?? []), mark])
}
