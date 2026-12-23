// What's being walked, kept in the page's address, so a link says it whole:
// the two snippets, the way they're walked, and the step.

import type { _Order_Spread_ } from "../../spread.ts"

export {
  shownOf,
  addressOf,
  EXAMPLE$,
  type _Shown_,
  type _Way_Walker_
}

// the ways there are to look at: what's sealed and the gaps left (seals.ts),
// from an anchor sideways and up
// (spread.ts), or each token climbing till it's told apart (walk.ts)
type _Way_Walker_ =
  | "SEALS"
  | "SPREAD"
  | "TOLD_APART"

interface _Shown_ {
  before: string
  after: string
  way: _Way_Walker_
  order: _Order_Spread_
  at: number
}

const EXAMPLE$: Array<{ title: string, before: string, after: string }> = [
  {
    title: "a small file, a few edits",
    before: "// Loads a job and runs it once.\nfunction runJob(id, limit) {\n  const job = load(id);\n  log(\"Starting the job.\");\n  if (job.ready) {\n    start(job, limit);\n  }\n  return job.result;\n}\n\nconst defaults = { retries: 3, delay: 100 };\n\nfunction stopJob(id) {\n  const job = load(id);\n  stop(job);\n}\n",
    after: "// Loads a job and runs it twice.\nfunction runJob(id, limit) {\n  const job = load(id);\n  if (job.ready) {\n    log(\"Starting the job.\");\n    start(job, limit + 1);\n  }\n  save(job);\n  return job.result;\n}\n\nconst defaults = { retries: 5, delay: 100 };\n\nfunction pauseJob(id) {\n  const job = load(id);\n  pause(job);\n}\n"
  },
  { title: "7 in two calls, both renamed", before: "load(7);\nsave(7);\n", after: "open(7);\nsend(7);\n" },
  { title: "7 in two calls, one renamed", before: "load(7);\nsave(7);\n", after: "load(7);\nsend(7);\n" },
  { title: "7 in three kinds of place", before: "const a = 7;\nload(7);\nbox.size = 7;\n", after: "load(7);\nconst a = 7;\nbox.size = 7;\n" },
  { title: "two values swapped", before: "const box = { a: 1, b: 2 };\n", after: "const box = { a: 2, b: 1 };\n" },
  { title: "two operands swapped", before: "const total = price + tax;\n", after: "const total = tax + price;\n" },
  { title: "a word changed in a sentence", before: "// Loads the file and saves the draft of the job.\nrun();\n", after: "// Loads the file and sends the draft of the job.\nrun();\n" },
  { title: "7 and a in one line, load in the other", before: "load(7, a);\n", after: "save(7, a);\nload(7, b);\n" },
  { title: "one line, its name different", before: "load(1);\n", after: "save(1);\n" },
  { title: "one line, its number different", before: "load(1);\n", after: "load(2);\n" },
  { title: "size, key and rate", before: "const box = { size: 1, key: 2 };\n", after: "const box = { key: 2, rate: 1 };\n" },
  { title: "a word taken out here, typed there", before: "f(gone, 1);\ng(2);\nh(3);\n", after: "f(1);\ng(2);\nh(gone, 3);\n" },
  { title: "7 common in the file, once in the gap", before: "f(7);\ng(7);\nload(7, a);\nh(7);\n", after: "f(7);\ng(7);\nsave(7, b);\nh(7);\n" },
  { title: "only the spacing", before: "a(1);\nb(2,3);\n", after: "a(1);\n\nb(2, 3);\n" },
  { title: "two lines swapped, and a number changed", before: "load(1);\nsave(2);\nrun(3);\n", after: "save(2);\nload(1);\nrun(9);\n" },
  { title: "a line once, then twice", before: "run();\n", after: "run();\nrun();\n" },
  { title: "one load before, two after", before: "load(first);\n", after: "load(second);\nload(third);\n" },
  { title: "a line above an if, then in it", before: "log(event);\nif (ready) {\n  run();\n}\n", after: "if (ready) {\n  log(event);\n  run();\n}\n" },
  { title: "load and save, then save and open", before: "function load(id) {\n  return read(id);\n}\n\nfunction save(id) {\n  return read(id);\n}\n", after: "function save(id) {\n  return read(id);\n}\n\nfunction open(id) {\n  return read(id);\n}\n" }
]

const FIRST__Shown: _Shown_ = { before: EXAMPLE$[0]!.before, after: EXAMPLE$[0]!.after, way: "SEALS", order: "DEEPEST", at: 0 }

// an address that says nothing, or nothing whole, is the first example's
function shownOf(hash: string): _Shown_ {
  try {
    return { ...FIRST__Shown, ...JSON.parse(decodeURIComponent(hash.slice(1))) as Partial<_Shown_> }
  } catch {
    return FIRST__Shown
  }
}

function addressOf(shown: _Shown_): string {
  return `#${encodeURIComponent(JSON.stringify(shown))}`
}
