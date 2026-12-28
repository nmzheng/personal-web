/**
 * Everything written on the site lives here.
 *
 * To add a real photo: put it in public/photos/ and set `image: '/photos/name.jpg'`.
 * Photos without an image show a drawn placeholder.
 * Sections run left to right, in the order they are listed here.
 */

export type Sticker = {
  /** File name in public/stickers/, without .png. */
  name: string
  /** Where its middle starts on the photo: 0, 0 is the top left corner and 100, 100 the bottom right. */
  x: number
  y: number
  /** Width, as a percentage of the photo's width. */
  width: number
  /** Degrees turned clockwise. */
  turn: number
}

export type Photo = {
  title: string
  /** The end of its link (#projects/octopi). Made from the title if left out. */
  slug?: string
  /** One short line under the photo. */
  caption: string
  /** Paragraphs shown when the photo is opened. */
  story: string[]
  image?: string
  /** Describes the image for people who can't see it. */
  alt?: string
  link?: { label: string; url: string }
  /** Big photos take the full height of the roll. */
  big?: boolean
  /** Stuck on the photo to begin with. Visitors can drag them anywhere. */
  stickers?: Sticker[]
}

export type Section = { id: string; title: string; intro: string; photos: Photo[] }

export const site = {
  title: "hey, i'm nicole",
  intro: 'a software engineer studying cs & ai @ mit. welcome to my camera roll!',
  /** The button that opens the camera. */
  openLabel: 'flip thru my life',
  /** The button that lets visitors take a photo of themselves. */
  tryLabel: 'take a pic',
  /** The way on to the roll after a visitor has taken a photo. */
  afterPhotoLabel: 'flip thru my camera roll',
  /** The photo of you on the camera's screen, e.g. '/photos/nicole.jpg'. Wide photos fit best. */
  portrait: '/photos/nicole.jpg' as string | null,
  /**
   * Shown at the top of every screen. Visitors don't see the ones that are
   * still null; `npm run dev` shows them in [brackets].
   */
  links: [
    { label: 'github', url: 'https://github.com/nmzheng' },
    { label: 'linkedin', url: 'https://www.linkedin.com/in/nicolemzheng/' },
    { label: 'resume', url: null }, // '/resume.pdf', with the file in public/
    { label: 'email', url: 'mailto:nicolemzheng@gmail.com' },
  ] as { label: string; url: string | null }[],
}

const project = (n: string, big = false): Photo => ({
  title: `project ${n}`,
  caption: '[what it is, in a few words]',
  story: [
    '[What the project is and who it was for.]',
    '[What you did on it.]',
    '[How it turned out, or what you learned.]',
  ],
  big,
})

const job = (n: string, big = false): Photo => ({
  title: `place ${n}`,
  caption: '[your role, and when]',
  story: ['[What the place does.]', '[What you worked on and what changed because of it.]'],
  big,
})

const club = (n: string, big = false): Photo => ({
  title: `club ${n}`,
  caption: '[your role, and when]',
  story: ['[What the club does.]', '[What you do in it, and a moment you remember.]'],
  big,
})

const personal = (title: string, caption: string, story: string, big = false): Photo => ({
  title,
  caption,
  story: [story],
  big,
})

const withStickers = (photo: Photo, ...stickers: Sticker[]): Photo => ({ ...photo, stickers })

export const sections: Section[] = [
  {
    id: 'about',
    title: 'about me',
    intro: "there's always a little bit of nicole to it.",
    photos: [
      withStickers(
        personal('me', '[a photo of you]', '[Who you are, in your own words.]', true),
        { name: 'silly-goose', x: 91, y: 20, width: 22, turn: 9 },
        { name: 'beaver', x: 11, y: 87, width: 25, turn: -6 },
      ),
      withStickers(
        personal('stories', "i like listening to other people's", '[A story you like telling.]'),
        { name: 'happiness-project', x: 84, y: 78, width: 42, turn: -9 },
      ),
      personal('reading', '[what you are reading]', '[What you thought of it.]'),
    ],
  },
  {
    id: 'projects',
    title: 'projects',
    intro: 'work, research and websites.',
    photos: [
      withStickers(project('one', true), { name: 'computer-6101', x: 91, y: 88, width: 23, turn: 7 }),
      project('two'),
      project('three'),
      project('four', true),
    ],
  },
  {
    id: 'experiences',
    title: 'experiences',
    intro: "where i've worked and what i did there.",
    photos: [
      withStickers(job('one'), { name: 'eecs-alliance', x: 74, y: 12, width: 58, turn: -5 }),
      job('two'),
      withStickers(
        job('three', true),
        { name: 'great-dome', x: 12, y: 86, width: 26, turn: -8 },
        { name: 'make-yourself-proud', x: 88, y: 14, width: 22, turn: 6 },
      ),
    ],
  },
  {
    id: 'clubs',
    title: 'clubs',
    intro: "what i'm part of on campus.",
    photos: [club('one', true), club('two'), club('three')],
  },
  {
    id: 'extras',
    title: 'extras',
    intro: 'you pulled this far, so here is the fun stuff.',
    photos: [
      withStickers(
        personal('mahjong', 'also sudoku, wordle, poker, puzzles', '[Who you play with, and who wins.]'),
        { name: 'mahjong', x: 80, y: 72, width: 48, turn: 8 },
      ),
      withStickers(personal('tea', '[your usual]', '[How you like it.]'), {
        name: 'matcha-social-club', x: 18, y: 26, width: 36, turn: -11,
      }),
      withStickers(
        personal('cooking and baking', '[the thing you make most]', '[The recipe, or the disaster.]', true),
        { name: 'ramen-cats', x: 88, y: 74, width: 27, turn: 6 },
        { name: 'banana', x: 11, y: 13, width: 20, turn: -14 },
      ),
      withStickers(personal('pickleball', '[where you play]', '[How you got into it.]'), {
        name: 'have-a-nice-day', x: 70, y: 86, width: 66, turn: -4,
      }),
      withStickers(
        personal('postcards', "places i've been, things i've collected", '[Your favourite one and where it came from.]'),
        { name: 'firenze', x: 82, y: 26, width: 38, turn: 10 },
      ),
    ],
  },
]

/** Every photo in order, so an opened photo can step to the next one. */
export const allPhotos: Photo[] = sections.flatMap((s) => s.photos)

const slug = (photo: Photo) =>
  photo.slug ??
  photo.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export type Place = { section: string; photo: number | null }

/** The address of a section, or of one story in it: #projects or #projects/octopi. */
export function hashFor({ section, photo }: Place) {
  return photo === null ? `#${section}` : `#${section}/${slug(allPhotos[photo])}`
}

/** What an address points to, or null for the camera. An unknown story opens its section. */
export function placeFromHash(hash: string): Place | null {
  const [id, story] = hash.replace(/^#/, '').split('/')
  const section = sections.find((s) => s.id === id)
  if (!section) return null
  const photo = story ? section.photos.find((p) => slug(p) === story) : undefined
  return { section: id, photo: photo ? allPhotos.indexOf(photo) : null }
}

/** The section a photo belongs to. */
export function sectionOf(photo: number) {
  return sections.find((s) => s.photos.includes(allPhotos[photo]))!.id
}
