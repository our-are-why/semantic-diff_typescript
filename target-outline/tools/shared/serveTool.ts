// One of target-outline's tools, served: its page built afresh from its entry
// each time the page is loaded, so a change to the tool shows on reload, and
// whatever else the tool answers, by its own routes. Every link is relative,
// so the tool works at its own port and through code-server's /proxy/<port>/
// alike.

export {
  serveTool,
  type _Route_Tool_
}

interface _Route_Tool_ {
  method: string
  // the path a route answers, or a pattern whose groups are handed to it
  path: string | RegExp
  answer: (request: Request, group$: Array<string>) => Promise<Response>
}

function serveTool({
  name,
  title,
  port,
  entry,
  route$
}: {
  name: string
  title: string
  port: number
  entry: string
  route$: Array<_Route_Tool_>
}): void {
  let output$ = new Map<string, Blob>()
  const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="./main.css">
</head>
<body>
<div id="app"></div>
<script type="module" src="./main.js"></script>
</body>
</html>
`
  // the page's script, its stylesheet and the fonts that names, kept by the
  // names the page and the stylesheet ask for them by; a failed build is
  // given back as its messages
  const build = async (): Promise<string> => {
    const result = await Bun.build({
      entrypoints: [entry],
      target: "browser",
      sourcemap: "inline",
      naming: {
        entry: "[name].[ext]",
        chunk: "[name]-[hash].[ext]",
        asset: "[name].[ext]"
      }
    })
    if (!result.success) return `the ${name} didn't build:\n\n${result.logs.map(String).join("\n")}`
    output$ = new Map(result.outputs.map((output) => [output.path.replace(/^\.\//, ""), output]))
    return ""
  }
  Bun.serve({
    port,
    async fetch(request) {
      const path = new URL(request.url).pathname
      if (request.method === "GET" && (path === "/" || path === "/index.html")) {
        const problem = await build()
        if (problem !== "") return new Response(problem, { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } })
        return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } })
      }
      if (path === "/favicon.ico") return new Response(null, { status: 204 })
      for (const route of route$) {
        if (route.method !== request.method) continue
        if (typeof route.path === "string") {
          if (route.path === path) return route.answer(request, [])
          continue
        }
        const match = route.path.exec(path)
        if (match !== null) return route.answer(request, match.slice(1).map((group) => decodeURIComponent(group ?? "")))
      }
      const output = request.method === "GET" ? output$.get(path.slice(1)) : undefined
      if (output === undefined) return new Response("not found", { status: 404 })
      return new Response(output, { headers: { "Content-Type": output.type, "Cache-Control": "no-store" } })
    }
  })
  console.log(`the ${name}: http://localhost:${port}/, or through code-server, /proxy/${port}/`)
}
