// The structural diff (structural/diff.ts), from two snippets' text to what's
// taken out and put in: every settled case as it's settled; the rules by
// hand; and a long file.

import { describe, expect, test } from "bun:test"
import { Glob } from "bun"
import { diffOf } from "../structural/diff.ts"
import { type _Diff_Structural_, type _Run_Structural_, type _Side_Structural_ } from "../structural/Case_Structural.ts"
import { readerOf } from "../tree/read.ts"
import { type _Part_Node_ } from "../tree/Part.ts"
import { TYPESCRIPT__Description_Language } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"

const read = readerOf(TYPESCRIPT__Description_Language)

function sideOf(snippet: string): _Side_Structural_ {
  const reading = read("SourceFile", snippet)
  if (reading.kind === "UNREAD") throw new Error(`unread at ${reading.at}: ${snippet}`)
  return { snippet, tree: reading.tree }
}

const ROOT = `${import.meta.dir}/../structural/cases`
const case$ = await Promise.all([...new Glob("*.json").scanSync(ROOT)].sort().map(async (file) => [file, await Bun.file(`${ROOT}/${file}`).json()] as const))

// each record once, whatever order they're in: a case's are in the order its
// author wrote them
const inAnyOrder = (diff$: Array<_Diff_Structural_>) => new Set(diff$.map((diff) => Bun.inspect(diff, { sorted: true, depth: 9 })))

test("the settled cases are all sixty-two", () => {
  expect(case$.length).toBe(62)
})

test.each(case$)("%s, from its two snippets' text, is as it's settled", (_file, { original, proposal, diff$ }) => {
  const drawn = diffOf(sideOf(original.snippet), sideOf(proposal.snippet))
  expect(drawn.length).toBe(diff$.length)
  expect(inAnyOrder(drawn)).toEqual(inAnyOrder(diff$))
})

// a diff in a line: each run's text, - out of the original, + into the
// proposal, in order
function told(original: string, proposal: string): string {
  const one = sideOf(original), other = sideOf(proposal)
  const spanOf = (part: _Part_Node_): Array<number> => "node" in part ? part.node.part$.flatMap(spanOf) : part.span
  const textOf = ({ snippet, tree }: _Side_Structural_, { node, part: [from, to] }: _Run_Structural_) => {
    const place$ = node.reduce((held, place) => { const part = held.part$[place]!; return "node" in part ? part.node : held }, tree).part$.slice(from, to).flatMap(spanOf)
    return [...snippet].slice(Math.min(...place$), Math.max(...place$)).join("")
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

  test("two trading places are each kept in theirs, respelled", () => {
    expect(told("f(a, b);", "f(b, a);")).toBe("-a +b -b +a")
  })

  test("a comment put on a thing is all that's put in", () => {
    expect(told("({\n  a: 1,\n  b: 2\n});", "({\n  a: 1, // One.\n  b: 2\n});")).toBe("+// One.")
    expect(told("f();", "// Go.\nf();")).toBe("+// Go.")
  })
})

test("a long file's one change is its only diff", () => {
  const file = (changed: string) => Array.from({ length: 2_000 }, (_, line) => `f${line}(a, ${line === 1_234 ? changed : line});\n`).join("")
  expect(told(file("1"), file("2"))).toBe("-1 +2")
})
