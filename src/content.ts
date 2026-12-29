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

/** Another photo in the same pile. Only what is different from the first one is needed. */
export type Page = {
  title?: string
  caption: string
  story?: string[]
  image: string
  alt: string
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
  /** Which part to keep where the photo is cropped, e.g. '50% 80%' for lower down. */
  focus?: string
  /** Big photos take the full height of the roll. */
  big?: boolean
  /** Like big, for upright photos. */
  tall?: boolean
  /** Tiny, for things that matter less. */
  small?: boolean
  /** More photos under this one, to flip through once it is open. */
  more?: Page[]
  /** Stuck on the photo to begin with. Visitors can drag them anywhere. */
  stickers?: Sticker[]
}

export type Section = {
  id: string
  title: string
  /** A shorter title for the menu, which has little room on phones. */
  menu?: string
  intro: string
  photos: Photo[]
}

export const site = {
  title: "hey, i'm nicole",
  intro: 'a software engineer studying cs & ai @ mit. welcome to my camera roll!',
  /** The button that opens the camera. */
  openLabel: 'flip thru my life',
  /** The button that lets visitors take a photo of themselves. */
  tryLabel: 'take a pic',
  /** The way on to the roll after a visitor has taken a photo. */
  afterPhotoLabel: 'flip thru my camera roll',
  /** Said once, at the very start of the roll. */
  welcome:
    'a few memories so far. click any photo to read more, and drag the stickers around just for fun. they are the ones on my laptop!',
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

export const sections: Section[] = [
  {
    id: 'projects',
    title: 'projects',
    intro: "things i've built, mostly with friends.",
    photos: [
      {
        title: 'octopi',
        caption: 'every mit assignment in one place',
        story: [
          'mit classes put their assignments on different websites. octopi pulls them from canvas and cat-soop into one list, so you can see what is due.',
          'i built it with two teammates in appdev, in fall 2026. mit students can sign in and use it now.',
        ],
        image: '/photos/octopi-logo.webp',
        alt: 'the octopi logo, a smiling purple octopus sitting on a pi sign',
        link: { label: 'see octopi', url: 'https://octopi.mit.edu' },
        big: true,
        stickers: [{ name: 'computer-6101', x: 89, y: 86, width: 19, turn: 7 }],
        more: [
          {
            caption: 'what it looks like before you sign in',
            image: '/photos/octopi.webp',
            alt: 'the octopi website, with tabs for upcoming, overdue and completed assignments',
          },
        ],
      },
      {
        title: 'commonwatt',
        caption: 'a fairer way to save power on hot days',
        story: [
          'when everyone runs their ac at once, the power grid struggles. commonwatt helps a utility ask buildings to use less, pays the ones that say yes, and makes sure the same neighborhoods are not asked every time.',
          'an ai drafts the plan, another checks that it is fair, and a person makes the final call. i built the two ais that check each other, and a map that shows the plan across 2,289 boston buildings.',
          'made at a hackathon with two teammates, october 2026.',
        ],
        image: '/photos/commonwatt.webp',
        alt: 'the commonwatt website, which says keep the grid up without leaning on the same neighborhoods twice',
        link: { label: 'see commonwatt', url: 'https://commonwatt.vercel.app' },
        more: [
          {
            caption: 'the team',
            image: '/photos/commonwatt-team.webp',
            alt: 'three teammates standing with a purple ghost banner at the hackathon',
          },
        ],
      },
      {
        title: 'baton',
        caption: 'help for hospital shift changes, hackmit 2026',
        story: [
          'when a hospital shift ends, one person has to hand everything they know to the next. baton drafts that handoff from the patient chart, and points out what is missing or contradictory.',
          'i built the part that reads the notes and pulls out what matters, and the page that shows it for each patient. i worked on the logo too: two hands passing a baton.',
        ],
        image: '/photos/baton.webp',
        alt: 'the baton logo, a drawing of one hand passing a blue baton to another',
        link: { label: 'try the demo', url: 'https://batoncom.vercel.app' },
        more: [
          {
            caption: 'what it looks like. all the patients are made up',
            image: '/photos/baton-site.webp',
            alt: 'the baton website, with a list of patients and what still needs attention for each one',
          },
        ],
      },
      {
        title: 'f1 telemetry',
        caption: 'guessing the next two seconds of a race',
        story: [
          "a model that looks at the last 10 seconds of a formula 1 driver's race data and predicts the next 2.",
          'three teammates and i wanted to know if it helps to tell the model about the car ahead. we tested it on monza, monaco, silverstone and bahrain.',
        ],
        image: '/photos/f1-telemetry.webp',
        alt: "a map of the bahrain track, colored by the car's speed",
        link: { label: 'see the code', url: 'https://github.com/nmzheng/f1-analyzer' },
      },
      {
        title: 'robust credit allocation',
        slug: 'credit',
        caption: 'who should a bank lend more to?',
        story: [
          'a bank wants to raise some credit limits, but it can only guess who will stop paying. what if the guesses are wrong?',
          "with two classmates, i used real records from 30,000 cardholders to build two plans: one that trusts its guesses, and one that plans for mistakes. in our worst-case test, the first one's expected losses went 40% over the bank's limit. the second stayed within it, for about 6% less expected profit, by changing only 12 of 4,500 decisions.",
          'final project for 15.C57 at mit, december 2026.',
        ],
        image: '/photos/credit-problem.webp',
        alt: 'a slide showing what happens when a bank raises a limit: the cardholder repays and it earns interest, or defaults and it loses the money',
        more: [
          {
            caption: 'how it turned out',
            image: '/photos/credit-results.webp',
            alt: 'a slide of bar charts comparing the simple rule, the nominal plan and the robust plan. only the robust plan stays within the loss cap',
          },
        ],
      },
      {
        title: 'from the source',
        caption: 'bounties for secret restaurant recipes',
        story: [
          'you know that one sauce from that one restaurant? post a bounty for it, and other people try to crack the recipe for points.',
          "a friend and i built it in january 2026 for web.lab, mit's web development class. it plays laufey's \"from the start\" when it opens, because of the name.",
        ],
        image: '/photos/from-the-source.webp',
        alt: 'the from the source website, with cards for recipes people are hunting for',
        focus: '50% 0%',
        link: { label: 'see the code', url: 'https://github.com/weblab-class/from-the-source' },
      },
      {
        title: 'circuits',
        caption: 'and a race car',
        story: [
          'i have hearing loss, so a friend and i built a hearing aid ourselves.',
          "it's an amplifier: sound goes in, gets louder, and comes out of the speaker at the front of this photo.",
        ],
        image: '/photos/hearing-aid.webp',
        alt: 'a breadboard full of wires next to a small speaker and two laptops',
        more: [
          {
            title: 'breadboards',
            caption: 'syracuse university, 2024',
            story: ['from a summer program in electrical engineering.'],
            image: '/photos/circuits.webp',
            alt: 'a table covered in breadboards, chips and colored wires',
          },
          {
            title: 'launcher',
            caption: 'high school, 2023',
            story: ['popsicle sticks, motors and a lot of wires.'],
            image: '/photos/robot-arm.webp',
            alt: 'a small machine made of popsicle sticks, motors and wires on a desk',
          },
          {
            title: 'race car',
            caption: '2nd place, mit racecar grand prix, 2025',
            story: ['our little car drove itself around a track that filled a whole ice rink, without the ice. we came in second!'],
            image: '/photos/race-car.webp',
            alt: 'a small robot car on an indoor track with cardboard walls',
          },
        ],
      },
    ],
  },
  {
    id: 'experiences',
    title: 'experiences',
    intro: "where i've worked and what i did there.",
    photos: [
      {
        title: 'euromonitor',
        caption: 'machine learning intern, vilnius, summer 2026',
        story: [
          'i spent the summer in lithuania as a machine learning intern at euromonitor international, a market research company.',
          'i built more than 30 models that sort products into the right categories. clients use them now, on a platform with over 40 million products.',
          'i also built a tool for checking the labels the models learn from. a lot of the job was finding out why a model was wrong, and fixing it: accuracy went from 65% to over 90%.',
        ],
        image: '/photos/euromonitor.webp',
        alt: 'nicole in the euromonitor international office, wearing a work badge',
        big: true,
        more: [
          {
            title: 'scout knots',
            caption: 'company social',
            story: ['the board says "scout knots" in lithuanian. we learned to tie them, next to a pile of kayaks.'],
            image: '/photos/company-social.webp',
            alt: 'a white board showing different knots tied in green and orange rope, in front of kayaks',
          },
          {
            title: 'dinner',
            caption: 'company social, the best part',
            story: ['one very long table, all of it food.'],
            image: '/photos/company-dinner.webp',
            alt: 'a long wooden table covered in plates of food',
          },
        ],
      },
      {
        title: 'mit sloan',
        caption: 'research assistant, spring 2026',
        story: [
          'how did each state earn, spend and borrow money between 1948 and 1980? the answers were in more than 2,000 scanned pages of old reports.',
          'i built a pipeline that uses ai to turn those pages into data, and checks that caught thousands of wrong digits. now faculty can compare all 50 states over time.',
        ],
        image: '/photos/mit-sloan.webp',
        alt: 'the mit sloan school of management logo',
        link: { label: 'see mit sloan', url: 'https://mitsloan.mit.edu' },
      },
      {
        title: 'mit political science',
        caption: 'research assistant, winter 2025-26',
        story: [
          'a massachusetts law asks towns near public transit to allow more housing. i checked how 140 of them were doing.',
          'i collected more than 600 zoning records from plans, meeting minutes and public comments, then built and presented an interactive dashboard to compare the towns.',
        ],
        image: '/photos/mit-political-science.webp',
        alt: 'the mit political science logo',
        link: { label: 'see mit political science', url: 'https://polisci.mit.edu' },
      },
    ],
  },
  {
    id: 'clubs',
    title: 'clubs & service',
    menu: 'clubs',
    intro: "what i'm part of, and where i help out.",
    photos: [
      {
        title: 'appdev',
        caption: 'director of marketing, webmaster',
        story: ["mit's software development club, where teams of students build real products. octopi started here."],
        image: '/photos/appdev.webp',
        alt: 'the appdev website, which says cultivate skills, create impact',
        link: { label: 'see appdev', url: 'https://mitappdev.com' },
        big: true,
      },
      {
        title: 'mit informatics tournament',
        slug: 'mitit',
        caption: 'director of internal events',
        story: [
          'we run a programming contest for high schoolers.',
          'i plan the events for our own team, like this night of cake decorating.',
        ],
        image: '/photos/informatics.webp',
        alt: 'a group of students behind a table of decorated cakes',
        focus: '50% 70%',
        link: { label: 'see mitit', url: 'https://mitit.org' },
        more: [
          {
            caption: 'when i joined exec',
            story: ['the slide says congrats to new exec, and one of the names on it is mine!'],
            image: '/photos/mitit-exec.webp',
            alt: 'eight students in front of a slide that says congrats to new exec',
          },
        ],
      },
      {
        title: 'teaching',
        caption: 'math tutor, now a ta at mit',
        story: [
          'i was a math tutor all four years of high school.',
          "at mit i'm a teaching assistant for multivariable calculus, and for an algorithms class in january.",
        ],
        image: '/drawings/teaching.svg',
        alt: 'a drawing of a chalkboard with a curved surface on it',
        stickers: [{ name: 'great-dome', x: 86, y: 84, width: 30, turn: 6 }],
      },
      {
        title: 'latte lab',
        caption: 'very serious coffee research',
        story: ["mit's student-run coffee club. this latte is from one of our socials."],
        image: '/photos/latte-lab.webp',
        alt: 'a hand holding a latte with a heart poured in the foam',
        focus: '50% 62%',
        link: { label: 'see latte lab', url: 'https://lattelab.mit.edu' },
      },
      {
        title: 'weekends@mit',
        slug: 'weekends',
        caption: 'an evening of fruit bouquets',
        story: [
          'free, substance-free events on friday and saturday nights at mit.',
          'this one was making bouquets out of fruit.',
        ],
        image: '/photos/weekends.webp',
        alt: 'metal bowls of strawberries, raspberries, blackberries, blueberries and melon',
      },
      {
        title: 'model un',
        caption: 'co-secretary-general, cnymun 2025',
        story: [
          'at my first conference i froze the first time i had to speak. i still went home with best new delegate.',
          'eleven conferences later i was helping run one, and opened it in front of a room full of delegates. this is where i learned to be confident.',
        ],
        image: '/photos/model-un.webp',
        alt: 'nicole smiling behind a podium on a stage',
        link: { label: 'see cnymun', url: 'https://cnymun.org' },
      },
      {
        title: 'sciexcite',
        caption: 'co-ceo, science for kids',
        story: [
          'a student-run nonprofit that brings hands-on science to kids who might not get it otherwise.',
          'it had stopped during covid. we brought it back, with 15 volunteers and more than 150 kids a year.',
        ],
        image: '/photos/slime.webp',
        alt: 'nicole smiling and holding up both hands at a table covered in slime and mixing bowls',
        focus: '50% 40%',
        more: [
          {
            caption: 'our name in magnets',
            image: '/photos/sciexcite.webp',
            alt: 'a board of colorful magnet letters that spell sciexcite',
          },
        ],
      },
    ],
  },
  {
    id: 'extras',
    title: 'extras',
    intro:
      "you pulled this far, so here's the fun stuff: some of my favorite memories, and the people in them. there's always a little bit of nicole to it.",
    photos: [
      {
        title: 'me',
        caption: 'by the charles, october 2026',
        story: [
          "i'm nicole. i study cs & ai at mit.",
          'i like coding, mahjong, matcha, and getting the little details right!',
          "when i'm not at my laptop i'm probably painting, trying a new food, or looking at the brushstrokes in a museum.",
        ],
        image: '/photos/me.webp',
        alt: 'nicole in a brown puffer jacket by the charles river in fall',
        stickers: [{ name: 'silly-goose', x: 90, y: 14, width: 24, turn: 9 }],
        more: [
          {
            title: 'stories',
            caption: "i love listening to other people's",
            story: [
              "i love hearing people's stories. everyone has a good one if you ask.",
              'if you want to share yours, my email is at the top of the page.',
            ],
            image: '/drawings/stories.svg',
            alt: 'a drawing of two speech bubbles',
          },
        ],
      },
      {
        title: 'family',
        caption: 'the most important people',
        story: ['family is really important to me. this is christmas eve, 2026.'],
        image: '/photos/family.webp',
        alt: 'nicole and two family members with their arms around each other',
        more: [
          {
            title: 'two statues of liberty',
            caption: 'liberty island, 2012',
            story: ['me and my sister, doing our best impressions of the statue.'],
            image: '/photos/liberty.webp',
            alt: 'two little girls on a stone wall, each holding one arm up like the statue of liberty',
          },
          {
            title: 'sushi, the early years',
            caption: 'me and my sister, very focused',
            story: ['i still feel this way about sushi.'],
            image: '/photos/sushi-sisters.webp',
            alt: 'two little girls eating sushi with chopsticks',
          },
        ],
      },
      {
        title: 'art',
        caption: 'painting, drawing, and staring at both',
        story: ['i took ap art and love to paint. this one is me, painted by me. it is called reflective peace.'],
        image: '/photos/reflective-peace.webp',
        alt: "nicole's painted self-portrait, half in shadow",
        tall: true,
        more: [
          {
            title: 'a long time coming',
            caption: 'a plant, a violin and an old window',
            story: [],
            image: '/photos/a-long-time-coming.webp',
            alt: 'a drawing of a potted plant in front of a violin',
          },
          {
            title: 'a pathway to the sky',
            caption: 'what you see when you look up in a city',
            story: [],
            image: '/photos/pathway-to-the-sky.webp',
            alt: 'a view straight up between tall buildings',
          },
          {
            title: 'still life',
            caption: 'charcoal, 2025',
            story: [],
            image: '/photos/charcoal.webp',
            alt: 'a charcoal drawing of a baseball glove in front of a metal pot',
          },
          {
            title: 'landscape',
            caption: '2025',
            story: [],
            image: '/photos/landscape.webp',
            alt: 'a painting of a green field under a big cloudy sky',
          },
          {
            title: 'portrait',
            caption: 'charcoal',
            story: [],
            image: '/photos/charcoal-face.webp',
            alt: 'a loose charcoal drawing of a face',
          },
          {
            title: 'looking at art',
            caption: 'up close, for the brushstrokes',
            story: ['i also love looking at art and working out how it was made, one brushstroke at a time.'],
            image: '/photos/looking-at-art.webp',
            alt: 'nicole from behind, looking up at paintings in gold frames',
          },
        ],
      },
      {
        title: 'food',
        caption: 'i like trying new things',
        story: ['still very focused on sushi.'],
        image: '/photos/sushi.webp',
        alt: 'a wooden board covered in sushi',
        focus: '50% 55%',
        more: [
          {
            title: 'zapiekanka',
            caption: 'krakow, poland',
            story: ['half a baguette covered in melted cheese and everything else.'],
            image: '/photos/krakow.webp',
            alt: 'a hand holding a long toasted open sandwich',
          },
          {
            title: 'crepe',
            caption: 'a winter market, 2026',
            story: [],
            image: '/photos/crepe.webp',
            alt: 'nicole holding a folded crepe at an outdoor market',
          },
          {
            title: 'steamed buns',
            caption: 'fresh out of the steamer, 2023',
            story: [],
            image: '/photos/buns.webp',
            alt: 'a big steamer full of buns on the stove',
          },
          {
            title: 'baking',
            caption: 'since 2016, at least',
            story: ['two cakes, one very proud baker.'],
            image: '/photos/baking.webp',
            alt: 'nicole as a kid, holding two small decorated cakes',
          },
        ],
      },
      {
        title: 'mahjong',
        caption: 'always up for a game',
        story: ['one of my favorite games to play with friends.'],
        image: '/photos/mahjong.webp',
        alt: 'a table of mahjong tiles in the middle of a game',
        stickers: [{ name: 'mahjong', x: 78, y: 82, width: 42, turn: 8 }],
      },
      {
        title: 'vilnius',
        caption: 'home for a summer',
        story: ['the old town from above. i lived here for the summer of 2026.'],
        image: '/photos/vilnius.webp',
        alt: 'red roofs and church towers in vilnius under a cloudy blue sky',
        big: true,
        stickers: [{ name: 'have-a-nice-day', x: 68, y: 91, width: 48, turn: -4 }],
        more: [
          {
            title: 'pink soup fest',
            caption: 'a whole festival for cold beet soup',
            story: [
              'šaltibarščiai is a bright pink cold beet soup. vilnius throws it a festival every year, and yes, you dress for it.',
            ],
            image: '/photos/pink-soup.webp',
            alt: 'nicole and friends posing with two people dressed as kefir bottles',
          },
          {
            title: 'gediminas tower',
            caption: 'vilnius, lithuania',
            story: ['the tower on the hill in the middle of vilnius.'],
            image: '/photos/gediminas.webp',
            alt: 'a round brick tower with a flag, on top of a green hill',
          },
          {
            title: 'riga',
            caption: 'latvia',
            story: ['the old town in riga, one country up from lithuania.'],
            image: '/photos/riga.webp',
            alt: 'old buildings and a green church spire in riga',
          },
        ],
      },
      {
        title: 'florence, paris, london',
        slug: 'cities',
        caption: 'the rest of the summer',
        story: ['a courtyard in florence, on the fourth of july.'],
        image: '/photos/italy.webp',
        alt: 'nicole walking across an old stone courtyard',
        focus: '50% 88%',
        more: [
          {
            title: 'paris',
            caption: 'france',
            story: ['the eiffel tower at night, june 2026.'],
            image: '/photos/paris.webp',
            alt: 'the eiffel tower lit up at night',
          },
          {
            title: 'london',
            caption: 'england',
            story: ['big ben, right as the sun was going down.'],
            image: '/photos/london.webp',
            alt: 'big ben in golden evening light',
          },
        ],
      },
      {
        title: 'little things',
        caption: 'matcha, puzzles, books, pickleball',
        story: ['matcha goes well with coding, and with mahjong.'],
        image: '/drawings/matcha.svg',
        alt: 'a drawing of a bowl of matcha and a whisk',
        more: [
          {
            title: 'puzzles',
            caption: 'sudoku, wordle, poker',
            story: ['if it has rules and a pencil, i will probably like it.'],
            image: '/drawings/puzzles.svg',
            alt: 'a drawing of a solved wordle that says smile, above a sudoku',
          },
          {
            title: 'normal people',
            caption: 'the book i want to read again',
            story: ['by sally rooney. next on my list, for the second time.'],
            image: '/drawings/reading.svg',
            alt: 'a drawing of a blue book and a mug',
          },
          {
            title: 'pickleball',
            caption: 'photos coming soon',
            story: ["i love to play, but i don't have any photos of it yet. so here is a drawing."],
            image: '/drawings/pickleball.svg',
            alt: 'a drawing of a red pickleball paddle and a yellow ball',
          },
          {
            title: 'spain',
            caption: 'up next, hopefully',
            story: [
              "i took spanish for six or seven years and was never that good at it. i'd still love to go and try.",
            ],
            image: '/drawings/spain.svg',
            alt: 'a drawing of a postcard',
          },
        ],
      },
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
