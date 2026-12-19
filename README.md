# SmartBrix

ระบบจัดการสวนอัจฉริยะที่ช่วยให้เกษตรกรปลูกผลผลิตที่ **รสชาติสม่ำเสมอ** วัดความหวาน (Brix) ได้ คาดการณ์เกรดก่อนเก็บเกี่ยว
ปรับสูตรปลูกได้ และขายสูตรที่ได้ผลให้เกษตรกรคนอื่นผ่านตลาดสูตรปลูก

A web app for running a small smart farm: watch sensor readings, log Brix by hand, send commands to pumps,
misters and fans, and trade growing recipes in a marketplace.

**ลองเลย / Live demo:** https://solicwe.github.io/SmartBRIX/ (กด "ทดลองใช้ทันที (ฟาร์มสาธิต)")

<p>
  <img src="docs/screenshots/01-home.jpg" width="19%" alt="Home" />
  <img src="docs/screenshots/03-pot.jpg" width="19%" alt="Pot detail" />
  <img src="docs/screenshots/04-market.jpg" width="19%" alt="Recipe market" />
  <img src="docs/screenshots/06-seller.jpg" width="19%" alt="Seller centre" />
  <img src="docs/screenshots/07-devices.jpg" width="19%" alt="Devices" />
</p>

## ปัญหาที่แก้ (Pain points)

| ใคร | ปัญหา |
|---|---|
| เกษตรกรไทย | ผลผลิตดีแต่รสชาติไม่สม่ำเสมอ ขึ้นกับสภาพอากาศ |
| | คาดการณ์คุณภาพก่อนเก็บเกี่ยวไม่ได้ จึงสูญเสียโอกาสขายราคาดี |
| | ใช้ทรัพยากรแบบลองผิดลองถูก ต้นทุนสูงและมีของเสีย |
| ร้านอาหารและผู้ซื้อในประเทศ | วัตถุดิบคุณภาพไม่คงที่ คุมรสชาติอาหารยาก ต้องปรับเมนูตามแต่ละล็อต |
| | ไม่มีข้อมูลคุณภาพล่วงหน้า เช่น ความหวานและเนื้อสัมผัส |
| ตลาดพรีเมียมและผู้ซื้อต่างประเทศ | ไม่มั่นใจความสม่ำเสมอของสินค้าเกษตรไทย ต้องทำ QC หลังเก็บเกี่ยวซึ่งแพง |

## SmartBrix ตอบอย่างไร

| ปัญหา | สิ่งที่ทำได้ในแอป | สถานะ |
|---|---|---|
| รสชาติไม่สม่ำเสมอ | ตั้งเป้า Brix รายกระถาง เลือกสูตรเร่งหวาน / เร่งโต / สมดุล เห็นเกรดที่คาดไว้ก่อนใช้ | ใช้งานได้ |
| คาดการณ์ไม่ได้ | บันทึก Brix จาก refractometer ได้เกรด A+ ถึง C และจำนวนวันที่คาดว่าจะถึงเป้า | ใช้งานได้ |
| ลองผิดลองถูก | ผู้ช่วยฟาร์มรับคำสั่งภาษาไทย (พิมพ์หรือพูด) เช่น "อยากให้เมลอนหวานขึ้น" แล้วเปลี่ยนสูตรและสั่งอุปกรณ์ให้ | ใช้งานได้ (ทำงานตามชุดคำสั่งที่กำหนด ไม่ใช่ LLM) |
| ไม่เห็นภาพรวมฟาร์ม | แดชบอร์ด แจ้งเตือนเชิงรุก สถิติ รายงานประจำวัน ต้นทุน-กำไร (ROI) | ใช้งานได้ |
| ความรู้ปลูกไม่ถูกส่งต่อ | ตลาดสูตรปลูก: ผู้ขายตั้งร้านและลงสูตร ผู้ซื้อค้นหา รีวิว แชท ซื้อ แล้วใช้สูตรกับกระถางได้ทันที | ใช้งานได้ (ชำระเงินแบบทดสอบ) |
| สั่งงานอุปกรณ์ | รดน้ำ พ่นหมอก พัดลม รีสตาร์ท ลงทะเบียนอุปกรณ์ด้วยรหัสหรือ QR | โหมดจำลอง (ส่งถึงเซิร์ฟเวอร์ ยังไม่ต่อ MQTT กับ ESP32) |
| ควบคุมต่อเนื่องแม้เน็ตหลุด | Edge control บนกล่องควบคุม | ยังไม่ทำ (ต้องใช้ฮาร์ดแวร์ ESP32) |

ภาพรวมฟีเจอร์ทั้งหมดดูได้ในแอป: หน้าแรก > "ดูฟีเจอร์ทั้งหมด"

<p>
  <img src="docs/screenshots/02-features.jpg" width="24%" alt="Feature list" />
  <img src="docs/screenshots/05-recipe.jpg" width="24%" alt="Recipe detail" />
</p>

> ข้อมูลฟาร์ม ตลาด แชท และรีวิวเก็บในเบราว์เซอร์ของผู้ใช้ (ยังไม่มีเซิร์ฟเวอร์กลาง) ร้านตัวอย่างในตลาดเป็นข้อมูลสมมติ
> และตอบแชทอัตโนมัติ 1 ครั้งโดยระบุชัดเจน ค่าแบตและสัญญาณของอุปกรณ์เป็นค่าตัวอย่างจนกว่า ESP32 จะส่งค่าจริง

## Requirements

Node.js 18 or newer, and npm.

## Getting started

```sh
npm install
npm run dev
```

The dev server runs on http://localhost:8080.

## Demo for a presentation

On the sign-in screen, tap "ทดลองใช้ทันที (ฟาร์มสาธิต)". It signs in to a demo account
(`demo@smartbrix.test`, password made on first use and kept in this browser) with a seeded farm, without typing anything. The home screen then has a
banner, "ดูฟีเจอร์ทั้งหมด", that opens the feature list (`src/screens/ShowcaseScreen.tsx`; also
in Profile). Each row says whether the feature works now, runs in simulated mode, or waits for the
ESP32 controller, and tapping a row opens that screen.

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
  "อยากให้เมลอนหวานขึ้น" or "รดน้ำเมลอน A". It runs in the browser from a fixed set of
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
