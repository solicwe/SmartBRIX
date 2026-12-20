# SmartBrix

A smart-farm web app that tracks fruit sweetness (Brix), forecasts the harvest grade before picking, and lets
growers sell recipes that work in a small marketplace. A team of five entered Thammasat Startup 2026 (Thai Possible to
Global Business) as a participating team; I wrote this prototype myself as the team's AI developer.

[Live demo](https://solicwe.github.io/SmartBRIX/) · [Security notes](docs/SECURITY.md) ·
[![CI](https://github.com/solicwe/SmartBRIX/actions/workflows/ci.yml/badge.svg)](https://github.com/solicwe/SmartBRIX/actions/workflows/ci.yml)
[![Deploy](https://github.com/solicwe/SmartBRIX/actions/workflows/deploy.yml/badge.svg)](https://github.com/solicwe/SmartBRIX/actions/workflows/deploy.yml)

<img src="docs/screenshots/overview.jpg" width="100%" alt="Home dashboard, pot detail with Brix forecast, and the recipe market" />

<sub>The interface is in Thai. In the demo, tap "Try it now (demo farm)" on the sign-in screen.</sub>

<details>
<summary>More screenshots</summary>

<p>
  <img src="docs/screenshots/02-features.jpg" width="24%" alt="Feature list" />
  <img src="docs/screenshots/05-recipe.jpg" width="24%" alt="Recipe detail" />
  <img src="docs/screenshots/06-seller.jpg" width="24%" alt="Seller centre" />
  <img src="docs/screenshots/07-devices.jpg" width="24%" alt="Devices" />
</p>

</details>

## Highlights

- Brix readings give each pot a grade (A+ to C) and the estimated days to its target, from a straight-line fit of
  the last six readings.
- Recipe marketplace with seller shops, search, buyer-only reviews, chat, a cart with promo codes and test-card
  payment.
- A Thai farm assistant, typed or spoken, that changes recipes and drives devices from a fixed set of commands.
- Accounts hashed with PBKDF2, with a 15-minute lockout after five failed sign-ins.
- 60 Vitest tests run in CI on every pull request; every push to `main` deploys to GitHub Pages.
- Everything runs in the browser. Hardware commands are simulated until an ESP32 is connected; the table below
  says what works and what does not.

## What I built and decided

- **Stack:** React 18, TypeScript, Vite, Tailwind with shadcn/ui, Recharts. Capacitor config is included for
  mobile builds.
- **No backend for user data:** accounts, farm data, shops, orders, chats and reviews live in the browser's
  `localStorage` behind a small storage layer (`src/lib/backend/`). This keeps the demo free to host and lets
  anyone try every flow without signing up anywhere.
- **Accounts:** passwords are hashed with PBKDF2, and sign-in locks for 15 minutes after 5 failed tries.
  The demo account uses a random per-browser password, not a shared one.
- **Marketplace:** seller shops, recipe listings, search and sort, buyer-only reviews (one per buyer), a cart
  with promo codes, chat with the seller, and a seller centre with revenue, sales and views. Payment is a
  test card only; the sample shops are labelled as made-up data.
- **Device commands:** an edge function (`supabase/functions/iot-command`) accepts water, mist, fan and
  restart commands. Without an MQTT broker it runs in a clearly marked simulated mode.
- **Quality:** 60 Vitest tests cover the farm model, accounts, orders and the marketplace. Every push to
  `main` builds the app and deploys it to GitHub Pages through GitHub Actions.

## How SmartBrix answers the problem

| Problem | What the app does | Status |
|---|---|---|
| Inconsistent flavour | Set a Brix target per pot. Choose a Sweet, Growth or Balanced recipe and see the forecast grade before applying it. | Works |
| No forecast | Log Brix from a refractometer to get a grade (A+ to C) and the estimated days to reach the target. | Works |
| Trial and error | The farm assistant takes Thai commands (typed or spoken), such as "make the melon sweeter", and changes the recipe or drives the devices. | Works (a fixed set of commands, not an LLM) |
| No overview of the farm | Dashboard, proactive alerts, statistics, daily report, cost and profit (ROI). | Works |
| Growing knowledge is not shared | Recipe market: sellers open a shop and list recipes; buyers search, read reviews, chat, pay and apply a recipe to a pot straight away. | Works (test payment only) |
| Device control | Water, mist, fan and restart commands; register a device by code or QR. | Simulated: commands reach the server, but no MQTT link to an ESP32 yet |
| Control that survives an internet outage | Edge control on the controller box. | Not built (needs ESP32 hardware) |

The in-app overview of every feature is under Home > "See all features".

> Farm data, the market, chats and reviews are stored in the user's browser (there is no shared server yet).
> The sample shops in the market are made-up data and send one clearly labelled automatic reply to a chat.
> Device battery and signal values are sample data until an ESP32 reports real ones.

<details>
<summary>Who has the problem</summary>

| Who | Problem |
|---|---|
| Thai growers | Good yield, but flavour is inconsistent and depends on the weather. |
| | Quality cannot be predicted before harvest, so better prices are missed. |
| | Water and fertiliser are used by trial and error, which raises cost and waste. |
| Restaurants and domestic buyers | Ingredient quality varies, so taste is hard to control and menus need adjusting for every lot. |
| | No quality data in advance, such as sweetness and texture. |
| Premium and overseas buyers | They doubt the consistency of Thai produce, and QC after harvest is expensive. |

</details>

## Requirements

Node.js 18 or newer, and npm.

## Getting started

```sh
npm install
npm run dev
```

The dev server runs on http://localhost:8080.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Serve the built bundle locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the test suite once with Vitest |

## Environment variables

Copy `.env.example` to `.env` in the project root and fill in your own values:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
VITE_SUPABASE_PROJECT_ID=your-project-id
```

These are the public anon credentials, so they are safe to ship in the browser bundle. Keep the
service role key out of this file.

## Accounts, shop and payment

Sign up creates a real account: the password is hashed with PBKDF2 and a per user
salt, the session is a random token that expires after 7 days, and five bad
login attempts locks that email for 15 minutes. The cart, order history and
subscription are all tied to the signed in account.

Payment is a stand in. The card number is validated with a Luhn check and a real
expiry comparison, the charge can be declined, but no money moves and the number
is never stored. Test cards:

| Number | Result |
| --- | --- |
| 4242 4242 4242 4242 | succeeds |
| 5555 5555 5555 4444 | succeeds, shows as Mastercard |
| 4000 0000 0000 0002 | declined |
| 4000 0000 0000 9995 | insufficient funds |

All of this data lives in the browser. Read [docs/SECURITY.md](docs/SECURITY.md)
for what that does and does not protect, and what to change before real money or
real customers go near it.

## Farm data, assistant and devices

Each account has one farm (pots, zones, Brix readings, devices and an activity log) saved in
the browser by `src/lib/backend/farm.ts`. Every screen reads that one farm, so the home screen,
pot list, alerts, analytics and daily report always show the same numbers, and changes survive a
reload. A new account starts with a demo farm of 5 pots.

- Brix: readings are typed in after measuring with a refractometer. The app grades each pot
  against its recipe target (A+, A, B, C) and estimates the days to target from a straight-line
  fit of the last 6 readings.
- Recipes: Balanced, Sweet and Growth set the Brix target, soil moisture target and watering
  rounds, and are sent to the controller as `apply_recipe`.
- Farm assistant: type or speak Thai (`th-TH` speech recognition in Chrome) such as
  "make the melon sweeter" or "water melon A" (said in Thai). It runs in the browser from a fixed set of
  intents in `src/lib/assistant.ts`, without a network call. Free accounts get 10 uses a day; Pro is unlimited.
- Devices: register by code (`SBX-0000`, typed or scanned from the QR sticker), link to a pot,
  set the read interval and low battery alert, restart or remove. Battery and signal values are
  demo values until an ESP32 reports real ones.
- QR codes: a pot sticker holds `smartbrix:pot:<pot id>`, a device sticker holds its code.
- Plans: Free allows 5 pots; Pro removes the limit.
- Recipe Studio is the seller centre: open a shop (name, fruit logo, province, description), list
  recipes (price B9 to B999, draft or on sale), see real revenue, sales, views and buyer messages.
- Market (`src/lib/backend/market.ts`): search by recipe, shop or crop, filters, sort, shop pages
  with follow, favourites, chat with the seller (sample shops send one labelled automatic reply),
  reviews from buyers only (rating spread, one per buyer), promo codes at checkout (`SMART10`,
  `NEWFARM`), and "use this recipe" on a pot after buying. Six sample shops are marked as samples.
  Like every other store here, it is saved in the browser; sales are counted for shops in this
  browser only until a real server replaces `lib/backend`.

## Project layout

```
src/
  components/     Shared UI pieces and modals (components/market: the shop and recipe pages)
  screens/        Full screens rendered by the bottom nav
  pages/          Router entry points
  hooks/          React context for auth, the cart and the farm
  data/           Fixed lists the pickers offer
  integrations/   Supabase client
  lib/backend/    Accounts, cart, orders, payment, the farm, the market. Swap this out for a server.
  lib/assistant.ts  Thai command parser for the farm assistant
  lib/capacitor/  Wrappers for the native builds
supabase/
  functions/iot-command   Edge function that forwards commands to the MQTT broker
```

## How device commands work

The app calls the `iot-command` edge function, which publishes an MQTT message to the device.
If `MQTT_BROKER_URL` is not set on the function, it logs the payload and returns `simulated: true`
so the UI still works while you are developing. Commands: `water_all`, `misting`, `fan`,
`apply_recipe` and `restart`. After changing the function, deploy it again with
`supabase functions deploy iot-command`; until then the deployed copy rejects `restart`.
If the function cannot be reached at all, the app records the command on the device and shows it
as simulated, so a demo does not stop on a network error.

## Deploying

`npm run build` produces a static bundle in `dist/`. Any static host will serve it, for example
Netlify, Vercel or Nginx. The app is a single page app, so point all unknown routes back to
`index.html`.

The repo also publishes itself to GitHub Pages (`.github/workflows/deploy.yml`) on every push to `main`;
set Settings > Pages > Source to GitHub Actions once.

## Mobile builds

Capacitor config is included if you want to wrap the web build as an iOS or Android app:

```sh
npm run build
npx cap sync
```
