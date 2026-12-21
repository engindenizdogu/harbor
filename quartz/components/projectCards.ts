import { Element, ElementContent, Root, RootContent } from "hast"
import type { TreeTransform } from "../plugins/types"

/**
 * Shows the project lists on the Portfolio page (projects/index) as cards.
 *
 * The note itself stays a plain list of wiki-links. While the page renders, every
 * list whose items are all links to project notes becomes a card grid. The card
 * text comes from the linked note, which follows the project template: the opening
 * blockquote (pitch) and the "Context" and "Tech Stack" lines under Quick Facts.
 * Lists that link anywhere else are left alone.
 */
const PROJECTS_INDEX = "projects/index"
const PROJECT_PREFIX = "projects/"
const MAX_STACK_ITEMS = 5

// Marks where bold text starts while a Tech Stack line is handled as a string
const BOLD = "\u0001"

type Node = Root | RootContent | ElementContent

const isElement = (node: Node, tagName?: string): node is Element =>
  node.type === "element" && (tagName === undefined || node.tagName === tagName)

const childrenOf = (node: Node): Node[] => ("children" in node ? (node.children as Node[]) : [])

function textOf(node: Node, boldMark = ""): string {
  if (node.type === "text") return node.value
  const text = childrenOf(node)
    .map((child) => textOf(child, boldMark))
    .join("")
  return isElement(node, "strong") ? boldMark + text : text
}

const squash = (text: string) => text.replace(/\s+/g, " ").trim()

function findElement(node: Node, test: (el: Element) => boolean): Element | undefined {
  for (const child of childrenOf(node)) {
    if (!isElement(child)) continue
    if (test(child)) return child
    const nested = findElement(child, test)
    if (nested) return nested
  }
  return undefined
}

/** Text of a "- **Label:** value" line, without the label. */
function quickFact(root: Root, label: string, boldMark = ""): string {
  const startsWithLabel = (el: Element) =>
    el.tagName === "li" && squash(textOf(el)).startsWith(`${label}:`)
  const item = findElement(root, startsWithLabel)
  if (!item) return ""
  const text = textOf(item, boldMark)
  return text.slice(text.indexOf(":") + 1)
}

/** The term or month in a free-form Context line, or "" when it has none. */
function projectDate(context: string): string {
  const months =
    "January|February|March|April|May|June|July|August|September|October|November|December"

  // "06/2026 – 12/2026": the end of the range
  const range = context.match(/\b\d{2}\/\d{4}\s*[–-]\s*(\d{2})\/(\d{4})\b/)
  const endMonth = range && months.split("|")[Number(range[1]) - 1]
  if (endMonth) return `${endMonth} ${range[2]}`

  const named = context.match(
    new RegExp(`\\b(Spring|Summer|Fall|Winter|${months})(?: \\d{1,2},)? (\\d{4})\\b`),
  )
  return named ? `${named[1]} ${named[2]}` : ""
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

const span = (className: string, value: string): Element => ({
  type: "element",
  tagName: "span",
  properties: { className: [className] },
  children: [{ type: "text", value }],
})

/** The link of a list item that holds nothing but a link to a project note. */
function projectLink(item: Element): Element | undefined {
  const content = childrenOf(item).filter(
    (child) => !(child.type === "text" && !child.value.trim()),
  )
  const [link] = content
  if (content.length !== 1 || !isElement(link, "a")) return undefined
  const target = link.properties["data-slug"]
  return typeof target === "string" &&
    target.startsWith(PROJECT_PREFIX) &&
    target !== PROJECTS_INDEX
    ? link
    : undefined
}

function toCard(link: Element, note: Root | undefined): Element {
  const pitch = note && findElement(note, (el) => el.tagName === "blockquote")
  const date = note ? projectDate(quickFact(note, "Context")) : ""
  const stack = note ? mainStack(quickFact(note, "Tech Stack", BOLD)) : []

  const children = [span("harbor-project-title", squash(textOf(link)))]
  if (date) children.unshift(span("harbor-project-meta", date))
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
  if (slug !== PROJECTS_INDEX) return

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
      child.children = links.map((link) =>
        toCard(link, notes.get(link.properties["data-slug"] as string)),
      )
    }
  }
  walk(root)
}
