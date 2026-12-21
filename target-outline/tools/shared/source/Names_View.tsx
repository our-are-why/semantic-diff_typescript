import { bindingLineOf, type _Binding_ } from "./binding.ts"
import type { _Placed_Node_ } from "./loadCase_Tree.ts"

export { Names_View }

// what each name used names, under its snippet, so it's read without
// searching the tree: a row a name, in the order they're written, its line,
// its text, and what it names, declared on a line or free. Nothing where no
// name is used, or the description says nothing of names
function Names_View({
  node$,
  binding$,
  snippet,
  title
}: {
  node$: ReadonlyArray<_Placed_Node_>
  binding$: ReadonlyMap<number, _Binding_>
  snippet: string
  title: string
}) {
  const point$ = [...snippet]
  const lineOf = (point: number) => point$.slice(0, point).filter((each) => each === "\n").length + 1
  const row$ = node$
    .flatMap((node) => { const binding = binding$.get(node.index); return binding === undefined || binding.kind === "DECLARES" ? [] : [{ node, binding }] })
    .sort((one, other) => one.node.pointStart - other.node.pointStart)
  if (row$.length === 0) return null
  return (
    <section class="names-tree" aria-label={title}>
      <h3 class="descriptionTitle-tree">{title}</h3>
      <table class="namesTable-tree">
        {row$.map(({ node, binding }) => (
          <tr>
            <td class="nameLine-tree">line {lineOf(node.pointStart)}</td>
            <td class="nameText-tree">{node.text}</td>
            <td class="nameBinding-tree">→ {bindingLineOf(binding, node$, snippet)}</td>
          </tr>
        ))}
      </table>
    </section>
  )
}
