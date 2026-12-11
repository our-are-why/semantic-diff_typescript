// The judge: rounds of cases judged blind, and, once a round's judged,
// where its verdicts disagree, settled side by side. The rounds are read
// each time they're asked for, every folder in target-outline/rounds, with
// the settled cases, for the page to parse; a verdict or a resolution is
// written to its round's folder as soon as it's given, checked first against
// the round as it stands on disk.
//
//   bun run judge          PORT=<port> bun run judge

import { readdir } from "node:fs/promises"
import { serveTool } from "../shared/serveTool.ts"
import { caseFile$ } from "../shared/caseFile.ts"
import {
  loadRound_Judge,
  verdictOf,
  resolutionOf,
  type _File_Round_
} from "./source/loadRound_Judge.ts"

const DIRECTORY_ROUNDS = new URL("../../rounds/", import.meta.url).pathname

// what each file reads as before there is one
const EMPTY = {
  verdicts: `{ "verdict$": {} }`,
  reconcile: `{ "item$": [] }`,
  resolutions: `{ "resolution$": {} }`
}

// one write at a time, so two answers given together can't each overwrite
// the other's
let writing: Promise<unknown> = Promise.resolve()

serveTool({
  name: "judge",
  title: "semantic-diff: judge",
  port: Number(process.env["PORT"] ?? "3011"),
  entry: new URL("./source/main.tsx", import.meta.url).pathname,
  route$: [
    {
      method: "GET",
      path: "/data.json",
      answer: async () => Response.json({ round$: await roundFile$(), case$: await caseFile$() }, { headers: { "Cache-Control": "no-store" } })
    },
    {
      method: "PUT",
      path: /^\/rounds\/([\w-]+)\/verdicts\/([\w-]+)$/,
      answer: (request, [id_Round = "", id_Frame = ""]) => written(async () => {
        const loaded = loadRound_Judge(await roundFileOf(id_Round))
        if (loaded.kind === "UNPARSED") return refused([`round ${id_Round} doesn't parse`, ...loaded.problem$])
        if (loaded.stage === "SUBMITTED") return refused([`round ${id_Round} is submitted: its verdicts are locked`])
        const checked = verdictOf({ round: loaded.round, id: id_Frame, value: await request.json() })
        if (checked.kind === "REFUSED") return refused(checked.problem$)
        const verdict$ = Object.fromEntries(loaded.round.frame$.flatMap((frame) => {
          const verdict = frame.id === id_Frame ? checked.verdict : loaded.verdicts.verdict$[frame.id]
          return verdict === undefined ? [] : [[frame.id, verdict]]
        }))
        await Bun.write(`${DIRECTORY_ROUNDS}${id_Round}/verdicts.json`, `${JSON.stringify({ verdict$ }, null, 2)}\n`)
        return Response.json(checked.verdict)
      })
    },
    {
      method: "POST",
      path: /^\/rounds\/([\w-]+)\/submit$/,
      answer: (_request, [id_Round = ""]) => written(async () => {
        const loaded = loadRound_Judge(await roundFileOf(id_Round))
        if (loaded.kind === "UNPARSED") return refused([`round ${id_Round} doesn't parse`, ...loaded.problem$])
        if (loaded.stage === "SUBMITTED") return refused([`round ${id_Round} is submitted already`])
        const unjudged$ = loaded.round.frame$.filter((frame) => loaded.verdicts.verdict$[frame.id] === undefined).map((frame) => frame.id)
        if (unjudged$.length > 0) return refused([`frames not judged yet: ${unjudged$.join(", ")}`])
        await Bun.write(`${DIRECTORY_ROUNDS}${id_Round}/submitted.json`, `${JSON.stringify({ frame$: loaded.round.frame$.map((frame) => frame.id) }, null, 2)}\n`)
        return Response.json({ stage: "SUBMITTED" })
      })
    },
    {
      method: "PUT",
      path: /^\/rounds\/([\w-]+)\/resolutions\/([\w-]+)$/,
      answer: (request, [id_Round = "", id_Item = ""]) => written(async () => {
        const loaded = loadRound_Judge(await roundFileOf(id_Round))
        if (loaded.kind === "UNPARSED") return refused([`round ${id_Round} doesn't parse`, ...loaded.problem$])
        const checked = resolutionOf({ reconcile: loaded.reconcile, id: id_Item, value: await request.json() })
        if (checked.kind === "REFUSED") return refused(checked.problem$)
        const resolution$ = Object.fromEntries(loaded.reconcile.item$.flatMap((item) => {
          const resolution = item.id === id_Item ? checked.resolution : loaded.resolutions.resolution$[item.id]
          return resolution === undefined ? [] : [[item.id, resolution]]
        }))
        await Bun.write(`${DIRECTORY_ROUNDS}${id_Round}/resolutions.json`, `${JSON.stringify({ resolution$ }, null, 2)}\n`)
        return Response.json(checked.resolution)
      })
    }
  ]
})

function written(write: () => Promise<Response>): Promise<Response> {
  const result = writing.then(write, write)
  writing = result.catch(() => undefined)
  return result
}

function refused(problem$: Array<string>): Response {
  return Response.json({ problem$ }, { status: 422 })
}

// every round, by its folder's name, in number order
async function roundFile$(): Promise<Array<_File_Round_>> {
  const id$ = (await readdir(DIRECTORY_ROUNDS, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
  return Promise.all(id$.map(roundFileOf))
}

async function roundFileOf(id: string): Promise<_File_Round_> {
  const textOf = async (name: string, empty: string) => {
    const file = Bun.file(`${DIRECTORY_ROUNDS}${id}/${name}`)
    return await file.exists() ? file.text() : empty
  }
  return {
    id,
    stage: await Bun.file(`${DIRECTORY_ROUNDS}${id}/submitted.json`).exists() ? "SUBMITTED" : "JUDGING",
    text_round: await textOf("round.json", "not there"),
    text_verdicts: await textOf("verdicts.json", EMPTY.verdicts),
    text_reconcile: await textOf("reconcile.json", EMPTY.reconcile),
    text_resolutions: await textOf("resolutions.json", EMPTY.resolutions)
  }
}
