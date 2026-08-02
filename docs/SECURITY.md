# Security notes

Read this before putting real customers or real money through the app.

## What the app does today

Accounts, the cart, orders and the subscription all live in `localStorage` in
the visitor's own browser. There is no server holding this data. That is a
deliberate choice so the demo runs on static hosting with nothing to operate,
but it changes what the word "secure" can mean here.

## What is genuinely done properly

These are real, and they stay correct when a backend is added later.

| Area | How it works |
| --- | --- |
| Password storage | PBKDF2-SHA256, 210,000 iterations, 16 byte random salt per user. The plaintext is never written anywhere. |
| Password comparison | Constant time, so the time taken does not reveal how many bytes matched. |
| Unknown accounts | Login hashes a dummy record when the email is not found, so a missing account and a wrong password take the same time and return the same message. |
| Brute force | Five failed attempts locks that email for 15 minutes. |
| Sessions | 128 bit random token with a 7 day expiry, checked on every load. An expired or orphaned token is deleted rather than trusted. |
| Card data | The number and CVC exist only inside `payments.charge()`. Orders keep the brand and last four digits and nothing else. |
| Card validation | Luhn check plus a real expiry comparison, so bad input fails before anything else runs. |
| Input handling | Every form value is parsed by a zod schema before it reaches storage. Emails are lowercased and trimmed so `A@b.com` and `a@b.com` cannot become two accounts. |
| Rendering | All user text goes through React's JSX escaping. There is no `dangerouslySetInnerHTML` anywhere in the app. |
| Secrets | No API keys or tokens are added to the bundle. The Supabase anon key already present is designed to be public. |

## What this setup cannot give you

Be clear eyed about these.

1. **Anyone can edit their own data.** localStorage is fully under the visitor's
   control. Someone can open DevTools and set their plan to `pro` or add an
   order they never paid for. Client side code cannot prevent this. Only a
   server that owns the data can.
2. **Nothing is shared between devices.** An account created on a phone does not
   exist on a laptop. There is no password reset, because there is nothing to
   reset it against.
3. **No money moves.** `payments.ts` is a stand in. It validates the card and can
   decline, but it never talks to a payment network.
4. **The password hash is reachable.** It is properly salted and stretched, so it
   is expensive to attack, but it sits in the same browser as the attacker.

## Turning this into the real thing

The backend is deliberately isolated in `src/lib/backend/`. The UI never touches
storage directly, it only calls those modules through `useAuth` and `useCart`.
Swapping the implementation is the whole job.

1. **Auth.** Replace `auth.ts` with Supabase Auth. The project is already wired
   up in `src/integrations/supabase/client.ts`. This gives you server side
   password hashing, email confirmation and password reset for free. Note that
   the project currently has `mailer_autoconfirm` off, so signups will wait on a
   confirmation email until you change that in the dashboard.
2. **Data.** Move `users`, `orders` and `subscription` into Postgres tables and
   turn on row level security so each row is readable only by its owner. This is
   the step that actually fixes point 1 above.
3. **Payments.** Swap `payments.charge()` for a call to a server endpoint that
   talks to Stripe or Omise. The card details must go straight from the
   browser to the provider's SDK and never touch your own server or database.
4. **The IoT endpoint.** `supabase/functions/iot-command` currently runs with
   `verify_jwt = false`, so anyone who reads the JS bundle can call it. That is
   harmless while commands are simulated. Turn JWT verification on before you
   connect it to hardware that can actually open a valve.
