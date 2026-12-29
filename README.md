# personal-web

nicole's website. a canon elph 360 floats on still water; click it and it flips around, and you go in through its screen to a camera roll that you pull sideways. built with vite, react, typescript and react-three-fiber.

## run it

```sh
npm install
npm run dev
```

## change what it says

all the text is in `src/content.ts`.

to add a photo, put it in `public/photos/` and set `image: '/photos/name.jpg'` on that entry. use jpg or webp (browsers can't all show heic), and remove location data first. `big` makes it taller, `tall` is for upright photos, and `focus` picks which part shows when it's cropped. `small` makes it tiny. `tech` lists what a project was built with. entries without a photo show drawn rings.

to put several photos in one pile, list the others under `more`. each needs an `image`, `alt` and `caption`, and can have its own `title` and `story`.

`link` is where a project's link goes, and `code` adds a "see the code" link next to it. only use `code` if the repo is public.

the drawing for teaching is in `public/drawings/`.

original photos go in `images/`, which git ignores, so they never go online.

the photo on the camera's screen is `portrait`, near the top of the file.

`links` are the resume, github, linkedin and email at the top of every screen. put the resume pdf in `public/` and use `/resume.pdf`. visitors don't see a link until it's filled in.

every story has its own link, like `#projects/octopi`, made from its title. renaming a story changes its link, unless you give it a `slug`.

stickers are in `public/stickers/`. each photo lists which ones start on it and where.

## link previews

when the site's link is pasted somewhere, it shows `public/preview.jpg` and the intro from `src/content.ts`. the picture has the intro on it too, so retake it if the intro changes. vercel and netlify fill in the site's address by themselves. anywhere else, build with `SITE_URL=https://the-address`.

## where things are

- `src/camera/`: the camera model, built in code from the photos in `references/`
- `src/scene/`: the opening scene, the flip into the screen, and the water. if someone's computer has 3d turned off, they see `public/camera.webp` instead
- `src/booth/`: "try the camera", where visitors take a photo of themselves on the camera's own display. it never leaves their device
- `src/roll/`: the camera roll, the opened photo and the stickers
- `src/index.css`: colours, type and layout

## working on it together

`main` is the latest finished version. work on your own branch, open a pull request into `main`, and run `git pull --no-rebase origin main` before starting something new.

## use a .glb model instead

put the file in `public/models/` and set `MODEL_URL` in `src/config.ts`. it is centred and sized to fit, but its screen won't light up, and the zoom still aims at where the code-built camera's screen is.
