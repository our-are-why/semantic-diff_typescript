// The walker: two snippets, and the walk over them a step at a time
// (orientation/walk.ts), to see what it does and talk it over. The page reads
// the snippets itself, with the project's own reader; nothing's kept, but in
// the page's address.
//
//   bun run walk          PORT=<port> bun run walk

import { serveTool } from "../../../legacy-archive/target-outline/tools/shared/serveTool.ts"

serveTool({
  name: "walker",
  title: "semantic-diff: walker",
  port: Number(process.env["PORT"] ?? "3012"),
  entry: new URL("./source/main.tsx", import.meta.url).pathname,
  route$: []
})
