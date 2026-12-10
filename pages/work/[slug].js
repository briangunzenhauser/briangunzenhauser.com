import Head from 'next/head'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from 'next-sanity'
import { PortableText } from '@portabletext/react'
import Layout from '../../components/layout'
import ArrowOutward from '../../components/ArrowOutward'
import { ProjectCover, PracticeLabel } from '../../components/ProjectList'
import { portableTextComponents } from '../../components/portableTextComponents'
import { urlFor } from '../../src/sanity/lib/image'
import { getSettings } from '../../lib/settings'
import { projectBySlugQuery, projectSlugsQuery } from '../../src/sanity/lib/queries'
import postStyles from '../../styles/Post.module.css'
import styles from '../../styles/Project.module.css'

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2026-05-05',
  useCdn: false,
})

// Screenshots are shown at 16:10 — a 1440×900 browser viewport. Anything else
// is cropped to that from the top, where the header and hero live.
const SHOT_WIDTH = 2000
const SHOT_HEIGHT = 1250

function screenshotSrc(image) {
  return urlFor(image)
    .crop('top')
    .width(SHOT_WIDTH)
    .height(SHOT_HEIGHT)
    .fit('crop')
    .auto('format')
    .url()
}

// Display form of a URL for the "Visit" link: no protocol, www or trailing slash.
function displayUrl(url) {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
}

export default function Project({ project, siteTitle }) {
  const name = project.engagement || project.client
  const hasDetails = project.description?.length > 0
  const hasCredits = project.credits?.length > 0

  return (
    <Layout siteTitle={siteTitle}>
      <Head>
        <title>{`${name} - Work - ${siteTitle}`}</title>
      </Head>

      <article>
        <nav className={postStyles.breadcrumb}>
          <Link href="/work">Work</Link>
          <span className={postStyles.separator}>&gt;</span>
          <span className={postStyles.current}>{name}</span>
        </nav>

        <div className={styles.top}>
          <div className={styles.logo}>
            <ProjectCover
              project={project}
              showCategories={false}
              sizes="(max-width: 768px) 100vw, 480px"
            />
          </div>

          <div className={styles.info}>
            <PracticeLabel practice={project.practice} className={styles.practice} />
            <h1 className={styles.name}>{name}</h1>
            {project.engagement && project.client && (
              <p className={styles.client}>{project.client}</p>
            )}

            {hasDetails && (
              <section className={styles.section}>
                <h2 className={styles.label}>Details</h2>
                <div className={styles.details}>
                  <PortableText value={project.description} components={portableTextComponents} />
                </div>
              </section>
            )}

            {hasCredits && (
              <section className={styles.section}>
                <h2 className={styles.label}>Credits</h2>
                <dl className={styles.credits}>
                  {project.credits.map((credit) => (
                    <div key={credit._key} className={styles.credit}>
                      <dt>{credit.role}</dt>
                      <dd>
                        {credit.url ? (
                          <a href={credit.url} target="_blank" rel="noopener">
                            {credit.name}
                          </a>
                        ) : (
                          credit.name
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {project.projectUrl && (
              <a className={styles.visit} href={project.projectUrl} target="_blank" rel="noopener">
                {displayUrl(project.projectUrl)}
                <ArrowOutward size={16} />
              </a>
            )}
          </div>
        </div>

        {project.screenshot?.asset && (
          <figure className={styles.screenshot}>
            <Image
              src={screenshotSrc(project.screenshot)}
              alt={project.screenshot.alt || `${name} homepage`}
              width={SHOT_WIDTH}
              height={SHOT_HEIGHT}
              sizes="(max-width: 1200px) 100vw, 1120px"
            />
          </figure>
        )}
      </article>
    </Layout>
  )
}

export async function getStaticPaths() {
  const slugs = await client.fetch(projectSlugsQuery)
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const [project, settings] = await Promise.all([
    client.fetch(projectBySlugQuery, { slug: params.slug }),
    getSettings(),
  ])
  if (!project) return { notFound: true }
  return { props: { project, siteTitle: settings?.siteTitle || '' } }
}
