# SmartBrix

Web app for running a small smart farm. You watch sensor readings, log Brix values you measured
by hand, and send on/off commands to the pumps, misters and fans in the greenhouse.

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

Copy the values into a `.env` file in the project root:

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

## Project layout

```
src/
  components/     Shared UI pieces and modals
  screens/        Full screens rendered by the bottom nav
  pages/          Router entry points
  hooks/          React context for auth and the cart
  data/           Demo data used until real devices are connected
  integrations/   Supabase client
  lib/backend/    Accounts, cart, orders, payment. Swap this out for a server.
  lib/capacitor/  Wrappers for the native builds
supabase/
  functions/iot-command   Edge function that forwards commands to the MQTT broker
```

## How device commands work

The app calls the `iot-command` edge function, which publishes an MQTT message to the device.
If `MQTT_BROKER_URL` is not set on the function, it logs the payload and returns `simulated: true`
so the UI still works while you are developing.

## Deploying

`npm run build` produces a static bundle in `dist/`. Any static host will serve it, for example
Netlify, Vercel or Nginx. The app is a single page app, so point all unknown routes back to
`index.html`.

## Mobile builds

Capacitor config is included if you want to wrap the web build as an iOS or Android app:

```sh
npm run build
npx cap sync
```
