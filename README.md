# Kolam UI

113 animated React components, one file each. React 19, TypeScript, Tailwind CSS 4.

## Run it

You need Node 20.19 or later.

```sh
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app and updates it as you edit |
| `npm run build` | Makes the production files in `dist/` |
| `npm run preview` | Serves `dist/` so you can check it |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run details` | Rebuilds the props tables after you change a component's props |

## Install with shadcn

Requirements: React 19, Tailwind CSS 4, and a project that already has a `components.json` (run `npx shadcn@latest init` first if it doesn't).

```sh
npx shadcn@latest add sarankirthic/kolam.ui/workflow-queue
```

This drops the component's files under `@/components/ui/kolam/` and `@/lib/kolam/` (so nothing of yours, or of shadcn's own `button.tsx`, `dialog.tsx` or `lib/utils.ts`, gets overwritten) and pulls in `kolam-base` automatically.

- **One component:** `npx shadcn@latest add sarankirthic/kolam.ui/<id>`, where `<id>` is the id shown on that component's page here (e.g. `dialog`, `payment-card`).
- **Everything at once:** `npx shadcn@latest add sarankirthic/kolam.ui/all`.
- **Kolam's full palette:** `npx shadcn@latest add sarankirthic/kolam.ui/kolam-theme` changes your app's colors, chart palette, radius scale and font to Kolam's own. Optional, and nothing else depends on it. Add DM Sans yourself (for example from Google Fonts) if you install it.
- **Pin to a tag or commit**, instead of the default branch: `npx shadcn@latest add sarankirthic/kolam.ui/dialog#v4.4.0`.
- **Private repo:** sign in first with `gh auth login`, or set `GH_TOKEN` in the environment the CLI runs in.

## What is where

| Folder | Contents |
| --- | --- |
| `src/components/ui/kolam` | The 113 components |
| `src/playground` | Runs forked code in a sandboxed frame. `scripts/playground.mjs` cuts each demo into its own file |
| `src/lib`, `src/lib/kolam` | Motion, popup positioning and small helpers |
| `src/pages` | Home, component and not-found pages |
| `src/layout` | Sidebar, search, theme and error handling |
| `src/demos` | `catalog.ts` lists every page; the other files hold the demos |
| `src/App.tsx` | The routes |

To add a page of your own, create it in `src/pages` and add a `<Route>` in `src/App.tsx`. To add a component page, add an entry in `catalog.ts` and a demo with the same id in that group's file. The home page shows a shrunken copy of that demo; to use a simpler picture, add one to `previews.tsx`.

## Deploy

Upload `dist/` to any static host. Pages have real addresses such as `/components/chart`, so set the host to serve `index.html` for paths it does not recognise. The playground preview also needs the header `Access-Control-Allow-Origin: *` on `/assets/`; without it the preview stays blank. `vercel.json` sets both for Vercel. For paths in nginx:

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

If the app will live under a path such as `/ui/`, build with `npm run build -- --base=/ui/`.

## Use a component in another app

1. Copy the file from `src/components/ui/kolam/`, plus any files it imports from the same folder.
2. Copy `src/lib/utils.ts` (just `cn`) and the `src/lib/kolam` folder (`utils.ts`, `floating.tsx`, `motion.tsx`).
3. Copy `src/index.css` up to the comment "Used by the app pages", plus `src/fonts` if you want DM Sans.
4. Install what they use:

   ```sh
   npm install @floating-ui/react clsx tailwind-merge react-icons
   ```

5. Point the `@/` alias at `src/`, as in `vite.config.ts` and `tsconfig.json`.

Color variables use shadcn names (`--primary`, `--muted`, `--border`). In a shadcn app, keep your own colors and add the ones it lacks: `--field`, `--highlight`, `--success`, `--warning`, `--edge`, `--lit`, `--glow`, `--raised`, `--popup-shadow` and `--chart-6` to `--chart-8`. File names also match shadcn's (`button.tsx`, `dialog.tsx`), but the props differ, so use a separate folder if you keep both.

## Connect your own data

These components show the interface only. You supply the rest:

| Component | You provide |
| --- | --- |
| `AIEditor` | `onTransform(text, action)`, which calls your model |
| `StreamingText` | `text`, appended to as the stream arrives |
| `Conversion` | `perBase` rates, for example live exchange rates |
| `WorkflowQueue` | `runs`, newest first. Without it, sample runs play |
| `AudioStream` | `src` for a file. A file on another site needs CORS headers, and the microphone needs HTTPS or localhost |
| `Weather` | A `forecast` object, in Celsius |
| `ImageGeneration` | `progress` from 0 to 100, and `src` |
| `Composer` | `onSend`, called after the undo time runs out |

`<Toaster />` must be on the page once for `toast()` to show anything. `PaymentCard` is for show only: never pass it a real full card number or security code.

## Motion

Everything uses two curves, `--ease-spring` for things that appear and `--ease-glide` for things that travel. Most motion lasts 90 to 280 ms, uses only `translate`, `scale` and `opacity`, and never blurs. Change them in `src/index.css`, and in `src/lib/motion.tsx` for animations run from code. No animation library is needed.

`motion.tsx` has the shared pieces, which work in your own components too:

| Piece | What it does |
| --- | --- |
| `Glide` | A highlight that slides between tabs, menu items or rows |
| `useFlip` | Items marked `data-flip` slide to their new place when a list changes |
| `Roll` | Digits roll to a new number |
| `Swap` | Fades one icon or word into another |
| `leave` | Animates an element out before you remove it |

In CSS, `animate-rise`, `animate-pop` and `stagger` handle entrances. People who ask their system for less motion get instant changes instead.

## Theme

Change the variables at the top of `src/index.css`. DM Sans is licensed under the SIL Open Font License. Dark mode applies when `<html>` has the class `dark`.

## Component pages

- The left sidebar closes with its button or Ctrl B (Cmd B on a Mac). The code and details panels close too, and the app remembers all three.
- Inspect opens rulers and a toolbar over the preview: inspect (I), guides (G), typography (A), sample color (P), rulers (R) and x-ray (X). Press 2 for notes: select (V), arrow (W), pencil (D) and text (T). Click with Inspect to pin a part, and press Esc to unpin or stop. Pick the active tool again to use the component as normal.
- The props tables come from `src/demos/details.json`. Run `npm run details` after changing a component's props.
- `globe` is a folder, uses three.js and loads only on its own page. Its full guide is `src/components/ui/kolam/globe/README.md`.

## Sound

- `<InterfaceSounds />` gives every control on the page a sound from its role and state. Mount it once, near the root.
- `setSoundPack("desi")` switches to the desi India set. `"original"` switches back.
- `data-sound="copy"` on a control picks its sound, and `data-sound="none"` keeps it quiet.
- `playSound("success")` plays one directly.

## Credits

- India state shapes in `src/components/ui/kolam/india-map.ts` are simplified from [States](https://github.com/datameet/maps) by the DataMeet India community, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep this credit if you use the map.
- The YouTube demo plays Big Buck Bunny, © 2008 Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), from Blender's own channel.
