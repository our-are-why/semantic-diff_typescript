// The reader (tree/read.ts), by TypeScript's description: every settled
// snippet read as its settled tree; what each rule decides, by hand; nothing
// hanging on the order the description lists things in; and what the
// description hasn't, not read.

import { describe, expect, test } from "bun:test"
import { case$, type _Node_Case_ } from "./settled.ts"
import { readerOf } from "../tree/read.ts"
import { type _Node_Tree_ } from "../tree/Node.ts"
import { type _Description_Language_, type _Element_Fragment_, type _Variant_Description_ } from "../tree/Description.ts"
import { asTight, choice, content, cut, group, oneOrMore, slot, syntax, tighter, zeroOrOne } from "../tree/templates.ts"
import { TYPESCRIPT__Description_Language as DESCRIPTION } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"

const read = readerOf(DESCRIPTION)

// a case's tree in the slate's kinds: a token that isn't syntax, CONTENT
function inKinds(node: _Node_Case_): unknown {
  return {
    variant: node.variant,
    part$: node.part$.map((part) => part.node !== undefined ? { ...part, node: inKinds(part.node) } : part.kind === "SYNTAX" ? part : { kind: "CONTENT", span: part.span })
  }
}

test.each(case$.map(({ file, read$ }) => [file, read$] as const))("%s is read as it's settled", (_file, read$) => {
  for (const { snippet, tree } of read$) expect(read("SourceFile", snippet)).toEqual({ kind: "READ", tree: inKinds(tree) } as never)
})

test("nothing read hangs on the order the description lists it in", () => {
  const turned = (element: any): any => ({
    ...element,
    ...(element.fill$ && { fill$: element.fill$.toReversed() }),
    ...(element.option$ && { option$: element.option$.toReversed().map(turned) }),
    ...(element.element$ && { element$: element.element$.map(turned) }),
    ...(element.inside$ && { inside$: element.inside$.map(turned) })
  })
  const own = <Entry extends { own$: Array<_Element_Fragment_> }>(entry: Entry): Entry => ({ ...entry, own$: entry.own$.map(turned) })
  const TURNED: _Description_Language_ = {
    ...DESCRIPTION,
    variant$: DESCRIPTION.variant$.toReversed().map(own),
    fragment$: DESCRIPTION.fragment$.toReversed().map(own),
    base$: DESCRIPTION.base$.toReversed().map((base) => ({ ...base, member$: base.member$.toReversed() as typeof base.member$ }))
  }
  const other = readerOf(TURNED)
  for (const { read$ } of case$) for (const { snippet } of read$) expect(other("SourceFile", snippet)).toEqual(read("SourceFile", snippet))
})

// a snippet's tree in a line: each node its variant and its parts, a
// comment's slot named, a name, a number, a string or a comment only its text
function shown(snippet: string): string {
  const reading = read("SourceFile", snippet), character$ = [...snippet]
  if (reading.kind === "UNREAD") return `unread after ${character$.slice(0, reading.at).join("")}`
  const textOf = (from: number, to: number) => character$.slice(from, to).join("")
  const span$Of = (node: _Node_Tree_): Array<number> => node.part$.flatMap((part) => "node" in part ? span$Of(part.node) : part.span)
  const node$Of = (node: _Node_Tree_): string => {
    if (/^(?:Identifier\w+|BindingIdentifier|NumericLiteral|\w+Comment|StringLiteral)$/.test(node.variant)) return textOf(Math.min(...span$Of(node)), Math.max(...span$Of(node)))
    const part$ = node.part$.flatMap((part) => part.kind === "SLOT" && /Trivia|comments/.test(part.label) ? [`${part.label}=${node$Of(part.node)}`] : "node" in part ? [node$Of(part.node)] : part.kind === "CONTENT" ? [textOf(...part.span)] : [])
    return `${node.variant}(${part$.join(", ")})`
  }
  return reading.tree.part$.map((part) => "node" in part ? (part.kind === "SLOT" && part.label === "comments" ? "comments=" : "") + node$Of(part.node) : "").join(" ")
}

describe("the longest", () => {
  test("a name is whole, never a keyword and what's left", () => {
    expect(shown("constant = 1;")).toBe("ExpressionStatement(EqualsExpression(constant, 1))")
    expect(shown("return$x();")).toBe("ExpressionStatement(CallExpression(return$x, ArgumentList()))")
    expect(shown("if (a) {}\nelsewhere();")).toBe("ConditionalBlock(IfBlock(a, Block())) ExpressionStatement(CallExpression(elsewhere, ArgumentList()))")
  })

  test("a word that's an attribute or a name is whichever lets the rest be read", () => {
    expect(shown("class A { static() {} }")).toBe("ClassDeclaration(A, ClassBody(ClassMethod(static, ParameterList(), Block())))")
    expect(shown("class A { static static() {} }")).toBe("ClassDeclaration(A, ClassBody(ClassMethod(StaticKeyword(), static, ParameterList(), Block())))")
  })

  test("a statement goes on over a line's end where it can", () => {
    expect(shown("a\n(b)")).toBe("ExpressionStatement(CallExpression(a, ArgumentList(b)))")
    expect(shown("a = b\nc = d")).toBe("ExpressionStatement(EqualsExpression(a, b)) ExpressionStatement(EqualsExpression(c, d))")
  })

  test("a return's value is on its line, or it has none", () => {
    expect(shown("function f() {\n  return a\n}")).toContain("ReturnStatement(a)")
    expect(shown("function f() {\n  return\n  a\n}")).toContain("Block(ReturnStatement(), ExpressionStatement(a))")
  })

  test("an expression's operators group as they bind", () => {
    expect(shown("a + b * c;")).toBe("ExpressionStatement(PlusExpression(a, AsteriskExpression(b, c)))")
    expect(shown("(a + b) * c;")).toBe("ExpressionStatement(AsteriskExpression(ParenthesizedExpression(PlusExpression(a, b)), c))")
    expect(shown("a ? b : c ? d : e;")).toBe("ExpressionStatement(ConditionalExpression(a, b, ConditionalExpression(c, d, e)))")
    expect(shown("a.b().c = d = e;")).toBe("ExpressionStatement(EqualsExpression(AccessExpression(CallExpression(AccessExpression(a, PropertyAccess(b)), ArgumentList()), PropertyAccess(c)), EqualsExpression(d, e)))")
  })
})

describe("an arrow", () => {
  test("takes in all that's after it, and nothing's made of it but by what's before it", () => {
    expect(shown("f = () => a + b;")).toBe("ExpressionStatement(EqualsExpression(f, ArrowFunction(ParameterList(), PlusExpression(a, b))))")
    expect(shown("f(() => a, b);")).toBe("ExpressionStatement(CallExpression(f, ArgumentList(ArrowFunction(ParameterList(), a), b)))")
    expect(shown("(a) => (b);")).toBe("ExpressionStatement(ArrowFunction(ParameterList(Parameter(a)), ParenthesizedExpression(b)))")
  })

  test("with a { after it has a block, in ( ) an object", () => {
    expect(shown("() => {};")).toBe("ExpressionStatement(ArrowFunction(ParameterList(), Block()))")
    expect(shown("() => ({});")).toBe("ExpressionStatement(ArrowFunction(ParameterList(), ParenthesizedExpression(ObjectLiteralExpression())))")
  })

  test("ending with its block isn't called by what's on the next line", () => {
    expect(shown("() => {}\n(b)")).toBe("ExpressionStatement(ArrowFunction(ParameterList(), Block())) ExpressionStatement(ParenthesizedExpression(b))")
  })

  test("async is a word of its own where no arrow or function follows", () => {
    expect(shown("async () => a;")).toBe("ExpressionStatement(AsyncArrowFunction(ParameterList(), a))")
    expect(shown("async();")).toBe("ExpressionStatement(CallExpression(async, ArgumentList()))")
    expect(shown("async = 1;")).toBe("ExpressionStatement(EqualsExpression(async, 1))")
  })
})

describe("an else and a {", () => {
  test("an else if is one, not an else holding an if; an else is its nearest if's", () => {
    expect(shown("if (a) b(); else if (c) d(); else e();")).toBe("ConditionalBlock(IfBlock(a, ExpressionStatement(CallExpression(b, ArgumentList()))), ElseIfBlock(c, ExpressionStatement(CallExpression(d, ArgumentList()))), ElseBlock(ExpressionStatement(CallExpression(e, ArgumentList()))))")
    expect(shown("if (a) if (b) c; else d;")).toBe("ConditionalBlock(IfBlock(a, ConditionalBlock(IfBlock(b, ExpressionStatement(c)), ElseBlock(ExpressionStatement(d)))))")
  })

  test("a { starting a statement starts a block, in ( ) an object", () => {
    expect(shown("{}")).toBe("Block()")
    expect(shown("({});")).toBe("ExpressionStatement(ParenthesizedExpression(ObjectLiteralExpression()))")
  })
})

describe("a comment", () => {
  test("directly above a thing is the thing's; with a blank line under it, on its own", () => {
    expect(shown("// A.\n\n// B.\n// C.\nconst c = 1;")).toBe("comments=// A. ConstDeclaration(leadingTrivia=// B., leadingTrivia=// C., c, 1)")
  })

  test("after something on its line is that's, whatever's on the next", () => {
    expect(shown("a; // x\n// y\nb;")).toBe("ExpressionStatement(a, trailingTrivia=// x) ExpressionStatement(leadingTrivia=// y, b)")
    expect(shown("if (a) { // x\n  b;\n}")).toBe("ConditionalBlock(IfBlock(a, Block(comments=// x, ExpressionStatement(b))))")
  })

  test("in a list is the property's it's above, or the list's", () => {
    expect(shown("({\n  a: 1, // x\n  // y\n  b: 2 // z\n});")).toBe("ExpressionStatement(ParenthesizedExpression(ObjectLiteralExpression(PropertyAssignment(a, 1), comments=// x, PropertyAssignment(leadingTrivia=// y, b, 2, trailingTrivia=// z))))")
    expect(shown("f(\n  // x\n  a // y\n);")).toBe("ExpressionStatement(CallExpression(f, ArgumentList(comments=// x, a, comments=// y)))")
  })

  test("may be empty, or all there is", () => {
    expect(shown("//")).toBe("comments=//")
    expect(shown("//\na;")).toBe("ExpressionStatement(leadingTrivia=//, a)")
  })
})

describe("prose", () => {
  // a comment's prose: its sentences and sources, each its pieces
  const said = (text: string) => {
    const reading = read("SourceFile", `// ${text}`), character$ = [...`// ${text}`]
    if (reading.kind === "UNREAD") return "unread"
    const node$Of = (node: _Node_Tree_): any => node.part$.length === 1 && !("node" in node.part$[0]) ? character$.slice(...node.part$[0].span).join("") : node.part$.flatMap((part) => "node" in part ? [node$Of(part.node)] : part.kind === "CONTENT" ? [character$.slice(...part.span).join("")] : [])
    return node$Of(reading.tree)[0][0]
  }

  test("a sentence ends at its mark, with what closes round it, before a space or the end", () => {
    expect(said("Save it. Try again!")).toEqual([["Save", "it", "."], ["Try", "again", "!"]])
    expect(said("Wait... Go (now.) Then stop")).toEqual([["Wait", ".", ".", "."], ["Go", "(", "now", ".", ")"], ["Then", "stop"]])
    expect(said("Skips files, e.g. drafts. Reads config.json at 1.5 times.")).toEqual([["Skips", "files", ",", "e.g.", "drafts", "."], ["Reads", "config.json", "at", "1.5", "times", "."]])
  })

  test("a link alone stands beside the sentences, where it had been read as the sentence going on; in one it's a piece", () => {
    expect(said("Retries once. https://a.b/c")).toEqual([["Retries", "once", "."], "https://a.b/c"])
    expect(said("See https://a.b/c, then go.")).toEqual([["See", "https://a.b/c", ",", "then", "go", "."]])
  })

  test("a string's ends at its quote, whatever's in it", () => {
    expect(shown("const a = \"b // c\";")).toBe("ConstDeclaration(a, \"b // c\")")
    expect(shown("const a = \"it's \\\"so\\\"\";")).toBe("ConstDeclaration(a, \"it's \\\"so\\\"\")")
    expect(shown("const a = \"\", b;")).toBe("unread after const a = \"\"")
    expect(shown("f('', \"'\");")).toBe("ExpressionStatement(CallExpression(f, ArgumentList('', \"'\")))")
  })
})

// a language of its own, a list of notes, - and words to the line's end, the
// words small letters only
test("another language is read by its own description, and a text cut first is read whole or not at all", () => {
  const variant$: Array<_Variant_Description_> = [
    { variant: "List", take$: [], own$: [oneOrMore(choice(slot("notes", "Note"), slot("shouts", "Shout")))] },
    { variant: "Note", take$: [], own$: [syntax("-"), cut("[^\\n]*", slot("text", "Words"))] },
    { variant: "Words", take$: [], own$: [oneOrMore(content("[a-z]+"))] },
    { variant: "Shout", take$: [], own$: [content("[A-Z]+")] }
  ]
  const list = readerOf({ variant$, fragment$: [], base$: [], axis$: [], order$: [], word: "[a-z]+" })
  expect(list("List", "- be on\nTIME")).toEqual({ kind: "READ", tree: { variant: "List", part$: [
    { kind: "SLOT", label: "notes", node: { variant: "Note", part$: [
      { kind: "SYNTAX", span: [0, 1], freedom: "FIXED" },
      { kind: "SLOT", label: "text", node: { variant: "Words", part$: [{ kind: "CONTENT", span: [2, 4] }, { kind: "CONTENT", span: [5, 7] }] } }
    ] } },
    { kind: "SLOT", label: "shouts", node: { variant: "Shout", part$: [{ kind: "CONTENT", span: [8, 12] }] } }
  ] } })
  // the note's line has a word no note has, so it's no note, though a shout
  // could be read after it
  expect(list("List", "- be on TIME").kind).toBe("UNREAD")
})

// a language with a name, a name called, and a name made a function, which
// binds looser and ends with its own {}; and pairs, a, b, in a list
describe("in another language", () => {
  const variant$: Array<_Variant_Description_> = [
    { variant: "Lines", take$: [], own$: [oneOrMore(slot("lines", "Expression", "Nothing"))] },
    { variant: "Nothing", take$: [], own$: [syntax("("), syntax(")")] },
    { variant: "Name", take$: [], own$: [content("[a-z]+")] },
    { variant: "Call", take$: [], own$: [asTight(slot("callee", "Expression")), syntax("("), syntax(")")] },
    { variant: "Arrow", take$: [], own$: [asTight(slot("parameter", "Name")), syntax("=>"), syntax("{"), syntax("}")] },
    { variant: "Pairs", take$: [], own$: [slot("pairs", "Pair"), syntax(","), syntax("!")] },
    { variant: "Pair", take$: [], own$: [slot("one", "Name"), zeroOrOne(group(syntax(","), slot("other", "Name")))] }
  ]
  const other = readerOf({
    variant$, fragment$: [], axis$: [], word: "[a-z]+",
    base$: [{ base: "Expression", member$: ["Name", "Call", "Arrow"], take$: [] }],
    order$: [{ base: "Expression", level$: [["Call"], ["Arrow"]] }]
  })
  const line$Of = (snippet: string) => {
    const reading = other("Lines", snippet)
    return reading.kind === "READ" ? reading.tree.part$.map((part) => "node" in part ? part.node.variant : part.kind) : reading
  }

  test("a looser node isn't what a tighter one starts with, though nothing's left for the tighter one to be", () => {
    expect(line$Of("a ()")).toEqual(["Call"])
    expect(line$Of("a => {} ()")).toEqual(["Arrow", "Nothing"])
  })

  test("a node whose next part leads nowhere ends where it was, not after that part", () => {
    expect(other("Pairs", "a, b, !").kind).toBe("READ")
    expect(other("Pairs", "a, !").kind).toBe("READ")
  })
})

// two readings of one text, @ and a sum, told apart by the mark after it, the
// first taking no looser than a sum, the second anything: the sum's read for
// the first, and met again, already read, for the second
test("what's been read once is there when it's met again", () => {
  const other = readerOf({
    variant$: [
      { variant: "Note", take$: [], own$: [slot("note", "Asked", "Told")] },
      { variant: "Asked", take$: [], own$: [syntax("@"), asTight(slot("of", "Expression")), syntax("?")] },
      { variant: "Told", take$: [], own$: [syntax("@"), slot("of", "Expression"), syntax("!")] },
      { variant: "Name", take$: [], own$: [content("[a-z]+")] },
      { variant: "Sum", take$: [], own$: [asTight(slot("left", "Expression")), syntax("+"), tighter(slot("right", "Expression"))] }
    ],
    fragment$: [], axis$: [], word: "[a-z]+",
    base$: [{ base: "Expression", member$: ["Name", "Sum", "Asked"], take$: [] }],
    order$: [{ base: "Expression", level$: [["Sum"], ["Asked"]] }]
  })
  const kind$Of = (node: _Node_Tree_): Array<string> => [node.variant, ...node.part$.flatMap((part) => "node" in part ? kind$Of(part.node) : [])]
  const noted = (snippet: string) => { const reading = other("Note", snippet); return reading.kind === "READ" ? kind$Of(reading.tree) : reading }
  expect(noted("@ a + b ?")).toEqual(["Note", "Asked", "Sum", "Name", "Name"])
  expect(noted("@ a + b !")).toEqual(["Note", "Told", "Sum", "Name", "Name"])
})

describe("a long text", () => {
  // how many nodes deep a tree goes, and how many it has, counted in a loop
  function sizeOf(snippet: string): { kind: string, deep: number, node$: number } {
    const reading = read("SourceFile", snippet)
    if (reading.kind === "UNREAD") return { kind: "UNREAD", deep: 0, node$: 0 }
    let deep = 0, node$ = 0
    for (let level = [reading.tree]; level.length > 0; level = level.flatMap(({ part$ }) => part$.flatMap((part) => "node" in part ? [part.node] : []))) {
      deep++
      node$ += level.length
    }
    return { kind: "READ", deep, node$ }
  }

  // every list, of statements, items or words, is read by the one loop
  test("is read however long its lists are, where a long one had overflowed the stack", () => {
    expect(sizeOf(`// ${"word ".repeat(60_000)}`)).toEqual({ kind: "READ", deep: 5, node$: 60_004 })
  })

  // each comment tried as the start of every statement there is, and the ones
  // after it with it, this took as many readings as the comments squared
  test("comments with a blank line under them are each tried once", () => {
    expect(sizeOf(`${"//\n".repeat(3_000)}\na;`)).toEqual({ kind: "READ", deep: 3, node$: 3_003 })
  })

  // read to its end at every +, this took a minute; bun test stops at five
  // seconds
  test("a sum's terms are each read once, where the rest of it had been at every +", () => {
    expect(sizeOf(`a${" + a".repeat(2_000)};`)).toEqual({ kind: "READ", deep: 2_003, node$: 4_003 })
  })

  test("is read as deep as code goes", () => {
    expect(sizeOf(`${"(".repeat(500)}a${")".repeat(500)};`)).toEqual({ kind: "READ", deep: 503, node$: 503 })
  })
})

test("a token's place is in code points, an emoji one of them", () => {
  const reading = read("SourceFile", "f(\"🎉\", a);")
  const span$Of = (node: _Node_Tree_): Array<[number, number]> => node.part$.flatMap((part) => "node" in part ? span$Of(part.node) : [part.span])
  expect(reading.kind === "READ" && span$Of(reading.tree)).toEqual([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 8], [8, 9], [9, 10]])
})

test("what the description hasn't isn't read, never read as something else, and says how far it got", () => {
  expect(shown("function* f() {}")).toBe("unread after function")
  expect(shown("a == b;")).toBe("unread after a =")
  expect(shown("const f = x => x;")).toBe("unread after const f = x")
  expect(shown("a b")).toBe("unread after a")
  expect(shown("a /* x */ + b;")).toBe("unread after a /* x */")
  expect(shown("")).toBe("unread after ")
})
