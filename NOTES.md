# notes

how to update the site.

## put it live

vercel puts whatever is pushed to `main` on the site, usually within a couple of minutes.

```sh
git add src public
git commit -m "what changed"
git push
```

## change what it says

all the text is in `src/content.ts`.

to add a photo, put it in `public/photos/` and set `image: '/photos/name.jpg'` on that entry. use jpg or webp (browsers can't all show heic), and remove location data first. `big` makes it taller, `tall` is for upright photos, and `focus` picks which part shows when it's cropped. `small` makes it tiny. `tech` lists what a project was built with. entries without a photo show drawn rings.

to put several photos in one pile, list the others under `more`. each needs an `image`, `alt` and `caption`, and can have its own `title` and `story`.

`link` is where a project's link goes, and `code` adds a "see the code" link next to it. only use `code` if the repo is public.

the drawing for teaching is in `public/drawings/`.

original photos go in `images/`, which git ignores, so they never go online.

the photo on the camera's screen is `portrait`, near the top of the file.

`links` are the resume, github, linkedin and email at the top of every screen. the resume is `public/nicolezheng_resume.pdf`. to update it, replace that file and keep the name, and leave your phone number off, since anyone can open it.

every story has its own link, like `#projects/octopi`, made from its title. renaming a story changes its link, unless you give it a `slug`.

stickers are in `public/stickers/`. each photo lists which ones start on it and where.

## logo

the n in the browser tab is `public/favicon.svg`. it turns cream when the browser is in dark mode. `public/apple-touch-icon.png` is the one phones use on the home screen.

## google and link previews

`search` at the top of `src/content.ts` is what google shows, the name on the browser tab, and what people see when the site's link is pasted somewhere. the picture there is `public/preview.jpg`. it has the front page's intro on it, so retake it if the intro changes. vercel fills in the site's address by itself. anywhere else, build with `SITE_URL=https://the-address`.

## use a .glb model instead

put the file in `public/models/` and set `MODEL_URL` in `src/config.ts`. it is centered and sized to fit, but its screen won't light up, and the zoom still aims at where the code-built camera's screen is.
