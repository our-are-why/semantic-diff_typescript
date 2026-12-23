// The structural diff (structural/diff.ts), from two snippets' text to what's
// taken out and put in: every settled case as it's settled; the rules by
// hand; and a long file.

import { describe, expect, test } from "bun:test"
import { Glob } from "bun"
import { diffOf } from "../structural/diff.ts"
import { type _Diff_Structural_, type _Run_Structural_, type _Side_Structural_ } from "../structural/Case_Structural.ts"
import { readerOf } from "../../tree/read.ts"
import { insideOf, tokensOf, treeOf } from "../../tests/inside.ts"
import { TYPESCRIPT__Description_Language } from "../../languages/typescript/TYPESCRIPT__Description_Language.ts"

const read = readerOf(TYPESCRIPT__Description_Language)

const sideOf = (snippet: string): _Side_Structural_ => ({ snippet, tree: treeOf(read("SourceFile", snippet)) })

const ROOT = `${import.meta.dir}/../structural/cases`
const case$ = await Promise.all([...new Glob("*.json").scanSync(ROOT)].sort().map(async (file) => [file, await Bun.file(`${ROOT}/${file}`).json()] as const))

// each record once, whatever order they're in: a case's are in the order its
// author wrote them
const inAnyOrder = (diff$: Array<_Diff_Structural_>) => new Set(diff$.map((diff) => Bun.inspect(diff, { sorted: true, depth: 9 })))

test("the settled cases are all ninety-two", () => {
  expect(case$.length).toBe(92)
})

// the five judged again after this was put away, each place kept: not drawn so,
// and held to that, so one that comes to be leaves the list
const JUDGED_SINCE = ["7h1pr8do", "bxm0bmkc", "mifdsv2x", "n8dk74xh", "xfp8t5f7"].map((id) => `${id}.json`)
const drawn$ = case$.filter(([file]) => !JUDGED_SINCE.includes(file)), since$ = case$.filter(([file]) => JUDGED_SINCE.includes(file))

test.each(drawn$)("%s, from its two snippets' text, is as it's settled", asSettled)
test.failing.each(since$)("%s isn't yet as it was judged since", asSettled)

function asSettled(_file: string, { original, proposal, diff$ }: { original: { snippet: string }, proposal: { snippet: string }, diff$: Array<_Diff_Structural_> }): void {
  const drawn = diffOf(sideOf(original.snippet), sideOf(proposal.snippet))
  expect(drawn.length).toBe(diff$.length)
  expect(inAnyOrder(drawn)).toEqual(inAnyOrder(diff$))
}

// a diff in a line: each run's text, - out of the original, + into the
// proposal, in order
function told(original: string, proposal: string): string {
  const one = sideOf(original), other = sideOf(proposal)
  const textOf = ({ snippet, tree }: _Side_Structural_, { node, part }: _Run_Structural_) => {
    const held = node.reduce((held, place) => insideOf(held.part$[place]!)[0]!, tree), run$ = held.part$.slice(...part)
    const span$ = tokensOf({ ...held, part$: [run$[0]!, ...run$.slice(1)] }).map(({ span }) => span)
    return [...snippet].slice(span$[0]![0], span$.at(-1)![1]).join("")
  }
  return diffOf(one, other).map((diff) => diff.kind === "REMOVE" ? `-${textOf(one, diff.run_original)}` : `+${textOf(other, diff.run_proposal)}`).join(" ")
}

describe("by hand", () => {
  test("the same snippet has no diff, nor one with only its spacing changed, for now", () => {
    expect(told("f(a, b);\n", "f(a, b);\n")).toBe("")
    expect(told("f(a, b);\n", "f(a,b)\n;")).toBe("")
  })

  test("a token changed in a kept node is out and in, however deep", () => {
    expect(told("f(a, g(1));", "f(a, g(2));")).toBe("-1 +2")
    expect(told("if (a) {\n  b(c.d);\n}", "if (a) {\n  b(c.e);\n}")).toBe("-d +e")
  })

  test("a node of another kind is out and in whole", () => {
    expect(told("const a = b + 1;", "const a = f(b);")).toBe("-b + 1 +f(b)")
  })

  test("an item put in or taken out of a list goes with a comma", () => {
    expect(told("f(a, c);", "f(a, b, c);")).toBe("+b,")
    expect(told("f(a, b, c);", "f(a, c);")).toBe("-b,")
    expect(told("f(a);", "f(a, b);")).toBe("+, b")
    expect(told("f(a);", "f();")).toBe("-a")
  })

  test("a token that may be one of several is kept, respelled; one with a text of its own isn't another", () => {
    expect(told("interface A {\n  a: number;\n}", "interface A {\n  a: string,\n}")).toBe("-number +string -; +,")
    expect(told("function f(a: number) {}", "function f(a = 1) {}")).toBe("-: number += 1")
  })

  test("the same thing in another slot is another", () => {
    expect(told("class A<T extends number> {}", "class A<T = number> {}")).toBe("-extends number += number")
  })

  test("of two alike, the one that leaves the change deepest is kept, where the first had been: one name changed, not a line in and a line out", () => {
    expect(told("run();\nrun();", "stop();\nrun();")).toBe("-run +stop")
    expect(told("stop();\nrun();", "run();\nrun();")).toBe("-stop +run")
    expect(told("run();\nrun();\nrun();", "stop();\nrun();\nrun();")).toBe("-run +stop")
  })

  test("and with something else changed too, where a line had been put in and another taken out", () => {
    expect(told("run();\nrun();\nload(1);", "stop();\nrun();\nload(2);")).toBe("-run +stop -1 +2")
    expect(told("load(1);\nrun();\nrun();\nsave();\nload(1);", "load(2);\nstop();\nrun();\nsave();\nload(2);")).toBe("-1 +2 -run +stop -1 +2")
  })

  test("of two as deep, the one that leaves what's put in together is, and then the first", () => {
    expect(told("run();", "stop();\nrun();\nrun();")).toBe("+stop();\nrun();")
    expect(told("run();", "run();\nrun();")).toBe("+run();")
    expect(told("load(1);", "load(2);\nload(3);")).toBe("-1 +2 +load(3);")
  })

  test("what's put in or taken out above a changed line is that line's own, where it had been made the changed one", () => {
    expect(told("load(1);", "save(x);\nload(2);")).toBe("+save(x); -1 +2")
    expect(told("open(a);\ncheck(b);\nload(1);", "open(a);\nload(2);")).toBe("-check(b); -1 +2")
    expect(told("({ a: 1 });", "({ b: 2, a: 3 });")).toBe("+b: 2, -1 +3")
    expect(told("function save(job) {\n  store(job);\n}", "function load(id) {\n  find(id);\n}\nfunction save(job, path) {\n  store(job);\n}")).toBe("+function load(id) {\n  find(id);\n} +, path")
  })

  test("an item moved past two others is out and in, one of those changed too, where each had been made the next", () => {
    expect(told("({ a: 1, b: 2, c: 3 });", "({ c: 3, a: 1, b: 4 });")).toBe("+c: 3, -2 +4 -, c: 3")
  })

  test("an item goes with the comma after it, the last with the one before", () => {
    expect(told("({ a: 1, b: 2, c: 3, });", "({ c: 3, a: 1, b: 2, });")).toBe("+c: 3, -c: 3,")
    expect(told("f(a, b, c);", "f(x, c);")).toBe("-a +x -b,")
  })

  test("an item taken out and another put in past one that's the same leave it be, where its comma had it respelled", () => {
    expect(told("({ size: 1, key: 2 });", "({ key: 2, rate: 3 });")).toBe("-size: 1, +, rate: 3")
  })

  test("a language's own token in common, a ;, makes no two things the same", () => {
    expect(told("interface A {\n  size: number;\n  key: string;\n}", "interface A {\n  key: string;\n  rate: string;\n}")).toBe("-size: number; +rate: string;")
  })

  test("two trading places are each kept in theirs, respelled, another line changed or not", () => {
    expect(told("f(a, b);", "f(b, a);")).toBe("-a +b -b +a")
    expect(told("open();\nread();\nclose(1);", "read();\nopen();\nclose(2);")).toBe("-open +read -read +open -1 +2")
  })

  test("a comment put on a thing is all that's put in", () => {
    expect(told("({\n  a: 1,\n  b: 2\n});", "({\n  a: 1, // One.\n  b: 2\n});")).toBe("+// One.")
    expect(told("f();", "// Go.\nf();")).toBe("+// Go.")
  })
})

test("a long file with every line changed, and one put in at its top, has each line's own change", () => {
  const file = (value: number, first: string) => first + Array.from({ length: 1_000 }, (_, line) => `f${line}(a, ${value});\n`).join("")
  expect(told(file(1, ""), file(2, "g();\n"))).toBe(["+g();", ...Array.from({ length: 1_000 }, () => "-1 +2")].join(" "))
})

test("a long file's one change is its only diff", () => {
  const file = (changed: string) => Array.from({ length: 2_000 }, (_, line) => `f${line}(a, ${line === 1_234 ? changed : line});\n`).join("")
  expect(told(file("1"), file("2"))).toBe("-1 +2")
})
