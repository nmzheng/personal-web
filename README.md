# personal-web

A page with a 3D Canon ELPH 360 that turns as you scroll. Drag the camera to turn it or tip it to see the top and bottom. Built with Vite, React, TypeScript and react-three-fiber.

## Run it

```sh
npm install
npm run dev
```

## Settings

`src/config.ts` controls the model file, the page length and how many turns the camera makes.

## Use a real model

1. Put the `.glb` file in `public/models/`, for example `public/models/elph360.glb`.
2. In `src/config.ts`, set `MODEL_URL = '/models/elph360.glb'`.

The model is centred and sized to fit automatically. Until a file is set, a simple placeholder camera is shown.
