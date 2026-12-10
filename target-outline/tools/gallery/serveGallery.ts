// The gallery of target-outline's settled cases, each read when it's asked
// for and sent as it is, for the page to parse and check.
//
//   bun run gallery          PORT=<port> bun run gallery

import { serveTool } from "../shared/serveTool.ts"
import { caseFile$ } from "../shared/caseFile.ts"

serveTool({
  name: "gallery",
  title: "semantic-diff: cases",
  port: Number(process.env["PORT"] ?? "3010"),
  entry: new URL("./source/main.tsx", import.meta.url).pathname,
  route$: [
    {
      method: "GET",
      path: "/cases.json",
      answer: async () => Response.json(await caseFile$(), { headers: { "Cache-Control": "no-store" } })
    }
  ]
})
