import { Element, ElementContent, Root, RootContent } from "hast"

// Shared by the builders that turn plain note content into cards
// (projectCards.ts and domainCards.ts)

export type Node = Root | RootContent | ElementContent

export const isElement = (node: Node, tagName?: string): node is Element =>
  node.type === "element" && (tagName === undefined || node.tagName === tagName)

export const childrenOf = (node: Node): Node[] =>
  "children" in node ? (node.children as Node[]) : []

export function textOf(node: Node, boldMark = ""): string {
  if (node.type === "text") return node.value
  const text = childrenOf(node)
    .map((child) => textOf(child, boldMark))
    .join("")
  return isElement(node, "strong") ? boldMark + text : text
}

export const squash = (text: string) => text.replace(/\s+/g, " ").trim()

export function findElement(node: Node, test: (el: Element) => boolean): Element | undefined {
  for (const child of childrenOf(node)) {
    if (!isElement(child)) continue
    if (test(child)) return child
    const nested = findElement(child, test)
    if (nested) return nested
  }
  return undefined
}

export const span = (className: string, value: string): Element => ({
  type: "element",
  tagName: "span",
  properties: { className: [className] },
  children: [{ type: "text", value }],
})
