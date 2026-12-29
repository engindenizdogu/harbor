import { FullSlug, simplifySlug } from "./path"

/**
 * Harbor is published at two addresses: denizdogu.me (the main one) and the
 * original engindenizdogu.github.io/harbor. `baseUrl` in quartz.config.yaml says
 * which of the two a build is for.
 */
export const primarySite = "denizdogu.me"

/** The address of a page on the main site. */
export const primaryUrl = (slug: FullSlug) =>
  new URL(slug === "404" ? "/" : simplifySlug(slug), `https://${primarySite}/`).href
