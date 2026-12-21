// What each name in a tree names, read from its language's description
// (notes/BINDING.md): each declaration's names, each into its region; then
// each use, up through the regions round it, to the first holding a
// declaration of its text in its namespace; or none, a free name. Within one
// side of a change; pairing across the two is another step's.

import type { _Entries_Description_, _Declaration_Description_, _Use_Description_ } from "../../../languages/Variant_Tree.ts"
import { holdsNode, type _Placed_Node_ } from "./loadCase_Tree.ts"

export { binding$Of, bindingLineOf, type _Binding_ }

// what a node is among the names: a name declared; a name used, naming the
// name declared at that index; or a name used naming nothing declared in
// view, free, known by its text
type _Binding_ =
  | { kind: "DECLARES" }
  | { kind: "NAMES", index: number }
  | { kind: "FREE" }

// a name declared into a region: its text, its namespaces, its node's index
interface _Declared_ {
  text: string
  namespace$: ReadonlyArray<string>
  index: number
}

// each node's binding, by its index: every name a declaration declares, and
// every use, looked up where it is, a use placed in the slot it fills in
// place of the use anywhere; a node neither has none. A declaration is seen anywhere in its
// region, before it or after; names match by their text, the same or not;
// the same text declared twice in a region, the first declaration names it
function binding$Of(root: _Placed_Node_, description: _Entries_Description_): Map<number, _Binding_> {
  const node$ = flat(root)
  const parent = new Map<number, _Placed_Node_>()
  node$.forEach((node) => node.part$.forEach((part) => { if (holdsNode(part)) parent.set(part.node.index, node) }))
  const isRegion = (node: _Placed_Node_) => description.region$.some((each) => each.variant === node.variant)
  const above = (node: _Placed_Node_): Array<_Placed_Node_> => {
    const parentOf = parent.get(node.index)
    return parentOf === undefined ? [] : [parentOf, ...above(parentOf)]
  }
  const binding$ = new Map<number, _Binding_>()
  const declared = new Map<number, Array<_Declared_>>()
  for (const node of node$) {
    for (const declaration of description.declaration$.filter((each) => each.variant === node.variant)) {
      const region = intoOf(node, declaration, above(node), isRegion)
      for (const name of declaredName$Of(node, declaration, isRegion)) {
        binding$.set(name.index, { kind: "DECLARES" })
        if (region !== undefined) declared.set(region.index, [...(declared.get(region.index) ?? []), { text: name.text, namespace$: declaration.namespace$, index: name.index }])
      }
    }
  }
  for (const node of node$) {
    const parentOf = parent.get(node.index)
    const fills = (place: _Use_Description_["place"]) => place.kind === "SLOT" && parentOf?.variant === place.variant && ((node.place.kind === "SLOT" && node.place.label === place.label) || (node.place.kind === "SHARED" && node.place.label$.includes(place.label)))
    const use = description.use$.find((each) => each.variant === node.variant && fills(each.place)) ?? description.use$.find((each) => each.variant === node.variant && each.place.kind === "ANYWHERE")
    if (use === undefined || binding$.has(node.index)) continue
    const found = above(node).filter(isRegion).map((region) => (declared.get(region.index) ?? []).find((each) => each.text === node.text && each.namespace$.includes(use.namespace))).find((each) => each !== undefined)
    binding$.set(node.index, found === undefined ? { kind: "FREE" } : { kind: "NAMES", index: found.index })
  }
  return binding$
}

// a binding in words, for its field: declared here; declared on the line
// the name it names is on, in its snippet; or free
function bindingLineOf(binding: _Binding_, node$: ReadonlyArray<_Placed_Node_>, snippet: string): string {
  if (binding.kind === "DECLARES") return "declared here"
  if (binding.kind === "FREE") return "free"
  const named = node$[binding.index]
  return named === undefined ? "declared" : `declared line ${[...snippet].slice(0, named.pointStart).filter((point) => point === "\n").length + 1}`
}

// the region a declaring node's names go into: its own; the nearest round
// it; or the nearest round it of the regions named; none where there's none
function intoOf(node: _Placed_Node_, declaration: _Declaration_Description_, above: Array<_Placed_Node_>, isRegion: (node: _Placed_Node_) => boolean): _Placed_Node_ | undefined {
  const INTO: { [__Kind__ in _Declaration_Description_["into"]["kind"]]: (into: Extract<_Declaration_Description_["into"], { kind: __Kind__ }>) => _Placed_Node_ | undefined } = {
    OWN: () => isRegion(node) ? node : undefined,
    NEAREST: () => above.find(isRegion),
    NEAREST_OF: (into) => above.find((each) => into.region$.includes(each.variant))
  }
  return (INTO[declaration.into.kind] as (into: _Declaration_Description_["into"]) => _Placed_Node_ | undefined)(declaration.into)
}

// the names a declaring node declares: in the slot its declaration names,
// every node of a name's variant, the slot's node itself or under it, not
// inside a region of its own, whose names are its own
function declaredName$Of(node: _Placed_Node_, declaration: _Declaration_Description_, isRegion: (node: _Placed_Node_) => boolean): Array<_Placed_Node_> {
  const under = (each: _Placed_Node_): Array<_Placed_Node_> => declaration.name$.includes(each.variant)
    ? [each]
    : isRegion(each) ? [] : each.part$.flatMap((part) => holdsNode(part) ? under(part.node) : [])
  return node.part$.flatMap((part) => (part.kind === "SLOT" && part.label === declaration.label) || (part.kind === "SHARED" && part.label$.includes(declaration.label)) ? under(part.node) : [])
}

// a tree's nodes in order, parents before children, each at its index
function flat(node: _Placed_Node_): Array<_Placed_Node_> {
  return [node, ...node.part$.flatMap((part) => holdsNode(part) ? flat(part.node) : [])]
}
