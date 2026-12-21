// TypeScript's description, written with fragments, says what the archive's
// says written whole: the trees the user judged were drawn by the archive's,
// so none of them changes. A template a later round changes leaves this
// comparison, the round's cases holding it from then on.

import { expect, test } from "bun:test"
import { expandVariant, type _Element_Expanded_ } from "../tree/expand.ts"
import { TYPESCRIPT__Description_Language } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"
import { DESCRIPTION__TYPESCRIPT } from "../legacy-archive/target-outline/languages/typescript/Variants_TypeScript.ts"
import type { _Element_Template_ as _Element_Archive_ } from "../legacy-archive/target-outline/languages/Variant_Tree.ts"

// an archive's element as the slate has it: its SAYS, whatever it says,
// CONTENT
function fromArchive(element: _Element_Archive_): _Element_Expanded_ {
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

const archived = new Map(DESCRIPTION__TYPESCRIPT.variant$.map(({ variant, template }) => [variant, template.map(fromArchive)]))

test.each(TYPESCRIPT__Description_Language.variant$.map((variant) => [variant.variant, variant] as const))("%s expands to the archive's template", (name, variant) => {
  expect(expandVariant(TYPESCRIPT__Description_Language, variant)).toEqual(archived.get(name)!)
})

test("each axis is the archive's", () => {
  const archivedAxis = new Map(DESCRIPTION__TYPESCRIPT.axis$.map((axis) => [axis.axis, axis]))
  for (const axis of TYPESCRIPT__Description_Language.axis$) expect(axis).toEqual(archivedAxis.get(axis.axis)!)
})
