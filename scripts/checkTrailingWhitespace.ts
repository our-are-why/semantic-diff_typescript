const listed = await Bun.$`git ls-files --cached --others --exclude-standard -- '*.ts' '*.tsx'`.text()
// a file deleted and not yet staged is listed all the same
const file$ = await Promise.all(listed.split("\n").filter((file) => file !== "").map(async (file) => ({ file, there: await Bun.file(file).exists() })))
const found$ = await Promise.all(file$.filter(({ there }) => there).map(async ({ file }) => trailing(file, await Bun.file(file).text())))
const line$ = found$.flat()
if (line$.length > 0) {
  console.error(`trailing whitespace:\n${line$.join("\n")}`)
  process.exit(1)
}

// the lines that end in whitespace, each its file and number
function trailing(file: string, text: string): Array<string> {
  return [...text.matchAll(/[ \t](?=\r?$)/gm)].map(({ index }) => `${file}:${text.slice(0, index).split("\n").length}`)
}
