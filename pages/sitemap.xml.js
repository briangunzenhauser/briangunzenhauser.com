import { createClient } from 'next-sanity'
import { getSortedPostsData } from '../lib/posts'
import { projectSlugsQuery } from '../src/sanity/lib/queries'

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2026-05-05',
  useCdn: false,
})

const SITE_URL = 'https://www.briangunzenhauser.com'

const staticPages = [
  '',
  '/about',
  '/posts',
  '/work',
  '/contact',
  '/fractional-web-technology-services',
]

function generateSitemap(posts, projectSlugs = []) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages
    .map(
      (path) => `
  <url>
    <loc>${SITE_URL}${path}</loc>
    <changefreq>monthly</changefreq>
    <priority>${path === '' ? '1.0' : '0.8'}</priority>
  </url>`
    )
    .join('')}
  ${posts
    .map(
      (post) => `
  <url>
    <loc>${SITE_URL}/posts/${post.id}</loc>
    <lastmod>${new Date(post.date).toISOString().split('T')[0]}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.6</priority>
  </url>`
    )
    .join('')}
  ${projectSlugs
    .map(
      (slug) => `
  <url>
    <loc>${SITE_URL}/work/${slug}</loc>
    <changefreq>yearly</changefreq>
    <priority>0.6</priority>
  </url>`
    )
    .join('')}
</urlset>`
}

export default function Sitemap() {
  return null
}

export async function getServerSideProps({ res }) {
  const [posts, projectSlugs] = await Promise.all([
    getSortedPostsData(),
    client.fetch(projectSlugsQuery),
  ])

  res.setHeader('Content-Type', 'text/xml')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.write(generateSitemap(posts, projectSlugs))
  res.end()

  return { props: {} }
}
