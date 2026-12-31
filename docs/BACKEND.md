# Libo backend: accounts and encrypted backup

Libo uses **Supabase** for sign-in and to store an **end-to-end encrypted** backup of the
wall. Notes are locked on the phone before upload; the server only ever holds sealed bytes.
Until the steps below are done, the app runs exactly as before (everything on the phone,
a local stand-in account, backup shown as "Coming soon").

## How the encryption works

| Piece | Where it lives | What it is |
|---|---|---|
| Data key | Phone keychain / keystore (expo-secure-store) | 32 random bytes. Seals each backup (XSalsa20-Poly1305 via tweetnacl). |
| Recovery code | Shown to her once; also kept in the phone keychain | 25 random characters (~125 bits), e.g. `K7QPM-ZD4HX-29WRT-NBV3A-6YJEC`. |
| `vaults` row | Supabase | The data key, sealed with a key made from the recovery code. Useless without the code. |
| `backups` row | Supabase | One sealed snapshot of her wall, replaced on every backup. |

- **New account:** the phone makes the key and code, uploads the wrapped key, shows the code.
- **Same phone:** the key is already in the keychain, so backups just happen (when the app
  goes to the background, if anything changed, and from Settings → Encrypted backup).
- **New phone:** sign in, type the recovery code, the phone unwraps the key and restores.
- **Lost code:** nobody can open the old backup (not even us). "Start fresh" deletes it and
  makes a new key and code.

Code: `src/lib/crypto/vault.ts` (tested in `src/features/backup/__tests__`),
`src/features/backup/service.ts`, `src/features/auth/services/authService.ts`.

## Status

- Project **Libo** (`nizpsumgpdftaxtesvpi`, Mumbai) is created and the schema below is applied.
  Supabase's security check reports one expected note: signed-in users can call
  `delete_my_account()`. That is on purpose; it only ever deletes the caller's own account.
- Done: redirect URL `libo://**` (step 6). Email sign-in works with Supabase's default
  email, which sends a sign-in link that opens the app (`libo://auth-callback`).
- Still to do by hand: Google (step 5, needs 2-Step Verification on the Google account
  first), your own SMTP before launch (step 4), Apple (step 7), and `.env.local` on each
  computer you develop on (step 3).
- For store builds with EAS, add the same two values as EAS environment variables
  (`.env.local` is git-ignored, so EAS doesn't see it).

## One-time setup (about 30 minutes)

1. **Create a project** at supabase.com. Pick the Mumbai region for users in India.
2. **Create the tables:** open SQL Editor, paste
   `supabase/migrations/0001_accounts_and_encrypted_backup.sql`, run it.
3. **Keys for the app:** Project Settings → API. Copy the Project URL and the anon (or
   publishable) key into a new file `.env.local` (git-ignored), using `.env.example` as the
   template. Restart `npx expo start --clear` after changing it.
4. **Email:** works out of the box with a sign-in link. Supabase's built-in email has very
   low sending limits (a few per hour) and is meant for testing. Before launch, add your own
   SMTP (e.g. Resend) under Authentication → Emails → SMTP Settings. That also unlocks the
   templates: add `{{ .Token }}` to "Magic link or OTP" and the app's "My email has a code
   instead" option starts working too.
5. **Google:**
   - Google Cloud Console → APIs & Services → Credentials → Create OAuth client ID →
     *Web application*. Authorized redirect URI:
     `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
   - Supabase → Authentication → Providers → Google: paste the client ID and secret, enable.
6. **Redirects back into the app:** Authentication → URL Configuration → Redirect URLs:
   `libo://**` (done).
7. **Apple (iPhone only, before an iOS release):** enable Sign in with Apple for the
   `app.libo.journal` App ID in the Apple Developer portal, then Supabase → Providers →
   Apple: add `app.libo.journal` as a client ID and enable.

## A new development build is needed

This adds native modules (secure storage, the sign-in browser sheet, secure random,
Sign in with Apple), so the Libo development build on the phone has to be rebuilt once:

```
npx eas build --profile development --platform android
```

Install the new APK, then `npx expo start --clear` as usual. After that, JavaScript changes
load as before without rebuilding.

## Personal replies (AI)

After a note, Libo can write a reply and a 5–6 page story for that exact note.

**How it flows**

1. The phone sends the note (title, text, mood, first name, last few moods) to the
   `libo-reply` Edge Function. Only signed-in users can call it.
2. The function claims one reply from today's allowance (`claim_ai_reply`: free 1 a day,
   Libo+ 20 a day), asks Claude (`claude-haiku-5-5` by default), and returns
   `{ safety, reply, story, remaining }`. It never stores or logs the note. If the AI call
   fails, the reply is given back (`refund_ai_reply`).
3. The phone shows the reply and the story card. Libo's story plays in the normal reader.
   Both are saved with the note on the phone, so they're in the encrypted backup.
4. If Claude's safety check fires, the app shows the support screen instead.

**When Libo uses its built-in replies instead**: personal replies off or not chosen yet,
not signed in (e.g. the first note in onboarding), no internet, today's allowance used,
no API key on the server, or any error. The user always gets a reply.

**Asking first**: personal replies start unset. After the first built-in reply while signed in,
the reply screen asks once ("Yes, personal replies" / "Keep it on my phone"). Settings →
Privacy → Personal replies changes it later.

**To switch it on (you do this; the key is a secret)**

1. console.anthropic.com → add credit (e.g. $5) → **API keys** → create a key.
   Also set a monthly spend limit under Billing.
2. Supabase → Edge Functions → **Secrets** → add `ANTHROPIC_API_KEY` with that key.
   Optional: `LIBO_MODEL` to use another model.
3. Nothing to rebuild: the next note from a signed-in user with personal replies on gets one.

Files: `supabase/functions/libo-reply/index.ts`, `supabase/migrations/0002_ai_reply_usage.sql`,
`src/features/journal/services/aiReply.ts`, `liboReply.ts`, `model/offlineReplies.ts`,
`src/features/stories/model/personal.ts`.

## Later: Libo+ through RevenueCat

`profiles.plus_active` is written only by the server. When RevenueCat is added, its webhook
(a Supabase Edge Function) will set it; the app can read it but never write it.
