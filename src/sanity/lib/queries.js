// Shared card fields. readTime assumes ~5 chars/word and 200 words/minute;
// the UI clamps it to at least 1.
const postCardFields = `
  "id": slug.current,
  title,
  date,
  excerpt,
  coverImage,
  "readTime": round(length(pt::text(body)) / 5 / 200)
`

export const postsQuery = `*[_type == "post"] | order(date desc) {${postCardFields}}`

export const postSlugsQuery = `*[_type == "post"] {
  "id": slug.current
}`

export const postQuery = `*[_type == "post" && slug.current == $slug][0] {
  ${postCardFields},
  body,
  "newer": *[_type == "post" && date > ^.date] | order(date asc)[0] {${postCardFields}},
  "older": *[_type == "post" && date < ^.date] | order(date desc)[0] {${postCardFields}}
}`

export const pageQuery = `*[_type == "page" && slug.current == $slug][0] {
  title,
  introHeading,
  introSubheading,
  ctaLabel,
  ctaLink,
  image,
  body
}`

// Projects with Show on site turned off are left out of every query below, so
// they drop from the grids, their pages 404, and the sitemap skips them. A
// project with the field unset counts as shown.
export const projectsQuery = `*[_type == "project" && showOnSite != false] | order(coalesce(displayOrder, 9999) asc, coalesce(engagement, client->name) asc) {
  _id,
  engagement,
  description,
  categories,
  projectUrl,
  coverImage,
  coverStyle,
  logoBackground,
  practice,
  "slug": slug.current,
  "client": client->name
}`

export const projectSlugsQuery = `*[_type == "project" && showOnSite != false && defined(slug.current)].slug.current`

export const projectBySlugQuery = `*[_type == "project" && showOnSite != false && slug.current == $slug][0] {
  _id,
  engagement,
  description,
  categories,
  projectUrl,
  coverImage,
  coverStyle,
  logoBackground,
  practice,
  credits,
  screenshot,
  "slug": slug.current,
  "client": client->name
}`

export const settingsQuery = `*[_type == "settings" && _id == "siteSettings"][0] {
  siteTitle
}`
