/**
 * Everything written on the site lives here.
 *
 * To add a real photo: put it in public/photos/ and set `image: '/photos/name.jpg'`.
 * Photos without an image show a drawn placeholder.
 * Sections run left to right, in the order they are listed here.
 */

export type Sticker = {
  /** File name in public/stickers/, without .png. */
  name: string;
  /** Where its middle starts on the photo: 0, 0 is the top left corner and 100, 100 the bottom right. */
  x: number;
  y: number;
  /** Width, as a percentage of the photo's width. */
  width: number;
  /** Degrees turned clockwise. */
  turn: number;
  /** Said by the sticker the first time someone visits. Only one sticker can have this. */
  note?: string;
};

/** Another photo in the same pile. Only what is different from the first one is needed. */
export type Page = {
  title?: string;
  caption: string;
  story?: string[];
  image: string;
  alt: string;
};

export type Photo = {
  title: string;
  /** The end of its link (#projects/octopi). Made from the title if left out. */
  slug?: string;
  /** One short line under the photo. */
  caption: string;
  /** Paragraphs shown when the photo is opened. */
  story: string[];
  image?: string;
  /** Describes the image for people who can't see it. */
  alt?: string;
  /** What it was built with, most important first. The roll shows as many as fit next to the title. */
  tech?: string[];
  link?: { label: string; url: string };
  /** Where its code is, if anyone can see it. Shown after the link. */
  code?: string;
  /** Which part to keep where the photo is cropped, e.g. '50% 80%' for lower down. */
  focus?: string;
  /** Big photos take the full height of the roll. */
  big?: boolean;
  /** Like big, for upright photos. */
  tall?: boolean;
  /** Tiny, for things that matter less. */
  small?: boolean;
  /** More photos under this one, to flip through once it is open. */
  more?: Page[];
  /** Stuck on the photo to begin with. Visitors can drag them anywhere. */
  stickers?: Sticker[];
};

export type Section = {
  id: string;
  title: string;
  /** A shorter title for the menu, which has little room on phones. */
  menu?: string;
  intro: string;
  photos: Photo[];
};

export const site = {
  title: "hey, i'm nicole",
  intro:
    "a software engineer studying cs & ai @ mit. welcome to my camera roll!",
  /** The button that opens the camera. */
  openLabel: "flip thru my life",
  /** The button that lets visitors take a photo of themselves. */
  tryLabel: "take a pic",
  /** The way on to the roll after a visitor has taken a photo. */
  afterPhotoLabel: "flip thru my camera roll",
  /** Said once, at the very start of the roll. */
  welcome:
    "some of my favorite memories so far. click any photo to learn more & drag the stickers around to your liking!",
  /** Said at the very end of the roll, with your email and linkedin after it. */
  end: "more memories in the making...",
  reachOut: "let's work together!",
  /** The photo of you on the camera's screen, e.g. '/photos/nicole.jpg'. Wide photos fit best. */
  portrait: "/photos/nicole.jpg" as string | null,
  /**
   * Shown at the top of every screen. Visitors don't see the ones that are
   * still null; `npm run dev` shows them in [brackets].
   */
  links: [
    { label: "github", url: "https://github.com/nmzheng" },
    { label: "linkedin", url: "https://www.linkedin.com/in/nicolemzheng/" },
    { label: "resume", url: null }, // '/resume.pdf', with the file in public/
    { label: "email", url: "mailto:nicolemzheng@gmail.com" },
  ] as { label: string; url: string | null }[],
};

export const sections: Section[] = [
  {
    id: "projects",
    title: "projects",
    intro: "things i've built",
    photos: [
      {
        title: "octopi",
        caption: "every mit assignment in one place",
        story: [
          "mit classes post their assignments on so many different platforms that it's hard to keep track. octopi pulls them all into one list, so you can see what's due and what still needs to get done.",
          "i work on the front end in a team of three. i've built bulk updates for marking assignments done, deadline extensions, assignment editing, and the color themes.",
        ],
        tech: ["react", "javascript", "cloudflare workers"],
        image: "/photos/octopi-logo.webp",
        alt: "the octopi logo, a smiling purple octopus sitting on a pi sign",
        link: { label: "try it out!", url: "https://octopi.mit.edu" },
        big: true,
        stickers: [
          {
            name: "computer-6101",
            x: 89,
            y: 86,
            width: 19,
            turn: 7,
            note: "these are the same stickers on my laptop!",
          },
        ],
        more: [
          {
            caption: "what it looks like when you sign in",
            image: "/photos/octopi.webp",
            alt: "the octopi website, with classes on the left and a list of assignments sorted by due date",
          },
        ],
      },
      {
        title: "commonwatt",
        caption: "saving power on hot days",
        story: [
          "on hot days, everyone turns on their ac and the power grid struggles to keep up. commonwatt picks which buildings to ask to use less, pays them if they say yes, and avoids asking the same neighborhoods every time.",
          "i built the ai agents. one drafts a plan, and a second one checks it and sends it back if something's off. they use 11 tools that cite their sources, and a person approves every plan before it goes out.",
          "i also built the interactive map of 2,289 boston buildings. we made this in a team of three at a hackathon in october 2026.",
        ],
        image: "/photos/commonwatt.webp",
        alt: "the commonwatt website, which says keep the grid up without leaning on the same neighborhoods twice",
        tech: [
          "python",
          "react",
          "aws bedrock",
          "mcp",
          "typescript",
          "fastapi",
          "maplibre",
        ],
        link: { label: "see commonwatt", url: "https://commonwatt.vercel.app" },
        code: "https://github.com/sbanerjee4/commonwatt",
        more: [
          {
            caption: "the team",
            image: "/photos/commonwatt-team.webp",
            alt: "three teammates standing with a purple ghost banner at the hackathon",
          },
        ],
      },
      {
        title: "baton",
        caption: "for when hospital shifts change",
        story: [
          "when a hospital shift ends, someone has to pass on everything they know about each patient. baton writes a first draft of that and points out anything that's missing or doesn't match up.",
          "i built the pipeline that reads clinical notes with an llm and turns them into structured data. it checks the output with rules, links every fact back to its source, and is tested on cases written to break it.",
          "i also built the patient page in react. we made this in a team of four at hackmit in september 2026.",
        ],
        image: "/photos/baton.webp",
        alt: "the baton logo, a drawing of one hand passing a blue baton to another",
        tech: ["python", "react", "openai api", "fastapi", "mongodb"],
        link: { label: "try the demo", url: "https://batoncom.vercel.app" },
        code: "https://github.com/batonmit/baton",
        more: [
          {
            caption: "the site (the patients are fake)",
            image: "/photos/baton-site.webp",
            alt: "the baton website, with a list of patients and what still needs attention for each one",
          },
        ],
      },
      {
        title: "f1 telemetry",
        caption: "predicting the next two seconds of a race",
        story: [
          "a neural network that uses the last 10 seconds of a driver's data to predict the next 2.",
          "we wanted to know if it helps to include the car in front, and tested it on monza, monaco, silverstone and bahrain.",
          "i wrote the code that checks which laps are good enough to train on, and made track maps like this one. this was a team of four.",
        ],
        image: "/photos/f1-telemetry.webp",
        alt: "a map of the bahrain track, colored by the car's speed",
        stickers: [{ name: "banana", x: 89, y: 82, width: 24, turn: 8 }],
        tech: ["python", "pytorch", "streamlit"],
        link: {
          label: "see the code",
          url: "https://github.com/nmzheng/f1-analyzer",
        },
      },
      {
        title: "robust credit allocation",
        slug: "credit",
        caption: "final project for 15.C57 at mit",
        story: [
          "a bank wants to raise some people's credit limits, but it doesn't know for sure who's going to pay it back.",
          "we predicted default risk for 30,000 real cardholders, then built an optimization model that holds up even when some of those predictions are wrong.",
          "in our worst-case test, the standard version went 40% over the bank's loss limit and ours stayed under it, for about 6% less expected profit. it only had to change 12 of 4,500 decisions.",
          "we did this in a team of three, december 2026.",
        ],
        tech: ["python", "julia", "gurobi"],
        image: "/photos/credit-problem.webp",
        alt: "a slide showing what happens when a bank raises a limit: the cardholder repays and it earns interest, or defaults and it loses the money",
        more: [
          {
            caption: "how it turned out",
            image: "/photos/credit-results.webp",
            alt: "a slide of bar charts comparing the simple rule, the nominal plan and the robust plan. only the robust plan stays within the loss cap",
          },
        ],
      },
      {
        title: "from the source",
        caption: "bounties for secret restaurant recipes",
        story: [
          "from the source lets you post a bounty for a restaurant dish you love, and other people earn points for figuring out the recipe.",
          "i built the google login and sessions, the user profiles, and the page where you submit a recipe.",
          'i made it with a friend for web.lab, mit\'s web development class, in january 2026. it plays "from the start" by laufey when you open it, because of the name.',
        ],
        image: "/photos/from-the-source.webp",
        alt: "the from the source website, with cards for recipes people are hunting for",
        focus: "50% 0%",
        tech: ["react", "typescript", "mongodb", "express"],
        link: {
          label: "see the code",
          url: "https://github.com/weblab-class/from-the-source",
        },
      },
      {
        title: "circuits",
        caption: "a hearing aid & a race car",
        story: [
          "i have hearing loss, so a friend and i built our own hearing aid.",
          "it works as an amplifier, so sound goes in and comes out louder through the speaker in the front.",
        ],
        image: "/photos/hearing-aid.webp",
        alt: "a breadboard full of wires next to a small speaker and two laptops",
        stickers: [{ name: "eecs-alliance", x: 80, y: 90, width: 42, turn: -4 }],
        more: [
          {
            title: "breadboards",
            caption: "syracuse university, 2024",
            story: ["from a summer program i did in electrical engineering."],
            image: "/photos/circuits.webp",
            alt: "a table covered in breadboards, chips and colored wires",
          },
          {
            title: "race car",
            caption: "2nd place, mit racecar grand prix, 2025",
            story: [
              "our car drove itself around a track in an empty ice rink and placed 2nd.",
            ],
            image: "/photos/race-car.webp",
            alt: "a small robot car on an indoor track with cardboard walls",
          },
        ],
      },
    ],
  },
  {
    id: "experiences",
    title: "experiences",
    intro: "where i've worked so far",
    photos: [
      {
        title: "euromonitor international",
        slug: "euromonitor",
        caption: "machine learning intern, vilnius, summer 2026",
        story: [
          "i worked on machine learning at euromonitor, a market research company in lithuania. i built 30+ models that sort products into categories, and they're now live on a client platform with over 40 million products.",
          "i trained and compared 9 transformer models for each product attribute and picked the best one. they averaged a 98% f0.5 score.",
          "i also worked on the labels the models learn from. better prompts and more of the rare and tricky examples took accuracy from 65% to over 90%. i built a tool for reviewing labels too, which was used on 300+ batches.",
        ],
        tech: ["python", "transformers", "mlflow", "llms"],
        link: { label: "see euromonitor", url: "https://www.euromonitor.com" },
        image: "/photos/euromonitor.webp",
        alt: "nicole in the euromonitor international office, wearing a work badge",
        stickers: [{ name: "make-yourself-proud", x: 90, y: 86, width: 19, turn: 5 }],
        big: true,
        more: [
          {
            title: "dinner",
            caption: "company retreat",
            story: ["dinner with everyone from work."],
            image: "/photos/company-dinner.webp",
            alt: "a long wooden table covered in plates of food",
          },
        ],
      },
      {
        title: "mit sloan",
        caption: "research assistant, spring 2026",
        story: [
          "i built a pipeline that uses llms to turn 2,000+ scanned pages of state finance reports into data. it's for a faculty research paper covering all 50 states from 1948 to 1980.",
          "the reports changed from year to year, so i built a separate workflow for each one, which made the extraction 30% more accurate.",
          "i also added checks across 40+ variables that fixed thousands of misread digits.",
        ],
        image: "/photos/mit-sloan.webp",
        alt: "the mit sloan school of management logo",
        tech: ["python", "llms", "data pipelines"],
      },
      {
        title: "mit political science",
        caption: "research assistant, winter 2025-26",
        story: [
          "i analyzed how 140 massachusetts towns were following a law that asks them to allow more housing near public transit. it affects 7,000+ homes.",
          "i compiled 600+ zoning records from plans, meeting minutes and public comments, and built the data pipeline that cleans and checks them.",
          "then i built an interactive dashboard to compare the towns, and presented it.",
        ],
        image: "/photos/mit-political-science.webp",
        alt: "the mit political science logo",
        tech: ["python", "polars", "dashboards"],
      },
    ],
  },
  {
    id: "clubs",
    title: "clubs & service",
    menu: "clubs",
    intro: "clubs i'm in & other things i help with",
    photos: [
      {
        title: "appdev",
        caption: "director of marketing, webmaster",
        story: [
          "appdev is mit's software development club, a space for students to get together and learn how to create projects.",
          "i lead marketing and run the website. i added the archive of past projects, and i keep the team and product pages up to date.",
        ],
        tech: ["next.js", "react", "typescript", "tailwind"],
        image: "/photos/appdev.webp",
        alt: "the appdev website, which says cultivate skills, create impact",
        link: { label: "see appdev", url: "https://mitappdev.com" },
        code: "https://github.com/appdev-at-mit/appdev-site",
      },
      {
        title: "mit informatics tournament",
        slug: "mitit",
        caption: "director of internal events",
        story: [
          "we run a programming contest for high school and college students. i plan the socials and events for our team.",
          "i also did competitive programming in high school and placed 2nd in the advanced division at lockheed martin's codequest.",
        ],
        image: "/photos/mitit-exec.webp",
        alt: "eight students in front of a slide that says congrats to new exec",
        stickers: [{ name: "great-dome", x: 9, y: 9, width: 26, turn: -6 }],
        link: { label: "see mitit", url: "https://mitit.org" },
        more: [
          {
            caption: "cake decorating",
            story: [
              "results from a team social i planned for the club's third birthday! although we're new, we've had over 10,000 contestants from more than 90 countries.",
            ],
            image: "/photos/mitit-cakes.webp",
            alt: "four cakes in a row, decorated with bright icing, sprinkles and crushed cookies",
          },
        ],
      },
      {
        title: "mit libraries",
        slug: "ux",
        caption: "digital product experience analyst",
        story: [
          "i work with the mit libraries' ux team on their new website. ahead of the launch, i completed a 12-task mobile usability test that flagged low-contrast text and unclear labels. i also review design mockups and propose features, like topic filters to help people find the right expert faster.",
        ],
        image: "/photos/mit-libraries.webp",
        alt: "the new mit libraries homepage, with a big search box over an old map of boston",
        link: { label: "see mit libraries", url: "https://libraries.mit.edu" },
      },
      {
        title: "teaching",
        caption: "math ta & tutor",
        story: [
          "i'm a teaching assistant for multivariable calculus at mit, and for an algorithms class in january 2027.",
          "i was also a math tutor all four years of high school, and one of 15 students picked for my county's math team.",
        ],
        image: "/drawings/teaching.svg",
        alt: "a drawing of a chalkboard with a curved surface on it",
      },
      {
        title: "latte lab",
        caption: "operations team",
        story: [
          "we bring the mit community together with coffee events. this is from one of our club socials, where we went cafe hopping!",
        ],
        image: "/photos/latte-lab.webp",
        alt: "a hand holding a latte with a heart poured in the foam",
        stickers: [{ name: "matcha-social-club", x: 13, y: 17, width: 25, turn: -8 }],
        focus: "50% 62%",
        link: { label: "see latte lab", url: "https://lattelab.mit.edu" },
        more: [
          {
            caption: "rose cardamom latte with mochi",
            story: ["this is from one of the first latte lab events i went to, during my freshman year."],
            image: "/photos/iced-lattes.webp",
            alt: "three iced coffees topped with rose petals, next to pink mochi",
          },
        ],
      },
      {
        title: "wellbeing lab",
        slug: "weekends",
        caption: "weekends@mit team",
        story: [
          "mental health awareness is really important to me, and the wellbeing lab gives students a space to focus on themselves and their happiness.",
          "weekends@mit hosts free events every friday night for students looking to spend time with friends and try something different. we've done bob ross painting, lego and game nights, bracelet making, and slime. pictured here is one of my favorites that i ran: making fruit flower bouquets.",
          "i love getting to create these little moments and bring smiles to people's faces :)",
        ],
        image: "/photos/weekends.webp",
        alt: "metal bowls of strawberries, raspberries, blackberries, blueberries and melon",
        stickers: [{ name: "happiness-project", x: 86, y: 86, width: 32, turn: -6 }],
      },
      {
        title: "model united nations",
        caption: "co-secretary-general, cnymun 2025",
        story: [
          "cnymun is one of the largest student-run model un conferences in the country, bringing together around 1,000 high school students each year. as co-secretary-general, i led a 70-person staff, overseeing committees, chair and delegate training, and logistics for the two-day conference. together, we also raised over $12,000 for charity.",
          "the year before, i served as content director, training and managing eight chairs across four committees and reaching 300 delegates.",
          "model un helped me find my voice in public speaking. running cnymun gave me the chance to help other students find theirs.",
        ],
        image: "/photos/model-un.webp",
        alt: "nicole smiling behind a podium on a stage",
        link: { label: "see cnymun", url: "https://cnymun.org" },
      },
      {
        title: "sciexcite inc",
        caption: "co-ceo, science for kids",
        story: [
          "sciexcite is a student-led nonprofit that does hands-on science with kids, primarily in underserved areas.",
          "it stopped during covid, so i spent the summer before my junior year of high school bringing it back. as co-ceo, i managed a team of 15 volunteers, worked with over 20 community and school partners, and organized experiments for more than 150 kids each year.",
          "this is from when we made oobleck!",
        ],
        image: "/photos/slime.webp",
        alt: "nicole and a kid in an orange hard hat holding up their hands at a table covered in oobleck",
      },
    ],
  },
  {
    id: "extras",
    title: "extras",
    intro: "life outside of class & work",
    photos: [
      {
        title: "me & my camera",
        slug: "me",
        caption: "by the charles",
        story: [
          "hi, i'm nicole! i study cs & ai at mit, and i love getting the little details right.",
          "when i'm not coding, i'm usually painting, drinking matcha, trying new foods, or convincing my friends to play mahjong or poker with me.",
          "my goal for 2026 was to take more pictures. i like observing the world around me, and photography gives me a way to capture those observations and turn them into something tangible, almost like its own form of art. i bought a canon ixy 650 for this. it's also the camera you see at the front of this site.",
        ],
        image: "/photos/me.webp",
        alt: "nicole in a brown puffer jacket by the charles river in fall",
        stickers: [
          { name: "silly-goose", x: 90, y: 14, width: 24, turn: 9 },
          { name: "beaver", x: 13, y: 83, width: 31, turn: -5 },
        ],
        more: [
          {
            title: "boston",
            caption: "me + boston forever",
            story: ["this is the view from my dorm! i love this city so much."],
            image: "/photos/boston.webp",
            alt: "the boston skyline at golden hour, with a bus coming over the bridge",
          },
        ],
      },
      {
        title: "family",
        caption: "my favorite people",
        story: [
          "family is really important to me. they're my biggest supporters and toughest critics.",
        ],
        image: "/photos/family.webp",
        alt: "nicole and two family members with their arms around each other",
        more: [
          {
            title: "me & my sister",
            caption: "nibbling on sushi",
            story: [],
            image: "/photos/sushi-sisters.webp",
            alt: "two little girls eating sushi with chopsticks",
          },
        ],
      },
      {
        title: "art",
        caption: "painting & drawing",
        story: [
          "making and observing art are my favorite pastimes. flip to see a few pieces i've made recently.",
          "this one's an oil painting of the stick restaurants put completed orders on.",
        ],
        image: "/photos/restaurant-stick.webp",
        alt: "a painting of crumpled paper order tickets on a spike, on a dark blue table",
        tall: true,
        more: [
          {
            title: "reflective peace",
            caption: "a self-portrait, oil paint",
            story: [],
            image: "/photos/reflective-peace.webp",
            alt: "nicole's painted self-portrait, half in shadow",
          },
          {
            title: "on the horizon",
            caption: "a father's day gift, acrylic paint",
            story: [],
            image: "/photos/mountains.webp",
            alt: "a small painting of mountains above a field of wildflowers, next to a messy palette and two brushes",
          },
          {
            title: "a pathway to the sky",
            caption: "the vessel in nyc, colored pencil",
            story: [],
            image: "/photos/pathway-to-the-sky.webp",
            alt: "a colored pencil drawing looking straight up between tall buildings",
          },
          {
            title: "still life",
            caption: "an assortment of random things, charcoal",
            story: [],
            image: "/photos/charcoal.webp",
            alt: "a charcoal drawing of a baseball glove in front of a metal pot",
          },
        ],
      },
      {
        title: "art museums",
        slug: "museums",
        caption: "galleria dell'accademia, florence",
        story: [
          "i love going to art museums and getting up close to see the brushstrokes and hyperanalyze how each painting was made.",
        ],
        image: "/photos/looking-at-art.webp",
        alt: "nicole from behind, looking up at paintings in gold frames",
        stickers: [{ name: "firenze", x: 87, y: 80, width: 25, turn: -7 }],
        focus: "50% 78%",
        more: [
          {
            caption: "museum of fine arts, boston",
            image: "/photos/museum.webp",
            alt: "paintings of gardens in gold frames on a dark gallery wall",
          },
        ],
      },
      {
        title: "food",
        caption: "i like trying new things",
        story: ["sushi will forever be my favorite food, though."],
        image: "/photos/sushi.webp",
        alt: "a wooden board covered in sushi",
        stickers: [{ name: "ramen-cats", x: 88, y: 80, width: 25, turn: 7 }],
        focus: "50% 55%",
        more: [
          {
            title: "crepe",
            caption: "snowport winter market",
            story: [],
            image: "/photos/crepe.webp",
            alt: "nicole holding a folded crepe at an outdoor market",
          },
          {
            title: "steamed buns",
            caption: "for a school cultural food fair",
            story: [
              "my friend and i made them to teach people about chinese culture! they're called baozi (包子), fluffy steamed buns usually filled with pork or veggies.",
            ],
            image: "/photos/buns.webp",
            alt: "a big steamer full of buns on the stove",
          },
          {
            title: "baking",
            caption: "for someone special's birthday",
            story: [
              "i love baking and cooking for my loved ones. bringing a dish to life is rewarding, and being in the kitchen calms me.",
            ],
            image: "/photos/baking.webp",
            alt: "nicole as a kid, holding two small decorated cakes",
          },
        ],
      },
      {
        title: "travel",
        caption: "vilnius, milan, paris, london & more",
        story: [
          "i lived in vilnius, lithuania, for the summer of 2026 and traveled around europe while i was there. this is the old town from above.",
        ],
        image: "/photos/vilnius.webp",
        alt: "red roofs and church towers in vilnius under a cloudy blue sky",
        big: true,
        stickers: [
          { name: "have-a-nice-day", x: 68, y: 91, width: 48, turn: -4 },
        ],
        more: [
          {
            title: "pink soup fest",
            caption: "vilnius, lithuania",
            story: [
              "vilnius has an annual festival for šaltibarščiai, a cold pink beet soup that's a national symbol.",
              "it's made with kefir, so it's a little sour. i didn't like it at first, but it eventually grew on me.",
            ],
            image: "/photos/pink-soup.webp",
            alt: "nicole and friends posing with two people dressed as kefir bottles",
          },
          {
            title: "riga",
            caption: "latvia",
            story: [
              "the old town in riga, a few hours by bus from vilnius.",
            ],
            image: "/photos/riga.webp",
            alt: "old buildings and a green church spire in riga",
          },
          {
            title: "krakow",
            caption: "poland",
            story: [
              "zapiekanka, a polish street food. it's a long toasted baguette covered in cheese, ketchup, and chives.",
            ],
            image: "/photos/krakow.webp",
            alt: "a hand holding a long toasted open sandwich covered in cheese, ketchup and chives",
          },
          {
            title: "milan",
            caption: "italy",
            story: ["the galleria vittorio emanuele ii. isn't it so pretty?"],
            image: "/photos/milan.webp",
            alt: "nicole posing on the mosaic floor of a grand arcade with a glass roof",
          },
          {
            title: "florence",
            caption: "italy",
            story: [],
            image: "/photos/italy.webp",
            alt: "nicole walking across an old stone courtyard",
          },
          {
            title: "paris",
            caption: "france",
            story: [],
            image: "/photos/paris.webp",
            alt: "the eiffel tower lit up at night",
          },
          {
            title: "london",
            caption: "england",
            story: ["hey ben!"],
            image: "/photos/london.webp",
            alt: "big ben in golden evening light",
          },
        ],
      },
      {
        title: "games",
        caption: "mahjong, poker, sudoku, wordle & more",
        story: [
          "i love playing mahjong and poker with friends and family. you'll also often find me playing the nyt sudoku, wordle, and krillion!",
        ],
        image: "/photos/mahjong.webp",
        alt: "a table of mahjong tiles in the middle of a game",
        stickers: [{ name: "mahjong", x: 78, y: 82, width: 42, turn: 8 }],
      },
      {
        title: "music",
        caption: "song recs welcome",
        story: [
          "some of my favorite artists! nine times out of ten, i have my headphones on while i work, and the hamilton soundtrack is my ultimate lock-in music. i also love listening to podcasts while i walk or do chores.",
        ],
        image: "/photos/music-pile.webp",
        alt: "a stack of album covers",
      },
    ],
  },
];

/** Every photo in order, so an opened photo can step to the next one. */
export const allPhotos: Photo[] = sections.flatMap((s) => s.photos);

const slug = (photo: Photo) =>
  photo.slug ??
  photo.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type Place = { section: string; photo: number | null };

/** The address of a section, or of one story in it: #projects or #projects/octopi. */
export function hashFor({ section, photo }: Place) {
  return photo === null
    ? `#${section}`
    : `#${section}/${slug(allPhotos[photo])}`;
}

/** What an address points to, or null for the camera. An unknown story opens its section. */
export function placeFromHash(hash: string): Place | null {
  const [id, story] = hash.replace(/^#/, "").split("/");
  const section = sections.find((s) => s.id === id);
  if (!section) return null;
  const photo = story
    ? section.photos.find((p) => slug(p) === story)
    : undefined;
  return { section: id, photo: photo ? allPhotos.indexOf(photo) : null };
}

/** The section a photo belongs to. */
export function sectionOf(photo: number) {
  return sections.find((s) => s.photos.includes(allPhotos[photo]))!.id;
}
