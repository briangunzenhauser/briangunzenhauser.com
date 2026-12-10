import Head from 'next/head'
import { createClient } from 'next-sanity'
import { PortableText } from '@portabletext/react'
import Layout from '../components/layout'
import Button from '../components/Button'
import ProjectList from '../components/ProjectList'
import { portableTextComponents } from '../components/portableTextComponents'
import introStyles from '../styles/Intro.module.css'
import workStyles from '../styles/Work.module.css'
import { getSettings } from '../lib/settings'
import { pageQuery, projectsQuery } from '../src/sanity/lib/queries'

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2026-05-05',
  useCdn: false,
})

export default function Work({ page, projects, siteTitle }) {
  return (
    <div>
      <Head>
        <title>{`${page?.title || 'Work'} - ${siteTitle}`}</title>
        <meta
          name="description"
          content="Selected projects led and built by Brian Gunzenhauser, delivered through Box + Pixel."
        />
      </Head>

      <Layout siteTitle={siteTitle}>
        <h1 className={introStyles.introHeading}>
          {page?.introHeading} <span>{page?.introSubheading}</span>
        </h1>

        {page?.body && (
          <div className={workStyles.workIntro}>
            <PortableText value={page.body} components={portableTextComponents} />
          </div>
        )}

        <ProjectList projects={projects} />

        <p className={workStyles.workOutro}>
          Client work is delivered through my company,{' '}
          <a href="https://boxandpixel.com/" target="_blank" rel="noopener">
            Box + Pixel
          </a>
          , where you’ll find the full case studies.
        </p>

        {page?.ctaLabel && page?.ctaLink && (
          <Button href={page.ctaLink}>{page.ctaLabel}</Button>
        )}
      </Layout>
    </div>
  )
}

export async function getStaticProps() {
  const [page, projects, settings] = await Promise.all([
    client.fetch(pageQuery, { slug: 'work' }),
    client.fetch(projectsQuery),
    getSettings(),
  ])
  return {
    props: {
      page: page || null,
      projects: projects || [],
      siteTitle: settings?.siteTitle || '',
    },
  }
}
