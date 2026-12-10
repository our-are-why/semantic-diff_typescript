const listed = await Bun.$`git ls-files --cached --others --exclude-standard -- '*.ts' '*.tsx'`.text()
const files = listed.split("\n").filter((file) => file !== "")
const found: Array<string> = []
for (const file of files) {
  if (!(await Bun.file(file).exists())) continue
  const lines = (await Bun.file(file).text()).split("\n")
  lines.forEach((line, index) => {
    if (/[ \t]\r?$/.test(line)) found.push(`${file}:${index + 1}`)
  })
}
if (found.length > 0) {
  console.error(`trailing whitespace:\n${found.join("\n")}`)
  process.exit(1)
}
