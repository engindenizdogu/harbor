import { Element } from "hast"
import { fromHtml } from "hast-util-from-html"
import type { TreeTransform } from "../plugins/types"
import { childrenOf, findElement, isElement, span, squash, textOf } from "./cardHelpers"

/**
 * Shows the domain table on the Knowledge Base page (content/toc.md) as cards.
 *
 * The note keeps its plain table (path, domain, MOC link, summary), which
 * `.scripts/ingest.py` also extends. While the page renders, each row becomes a
 * card like the ones on the home page. A domain missing from DOMAINS still gets a
 * card, with a neutral color and a folder icon.
 */
const KNOWLEDGE_BASE = "toc"

// Folder slug -> [color key in $harbor-domains (custom.scss), icon paths]. The first
// six icons match the home page cards in content/index.md.
const DOMAINS: Record<string, [key: string, icon: string]> = {
  "machine-learning": [
    "ml",
    '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.7 7.1 10.3 10.9M6.7 16.9l3.6-3.8M13.7 10.9l3.6-3.8M13.7 13.1l3.6 3.8"/>',
  ],
  "natural-language-processing": [
    "nlp",
    '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  ],
  "computer-vision": [
    "cv",
    '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  ],
  "generative-ai": [
    "genai",
    '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  ],
  agents: [
    "agents",
    '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><path d="M9 13v2M15 13v2"/>',
  ],
  "data-science": ["data", '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>'],
  "software-engineering": ["software", '<path d="m4 17 6-5-6-5M12 19h8"/>'],
  "code-snippets": ["snippets", '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>'],
  economics: ["economics", '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'],
  books: [
    "books",
    '<path d="M12 7a4 4 0 0 0-4-3H2v14h7a3 3 0 0 1 3 3 3 3 0 0 1 3-3h7V4h-6a4 4 0 0 0-4 3zM12 7v14"/>',
  ],
  publications: [
    "publications",
    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  ],
  portfolio: [
    "projects",
    '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 13h20"/>',
  ],
  resources: ["resources", '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>'],
  jekyll: [
    "jekyll",
    '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c5 5.5 5 14.5 0 20M12 2c-5 5.5-5 14.5 0 20"/>',
  ],
}
const FOLDER_ICON =
  '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/>'

function toCard(row: Element): Element | undefined {
  const [, domain, moc, summary] = row.children.filter((cell) => isElement(cell, "td"))
  const link = moc && findElement(moc, (el) => el.tagName === "a")
  if (!domain || !link || !summary) return undefined

  const slug = String(link.properties["data-slug"] ?? "")
  const [key, icon] = DOMAINS[slug.split("/")[0]] ?? [undefined, FOLDER_ICON]
  const svg = fromHtml(`<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`, {
    fragment: true,
    space: "html",
  }).children[0] as Element

  return {
    type: "element",
    tagName: "a",
    properties: {
      href: link.properties.href,
      className: ["harbor-card"],
      "data-domain": key,
      "data-slug": slug,
    },
    children: [
      {
        type: "element",
        tagName: "span",
        properties: { className: ["harbor-card-icon"] },
        children: [svg],
      },
      span("harbor-card-title", squash(textOf(domain))),
      span("harbor-card-desc", squash(textOf(summary))),
    ],
  }
}

export const domainCards: TreeTransform = (root, slug) => {
  if (slug !== KNOWLEDGE_BASE) return
  const wrapper = findElement(root, (el) =>
    childrenOf(el).some((child) => isElement(child, "table")),
  )
  const table = wrapper ?? findElement(root, (el) => el.tagName === "table")
  const body = table && findElement(table, (el) => el.tagName === "tbody")
  if (!table || !body) return

  const rows = body.children.filter((row): row is Element => isElement(row, "tr"))
  const cards = rows.map(toCard).filter((card) => card !== undefined)
  // Leave the table alone when a row does not have the expected shape
  if (cards.length === 0 || cards.length !== rows.length) return

  table.tagName = "div"
  table.properties = { className: ["harbor-grid"] }
  table.children = cards
}
