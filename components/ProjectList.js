import Image from 'next/image'
import Link from 'next/link'
import { urlFor } from '../src/sanity/lib/image'
import { coverGradient } from '../lib/coverGradient'
import cardStyles from '../styles/PostCard.module.css'
import styles from '../styles/ProjectCard.module.css'
import {
  categoryTitle,
  categoryColor,
  practiceTitle,
  practiceColor,
} from '../src/sanity/schemaTypes/projectCategories'

// "L&D", "Web", or "L&D · Web": small caps, each in its practice color.
// Shared with the project page.
export function PracticeLabel({ practice, className }) {
  if (!practice?.length) return null
  return (
    <p className={[styles.practice, className].filter(Boolean).join(' ')}>
      {practice.map((value, i) => (
        <span key={value}>
          {i > 0 && <span className={styles.practiceSep} aria-hidden="true"> · </span>}
          <span style={{ color: practiceColor(value) }}>{practiceTitle(value)}</span>
        </span>
      ))}
    </p>
  )
}

const WIDTH = 800
const HEIGHT = 600 // 4:3

// Screenshots fill the frame. With no hotspot set in Studio they crop from the
// top, which is where a site's header and hero live; a hotspot overrides that.
// Logos are never cropped: scaled to fit and centered on a plain panel.
function coverSrc(image, style) {
  if (style === 'logo') {
    const isSvg = /-svg$/.test(image.asset._ref || '')
    // clip, not max: max never upscales, and small SVGs (e.g. 75px) would be
    // rasterized tiny and go soft when stretched.
    const builder = urlFor(image).width(WIDTH).fit('clip')
    return (isSvg ? builder.format('png') : builder.auto('format')).url()
  }
  const hasHotspot = image.hotspot && (image.hotspot.x !== 0.5 || image.hotspot.y !== 0.5)
  const builder = hasHotspot ? urlFor(image) : urlFor(image).crop('top')
  return builder.width(WIDTH).height(HEIGHT).fit('crop').auto('format').url()
}

// Also used at the top of the project page (pages/work/[slug].js).
// `showPractice` overlays the L&D / Web label in the top-right corner (cards).
export function ProjectCover({ project, showCategories = false, showPractice = false, sizes = '(max-width: 768px) 100vw, 400px' }) {
  const { coverImage, coverStyle, logoBackground } = project
  const categories = showCategories ? project.categories : null
  const isLogo = coverImage?.asset && coverStyle === 'logo'

  const classes = [
    styles.cover,
    isLogo && styles.logo,
    isLogo && logoBackground === 'dark' && styles.logoDark,
  ]

  return (
    <div
      className={classes.filter(Boolean).join(' ')}
      style={coverImage?.asset ? undefined : { background: coverGradient(project._id) }}
    >
      {coverImage?.asset && (
        <Image
          src={coverSrc(coverImage, coverStyle)}
          alt={coverImage.alt || ''}
          fill
          sizes={sizes}
          className={styles.image}
        />
      )}
      {categories?.length > 0 && (
        <ul className={styles.pillList}>
          {categories.map((category) => (
            <li
              key={category}
              className={styles.pill}
              style={{ '--pill-color': categoryColor(category) }}
            >
              {categoryTitle(category)}
            </li>
          ))}
        </ul>
      )}
      {showPractice && (
        <PracticeLabel practice={project.practice} className={styles.practiceBadge} />
      )}
    </div>
  )
}

// Frameless: just the cover (with category pills) and the client name under
// it, on the blog's grid. The whole card links to the project's page,
// /work/<slug>; a project without a slug yet falls back to its external URL
// (new tab), and with neither it's a static card.
//
// `headingLevel` lets a page that wraps the grid in its own section heading drop
// the project titles a level (h2 → h3); the size comes from the CSS either way.
// `animated={false}` turns off the hover lift and glow (home page).
// Category pills are off everywhere for now; pass `showCategories` to bring
// them back on a given list.
export default function ProjectList({ projects, headingLevel = 2, animated = true, showCategories = false }) {
  const Heading = `h${headingLevel}`

  return (
    <ul className={[cardStyles.grid, styles.grid, !animated && styles.still].filter(Boolean).join(' ')}>
      {projects.map((project) => {
        const title = project.engagement || project.client
        const content = (
          <>
            <ProjectCover project={project} showCategories={showCategories} showPractice />
            <div className={styles.body}>
              <Heading className={styles.title}>{title}</Heading>
            </div>
          </>
        )

        let card
        if (project.slug) {
          card = (
            <Link className={styles.card} href={`/work/${project.slug}`}>
              {content}
            </Link>
          )
        } else if (project.projectUrl) {
          card = (
            <a className={styles.card} href={project.projectUrl} target="_blank" rel="noopener">
              {content}
            </a>
          )
        } else {
          card = <div className={`${styles.card} ${styles.static}`}>{content}</div>
        }

        return (
          <li key={project._id} className={styles.item}>
            {card}
          </li>
        )
      })}
    </ul>
  )
}
