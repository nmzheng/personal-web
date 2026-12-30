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
          "MIT classes post their assignments on so many different platforms that it's hard to keep track. Octopi pulls them all into one list, so you can see what's due and what still needs to get done.",
          "I work on the front end in a team of three. I've built bulk updates for marking assignments done, deadline extensions, assignment editing, and the color themes.",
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
          "On hot days, everyone turns on their AC and the power grid struggles to keep up. Commonwatt picks which buildings to ask to use less, pays them if they say yes, and avoids asking the same neighborhoods every time.",
          "I built the AI agents. One drafts a plan, and a second one checks it and sends it back if something's off. They use 11 tools that cite their sources, and a person approves every plan before it goes out.",
          "I also built the interactive map of 2,289 Boston buildings. We made this in a team of three at a hackathon in October 2026.",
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
          "When a hospital shift ends, someone has to pass on everything they know about each patient. Baton writes a first draft of that and points out anything that's missing or doesn't match up.",
          "I built the pipeline that reads clinical notes with an LLM and turns them into structured data. It checks the output with rules, links every fact back to its source, and is tested on cases written to break it.",
          "I also built the patient page in React. We made this in a team of four at HackMIT in September 2026.",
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
          "A neural network that uses the last 10 seconds of a driver's data to predict the next 2.",
          "We wanted to know if it helps to include the car in front, and tested it on Monza, Monaco, Silverstone and Bahrain.",
          "I wrote the code that checks which laps are good enough to train on, and made track maps like this one. This was a team of four.",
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
          "A bank wants to raise some people's credit limits, but it doesn't know for sure who's going to pay it back.",
          "We predicted default risk for 30,000 real cardholders, then built an optimization model that holds up even when some of those predictions are wrong.",
          "In our worst-case test, the standard version went 40% over the bank's loss limit and ours stayed under it, for about 6% less expected profit. It only had to change 12 of 4,500 decisions.",
          "We did this in a team of three, December 2026.",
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
          "From the Source lets you post a bounty for a restaurant dish you love, and other people earn points for figuring out the recipe.",
          "I built the Google login and sessions, the user profiles, and the page where you submit a recipe.",
          'I made it with a friend for web.lab, MIT\'s web development class, in January 2026. It plays "From the Start" by Laufey when you open it, because of the name.',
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
          "I have hearing loss, so a friend and I built our own hearing aid.",
          "It works as an amplifier, so sound goes in and comes out louder through the speaker in the front.",
        ],
        image: "/photos/hearing-aid.webp",
        alt: "a breadboard full of wires next to a small speaker and two laptops",
        stickers: [{ name: "eecs-alliance", x: 80, y: 90, width: 42, turn: -4 }],
        more: [
          {
            title: "breadboards",
            caption: "syracuse university, 2024",
            story: ["From a summer program I did in electrical engineering."],
            image: "/photos/circuits.webp",
            alt: "a table covered in breadboards, chips and colored wires",
          },
          {
            title: "race car",
            caption: "2nd place, mit racecar grand prix, 2025",
            story: [
              "Our car drove itself around a track in an empty ice rink and placed 2nd.",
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
          "Euromonitor is a global market research company based in London that works with brands like Unilever, LG and Shell. I joined the data science team in Vilnius, Lithuania as a machine learning intern.",
          "A major part of my work was improving how LLMs label products. Each product attribute was its own labeling task, so I tailored the prompts and examples to each one, especially for rare or easily confused categories. This raised average labeling accuracy from 65% to over 90%.",
          "I also built 30+ NLP classifiers, one for each attribute, that read a product's description and predict the right label, like whether a shampoo is hypoallergenic. For each one, I trained and compared nine transformer models and chose the best based on F0.5, a metric that puts more weight on precision. The selected models averaged 98% and are in production for Via, a client platform with over 40 million products.",
          "The LLM labels still had to be reviewed by hand, so I built a dashboard where reviewers can inspect predictions, correct labels, filter products, track batches and export the results. It has been used on 300+ batches.",
        ],
        tech: ["python", "sql", "pytorch", "transformers", "llms", "nlp", "mlflow"],
        link: { label: "see euromonitor", url: "https://www.euromonitor.com" },
        image: "/photos/euromonitor.webp",
        alt: "nicole in the euromonitor international office, wearing a work badge",
        stickers: [{ name: "make-yourself-proud", x: 90, y: 86, width: 19, turn: 5 }],
        big: true,
        more: [
          {
            title: "company retreat",
            caption: "in the lithuanian countryside",
            story: [
              "We all headed out of the city for a team retreat. This was the food spread, and I got to enjoy some traditional Lithuanian dishes.",
              "Over the summer, I got really close with everyone on the team. Two or three times a week, whenever we were all in the office, we'd have lunch together and talk about everything from weddings and gardening to politics and what life in Lithuania was like. I came in as an intern, but by the end of the summer, these were people I genuinely looked forward to seeing every day.",
              "Before leaving, I got everyone mugs as a little thank-you gift.",
            ],
            image: "/photos/company-dinner.webp",
            alt: "a long wooden table covered in plates of food",
          },
        ],
      },
      {
        title: "mit sloan",
        caption: "data science research assistant, spring 2026",
        story: [
          "I worked with Professor Kerry Siani on the data for a faculty research paper about state finances. It covers the revenue, spending, and debt of all 50 states from 1948 to 1980, and it started as 2,000+ scanned pages of old reports.",
          "I built a Python pipeline that uses LLMs to read the scans and turn them into structured data. The reports changed from year to year, so I made a separate workflow for each one and kept refining the prompts, which made the extraction 30% more accurate.",
          "Old scans are easy to misread, so the pipeline also cross-checks 40+ financial variables against each other. That corrected thousands of wrong digits. Then I matched up the categories across years, so the numbers can be compared over all three decades.",
        ],
        image: "/photos/mit-sloan.webp",
        alt: "the mit sloan school of management logo",
        tech: ["python", "llms", "ocr", "data pipelines"],
      },
      {
        title: "mit political science",
        caption: "data science research assistant, winter 2025-26",
        story: [
          "The MBTA Communities Act is a Massachusetts law that requires towns near public transit to allow more multifamily housing. I worked with Professor F. Daniel Hidalgo to analyze how 140 of those towns were following it, which affects 7,000+ homes.",
          "The details were spread across planning documents, meeting minutes and public comments. I collected 600+ zoning records from them and built a Polars pipeline that cleans and checks the data, so every town can be compared on the same 15 zoning parameters.",
          "I turned the results into an interactive dashboard that shows each town's compliance, housing capacity and development, and presented it.",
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
          "AppDev is MIT's software development club, a space for students to get together and learn how to create projects.",
          "I lead marketing and run the website. I added the archive of past projects, and I keep the team and product pages up to date.",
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
          "We run a programming contest for high school and college students. I plan the socials and events for our team.",
          "I also did competitive programming in high school and placed 2nd in the advanced division at Lockheed Martin's CodeQuest.",
        ],
        image: "/photos/mitit-exec.webp",
        alt: "eight students in front of a slide that says congrats to new exec",
        stickers: [{ name: "great-dome", x: 9, y: 9, width: 26, turn: -6 }],
        link: { label: "see mitit", url: "https://mitit.org" },
        more: [
          {
            caption: "cake decorating",
            story: [
              "Results from a team social I planned for the club's third birthday! Although we're new, we've had over 10,000 contestants from more than 90 countries.",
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
          "I work with the MIT Libraries' UX team on their new website. Ahead of the launch, I completed a 12-task mobile usability test that flagged low-contrast text and unclear labels. I also review design mockups and propose features, like topic filters to help people find the right expert faster.",
        ],
        image: "/photos/mit-libraries.webp",
        alt: "the new mit libraries homepage, with a big search box over an old map of boston",
        link: { label: "see mit libraries", url: "https://libraries.mit.edu" },
      },
      {
        title: "teaching",
        caption: "math ta & tutor",
        story: [
          "I'm a teaching assistant for multivariable calculus at MIT, and for an algorithms class in January 2027.",
          "I was also a math tutor all four years of high school, and one of 15 students picked for my county's math team.",
        ],
        image: "/drawings/teaching.svg",
        alt: "a drawing of a chalkboard with a curved surface on it",
      },
      {
        title: "latte lab",
        caption: "operations team",
        story: [
          "We bring the MIT community together with coffee events. This is from one of our club socials, where we went cafe hopping!",
        ],
        image: "/photos/latte-lab.webp",
        alt: "a hand holding a latte with a heart poured in the foam",
        stickers: [{ name: "matcha-social-club", x: 13, y: 17, width: 25, turn: -8 }],
        focus: "50% 62%",
        link: { label: "see latte lab", url: "https://lattelab.mit.edu" },
        more: [
          {
            caption: "rose cardamom latte with mochi",
            story: ["This is from one of the first Latte Lab events I went to, during my freshman year."],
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
          "Mental health awareness is really important to me, and the Wellbeing Lab gives students a space to focus on themselves and their happiness.",
          "Weekends@MIT hosts free events every Friday night for students looking to spend time with friends and try something different. We've done Bob Ross painting, Lego and game nights, bracelet making, and slime. Pictured here is one of my favorites that I ran: making fruit flower bouquets.",
          "I love getting to create these little moments and bring smiles to people's faces :)",
        ],
        image: "/photos/weekends.webp",
        alt: "metal bowls of strawberries, raspberries, blackberries, blueberries and melon",
        stickers: [{ name: "happiness-project", x: 86, y: 86, width: 32, turn: -6 }],
      },
      {
        title: "model united nations",
        caption: "co-secretary-general, cnymun 2025",
        story: [
          "CNYMUN is one of the largest student-run Model UN conferences in the country, bringing together around 1,000 high school students each year. As co-secretary-general, I led a 70-person staff, overseeing committees, chair and delegate training, and logistics for the two-day conference. Together, we also raised over $12,000 for charity.",
          "The year before, I served as content director, training and managing eight chairs across four committees and reaching 300 delegates.",
          "Model UN helped me find my voice in public speaking. Running CNYMUN gave me the chance to help other students find theirs.",
        ],
        image: "/photos/model-un.webp",
        alt: "nicole smiling behind a podium on a stage",
        link: { label: "see cnymun", url: "https://cnymun.org" },
      },
      {
        title: "sciexcite inc",
        caption: "co-ceo, science for kids",
        story: [
          "SciExcite is a student-led nonprofit that does hands-on science with kids, primarily in underserved areas.",
          "It stopped during COVID, so I spent the summer before my junior year of high school bringing it back. As co-CEO, I managed a team of 15 volunteers, worked with over 20 community and school partners, and organized experiments for more than 150 kids each year.",
          "This is from when we made oobleck!",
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
          "Hi, I'm Nicole! I study CS & AI at MIT, and I love getting the little details right.",
          "When I'm not coding, I'm usually painting, drinking matcha, trying new foods, or convincing my friends to play mahjong or poker with me.",
          "My goal for 2026 was to take more pictures. I like observing the world around me, and photography gives me a way to capture those observations and turn them into something tangible, almost like its own form of art. I bought a Canon IXY 650 for this. It's also the camera you see at the front of this site.",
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
            story: ["This is the view from my dorm! I love this city so much."],
            image: "/photos/boston.webp",
            alt: "the boston skyline at golden hour, with a bus coming over the bridge",
          },
        ],
      },
      {
        title: "family",
        caption: "my favorite people",
        story: [
          "Family is really important to me. They're my biggest supporters and toughest critics.",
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
          "Making and observing art are my favorite pastimes. Flip to see a few pieces I've made recently.",
          "This one's an oil painting of the stick restaurants put completed orders on.",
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
          "I love going to art museums and getting up close to see the brushstrokes and hyperanalyze how each painting was made.",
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
        story: ["Sushi will forever be my favorite food, though."],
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
              "My friend and I made them to teach people about Chinese culture! They're called baozi (包子), fluffy steamed buns usually filled with pork or veggies.",
            ],
            image: "/photos/buns.webp",
            alt: "a big steamer full of buns on the stove",
          },
          {
            title: "baking",
            caption: "for someone special's birthday",
            story: [
              "I love baking and cooking for my loved ones. Bringing a dish to life is rewarding, and being in the kitchen calms me.",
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
          "I lived in Vilnius, Lithuania, for the summer of 2026 and traveled around Europe while I was there. This is the old town from above.",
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
              "Vilnius has an annual festival for šaltibarščiai, a cold pink beet soup that's a national symbol.",
              "It's made with kefir, so it's a little sour. I didn't like it at first, but it eventually grew on me.",
            ],
            image: "/photos/pink-soup.webp",
            alt: "nicole and friends posing with two people dressed as kefir bottles",
          },
          {
            title: "riga",
            caption: "latvia",
            story: [
              "The old town in Riga, a few hours by bus from Vilnius.",
            ],
            image: "/photos/riga.webp",
            alt: "old buildings and a green church spire in riga",
          },
          {
            title: "krakow",
            caption: "poland",
            story: [
              "Zapiekanka, a Polish street food. It's a long toasted baguette covered in cheese, ketchup, and chives.",
            ],
            image: "/photos/krakow.webp",
            alt: "a hand holding a long toasted open sandwich covered in cheese, ketchup and chives",
          },
          {
            title: "milan",
            caption: "italy",
            story: ["The Galleria Vittorio Emanuele II. Isn't it so pretty?"],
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
            story: ["Hey Ben!"],
            image: "/photos/london.webp",
            alt: "big ben in golden evening light",
          },
        ],
      },
      {
        title: "games",
        caption: "mahjong, poker, sudoku, wordle & more",
        story: [
          "I love playing mahjong and poker with friends and family. You'll also often find me playing the NYT Sudoku, Wordle, and Krillion!",
        ],
        image: "/photos/mahjong.webp",
        alt: "a table of mahjong tiles in the middle of a game",
        stickers: [{ name: "mahjong", x: 78, y: 82, width: 42, turn: 8 }],
      },
      {
        title: "music",
        caption: "song recs welcome",
        story: [
          "Some of my favorite artists! Nine times out of ten, I have my headphones on while I work, and the Hamilton soundtrack is my ultimate lock-in music. I also love listening to podcasts while I walk or do chores.",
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
