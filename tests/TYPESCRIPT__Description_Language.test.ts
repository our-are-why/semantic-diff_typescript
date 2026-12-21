// TypeScript's description: written with fragments, it says what the
// archive's says written whole; every name it gives is one it has; and the
// settled trees' nodes each fill a slot that takes them.

import { describe, expect, test } from "bun:test"
import { Glob } from "bun"
import { expandVariant, type _Element_Expanded_ } from "../tree/expand.ts"
import { TYPESCRIPT__Description_Language as DESCRIPTION } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { DESCRIPTION__TYPESCRIPT } from "../legacy-archive/target-outline/languages/typescript/Variants_TypeScript.ts"
import type { _Element_Template_ as _Element_Archive_ } from "../legacy-archive/target-outline/languages/Variant_Tree.ts"

const variant$ = DESCRIPTION.variant$.map(({ variant }) => variant)
const base$ = DESCRIPTION.base$.map(({ base }) => base)

// each variant's template, and in it each place a node goes, by its label or
// its axis, and what's named to fill it
const template$ = new Map(DESCRIPTION.variant$.map((variant) => [variant.variant, expandVariant(DESCRIPTION, variant)]))
const place$ = [...template$].flatMap(([variant, template]) => template.flatMap(place$Of).map((place) => ({ variant, ...place })))

function place$Of(element: _Element_Expanded_): Array<{ place: string, fill$: Array<string> }> {
  switch (element.kind) {
    case "SLOT":
      return [{ place: element.label, fill$: element.fill$ }]
    case "SHARED":
      return element.label$.map((label) => ({ place: label, fill$: element.fill$ }))
    case "ATTRIBUTE":
      return [{ place: `@${element.axis}`, fill$: DESCRIPTION.axis$.filter(({ axis }) => axis === element.axis).flatMap(({ option$ }) => option$) }]
    case "GROUP":
      return element.element$.flatMap(place$Of)
    case "CHOICE":
      return element.option$.flatMap(place$Of)
    default:
      return []
  }
}

// the variants a name stands for: a variant, itself; a base, every one
// under it
function under(name: string): Array<string> {
  const base = DESCRIPTION.base$.find((each) => each.base === name)
  return base === undefined ? [name] : base.member$.flatMap(under)
}

const admitted$ = new Set(place$.flatMap(({ variant, place, fill$ }) => fill$.flatMap(under).map((fill) => `${variant}.${place}: ${fill}`)))

describe("against the archive's", () => {
  // an element as the archive has it, in the slate's kinds: its SAYS,
  // whatever it says, CONTENT
  function fromArchive(element: _Element_Archive_): unknown {
    switch (element.kind) {
      case "SAYS":
        return { kind: "CONTENT", count: element.count }
      case "GROUP":
        return { ...element, element$: element.element$.map(fromArchive) }
      case "CHOICE":
        return { ...element, option$: element.option$.map(fromArchive) }
      default:
        return element
    }
  }

  // an element as the slate has it, but for what fills its slots, which the
  // archive never said
  function unfilled(element: _Element_Expanded_): unknown {
    switch (element.kind) {
      case "SLOT":
      case "SHARED": {
        const { fill$: _, ...rest } = element
        return rest
      }
      case "GROUP":
        return { ...element, element$: element.element$.map(unfilled) }
      case "CHOICE":
        return { ...element, option$: element.option$.map(unfilled) }
      default:
        return element
    }
  }

  const archived = new Map(DESCRIPTION__TYPESCRIPT.variant$.map(({ variant, template }) => [variant, template.map(fromArchive)]))

  // the trees the user judged were drawn by the archive's, so none of them
  // changes; a template a later round changes leaves this comparison, the
  // round's cases holding it from then on
  test.each(variant$)("%s expands to the archive's template", (variant) => {
    expect(template$.get(variant)!.map(unfilled)).toEqual(archived.get(variant)!)
  })

  test("each axis is the archive's", () => {
    const axis$ = new Map(DESCRIPTION__TYPESCRIPT.axis$.map((axis) => [axis.axis, axis]))
    for (const axis of DESCRIPTION.axis$) expect(axis).toEqual(axis$.get(axis.axis)!)
  })
})

describe("the names it gives", () => {
  test("are each given once, a base's members in one base only", () => {
    const name$ = [...variant$, ...base$, ...DESCRIPTION.fragment$.map(({ fragment }) => fragment), ...DESCRIPTION.axis$.map(({ axis }) => axis)]
    expect(name$.filter((name, index) => name$.indexOf(name) !== index)).toEqual([])
    const member$ = DESCRIPTION.base$.flatMap(({ member$ }) => member$)
    expect(member$.filter((member, index) => member$.indexOf(member) !== index)).toEqual([])
  })

  test("to fill a slot, an attribute or a base are each a variant or a base it has", () => {
    const named$ = [...place$.flatMap(({ fill$ }) => fill$), ...DESCRIPTION.base$.flatMap(({ member$ }) => member$)]
    expect(named$.filter((name) => ![...variant$, ...base$].includes(name))).toEqual([])
  })

  test("reach every variant from the file down, none left that nothing can hold", () => {
    const reached = new Set(["SourceFile"])
    for (const variant of reached) for (const { fill$ } of place$.filter((place) => place.variant === variant)) for (const fill of fill$.flatMap(under)) reached.add(fill)
    expect(variant$.filter((variant) => !reached.has(variant))).toEqual([])
  })
})

describe("what fills each slot", () => {
  // a node of a case, as far as this needs it
  interface _Node_Case_ {
    variant: string
    part$: Array<{ label?: string, label$?: Array<string>, axis?: string, node?: _Node_Case_ }>
  }

  function filled$Of(node: _Node_Case_): Array<string> {
    return node.part$.flatMap(({ label, label$, axis, node: held }) => held === undefined ? [] : [
      ...(label$ ?? [label ?? `@${axis}`]).map((place) => `${node.variant}.${place}: ${held.variant}`),
      ...filled$Of(held)
    ])
  }

  const ROOT = `${import.meta.dir}/../structural/cases`
  test.each([...new Glob("*.json").scanSync(ROOT)].sort())("is what its slot takes, in both trees of %s", async (file) => {
    const { original, proposal } = await Bun.file(`${ROOT}/${file}`).json()
    const filled$ = [...filled$Of(original.tree), ...filled$Of(proposal.tree)]
    expect(filled$.length).toBeGreaterThan(0)
    expect(filled$.filter((filled) => !admitted$.has(filled))).toEqual([])
  })

  test("is never what the language wouldn't have there", () => {
    expect(admitted$.has("PlusExpression.left: NumericLiteral")).toBe(true)
    expect(admitted$.has("PlusExpression.left: ReturnStatement")).toBe(false)
    // a spread in a list only, never on its own
    expect(admitted$.has("ArgumentList.items: SpreadElement")).toBe(true)
    expect(admitted$.has("ConstDeclaration.value: SpreadElement")).toBe(false)
    // a declaration in a block, never a branch's whole body
    expect(admitted$.has("Block.statements: ConstDeclaration")).toBe(true)
    expect(admitted$.has("IfBlock.body: ConstDeclaration")).toBe(false)
    // a name by what it does there: declared, referred to, or a member's
    expect(admitted$.has("ConstDeclaration.name: BindingIdentifier")).toBe(true)
    expect(admitted$.has("ConstDeclaration.name: IdentifierReference")).toBe(false)
    expect(admitted$.has("PropertyAccess.name: IdentifierReference")).toBe(false)
  })
})
