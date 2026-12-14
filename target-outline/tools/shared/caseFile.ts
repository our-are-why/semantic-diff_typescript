// every file in a target's cases folder, by its id, the file's name without
// .json, its text as it is: for a page to parse and check. No folder yet,
// before any case is settled, is no cases.

import { readdir } from "node:fs/promises"
import type { _Target_ } from "./source/targets.ts"

export {
  caseFile$,
  directoryOf,
  type _File_Case_
}

interface _File_Case_ {
  id: string
  text: string
}

// a folder of a target's, by its name: cases, rounds or issues
function directoryOf(target: _Target_, name: string): string {
  return new URL(`../../${target.path}/${name}/`, import.meta.url).pathname
}

async function caseFile$(target: _Target_): Promise<Array<_File_Case_>> {
  const directory = directoryOf(target, "cases")
  const name$ = (await readdir(directory).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return []
    throw error
  })).filter((name) => name.endsWith(".json")).sort()
  return Promise.all(name$.map(async (name) => ({
    id: name.slice(0, -".json".length),
    text: await Bun.file(`${directory}${name}`).text()
  })))
}
