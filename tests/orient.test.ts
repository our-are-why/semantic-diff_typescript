// Two trees: each part's key, and which of before's is which of after's, a
// layer at a time (orientation/).

import { describe, expect, test } from "bun:test"
import { Glob } from "bun"
import { type _Mapping_ } from "../orientation/Mapping.ts"
import { matchStayed } from "../orientation/matchStayed.ts"
import { orient } from "../orientation/orient.ts"
import { put, take } from "../orientation/queue.ts"
import { listAll, visitTree, type _Side_, type _Visited_ } from "../orientation/visitTree.ts"
import { readerOf } from "../tree/read.ts"
import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Part_Node_ } from "../tree/Part.ts"
import { TYPESCRIPT__Description_Language } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { insideOf, tokensOf, treeOf } from "./inside.ts"

const read = readerOf(TYPESCRIPT__Description_Language)

const sideOf = (snippet: string): _Side_ => ({ snippet, tree: treeOf(read("SourceFile", snippet)) })

interface _Judged_ { title: string, original: { snippet: string }, proposal: { snippet: string }, diff$: Array<Record<string, { node: Array<number>, part: [number, number] }>> }
const ROOT = `${import.meta.dir}/../legacy-archive-diff/structural/cases`
const case$: Array<_Judged_> = await Promise.all([...new Glob("*.json").scanSync(ROOT)].sort().map((file) => Bun.file(`${ROOT}/${file}`).json()))
const pair$ = case$.map(({ original, proposal }) => [sideOf(original.snippet), sideOf(proposal.snippet)] as const)

const partsOf = (node: _Node_Tree_): Array<_Part_Node_> => node.part$.flatMap((part) => [part, ...insideOf(part).flatMap(partsOf)])
const spanOf = (part: _Part_Node_): [number, number] => "node" in part ? [spanOf(part.node.part$[0])[0], spanOf(part.node.part$.at(-1)!)[1]] : part.span
const isOneAndOne = ({ kind }: _Mapping_) => kind === "EXACT" || kind === "STAYED"
const placeOf = ({ part }: _Visited_) => `${part.kind} ${spanOf(part)}`

// each mapping, but for one and one in a bigger such that's the same on both
// sides: what it says of, and the lines it's on on each
function mapped(before: string, after: string, kind$: Array<_Mapping_["kind"]> = ["EXACT", "STAYED", "ALIKE", "COPIED", "COPY_GONE"]): Array<string> {
  const lineOf = (text: string, { part }: _Visited_) => text.slice(0, spanOf(part)[0]).split("\n").length
  const mapping$ = orient(sideOf(before), sideOf(after)), whole = new Set(mapping$.filter((mapping) => isOneAndOne(mapping) && mapping.before$[0]!.key === mapping.after$[0]!.key).flatMap(({ before$ }) => before$.flatMap(({ inner$ }) => inner$.flatMap(listAll))))
  return mapping$.filter((mapping) => kind$.includes(mapping.kind) && !(isOneAndOne(mapping) && whole.has(mapping.before$[0]!))).map(({ kind, before$, after$ }) => `${kind} ${before.slice(...spanOf(before$[0]!.part)).replace(/\s+/g, " ")} ${before$.map((each) => lineOf(before, each))} > ${after$.map((each) => lineOf(after, each))}`)
}

const THREE = "load(7);\nsave(7, a);\nrun(7);"

describe("a key", () => {
  test("is all that a part is, its marks too, not how it's spaced", () => {
    const keyOf = (snippet: string) => visitTree(sideOf(snippet)).at(-1)!.key
    expect(keyOf("load(7);")).toBe(`ExpressionStatement(CallExpression(IdentifierReference("load") ArgumentList('(' NumericLiteral("7") ')')) ';')`)
    expect(keyOf("load( 7 ) ;")).toBe(keyOf("load(7);"))
    expect(keyOf("load(7)")).not.toBe(keyOf("load(7);"))
  })

  test("is one for two parts in any of the settled snippets where they're exactly the same, and only there", () => {
    // a part with where it is taken out, each token's text put in: a node by all
    // that's in it, its slots too, its own not
    const whole = (side: _Side_, part: _Part_Node_): unknown => "node" in part ? [part.node.variant, part.node.part$.map((inner) => ["label" in inner ? inner.label : "label$" in inner ? inner.label$ : "axis" in inner ? inner.axis : "", whole(side, inner)])] : [part.kind, [...side.snippet].slice(...part.span).join("")]
    const said$ = pair$.flat().flatMap((side) => visitTree(side).flatMap(listAll).map(({ part, key }) => [key, JSON.stringify(whole(side, part))] as const))
    const distinct = (each$: Array<string>) => new Set(each$).size
    expect(distinct(said$.map(([key, whole]) => `${key}\n${whole}`))).toBe(distinct(said$.map(([key]) => key)))
    expect(distinct(said$.map(([key, whole]) => `${key}\n${whole}`))).toBe(distinct(said$.map(([, whole]) => whole)))
  })
})

test("every part of every settled snippet is visited once, but the language's marks, with how many words it has", () => {
  for (const side of pair$.flat()) {
    const visited$ = visitTree(side).flatMap(listAll)
    expect(visited$.map(({ part }) => part)).toEqual(partsOf(side.tree).filter(({ kind }) => kind !== "SYNTAX"))
    expect(visited$.filter((visited) => visited.wordCount !== listAll(visited).filter(({ part }) => part.kind === "CONTENT").length)).toEqual([])
  }
})

test("what waits is taken the cheapest first", () => {
  const cost$ = Array.from({ length: 200 }, (_, at) => (at * 7919) % 101), queue: Array<{ cost: number }> = []
  for (const cost of cost$) put(queue, { cost })
  expect(cost$.map(() => take(queue)!.cost)).toEqual([...cost$].sort((one, other) => one - other))
  expect(take(queue)).toBeUndefined()
})

describe("exact match", () => {
  const exact = (before: string, after: string) => mapped(before, after, ["EXACT"])

  test("says what's the same and the only one on each side, wherever it is now", () => {
    expect(exact(THREE, THREE)).toEqual(["EXACT load(7); 1 > 1", "EXACT save(7, a); 2 > 2", "EXACT run(7); 3 > 3"])
    expect(exact("log(event);\nif (ready) {\n  run();\n}", "if (ready) {\n  log(event);\n  run();\n}")).toEqual(["EXACT log(event); 1 > 2"])
  })

  test("asks of what's in a part that changed", () => {
    expect(exact("function load(id) {\n  open(id, 1);\n  return id;\n}", "function read(id) {\n  open(id, 1);\n  return id;\n}")).toEqual(["EXACT { open(id, 1); return id; } 1 > 1"])
  })

  test("declines a copy, the same number on both sides too, and a word by itself", () => {
    expect(exact("run(1);\nrun(1);", "run(1);\nrun(1);")).toEqual([])
    expect(exact("f(gone, 1);\ng(2);\nh(3);", "f(1);\ng(2);\nh(gone, 3);")).toEqual(["EXACT g(2); 2 > 2"])
  })
})

describe("what stayed", () => {
  const stayed = (before: string, after: string) => mapped(before, after, ["STAYED"])

  test("is what every cheapest way through the two rows meets, repeats and all", () => {
    expect(stayed("run(1);\nrun(1);", "run(1);\nrun(1);")).toEqual(["STAYED run(1); 1 > 1", "STAYED run(1); 2 > 2"])
    expect(stayed("load();\nrun();\nsave();\nrun();", "load();\nrun();\nsave();")).toEqual(["STAYED load(); 1 > 1", "STAYED run(); 2 > 2", "STAYED save(); 3 > 3"])
  })

  test("is gone into where it changed inside, what changed left", () => {
    expect(stayed("load(1);", "load(2);")).toEqual(["STAYED load(1); 1 > 1", "STAYED load(1) 1 > 1", "STAYED load 1 > 1"])
  })

  test("a word's the one in what it's in, not one beside it", () => {
    expect(stayed("check(file);\nread(file, 1);", "read(file, 2);")).toEqual(["STAYED read(file, 1); 2 > 1", "STAYED read(file, 1) 2 > 1", "STAYED read 2 > 1", "STAYED (file, 1) 2 > 1", "STAYED file 2 > 1"])
  })

  test("isn't gone by marks: two calls of nothing share no word", () => {
    expect(stayed("load();", "save();")).toEqual([])
  })

  test("declines two that traded places, either of which might have", () => {
    expect(stayed("load();\nparse();", "parse();\nload();")).toEqual([])
  })

  test("what's an exact match already is found, and is worth no more than a word to keep in its place", () => {
    const big = "open(first, second, third, 4);"
    expect(stayed(`${big}\nrun(1);\nrun(1);`, `run(1);\nrun(1);\n${big}`)).toEqual(["STAYED run(1); 2 > 1", "STAYED run(1); 3 > 2"])
  })

  // rows of a few lines out of three, held to every way there is through them
  test("is so for every short row there is, by trying every way", () => {
    const line$ = ["a(1);", "b(2);", "c(3);"], grow = (row$: Array<Array<number>>, of: number): Array<Array<number>> => row$.flatMap((row) => Array.from({ length: of }, (_, at) => [...row, at]))
    const rowsOf = (longest: number, of: number) => Array.from({ length: longest }).reduce((all$: Array<Array<Array<number>>>) => [...all$, grow(all$.at(-1)!, of)], [[[]]]).flat().filter(({ length }) => length > 0)
    const visitedOf = new Map([...rowsOf(3, 3), ...rowsOf(5, 2)].map((row) => [`${row}`, visitTree(sideOf(row.map((at) => line$[at]).join("\n")))]))
    for (const row$ of [rowsOf(3, 3), rowsOf(5, 2)]) for (const one of row$) for (const other of row$) {
      const before$ = visitedOf.get(`${one}`)!, after$ = visitedOf.get(`${other}`)!, said$ = matchStayed(before$, after$, []), at = (row$: Array<_Visited_>, each$: Array<_Visited_>) => each$.map((each) => row$.indexOf(each))
      expect({ one, other, certain: said$.filter(({ kind, before$: [first] }) => kind === "STAYED" && before$.includes(first!)).map((each) => [...at(before$, each.before$), ...at(after$, each.after$)]).sort(), alike: said$.filter(({ kind }) => kind === "ALIKE").map((each) => [at(before$, each.before$), at(after$, each.after$)]).sort() }).toEqual({ one, other, ...byEveryWay(one, other) })
    }
  })
})

// what every one of the best ways to line two rows up agrees on, each line two
// words; and those always met, only with which not said, together
function byEveryWay(one: Array<number>, other: Array<number>): { certain: Array<Array<number>>, alike: Array<[Array<number>, Array<number>]> } {
  type _Way_ = Array<[number, number]>
  const way$ = (i: number, j: number): Array<_Way_> => i === one.length ? [[]] : [...way$(i + 1, j), ...other.flatMap((line, at): Array<_Way_> => at >= j && line === one[i] ? way$(i + 1, at + 1).map((way) => [[i, at], ...way]) : [])]
  const costOf = (way: _Way_) => 1000 * 2 * (one.length + other.length - 2 * way.length) + [...way, [one.length, other.length] as const].filter(([i, j], at) => { const [k, l] = way[at - 1] ?? [-1, -1]; return i - k > 1 || j - l > 1 }).length
  const all$ = way$(0, 0), least = Math.min(...all$.map(costOf)), best$ = all$.filter((way) => costOf(way) === least), met$ = [...new Map(best$.flat().map((met) => [`${met}`, met])).values()], isIn = (way: _Way_, [i, j]: [number, number]) => way.some(([k, l]) => i === k && j === l)
  const certain = met$.filter((met) => best$.every((way) => isIn(way, met))), group$: Array<[Set<number>, Set<number>]> = []
  for (const [i, j] of met$.filter((met) => !certain.includes(met))) { const its$ = group$.filter(([a, b]) => a.has(i) || b.has(j)); for (const its of its$) group$.splice(group$.indexOf(its), 1); group$.push([new Set([i, ...its$.flatMap(([a]) => [...a])]), new Set([j, ...its$.flatMap(([, b]) => [...b])])]) }
  const always = (side: 0 | 1, at: number) => best$.every((way) => way.some((met) => met[side] === at)), sorted = (at$: Set<number>) => [...at$].sort((a, b) => a - b)
  return { certain: certain.sort(), alike: group$.filter(([a, b]) => [...a].every((i) => always(0, i)) || [...b].every((j) => always(1, j))).map(([a, b]): [Array<number>, Array<number>] => [sorted(a), sorted(b)]).sort() }
}

describe("copies", () => {
  const copies = (before: string, after: string) => mapped(before, after, ["ALIKE", "COPIED", "COPY_GONE"])

  test("side by side, where nothing says which is new, are said together", () => {
    expect(copies("save(draft);\n", "save(draft);\nsave(draft);\n")).toEqual(["ALIKE save(draft); 1 > 1,2"])
    expect(copies("run(1);\nrun(1);\nrun(1);", "run(1);\nrun(1);")).toEqual(["ALIKE run(1); 1,2,3 > 1,2"])
    expect(copies("function enqueue(queue, job) {\n  queue.push(job);\n}\n", "function enqueue(queue, job) {\n  queue.push(job);\n  queue.push(job);\n}\n")).toEqual(["ALIKE queue.push(job); 2 > 2,3"])
  })

  test("side by side are told apart by what else is new beside them, all of it one gap", () => {
    expect(copies("wait(1);", "start(2);\nwait(1);\nwait(1);")).toEqual(["COPIED wait(1); 1 > 2"])
  })

  test("elsewhere are new, of the one that's still where it was, before it or after, one or more", () => {
    expect(copies("run();\nlog(a);\n", "log(a);\nrun();\nlog(a);\n")).toEqual(["COPIED log(a); 2 > 1"])
    expect(copies("function a() {\n  check(x, 1);\n}\nfunction b() {\n  run(2);\n}\nfunction c() {\n  stop(3);\n}\n", "function a() {\n  check(x, 1);\n}\nfunction b() {\n  check(x, 1);\n  run(2);\n}\nfunction c() {\n  check(x, 1);\n  stop(3);\n}\n")).toEqual(["COPIED check(x, 1); 2 > 5,9"])
  })

  test("gone are said with the one that's still there", () => {
    expect(copies("run(1);\nstop(2);\nrun(1);", "run(1);\nstop(2);")).toEqual(["COPY_GONE run(1); 3 > 1"])
  })

  test("of what's in one of several side by side is of that", () => {
    expect(copies("run(a, 1);\nstop();", "run(a, 1);\nrun(a, 1);\nstop();\nconst x = run(a, 1);")).toEqual(["ALIKE run(a, 1); 1 > 1,2", "COPIED run(a, 1) 1 > 4"])
  })

  test("where another of it is left on the other side aren't said: it may be that one, moved", () => {
    const file = (inB: string, inD: string) => `function a() {\n  check(x, 1);\n}\nfunction b() {\n  ${inB}\n}\nfunction d() {\n  ${inD}\n}\n`
    expect(copies(file("check(x, 1);\n  run(2);", "stop(3);"), file("run(2);", "check(x, 1);\n  stop(3);"))).toEqual([])
  })

  test("a word by itself that's there already isn't one", () => {
    expect(copies("load(id);", "load(id);\nsave(id, id);")).toEqual([])
  })
})

describe("in every settled pair", () => {
  test("a part is one and one with another at most once, and what's said of it as a copy is said of nothing else", () => {
    for (const [before, after] of pair$) {
      const mapping$ = orient(before, after)
      for (const side of ["before$", "after$"] as const) {
        const own = side === "before$" ? "COPY_GONE" : "COPIED", said$ = mapping$.filter((mapping) => isOneAndOne(mapping) || mapping.kind === "ALIKE" || mapping.kind === own).flatMap((mapping) => isOneAndOne(mapping) ? mapping[side] : mapping[side].flatMap(listAll))
        expect(new Set(said$).size).toBe(said$.length)
      }
    }
  })

  test("what stayed is in what stayed, all the way up", () => {
    for (const [before, after] of pair$) {
      const partner = new Map(orient(before, after).filter(({ kind }) => kind === "STAYED").map(({ before$: [one], after$: [other] }) => [one!.part, other!.part]))
      const holderOf = (side: _Side_) => new Map(partsOf(side.tree).flatMap((part) => insideOf(part).flatMap(({ part$ }) => part$.map((inner) => [inner, part] as const))))
      const over = holderOf(before), overAfter = holderOf(after)
      expect([...partner].filter(([one, other]) => over.has(one) && partner.get(over.get(one)!) !== overAfter.get(other))).toEqual([])
    }
  })

  test("trading before and after says the same, a copy new for a copy gone", () => {
    const TRADED: Partial<Record<_Mapping_["kind"], _Mapping_["kind"]>> = { COPIED: "COPY_GONE", COPY_GONE: "COPIED" }
    const said = (kind: string, before$: Array<_Visited_>, after$: Array<_Visited_>) => `${kind} ${before$.map(placeOf)} > ${after$.map(placeOf)}`
    for (const [before, after] of pair$) expect(orient(after, before).map(({ kind, before$, after$ }) => said(TRADED[kind] ?? kind, after$, before$)).sort()).toEqual(orient(before, after).map(({ kind, before$, after$ }) => said(kind, before$, after$)).sort())
  })

  test("no word that stayed goes against what was judged kept", () => {
    const at = (tree: _Node_Tree_, { node, part }: { node: Array<number>, part: [number, number] }) => node.reduce((tree, at) => insideOf(tree.part$[at]!)[0]!, tree).part$.slice(...part).flatMap((part) => "node" in part ? tokensOf(part.node) : [part])
    let word = 0
    for (const [index, [before, after]] of pair$.entries()) {
      const { diff$ } = case$[index]!, out = new Set(diff$.flatMap(({ run_original }) => run_original === undefined ? [] : at(before.tree, run_original))), put = new Set(diff$.flatMap(({ run_proposal }) => run_proposal === undefined ? [] : at(after.tree, run_proposal)))
      const kept$ = [tokensOf(before.tree).filter((token) => !out.has(token)), tokensOf(after.tree).filter((token) => !put.has(token))] as const, judged = new Map<_Part_Node_, _Part_Node_>(kept$[0].map((token, at) => [token, kept$[1][at]!])), other = new Set<_Part_Node_>(kept$[1])
      const stayed$ = orient(before, after).filter(({ kind, before$: [one] }) => kind === "STAYED" && one!.part.kind === "CONTENT").map(({ before$: [one], after$: [other] }) => [one!.part, other!.part] as const)
      expect(stayed$.filter(([one, two]) => (judged.has(one) || other.has(two)) && judged.get(one) !== two)).toEqual([])
      word += stayed$.length
    }
    expect(word).toBe(134)
  })
})

describe("a long file", () => {
  const line$ = (count: number) => "run(7);\n".repeat(count)

  test("of one line over and over stayed, and one more is all of them together", () => {
    expect(orient(sideOf(line$(1500)), sideOf(line$(1500))).filter(({ kind, before$: [one] }) => kind === "STAYED" && "node" in one!.part && one!.part.node.variant === "ExpressionStatement").length).toBe(1500)
    expect(orient(sideOf(line$(1500)), sideOf(line$(1501))).map(({ kind, before$, after$ }) => [kind, before$.length, after$.length])).toEqual([["ALIKE", 1500, 1501]])
  })

  test("of prose with a word changed has all but the word", () => {
    const words = (changed: string) => `// ${Array.from({ length: 1500 }, (_, at) => at === 200 ? changed : ["the", "job", "is", "read", "once", "and", "a", "file"][(at * at + at) % 8]).join(" ")}.\nrun(1);`
    expect(orient(sideOf(words("late")), sideOf(words("soon"))).filter(({ kind, before$: [one] }) => kind === "STAYED" && one!.part.kind === "CONTENT").length).toBe(1499)
  })
})
