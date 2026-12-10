// The gallery of target-outline's cases, at http://localhost:3010/ in the
// container, or through code-server at /proxy/3010/. Every link is relative,
// so both work. The page is built afresh each time it's loaded, so a change
// to the gallery shows on reload, as a change to a case does: the cases are
// read each time they're asked for, every file in target-outline/cases, and
// sent as they are, for the page to parse and check.
//
//   bun run gallery          PORT=<port> bun run gallery

import { readdir } from "node:fs/promises"

const PORT = Number(process.env["PORT"] ?? "3010")
const DIRECTORY_GALLERY = new URL(".", import.meta.url).pathname
const DIRECTORY_CASES = new URL("../cases/", import.meta.url).pathname
const PAGE = await Bun.file(`${DIRECTORY_GALLERY}index.html`).text()

let output$ = new Map<string, Blob>()

Bun.serve({
  port: PORT,
  async fetch(request) {
    const path = new URL(request.url).pathname
    if (path === "/" || path === "/index.html") {
      const problem = await build()
      if (problem !== "") return new Response(problem, { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } })
      return new Response(PAGE, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } })
    }
    if (path === "/favicon.ico") return new Response(null, { status: 204 })
    if (path === "/cases.json") return Response.json(await caseFile$(), { headers: { "Cache-Control": "no-store" } })
    const output = output$.get(path.slice(1))
    if (output === undefined) return new Response("not found", { status: 404 })
    return new Response(output, { headers: { "Content-Type": output.type, "Cache-Control": "no-store" } })
  }
})
console.log(`the gallery: http://localhost:${PORT}/, or through code-server, /proxy/${PORT}/`)

// the page's script, its stylesheet and the fonts that names, kept by the
// names the page and the stylesheet ask for them by; a failed build is
// given back as its messages, for the page to show
async function build(): Promise<string> {
  const result = await Bun.build({
    entrypoints: [`${DIRECTORY_GALLERY}source/main.tsx`],
    target: "browser",
    sourcemap: "inline",
    naming: {
      entry: "[name].[ext]",
      chunk: "[name]-[hash].[ext]",
      asset: "[name].[ext]"
    }
  })
  if (!result.success) return `the gallery didn't build:\n\n${result.logs.map(String).join("\n")}`
  output$ = new Map(result.outputs.map((output) => [output.path.replace(/^\.\//, ""), output]))
  return ""
}

async function caseFile$(): Promise<Array<{ id: string, text: string }>> {
  const name$ = (await readdir(DIRECTORY_CASES)).filter((name) => name.endsWith(".json")).sort()
  return Promise.all(name$.map(async (name) => ({
    id: name.slice(0, -".json".length),
    text: await Bun.file(`${DIRECTORY_CASES}${name}`).text()
  })))
}
