/**
 * Everything written on the site lives here.
 *
 * To add a real photo: put it in public/photos/ and set `image: '/photos/name.jpg'`.
 * Photos without an image show a drawn placeholder.
 * Sections run left to right, so keep what matters most for a job first.
 */

export type Photo = {
  title: string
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
}

export type Section = { id: string; title: string; intro: string; photos: Photo[] }

export const site = {
  greeting: "hi, i'm nicole",
  intro: '[one line about you: what you do and what you want to do next]',
  /** Links appear in the menu and at the end of the roll once these are filled in. */
  resume: null as string | null, // '/resume.pdf', with the file in public/
  email: null as string | null,
  links: [] as { label: string; url: string }[], // GitHub, LinkedIn, ...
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

const personal = (title: string, caption: string, story: string, big = false): Photo => ({
  title,
  caption,
  story: [story],
  big,
})

export const sections: Section[] = [
  {
    id: 'projects',
    title: 'projects',
    intro: 'work, research and websites.',
    photos: [project('one', true), project('two'), project('three'), project('four', true)],
  },
  {
    id: 'experience',
    title: 'experience',
    intro: "where i've worked and what i did there.",
    photos: [job('one'), job('two'), job('three', true)],
  },
  {
    id: 'about',
    title: 'about me',
    intro: "there's always a little bit of nicole to it.",
    photos: [
      personal('me', '[a photo of you]', '[Who you are, in your own words.]', true),
      personal('stories', "i like listening to other people's", '[A story you like telling.]'),
      personal('reading', '[what you are reading]', '[What you thought of it.]'),
    ],
  },
  {
    id: 'off-the-clock',
    title: 'off the clock',
    intro: 'you pulled this far, so here is the fun stuff.',
    photos: [
      personal('mahjong', 'also sudoku, wordle, poker, puzzles', '[Who you play with, and who wins.]'),
      personal('tea', '[your usual]', '[How you like it.]'),
      personal('cooking and baking', '[the thing you make most]', '[The recipe, or the disaster.]', true),
      personal('pickleball', '[where you play]', '[How you got into it.]'),
      personal('postcards', "places i've been, things i've collected", '[Your favourite one and where it came from.]'),
    ],
  },
]

/** Every photo in order, so an opened photo can step to the next one. */
export const allPhotos: Photo[] = sections.flatMap((s) => s.photos)
