import { Element, Root } from "hast"
import type { TreeTransform } from "../plugins/types"
import { childrenOf, findElement, isElement, span, squash, textOf } from "./cardHelpers"

/**
 * Shows the lists on the Portfolio page (portfolio/index) as cards.
 *
 * The note itself stays a plain list of wiki-links. While the page renders, every
 * list whose items are all links to project or publication notes becomes a card grid.
 * The card text comes from the linked note, which follows the project template: the
 * opening blockquote (pitch), the "Context" and "Tech Stack" lines under Quick Facts,
 * and the first image. Publications also have a "Venue" line, shown next to the date. Cards are sorted newest first. Lists that link anywhere else are left
 * alone.
 */
const PORTFOLIO = "portfolio/index"
const CARD_FOLDERS = ["portfolio/", "publications/"]
const MAX_STACK_ITEMS = 5

// Marks where bold text starts while a Tech Stack line is handled as a string
const BOLD = "\u0001"

/** Text of a "- **Label:** value" line, without the label. */
function quickFact(root: Root, label: string, boldMark = ""): string {
  const startsWithLabel = (el: Element) =>
    el.tagName === "li" && squash(textOf(el)).startsWith(`${label}:`)
  const item = findElement(root, startsWithLabel)
  if (!item) return ""
  const text = textOf(item, boldMark)
  return text.slice(text.indexOf(":") + 1)
}

const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December"

/** The term or month in a free-form Context line, or "" when it has none. */
function projectDate(context: string): string {
  // "06/2026 – 12/2026": the end of the range
  const range = context.match(/\b\d{2}\/\d{4}\s*[–-]\s*(\d{2})\/(\d{4})\b/)
  const endMonth = range && MONTHS.split("|")[Number(range[1]) - 1]
  if (endMonth) return `${endMonth} ${range[2]}`

  const named = context.match(
    new RegExp(`\\b(Spring|Summer|Fall|Winter|${MONTHS})(?: \\d{1,2},)? (\\d{4})\\b`),
  )
  return named ? `${named[1]} ${named[2]}` : ""
}

/** Sort key for a label from projectDate: a term counts as the month it ends in. */
function dateOrder(date: string): number {
  const [name, year] = date.split(" ")
  const termEnd: Record<string, number> = { Winter: 1, Spring: 5, Summer: 8, Fall: 12 }
  const month = termEnd[name] ?? MONTHS.split("|").indexOf(name) + 1
  return year ? Number(year) * 12 + month : 0
}

/**
 * The main technologies in a Tech Stack line. Notes, versions and "with ..." details
 * are dropped, and when the note puts some items in bold only those are used.
 */
function mainStack(stack: string): string[] {
  let text = stack
  while (/\([^()]*\)/.test(text)) text = text.replace(/\([^()]*\)/g, "")

  const items = text.split(",")
  const bold = items.filter((item) => item.includes(BOLD))
  return (bold.length > 0 ? bold : items)
    .map((item) =>
      squash(item.replaceAll(BOLD, ""))
        .replace(/ (?:with|via|as) .*$/, "")
        .replace(/ \d[\d.]*\+?$/, ""),
    )
    .filter((item) => item.length > 0)
    .slice(0, MAX_STACK_ITEMS)
}

/** The link of a list item that holds nothing but a link to a note with a card. */
function projectLink(item: Element): Element | undefined {
  const content = childrenOf(item).filter(
    (child) => !(child.type === "text" && !child.value.trim()),
  )
  const [link] = content
  if (content.length !== 1 || !isElement(link, "a")) return undefined
  const target = link.properties["data-slug"]
  return typeof target === "string" &&
    CARD_FOLDERS.some((folder) => target.startsWith(folder)) &&
    target !== PORTFOLIO
    ? link
    : undefined
}

type Project = { link: Element; note: Root | undefined; date: string; image?: Element }

function toProject(link: Element, note: Root | undefined): Project {
  const date = note ? projectDate(quickFact(note, "Context")) : ""
  const image = note && findElement(note, (el) => el.tagName === "img")
  return { link, note, date, image }
}

/** The note's first image, or a drawn pattern when it has none. */
function toMedia(image: Element | undefined): Element {
  // The note's folder is as deep as the Portfolio page's, so its relative image path
  // works here too
  const img: Element[] = image
    ? [
        {
          type: "element",
          tagName: "img",
          properties: { src: image.properties.src, alt: "", loading: "lazy", decoding: "async" },
          children: [],
        },
      ]
    : []
  return { ...span("harbor-project-media", ""), children: img }
}

function toCard({ link, note, date, image }: Project, showMedia: boolean): Element {
  const pitch = note && findElement(note, (el) => el.tagName === "blockquote")
  const stack = note ? mainStack(quickFact(note, "Tech Stack", BOLD)) : []

  const venue = note ? squash(quickFact(note, "Venue")) : ""
  const meta = [venue, date].filter((part) => part).join(" · ")

  const children = [span("harbor-project-title", squash(textOf(link)))]
  if (meta) children.unshift(span("harbor-project-meta", meta))
  if (showMedia) children.unshift(toMedia(image))
  if (pitch) children.push(span("harbor-project-desc", squash(textOf(pitch))))
  if (stack.length > 0) children.push(span("harbor-project-stack", stack.join(" · ")))

  return {
    type: "element",
    tagName: "a",
    properties: {
      href: link.properties.href,
      className: ["harbor-project"],
      "data-slug": link.properties["data-slug"],
    },
    children,
  }
}

export const projectCards: TreeTransform = (root, slug, { allFiles }) => {
  if (slug !== PORTFOLIO) return

  const notes = new Map(allFiles.map((file) => [file.slug as string, file.htmlAst]))

  const walk = (node: Root | Element) => {
    for (const child of node.children) {
      if (!isElement(child)) continue
      if (child.tagName !== "ul") {
        walk(child)
        continue
      }

      const items = child.children.filter((item): item is Element => isElement(item, "li"))
      const links = items.map(projectLink).filter((link) => link !== undefined)
      if (links.length === 0 || links.length !== items.length) continue

      child.tagName = "div"
      child.properties = { className: ["harbor-project-grid"] }
      const projects = links
        .map((link) => toProject(link, notes.get(link.properties["data-slug"] as string)))
        .sort((a, b) => dateOrder(b.date) - dateOrder(a.date))
      // A section shows images only when at least half of its projects have one
      const withImage = projects.filter((project) => project.image).length
      const showMedia = withImage * 2 >= projects.length
      child.children = projects.map((project) => toCard(project, showMedia))
    }
  }
  walk(root)
}
