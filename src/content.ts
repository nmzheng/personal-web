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
  /** What it was built with, most important first. The roll shows as many as fit next to the title. */
  tech?: string[]
  link?: { label: string; url: string }
  /** Where its code is, if anyone can see it. Shown after the link. */
  code?: string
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
    'some of my favorite memories so far. click any photo to learn more & drag the stickers around to your liking!',
  /** Said at the very end of the roll, with your email and linkedin after it. */
  end: 'more memories in the making...',
  reachOut: 'reach out if you like what you see!',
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
    intro: "things i've built & worked on",
    photos: [
      {
        title: 'octopi',
        caption: 'every mit assignment in one place',
        story: [
          "mit classes post their assignments on so many different platforms that it's hard to keep track. octopi pulls them all into one list, so you can see what's due and what still needs to get done.",
          "i work on the front end in a team of three. i've built bulk updates for marking assignments done, deadline extensions, assignment editing, and the color themes (there's a christmas one).",
        ],
        tech: ['react', 'javascript', 'cloudflare workers'],
        image: '/photos/octopi-logo.webp',
        alt: 'the octopi logo, a smiling purple octopus sitting on a pi sign',
        link: { label: 'try it out!', url: 'https://octopi.mit.edu' },
        big: true,
        stickers: [{ name: 'computer-6101', x: 89, y: 86, width: 19, turn: 7 }],
        more: [
          {
            caption: 'what it looks like when you sign in',
            image: '/photos/octopi.webp',
            alt: 'the octopi website, with classes on the left and a list of assignments sorted by due date',
          },
        ],
      },
      {
        title: 'commonwatt',
        caption: 'saving power on hot days',
        story: [
          "when it's really hot out everyone turns on their ac and the power grid has a hard time keeping up. commonwatt picks which buildings to ask to use less, pays them if they say yes, and avoids asking the same neighborhoods every time.",
          "i built the ai agents. one drafts a plan, and a second one checks it and sends it back if something's off. they use 11 tools that cite their sources, and a person approves every plan before it goes out.",
          'i also built the interactive map of 2,289 boston buildings. we made this in a team of three at a hackathon in october 2026.',
        ],
        image: '/photos/commonwatt.webp',
        alt: 'the commonwatt website, which says keep the grid up without leaning on the same neighborhoods twice',
        tech: ['python', 'react', 'aws bedrock', 'mcp', 'typescript', 'fastapi', 'maplibre'],
        link: { label: 'see commonwatt', url: 'https://commonwatt.vercel.app' },
        code: 'https://github.com/sbanerjee4/commonwatt',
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
        caption: 'for when hospital shifts change',
        story: [
          "when a hospital shift ends, someone has to pass on everything they know about each patient. baton writes a first draft of that and points out anything that's missing or doesn't match up.",
          'i built the pipeline that reads clinical notes with an llm and turns them into structured data. it checks the output with rules, links every fact back to its source, and is tested on cases written to break it.',
          'i also built the patient page in react and helped with the logo. we made this in a team of four at hackmit in september 2026.',
        ],
        image: '/photos/baton.webp',
        alt: 'the baton logo, a drawing of one hand passing a blue baton to another',
        tech: ['python', 'react', 'openai api', 'fastapi', 'mongodb'],
        link: { label: 'try the demo', url: 'https://batoncom.vercel.app' },
        code: 'https://github.com/batonmit/baton',
        more: [
          {
            caption: 'the site (the patients are fake)',
            image: '/photos/baton-site.webp',
            alt: 'the baton website, with a list of patients and what still needs attention for each one',
          },
        ],
      },
      {
        title: 'f1 telemetry',
        caption: 'guessing the next two seconds of a race',
        story: [
          "a neural network that uses the last 10 seconds of a driver's data to predict the next 2.",
          'we wanted to know if it helps to include the car in front, and tested it on monza, monaco, silverstone and bahrain.',
          'i wrote the code that checks which laps are good enough to train on, and made track maps like this one. this was a team of four.',
        ],
        image: '/photos/f1-telemetry.webp',
        alt: "a map of the bahrain track, colored by the car's speed",
        tech: ['python', 'pytorch', 'streamlit'],
        link: { label: 'see the code', url: 'https://github.com/nmzheng/f1-analyzer' },
      },
      {
        title: 'robust credit allocation',
        slug: 'credit',
        caption: 'final project for 15.C57 at mit',
        story: [
          "a bank wants to raise some people's credit limits, but it doesn't know for sure who's going to pay it back.",
          'we predicted default risk for 30,000 real cardholders, then built an optimization model that holds up even when some of those predictions are wrong.',
          "in our worst-case test, the standard version went 40% over the bank's loss limit and ours stayed under it, for about 6% less expected profit. it only had to change 12 of 4,500 decisions.",
          'we did this in a team of three, december 2026.',
        ],
        tech: ['python', 'julia', 'gurobi'],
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
          'you know that one sauce from that one restaurant? you can post a bounty for it and other people try to figure out the recipe for points.',
          'i built the google login and sessions, the user profiles, and the page where you submit a recipe.',
          "i made it with a friend for web.lab, mit's web development class, in january 2026. it plays \"from the start\" by laufey when you open it, because of the name.",
        ],
        image: '/photos/from-the-source.webp',
        alt: 'the from the source website, with cards for recipes people are hunting for',
        focus: '50% 0%',
        tech: ['react', 'typescript', 'mongodb', 'express'],
        link: { label: 'see the code', url: 'https://github.com/weblab-class/from-the-source' },
      },
      {
        title: 'circuits',
        caption: 'a hearing aid & a race car',
        story: [
          'i have hearing loss, so a friend and i decided to try making our own hearing aid.',
          "it's basically an amplifier. sound goes in and comes out louder from the speaker in the front.",
        ],
        image: '/photos/hearing-aid.webp',
        alt: 'a breadboard full of wires next to a small speaker and two laptops',
        more: [
          {
            title: 'breadboards',
            caption: 'syracuse university, 2024',
            story: [
              'from a summer program i did in electrical engineering.',
            ],
            image: '/photos/circuits.webp',
            alt: 'a table covered in breadboards, chips and colored wires',
          },
          {
            title: 'race car',
            caption: '2nd place, mit racecar grand prix, 2025',
            story: [
              "our car drove itself around a whole ice rink (there wasn't any ice) and we got 2nd!",
            ],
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
    intro: "where i've worked so far",
    photos: [
      {
        title: 'euromonitor',
        caption: 'machine learning intern, vilnius, summer 2026',
        story: [
          "i worked on machine learning at euromonitor, a market research company in lithuania. i built 30+ models that sort products into categories, and they're now live on a client platform with over 40 million products.",
          'i trained and compared 9 transformer models for each product attribute and picked the best one. they averaged a 98% f0.5 score.',
          'i also worked on the labels the models learn from. better prompts and more of the rare and tricky examples took accuracy from 65% to over 90%. i built a tool for reviewing labels too, which was used on 300+ batches.',
        ],
        tech: ['python', 'transformers', 'mlflow', 'llms'],
        image: '/photos/euromonitor.webp',
        alt: 'nicole in the euromonitor international office, wearing a work badge',
        big: true,
        more: [
          {
            title: 'dinner',
            caption: 'company retreat',
            story: [
              'we all went on a retreat and there was so much food.',
            ],
            image: '/photos/company-dinner.webp',
            alt: 'a long wooden table covered in plates of food',
          },
        ],
      },
      {
        title: 'mit sloan',
        caption: 'research assistant, spring 2026',
        story: [
          "i built a pipeline that uses llms to turn 2,000+ scanned pages of state finance reports into data. it's for a faculty research paper covering all 50 states from 1948 to 1980.",
          'the reports changed from year to year, so i built a separate workflow for each one, which made the extraction 30% more accurate.',
          'i also added checks across 40+ variables that fixed thousands of misread digits.',
        ],
        image: '/photos/mit-sloan.webp',
        alt: 'the mit sloan school of management logo',
        tech: ['python', 'llms', 'data pipelines'],
        link: { label: 'see mit sloan', url: 'https://mitsloan.mit.edu' },
      },
      {
        title: 'mit political science',
        caption: 'research assistant, winter 2025-26',
        story: [
          'i looked at how 140 massachusetts towns were following a law that asks them to allow more housing near public transit. it affects 7,000+ homes.',
          'i put together 600+ zoning records from plans, meeting minutes and public comments, and built the data pipeline that cleans and checks them.',
          'then i built an interactive dashboard to compare the towns, and presented it.',
        ],
        image: '/photos/mit-political-science.webp',
        alt: 'the mit political science logo',
        tech: ['python', 'polars', 'dashboards'],
        link: { label: 'see mit political science', url: 'https://polisci.mit.edu' },
      },
    ],
  },
  {
    id: 'clubs',
    title: 'clubs & service',
    menu: 'clubs',
    intro: "clubs i'm in & other things i help with",
    photos: [
      {
        title: 'appdev',
        caption: 'director of marketing, webmaster',
        story: [
          "mit's software development club, where student teams build real products. octopi started here.",
          'i lead marketing and run the website. i added the archive of past projects, and i keep the team and product pages up to date.',
        ],
        tech: ['next.js', 'react', 'typescript', 'tailwind'],
        image: '/photos/appdev.webp',
        alt: 'the appdev website, which says cultivate skills, create impact',
        link: { label: 'see appdev', url: 'https://mitappdev.com' },
        code: 'https://github.com/appdev-at-mit/appdev-site',
      },
      {
        title: 'mit informatics tournament',
        slug: 'mitit',
        caption: 'director of internal events',
        story: [
          'we run a programming contest for high schoolers. i plan the events for our team.',
          "this is from when i joined exec! my name's on the slide.",
        ],
        image: '/photos/mitit-exec.webp',
        alt: 'eight students in front of a slide that says congrats to new exec',
        link: { label: 'see mitit', url: 'https://mitit.org' },
        more: [
          {
            caption: 'cake decorating',
            story: ['one of our team events.'],
            image: '/photos/informatics.webp',
            alt: 'a group of students behind a table of decorated cakes',
          },
        ],
      },
      {
        title: 'ux assistant',
        slug: 'ux',
        caption: "testing the mit libraries' new site",
        story: [
          "i work with the mit libraries' ux team on their new website. i do usability testing, review early designs, and give feedback on the layout and wording.",
          "i'm usually the one nitpicking the small details.",
        ],
        image: '/photos/mit-libraries.webp',
        alt: 'the new mit libraries homepage, with a big search box over an old map of boston',
        link: { label: 'see mit libraries', url: 'https://libraries.mit.edu' },
      },
      {
        title: 'teaching',
        caption: 'math tutor, now a ta at mit',
        story: [
          "i'm a teaching assistant for multivariable calculus at mit, and for an algorithms class in january.",
          'i was also a math tutor all 4 years of high school.',
        ],
        image: '/drawings/teaching.svg',
        alt: 'a drawing of a chalkboard with a curved surface on it',
        stickers: [{ name: 'great-dome', x: 86, y: 84, width: 30, turn: 6 }],
      },
      {
        title: 'latte lab',
        caption: 'coffee club',
        story: [
          "mit's coffee club. this is from one of our socials.",
        ],
        image: '/photos/latte-lab.webp',
        alt: 'a hand holding a latte with a heart poured in the foam',
        focus: '50% 62%',
        link: { label: 'see latte lab', url: 'https://lattelab.mit.edu' },
        more: [
          {
            caption: 'iced, with rose petals',
            story: [],
            image: '/photos/iced-lattes.webp',
            alt: 'three iced coffees topped with rose petals, next to small pink desserts',
          },
        ],
      },
      {
        title: 'weekends@mit',
        slug: 'weekends',
        caption: 'fruit bouquets',
        story: [
          'we do free events on friday & saturday nights. for this one we made bouquets out of fruit.',
        ],
        image: '/photos/weekends.webp',
        alt: 'metal bowls of strawberries, raspberries, blackberries, blueberries and melon',
      },
      {
        title: 'model un',
        caption: 'co-secretary-general, cnymun 2025',
        story: [
          'i froze the first time i had to speak at a conference, but i still got best new delegate.',
          'eleven conferences later i was helping run one and giving the opening speech. mun was a big part of high school for me and helped a lot with my confidence.',
        ],
        image: '/photos/model-un.webp',
        alt: 'nicole smiling behind a podium on a stage',
        link: { label: 'see cnymun', url: 'https://cnymun.org' },
      },
      {
        title: 'sciexcite',
        caption: 'co-ceo, science for kids',
        story: [
          'a student-run nonprofit that does hands-on science with kids.',
          'it stopped during covid and we brought it back, with 15+ volunteers and 150+ kids a year.',
        ],
        image: '/photos/sciexcite.webp',
        alt: 'a board of colorful magnet letters that spell sciexcite',
        more: [
          {
            caption: 'making slime',
            image: '/photos/slime.webp',
            alt: 'nicole and a kid in an orange hard hat holding up their hands at a table covered in slime',
          },
        ],
      },
    ],
  },
  {
    id: 'extras',
    title: 'extras',
    intro: 'everything else! mostly food, art, travel & people i love',
    photos: [
      {
        title: 'me',
        caption: 'by the charles, october 2026',
        story: [
          "hi, i'm nicole! i study cs & ai at mit.",
          'i like coding, mahjong, matcha, & getting the little details right.',
          "when i'm not doing school stuff i'm usually painting, trying new food, or at a museum.",
        ],
        image: '/photos/me.webp',
        alt: 'nicole in a brown puffer jacket by the charles river in fall',
        stickers: [{ name: 'silly-goose', x: 90, y: 14, width: 24, turn: 9 }],
        more: [
          {
            title: 'boston',
            caption: 'me + boston forever',
            story: [
              'october 2026',
            ],
            image: '/photos/boston.webp',
            alt: 'the boston skyline at golden hour, with a bus coming over the bridge',
          },
        ],
      },
      {
        title: 'family',
        caption: 'christmas eve, 2026',
        story: [
          'family is really important to me.',
        ],
        image: '/photos/family.webp',
        alt: 'nicole and two family members with their arms around each other',
        more: [
          {
            title: 'sushi',
            caption: 'me & my sister',
            story: [
              'we both really liked sushi.',
            ],
            image: '/photos/sushi-sisters.webp',
            alt: 'two little girls eating sushi with chopsticks',
          },
        ],
      },
      {
        title: 'art',
        caption: 'painting & drawing',
        story: [
          'i took ap art and i love to paint. this is one of those spikes that restaurants put their finished orders on.',
        ],
        image: '/photos/restaurant-stick.webp',
        alt: 'a painting of crumpled paper order tickets on a spike, on a dark blue table',
        tall: true,
        more: [
          {
            title: 'reflective peace',
            caption: 'me, painted by me',
            story: [],
            image: '/photos/reflective-peace.webp',
            alt: "nicole's painted self-portrait, half in shadow",
          },
          {
            title: 'mountains',
            caption: 'and some flowers',
            story: [],
            image: '/photos/mountains.webp',
            alt: 'a small painting of mountains above a field of wildflowers, next to a messy palette and two brushes',
          },
          {
            title: 'a pathway to the sky',
            caption: 'looking up in the city',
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
        ],
      },
      {
        title: 'art museums',
        slug: 'museums',
        caption: 'looking at the brushstrokes',
        story: [
          'i love going to art museums. i like getting up close to see the brushstrokes and how people made the paintings.',
        ],
        image: '/photos/looking-at-art.webp',
        alt: 'nicole from behind, looking up at paintings in gold frames',
        focus: '50% 78%',
        more: [
          {
            caption: 'garden paintings',
            image: '/photos/museum.webp',
            alt: 'paintings of gardens in gold frames on a dark gallery wall',
          },
        ],
      },
      {
        title: 'food',
        caption: 'i like trying new things',
        story: [
          'i love sushi.',
        ],
        image: '/photos/sushi.webp',
        alt: 'a wooden board covered in sushi',
        focus: '50% 55%',
        more: [
          {
            title: 'crepe',
            caption: 'a winter market, 2026',
            story: [],
            image: '/photos/crepe.webp',
            alt: 'nicole holding a folded crepe at an outdoor market',
          },
          {
            title: 'steamed buns',
            caption: '2023',
            story: ['i love dim sum!'],
            image: '/photos/buns.webp',
            alt: 'a big steamer full of buns on the stove',
          },
          {
            title: 'baking',
            caption: '2016',
            story: [
              'me & my cakes.',
            ],
            image: '/photos/baking.webp',
            alt: 'nicole as a kid, holding two small decorated cakes',
          },
        ],
      },
      {
        title: 'travel',
        caption: 'vilnius, milan, paris, london & more',
        story: [
          'i lived in vilnius for the summer of 2026 and got to travel around a bit. this is the old town from above.',
        ],
        image: '/photos/vilnius.webp',
        alt: 'red roofs and church towers in vilnius under a cloudy blue sky',
        big: true,
        stickers: [{ name: 'have-a-nice-day', x: 68, y: 91, width: 48, turn: -4 }],
        more: [
          {
            title: 'pink soup fest',
            caption: 'vilnius, lithuania',
            story: [
              "there's a whole festival for šaltibarščiai, which is a cold pink beet soup. people dress up for it.",
            ],
            image: '/photos/pink-soup.webp',
            alt: 'nicole and friends posing with two people dressed as kefir bottles',
          },
          {
            title: 'riga',
            caption: 'latvia',
            story: [
              'the old town in riga.',
            ],
            image: '/photos/riga.webp',
            alt: 'old buildings and a green church spire in riga',
          },
          {
            title: 'krakow',
            caption: 'poland',
            story: ["this is a zapiekanka. it's kind of like pizza on a baguette."],
            image: '/photos/krakow.webp',
            alt: 'a hand holding a long toasted open sandwich covered in cheese, ketchup and chives',
          },
          {
            title: 'milan',
            caption: 'italy',
            story: [
              "the galleria vittorio emanuele ii. it's basically a really fancy mall.",
            ],
            image: '/photos/milan.webp',
            alt: 'nicole posing on the mosaic floor of a grand arcade with a glass roof',
          },
          {
            title: 'florence',
            caption: 'italy',
            story: [
              'fourth of july in florence.',
            ],
            image: '/photos/italy.webp',
            alt: 'nicole walking across an old stone courtyard',
          },
          {
            title: 'paris',
            caption: 'france',
            story: [
              'the eiffel tower at night.',
            ],
            image: '/photos/paris.webp',
            alt: 'the eiffel tower lit up at night',
          },
          {
            title: 'london',
            caption: 'england',
            story: [
              'big ben at sunset.',
            ],
            image: '/photos/london.webp',
            alt: 'big ben in golden evening light',
          },
        ],
      },
      {
        title: 'games',
        caption: 'mahjong, poker, sudoku, wordle',
        story: [
          'i love playing mahjong with friends. i also like poker, sudoku & wordle.',
        ],
        image: '/photos/mahjong.webp',
        alt: 'a table of mahjong tiles in the middle of a game',
        stickers: [{ name: 'mahjong', x: 78, y: 82, width: 42, turn: 8 }],
      },
      {
        title: 'music',
        caption: 'song recs welcome',
        story: [
          'frank ocean, the marías, don toliver, sza, tame impala, a$ap rocky, pinkpantheress, central cee, the neighbourhood, clairo, lana del rey, the weeknd, dave, cigarettes after sex and kid cudi.',
          "send me recs! my email's at the top.",
        ],
        image: '/photos/music-pile.webp',
        alt: 'a stack of album covers',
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
