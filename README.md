# nicole's camera roll

my personal website, at **[nicolemzheng.com](https://nicolemzheng.com)**.

[![a silver canon camera floating on water, next to the words "hey, i'm nicole"](public/preview.jpg)](https://nicolemzheng.com)

it opens on a 3d version of my camera, a canon ixy 650, floating on still water. you can spin it around, or click it to go in through its screen. inside is a camera roll of my projects, experiences, clubs and a few things about me.

## things to try

- drag the camera around and watch the strap swing
- click any photo in the roll to read the story behind it
- pick up a sticker and throw it
- press "take a pic" to take a photo of yourself on the camera's screen. it stays on your device

## how it works

- **the camera** isn't a downloaded 3d model. it's built in code out of simple shapes, measured from photos of the real one. the small printed details, like the buttons and the lens text, are drawn in code too.
- **the strap** is a small physics simulation, so it swings when you turn the camera and bumps into the body instead of going through it.
- **the water** is a shader. clicking the camera sends out a ripple.
- **the stickers** hang from wherever you grab them, and slide and bounce off the edges when you throw them.
- **your photo** gets an old digital camera look, with a soft glow, some grain and an orange date in the corner.
- **if 3d doesn't work** in your browser, you get a picture of the camera instead, and the rest of the site works the same. it also cuts down on movement if your device is set to reduce motion.

## built with

react, typescript, three.js (through react-three-fiber) and vite. it's hosted on vercel.

## run it yourself

you'll need [node](https://nodejs.org).

```sh
npm install
npm run dev
```

## where things are

| folder | what's in it |
|---|---|
| `src/camera/` | the 3d camera and its strap |
| `src/scene/` | the opening scene, the water, and the zoom into the screen |
| `src/roll/` | the camera roll, the stories and the stickers |
| `src/booth/` | "take a pic" |
| `src/content.ts` | all the writing on the site |

my notes on updating the site are in [NOTES.md](NOTES.md).

## thank you

to [miranda zheng](https://github.com/mirmirmirr), who helped build the 3d camera and made the strap swing and fall with gravity!

## say hi

i'm nicole, a software engineer studying cs & ai at mit. you can find me on [linkedin](https://www.linkedin.com/in/nicolemzheng/) or email me at [nicolemzheng@gmail.com](mailto:nicolemzheng@gmail.com).
