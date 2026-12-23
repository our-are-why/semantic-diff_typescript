// The settled trees a description's held to: both of each structural case,
// and the archive's tree cases, those whose every node is of a variant here.
// Their token kinds are the archive's still, but for the syntax's.

import { Glob } from "bun"
import { TYPESCRIPT__Description_Language } from "../languages/typescript/TYPESCRIPT__Description_Language.ts"

export {
  structural$,
  archived$,
  case$,
  held$Of,
  type _Node_Case_,
  type _Read_Case_
}

// a node of a case, as far as the tests need it
interface _Node_Case_ {
  variant: string
  part$: Array<{ kind: string, span?: [number, number], label?: string, label$?: Array<string>, axis?: string, node?: _Node_Case_ }>
}

// a snippet and its tree
interface _Read_Case_ {
  snippet: string
  tree: _Node_Case_
}

interface _Case_ {
  file: string
  read$: Array<_Read_Case_>
}

const ROOT = `${import.meta.dir}/..`
const variant$ = new Set(TYPESCRIPT__Description_Language.variant$.map(({ variant }) => variant))

// the nodes a node's parts hold, each with where it's held: its slots' labels,
// one or several, or its axis
function held$Of({ part$ }: _Node_Case_): Array<{ place$: Array<string>, node: _Node_Case_ }> {
  return part$.flatMap(({ node, label, label$ = [label], axis }) => node === undefined ? [] : [{ place$: label$.map((place) => place ?? `@${axis}`), node }])
}

const variant$Of = (node: _Node_Case_): Array<string> => [node.variant, ...held$Of(node).flatMap((held) => variant$Of(held.node))]

async function caseOf(glob: string, read$Of: (value: any) => Array<_Read_Case_>): Promise<Array<_Case_>> {
  return Promise.all([...new Glob(glob).scanSync(ROOT)].sort().map(async (file) => ({ file, read$: read$Of(await Bun.file(`${ROOT}/${file}`).json()) })))
}

const structural$ = await caseOf("legacy-archive-diff/structural/cases/*.json", ({ original, proposal }) => [original, proposal])
const archived$ = await caseOf("legacy-archive/target-outline/languages/typescript/cases/*.json", ({ snippet, tree }) => [{ snippet, tree }])
const case$ = [...structural$, ...archived$.filter(({ read$ }) => read$.every(({ tree }) => variant$Of(tree).every((variant) => variant$.has(variant))))]
