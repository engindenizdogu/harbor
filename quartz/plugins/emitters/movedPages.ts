import fs from "fs"
import { dirname } from "path"
import { FilePath, FullSlug, joinSegments, resolveRelative } from "../../util/path"
import { QuartzEmitterPlugin } from "../types"

// Published pages that moved. Their old addresses keep working by forwarding to the
// new ones. (Notes only have title, tags and draft in their front matter, so the
// `aliases` property is not used for this.)

// Renamed folders, old -> new: covers every page in the folder
const MOVED_FOLDERS: Record<string, string> = {
  "projects/": "portfolio/",
}
// Single pages, old address -> new address
const MOVED_PAGES: Record<string, string> = {
  "projects/query-aware-truncation-and-evidence-recall-for-long-inputs":
    "publications/query-aware-truncation-and-evidence-recall-for-long-inputs",
}

const forwardTo = (url: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page moved</title>
    <meta http-equiv="refresh" content="0; url=${url}" />
    <link rel="canonical" href="${url}" />
    <meta name="robots" content="noindex" />
  </head>
  <body>
    <p>This page moved to <a href="${url}">its new address</a>.</p>
  </body>
</html>
`

export const MovedPages: QuartzEmitterPlugin = () => ({
  name: "MovedPages",
  async *emit({ argv }, content) {
    const moved = new Map(Object.entries(MOVED_PAGES))
    for (const [, file] of content) {
      const slug = file.data.slug!
      for (const [from, to] of Object.entries(MOVED_FOLDERS)) {
        if (slug.startsWith(to)) moved.set(from + slug.slice(to.length), slug)
      }
    }
    for (const [from, to] of moved) {
      const dest = joinSegments(argv.output, `${from}.html`) as FilePath
      await fs.promises.mkdir(dirname(dest), { recursive: true })
      await fs.promises.writeFile(
        dest,
        forwardTo(resolveRelative(from as FullSlug, to as FullSlug)),
      )
      yield dest
    }
  },
  async *partialEmit() {},
})
