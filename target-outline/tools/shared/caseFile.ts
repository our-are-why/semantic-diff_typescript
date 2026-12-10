// every file in target-outline/cases, by its id, the file's name without
// .json, its text as it is: for a page to parse and check. No folder yet,
// before any case is settled, is no cases.

import { readdir } from "node:fs/promises"

export {
  caseFile$,
  type _File_Case_
}

interface _File_Case_ {
  id: string
  text: string
}

const DIRECTORY_CASES = new URL("../../cases/", import.meta.url).pathname

async function caseFile$(): Promise<Array<_File_Case_>> {
  const name$ = (await readdir(DIRECTORY_CASES).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return []
    throw error
  })).filter((name) => name.endsWith(".json")).sort()
  return Promise.all(name$.map(async (name) => ({
    id: name.slice(0, -".json".length),
    text: await Bun.file(`${DIRECTORY_CASES}${name}`).text()
  })))
}
