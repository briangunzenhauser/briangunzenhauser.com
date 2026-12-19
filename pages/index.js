import Head from 'next/head'
import { createClient } from 'next-sanity'
import Layout from '../components/layout'
import introStyles from '../styles/Intro.module.css'
import postListStyles from '../styles/PostList.module.css'
import ProjectList from '../components/ProjectList'
import { getSettings } from '../lib/settings'
import { pageQuery, projectsQuery } from '../src/sanity/lib/queries'

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2026-05-05',
  useCdn: false,
})

export default function Home({ page, projects, siteTitle }) {
  return (
    <div className="container">
      <Head>
        <title>{`Home - ${siteTitle}`}</title>
        <meta name="description" content="The personal site of Brian Gunzenhauser" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Layout siteTitle={siteTitle}>
        <div>
          <h1 className={introStyles.introHeading}>
            {page.introHeading} <span className={introStyles.accent}>{page.introSubheading}</span>
          </h1>

          <div className={postListStyles.postList}>
            <h2 className={postListStyles.eyebrow}>{'// Selected work'}</h2>
            <ProjectList projects={projects} headingLevel={3} animated={false} />
          </div>
        </div>
      </Layout>
    </div>
  )
}

export async function getStaticProps() {
  const [page, projects, settings] = await Promise.all([
    client.fetch(pageQuery, { slug: 'home' }),
    client.fetch(projectsQuery),
    getSettings(),
  ])
  return {
    props: { page, projects: projects || [], siteTitle: settings?.siteTitle || '' },
  }
}
