# personal-web

Nicole's website. A Canon ELPH 360 floats on still water; click it and it flips around, and you go in through its screen to a camera roll that you pull sideways. Built with Vite, React, TypeScript and react-three-fiber.

## Run it

```sh
npm install
npm run dev
```

## Change what it says

All the text is in `src/content.ts`. Anything in [square brackets] still needs writing.

To add a photo, put it in `public/photos/` and set `image: '/photos/name.jpg'` on that entry. Use JPG or WebP (browsers can't all show HEIC), and remove location data first.

## Where things are

- `src/camera/`: the camera model, built in code from the photos in `references/`
- `src/scene/`: the opening scene, the flip into the screen, and the water
- `src/roll/`: the camera roll and the opened photo
- `src/index.css`: colours, type and layout

## Use a .glb model instead

Put the file in `public/models/` and set `MODEL_URL` in `src/config.ts`. It is centred and sized to fit, but its screen won't light up, and the zoom still aims at where the code-built camera's screen is.
