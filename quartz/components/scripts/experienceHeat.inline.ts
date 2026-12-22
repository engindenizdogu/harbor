// Experience page: the "Looking for" buttons choose which phrases are warm. The
// phrases are <mark data-heat="top-3 ml-2"> in content/Experience.md, where each
// token is a lens and a level from 1 to 3. A job title gets its heat from
// data-title-heat on the line below it, because a tag inside a heading would show up
// in the outline. This script draws the heatmap behind the
// text, copies each entry's total heat to the outline, and marks the entry being
// read there. Without a canvas the phrases keep the plain highlight from custom.scss.
// The "Heatmap" switch turns all the color off and remembers that for the next visit.

const CELL = 4 // CSS px per heatmap cell; the browser smooths the upscaling
const LEVEL_HEAT = [0, 0.4, 0.66, 1]
const SWITCH_KEY = "harbor-heatmap" // in localStorage: "off" when switched off

// The color scale from cold to hot: [heat, r, g, b, opacity]. The dark theme needs
// deeper colors; both scales keep the text on top above a 4.5:1 contrast.
type Scale = [heat: number, r: number, g: number, b: number, opacity: number][]
const LIGHT_SCALE: Scale = [
  [0, 90, 160, 255, 0],
  [0.1, 90, 160, 255, 0.06],
  [0.28, 64, 190, 220, 0.12],
  [0.44, 110, 210, 150, 0.15],
  [0.6, 255, 222, 100, 0.21],
  [0.78, 255, 165, 80, 0.24],
  [1, 255, 107, 61, 0.28],
]
const DARK_SCALE: Scale = [
  [0, 40, 110, 230, 0],
  [0.1, 40, 110, 230, 0.1],
  [0.28, 0, 130, 165, 0.18],
  [0.44, 45, 135, 80, 0.19],
  [0.6, 160, 112, 0, 0.2],
  [0.78, 195, 85, 20, 0.24],
  [1, 220, 70, 35, 0.28],
]

/** Color of a heat value from 0 to 1 as [r, g, b, opacity]. */
function heatColor(scale: Scale, heat: number): number[] {
  const next = Math.max(
    1,
    scale.findIndex(([stop]) => stop >= Math.min(heat, 1)),
  )
  const [from, to] = [scale[next - 1], scale[next]]
  const t = (Math.min(heat, 1) - from[0]) / (to[0] - from[0])
  return from.slice(1).map((value, i) => value + (to[i + 1] - value) * t)
}

const levelOf = (mark: HTMLElement, lens: string) =>
  Number(mark.dataset.heat?.match(new RegExp(`(?:^|\\s)${lens}-(\\d)`))?.[1] ?? 0)

/** Draws the heat of every phrase in the lens, spreading out from the text. */
function drawHeatmap(page: HTMLElement, canvas: HTMLCanvasElement, lens: string): boolean {
  const box = canvas.getBoundingClientRect()
  const cols = Math.ceil(box.width / CELL)
  const rows = Math.ceil(box.height / CELL)
  const context = canvas.getContext("2d")
  if (!context || cols < 1 || rows < 1) return false
  canvas.width = cols
  canvas.height = rows

  const heat = new Float32Array(cols * rows)
  const addSpot = (x: number, y: number, radius: number, amount: number) => {
    const reach = radius * 2.4
    for (let row = Math.max(0, Math.floor(y - reach)); row < Math.min(rows, y + reach); row++) {
      for (let col = Math.max(0, Math.floor(x - reach)); col < Math.min(cols, x + reach); col++) {
        const distance = ((col - x) ** 2 + (row - y) ** 2) / radius ** 2
        const i = row * cols + col
        heat[i] = 1 - (1 - heat[i]) * (1 - amount * Math.exp(-distance))
      }
    }
  }

  // Irregular spots along each line of a phrase, so it reads as a heatmap rather than
  // a rounded box. The sequence is fixed: the same page always looks the same.
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const mark of page.querySelectorAll<HTMLElement>("mark[data-heat]")) {
    const amount = LEVEL_HEAT[levelOf(mark, lens)] ?? 0
    if (amount === 0) continue
    for (const line of mark.getClientRects()) {
      const y = (line.top + line.height / 2 - box.top) / CELL
      const spots = Math.max(1, Math.round(line.width / 34))
      for (let i = 0; i < spots; i++) {
        const x = (line.left + ((i + 0.5) / spots) * line.width - box.left) / CELL
        const drift = (random() - 0.5) * 4
        addSpot(x + drift, y + drift / 2, 6.5 + random() * 4, amount * (0.5 + random() * 0.2))
      }
      // A wide, cool halo that joins neighboring phrases
      const middle = (line.left + line.width / 2 - box.left) / CELL
      addSpot(middle, y, 16 + Math.min(line.width / CELL / 4, 18), amount * 0.24)
    }
  }

  const dark = document.documentElement.getAttribute("saved-theme") === "dark"
  const scale = dark ? DARK_SCALE : LIGHT_SCALE
  const palette = Array.from({ length: 256 }, (_, i) => heatColor(scale, i / 255))
  const image = context.createImageData(cols, rows)
  heat.forEach((value, i) => {
    const [r, g, b, opacity] = palette[Math.round(value * 255)]
    image.data.set([r, g, b, opacity * 255], i * 4)
  })
  context.putImageData(image, 0, 0)
  return true
}

function setupExperienceHeat(page: HTMLElement) {
  const buttons = [...page.querySelectorAll<HTMLButtonElement>(".harbor-lens [data-lens]")]
  const heatSwitch = page.querySelector<HTMLButtonElement>(".harbor-heat-switch")
  const outline = [...document.querySelectorAll<HTMLAnchorElement>(".toc a[data-for]")]

  for (const line of page.querySelectorAll<HTMLElement>("[data-title-heat]")) {
    const heading = line.previousElementSibling
    const text = [...(heading?.childNodes ?? [])].find((node) => node.nodeType === Node.TEXT_NODE)
    if (!text) continue
    const mark = document.createElement("mark")
    mark.dataset.heat = line.dataset.titleHeat
    text.replaceWith(mark)
    mark.append(text)
  }

  // Heat of an entry: its four hottest phrases, title included. Counting them all
  // would favor long lists, such as the skills.
  const entryHeat = (lens: string) => {
    const levels = new Map<string, number[]>()
    let current = ""
    for (const el of page.querySelectorAll<HTMLElement>("h2[id], h3[id], mark[data-heat]")) {
      if (el.tagName !== "MARK") {
        current = el.id
        continue
      }
      const level = levelOf(el, lens)
      if (level) levels.set(current, [...(levels.get(current) ?? []), level])
    }
    const sumOfHottest = (all: number[]) =>
      all
        .sort((a, b) => b - a)
        .slice(0, 4)
        .reduce((sum, level) => sum + level, 0)
    return new Map([...levels].map(([id, all]) => [id, sumOfHottest(all)]))
  }

  // Each redraw fades in over the previous heatmap, which then goes away
  let canvas: HTMLCanvasElement | undefined
  const isOff = () => page.dataset.heatmap === "off"
  const fadeOut = (old: HTMLCanvasElement | undefined) => {
    old?.classList.add("is-leaving")
    setTimeout(() => old?.remove(), 450)
  }
  const redraw = () => {
    if (isOff()) return
    const previous = canvas
    const fresh = document.createElement("canvas")
    fresh.className = "harbor-heatmap"
    fresh.setAttribute("aria-hidden", "true")
    page.prepend(fresh)
    if (!drawHeatmap(page, fresh, page.dataset.lens ?? "top")) {
      fresh.remove()
      return
    }
    canvas = fresh
    page.classList.add("has-heatmap")
    fadeOut(previous)
  }

  const setLens = (lens: string) => {
    page.dataset.lens = lens
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.lens === lens))
    }
    const totals = entryHeat(lens)
    const hottest = Math.max(1, ...totals.values())
    for (const link of outline) {
      const heat = isOff() ? 0 : (totals.get(link.dataset.for ?? "") ?? 0) / hottest
      const [r, g, b] = heatColor(LIGHT_SCALE, heat).map(Math.round)
      link.style.setProperty("--heat-color", `rgb(${r}, ${g}, ${b})`)
      link.style.setProperty("--heat", heat > 0 ? `${Math.round(45 + heat * 55)}%` : "0%")
    }
    redraw()
  }

  for (const button of buttons) {
    const onClick = () => setLens(button.dataset.lens ?? "top")
    button.addEventListener("click", onClick)
    window.addCleanup(() => button.removeEventListener("click", onClick))
  }

  const setHeatmap = (on: boolean) => {
    page.dataset.heatmap = on ? "on" : "off"
    heatSwitch?.setAttribute("aria-checked", String(on))
    if (!on) {
      fadeOut(canvas)
      canvas = undefined
    }
    setLens(page.dataset.lens ?? "top") // recolors the outline and draws when on
  }
  const onSwitch = () => {
    const on = isOff()
    localStorage.setItem(SWITCH_KEY, on ? "on" : "off")
    setHeatmap(on)
  }
  heatSwitch?.addEventListener("click", onSwitch)
  window.addCleanup(() => heatSwitch?.removeEventListener("click", onSwitch))
  setHeatmap(localStorage.getItem(SWITCH_KEY) !== "off")

  // Phrases move when the text reflows: on resize, and once the web fonts load. Fonts
  // are redrawn for at once, so a first visit never shows heat beside its phrase.
  let width = page.clientWidth
  let height = page.clientHeight
  let settled: ReturnType<typeof setTimeout> | undefined
  const resized = new ResizeObserver(() => {
    if (page.clientWidth === width && page.clientHeight === height) return
    width = page.clientWidth
    height = page.clientHeight
    clearTimeout(settled)
    settled = setTimeout(redraw, 120)
  })
  resized.observe(page)
  document.addEventListener("themechange", redraw)
  let active = true
  if (document.fonts.status === "loading") {
    document.fonts.ready.then(() => active && redraw())
  }
  window.addCleanup(() => {
    active = false
    resized.disconnect()
    clearTimeout(settled)
    document.removeEventListener("themechange", redraw)
  })

  // Mark the entry being read in the outline. (The outline's own "in-view" class
  // stays on every entry already scrolled past.) On small screens the outline is a
  // swipeable strip, so bring the current entry into view too.
  const headings = [...page.querySelectorAll<HTMLElement>("h2[id], h3[id]")]
  const strip = document.querySelector<HTMLElement>(".toc .toc-content")
  let currentLink: HTMLAnchorElement | undefined
  const trackCurrent = () => {
    const line = window.innerHeight * 0.35
    const passed = headings.filter((h) => h.getBoundingClientRect().top < line)
    const id = (passed[passed.length - 1] ?? headings[0])?.id
    const link = outline.find((a) => a.dataset.for === id)
    if (!link || link === currentLink) return
    currentLink?.removeAttribute("aria-current")
    link.setAttribute("aria-current", "true")
    currentLink = link
    const item = link.parentElement
    if (strip && item && strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2
    }
  }
  document.addEventListener("scroll", trackCurrent, { passive: true })
  window.addCleanup(() => document.removeEventListener("scroll", trackCurrent))
  trackCurrent()
}

document.addEventListener("nav", () => {
  const page = document.querySelector<HTMLElement>(".harbor-cv")
  if (page) setupExperienceHeat(page)
})
