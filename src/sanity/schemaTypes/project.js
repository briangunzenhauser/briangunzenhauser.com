import {defineField, defineType} from 'sanity'
import {CATEGORY_OPTIONS, PRACTICE_OPTIONS} from './projectCategories'

// Details copy is held to the length of the reference blurb (208 characters,
// three sentences) plus a little slack, so every project reads the same.
const DETAILS_MAX = 220

const blockText = (blocks = []) =>
  blocks
    .filter((b) => b._type === 'block')
    .map((b) => (b.children || []).map((c) => c.text || '').join(''))
    .join(' ')
    .trim()

// Each project has its own page at /work/<slug>: logo, Details, Credits, then
// a screenshot for website work. Keep write-ups about what you did, not about
// the client, so these pages don't compete with a client's own site for their
// name.
//
// There is no plain "title" field on purpose. For most build work the client IS
// the project, so a title would just restate the client's name. Instead the
// client reference carries the identity and `engagement` is the optional
// override for work that has its own name — a workshop, a program, a product.
export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({
      name: 'showOnSite',
      title: 'Show on site',
      type: 'boolean',
      description:
        'Off hides this project everywhere — home, /work, its own page, and the sitemap — while keeping it published and editable. Turn on when it is ready.',
      initialValue: false,
    }),
    defineField({
      name: 'client',
      title: 'Client',
      type: 'reference',
      to: [{type: 'client'}],
      description:
        'Becomes the heading unless there is also an engagement name. Leave empty only for work with no client to point at.',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'The page address: /work/<slug>. Generate from the name.',
      options: {
        source: (doc, {getClient}) =>
          doc.engagement ||
          getClient({apiVersion: '2026-05-05'}).fetch('*[_id == $id][0].name', {
            id: doc.client?._ref,
          }),
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'engagement',
      title: 'Engagement Name',
      type: 'string',
      description:
        'The name of the program, workshop, or product — used when the work has an identity of its own. Leave empty when the client is the project, and the client name becomes the heading.',
    }),
    defineField({
      name: 'practice',
      title: 'Practice',
      type: 'array',
      of: [{type: 'string'}],
      options: {list: PRACTICE_OPTIONS, layout: 'grid'},
      description:
        'Shown on the card and project page. L&D for learning and development (teaching, workshops, training); Web for website builds. Pick both if the work was both.',
      validation: (Rule) => Rule.required().min(1).unique(),
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [{type: 'string'}],
      options: {list: CATEGORY_OPTIONS},
      description: 'Rendered as pills. Add as many as genuinely apply.',
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      // Field name kept as `description` so existing content needs no migration.
      name: 'description',
      title: 'Details',
      type: 'array',
      description:
        `Shown under "Details" on the project page. One paragraph, ${DETAILS_MAX} characters max, three sentences: (1) who the client is, (2) what you owned or did, (3) where it stands now. e.g. "A local HVAC and home services company that needs continual, hands-on iteration. Took ownership of design, development, and third-party vendor relationships. Now in year 18 as their standing technical partner."`,
      // Deliberately narrow: paragraphs, emphasis, and links only.
      of: [
        {
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
            ],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [
                  {
                    name: 'href',
                    type: 'url',
                    title: 'URL',
                    validation: (Rule) =>
                      Rule.uri({scheme: ['http', 'https', 'mailto']}),
                  },
                  {
                    name: 'blank',
                    type: 'boolean',
                    title: 'Open in new tab',
                    initialValue: true,
                  },
                ],
              },
            ],
          },
        },
      ],
      validation: (Rule) =>
        Rule.custom((blocks) => {
          const length = blockText(blocks).length
          return length > DETAILS_MAX
            ? `Keep Details to ${DETAILS_MAX} characters — currently ${length}. Aim for three sentences: who, what you did, where it stands.`
            : true
        }),
    }),
    defineField({
      name: 'credits',
      title: 'Credits',
      type: 'array',
      description:
        'Shown under "Credits" on the project page. Mostly the designer or firm that led the design, e.g. "Design — Craig Forbes". Leave empty when there is no one to credit.',
      of: [
        {
          type: 'object',
          name: 'credit',
          fields: [
            defineField({
              name: 'role',
              title: 'Role',
              type: 'string',
              description: 'Usually "Design". Others as needed, e.g. "Design & UX", "Branding", "Agency".',
              initialValue: 'Design',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'name',
              title: 'Name',
              type: 'string',
              description: 'A person or a company.',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Link',
              type: 'url',
              description: 'Optional — their site or profile.',
              validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
            }),
          ],
          preview: {
            select: {title: 'name', subtitle: 'role'},
          },
        },
      ],
    }),
    defineField({
      name: 'screenshot',
      title: 'Screenshot',
      type: 'image',
      description:
        'Website work only. The top of the homepage, above the fold, at 16:10 — capture the browser at 1440×900 (2880×1800 at 2x). Shown full width below Details and Credits; cropped to 16:10 from the top if it is not.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'e.g. "Northern Virginia Magazine homepage".',
        }),
      ],
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'image',
      description:
        'A screenshot of the site, or a logo. Shown at 4:3 with the category pills over the top-left corner, so keep that corner free of anything important. Without one, the card gets a generated gradient.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'e.g. "Northern Virginia Magazine homepage" or "Acme logo".',
        }),
      ],
    }),
    defineField({
      name: 'coverStyle',
      title: 'Cover style',
      type: 'string',
      description:
        'Screenshot fills the frame and is cropped to 4:3 (from the top unless you set a hotspot). Logo is never cropped: it sits centered on a plain panel.',
      options: {
        list: [
          {title: 'Screenshot', value: 'screenshot'},
          {title: 'Logo', value: 'logo'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'screenshot',
      hidden: ({parent}) => !parent?.coverImage,
    }),
    defineField({
      name: 'logoBackground',
      title: 'Logo panel',
      type: 'string',
      description: 'Pick whichever the logo reads on. Light for dark logos, dark for light/white ones.',
      options: {
        list: [
          {title: 'Light', value: 'light'},
          {title: 'Dark', value: 'dark'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'light',
      hidden: ({parent}) => !parent?.coverImage || parent?.coverStyle !== 'logo',
    }),
    defineField({
      name: 'projectUrl',
      title: 'Project URL',
      type: 'url',
      description:
        'Where to send someone for more — the case study on boxandpixel.com, or the live site itself. The link only renders when this is set.',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number',
      description:
        'Lower numbers appear first. Leave empty to fall to the bottom of the list.',
    }),
  ],
  // One of the two has to be set, or the entry renders with no heading at all.
  validation: (Rule) =>
    Rule.custom((doc) =>
      doc?.client || doc?.engagement
        ? true
        : 'Set a client, an engagement name, or both — otherwise this entry has nothing to head it.'
    ),
  orderings: [
    {
      title: 'Display Order',
      name: 'displayOrderAsc',
      by: [
        {field: 'displayOrder', direction: 'asc'},
        {field: 'engagement', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {
      engagement: 'engagement',
      client: 'client.name',
      media: 'coverImage',
      showOnSite: 'showOnSite',
    },
    prepare({engagement, client, media, showOnSite}) {
      const hidden = showOnSite === false ? 'Hidden' : null
      return {
        media,
        title: engagement || client || 'Untitled',
        subtitle: [hidden, engagement && client ? client : null].filter(Boolean).join(' · ') || undefined,
      }
    },
  },
})
