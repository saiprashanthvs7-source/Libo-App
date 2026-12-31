# Libo

A private journal with a cat who guards everything you write.
Built with Expo (SDK 58), React Native and TypeScript.

**Phase 1:** onboarding, from the splash screen to the first Home.
**Phase 2 (now):** the whole app for a new user: Home, writing, My Journal, Stories, Me time, paws, profile, settings and Libo+.

## Run it on your phone (no Android Studio needed)

Libo uses native libraries (MMKV storage, among others) that Expo Go doesn't include, so it runs in its own development app, built once in Expo's cloud.

```bash
npm install
npx eas-cli@latest login                                            # free expo.dev account
npx eas-cli@latest build --profile development --platform android   # ~15 min, once
```

Scan the QR code the build prints, then download and install the APK. After that, every day:

```bash
npx expo start          # scan the QR with your phone camera; same Wi-Fi as the laptop
npx expo start --tunnel # if the phone can't reach the laptop
```

Rebuild only when a new native library is added. For a quick look in a browser: `npx expo start --web`.

Checks to run before every PR:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # jest
npm run format      # prettier
```

## Folder structure

```
assets/
  images/     onboarding/, cats/, home/   PNGs exported from Figma (transparent)
  lottie/     13 cat animations (paw-heart, sit, peek-small, hanging, reading, happy…)
  sounds/     tick, heart-pop, success-chime, metime-ambient (loop)
src/
  app/                    Expo Router routes only, thin files that re-export a screen
    _layout.tsx           fonts, splash, gesture + safe-area providers, root stack
    index.tsx             redirect: onboarding or Home
    (onboarding)/         welcome → hello → … → profile → (first note) → sign-up
    (app)/                guarded: only after onboarding
      (tabs)/             home · journal · stories, with the custom tab bar + Me time door
      open, streak        open-time flow: paw splash → streak (first open of the day) → Home
      compose/            mood → write → reading → reply (or support)
      note/[id], story/[id], collection/[id], paw/[id], paws, me-time/*, profile, settings, plus…
  features/               one folder per feature: screens, components, model, services, store
    onboarding/           questions, flow order (flow.ts), answers store, loader, profile
    journal/              mood, first-note editor, Libo reading/reply, Day 1 streak
    stories/              story catalogue, pickStories(), StoryCard + shapes, carousel
    auth/                 sign-up screen, auth service (stub), session store
    home/                 Home, tab bar, the one prime card (model/prime.ts picks it)
    metime/               intro, session room, sound sheet, summary, reminder ask, history
    rewards/              12 paws (model/paws.ts rules), unlock/locked screen, collection
    streak/               streak + weekly rest day (model.ts), streak screen
    safety/               on-device crisis check and the support screen
    settings/             profile, settings, Libo+ paywall, subscription, privacy, data wipe
    app/                  open-time bookkeeping
  components/ui/          shared building blocks: AppText, Button, Screen, Icon, CatLottie, Confetti
  constants/assets.ts     the only place that require()s images, Lottie and sounds
  lib/                    storage (MMKV), haptics, sound, date, lottie setup
  theme/                  colours, type scale, spacing: tokens taken from Figma
```

Rules the code follows:

- Routes stay thin. All UI lives in `src/features/*/screens`.
- Screen order comes only from `features/onboarding/flow.ts`, so reordering the flow is a one-line change.
- State lives in Zustand stores persisted to MMKV (fast, synchronous, no async storage jank).
- Animations run on the UI thread through Reanimated. Lists use `FlatList` with a fixed item layout.
- Every vibration goes through `lib/haptics.ts` and every sound through `lib/sound.ts`.
- Lottie cats hold their first frame when Reduce Motion is on.

## Onboarding flow

| #     | Route                                                   | Notes                                                                                                                     |
| ----- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 1     | `/welcome`                                              | Paw rises from below, then a haptic as each heart pops and a pop sound. The text fades in slowly.                         |
| 2     | `/hello`                                                | Sitting cat Lottie; text arrives in staggered beats.                                                                      |
| 3–5   | `/wall`, `/me-time`, `/let-go`                          | Me time plays a soft loop, runs a timer, and has a mute button.                                                           |
| 6–14  | `/name` … `/daily-time`                                 | Cat on a ledge blinks once and holds. Haptic on every option. Next appears after a choice. Quote screens use Lottie cats. |
| 15    | `/building`                                             | Progress ring with a soft haptic beat; tick sound and haptic as each personalised checklist row completes.                |
| 16    | `/profile`                                              | Summary of the answers. Write my first note, or skip.                                                                     |
| 17–21 | `/mood` → `/write` → `/reading` → `/reply` → `/day-one` | Reading Lottie; Libo's reply plus a matched story; Day 1 with happy Lottie, confetti and a chime.                         |
| 22    | `/sign-up`                                              | Google, Facebook or email, then Home.                                                                                     |
| 23    | `/home`                                                 | Five stories picked from the answers (and the first note's mood).                                                         |

## Swapped in during phase 2

- `features/auth/services/authService.ts`: Supabase Auth with Google, Facebook and email (Android first, no Apple).
- `features/journal/services/liboReply.ts`: the `libo-reply` Edge Function.
- `features/stories/model/catalog.ts`: stories served from Supabase.
- Notes move from MMKV to encrypted SQLite with sync.

## What a new user meets after onboarding

- **Home** shows one card at a time, in this order: a paw waiting to be collected, an unfinished note, a paused Me time, the first note (big Write button on an empty wall), the next paw, the story from today’s note, Me time, then “That’s today, done.”
- **Paws** (12): earned automatically (`checkPaws()` runs after notes, stories, Me time, letting go and mood check-ins). Unlocking plays `paw-unlock`, a high-five haptic and confetti; collecting plays a chime.
- **Writing**: drafts autosave; Libo’s reply types itself out; each note gets a story picked from its words. A note that may signal crisis shows the support screen (Tele-MANAS 14416) instead of a reply, with no paw or story.
- **My Journal**: week strip, mood filters, search, quick write, note detail with “How do you feel about it now?”, edit, and **Let it go** (paper-rip animation, Undo).
- **Stories**: 24 short reads in 4 collections plus “For you” from your notes; dark tap-through reader with a sourced ending.
- **Me time**: first-time intro (once), countdown room with sounds, kind leave-early sheet, resume after closing the app, one-screen summary, reminder ask once.
- **Free vs Libo+**: notes, replies, paws, streak, collections and Me time with 3 sounds stay free. Libo+ adds every “For you” story, all sounds and the 3/10-minute lengths. Purchases are a stub until RevenueCat is added.

New native modules in this phase: `expo-notifications` (daily knock) and `expo-keep-awake` (Me time). Rebuild the development app once (`npx eas-cli@latest build --profile development --platform android`) to get reminders; everything else updates over `npx expo start`.

## Phase 3: fixes from the device review

- **Paws are vectors now.** The 12 SVGs live in `assets/images/paws/svg`. `python3 scripts/paw_svg.py assets/images/paws/svg src/features/rewards/model/pawVectors.ts` turns them into path data tagged body / toe beans / extras, so `PawHero` can animate them: rise with a springy overshoot, a high-five wiggle, breathing sway from the wrist, toe beans catching the light, bobbing zzz/notes/steam and twinkling stars.
- **Paw screen** follows the new layout: words on top (name pops in letter by letter, identity line types), paw rising behind the gift card. Landing: unlock sound, high-five haptic, confetti, the new progress dot pops. Collect: hop, chime, confetti, then a CTA back to where she started (`from` param: wall, stories, journal, home, paws) or to the next waiting paw.
- **Onboarding**: splash paw rises from the bottom edge (2 s) then the promise types at the top (3 s); cats blink on a loop; no grey ledge; CTAs fade in instead of bouncing; name screen pre-fills a friendly name with a shuffle button and keeps Next above the keyboard; the tear-it-off explainer is replaced by a Stories explainer; the jar-like "bottled up" answer became "a few quiet minutes"; Seneca's cat hangs from the top edge; Marcus's cat clings to a pole; the profile score counts up and the card reveals in beats; building takes 3 s longer; Me time music stops when she leaves the screen; "Build my journal wall" shimmers.
- **Reading** waits about 5.5 s with a shimmering status line and a thin progress bar.
- **Home** header (Libo, profile, paws) is fixed; the wall scrolls under a white fade. Libo blinks every 6–8 s; the paw chip breathes, shimmers and waves.
- **Mood picker**: filled emoji in the primary ink, centred in equal tiles.
- **Stories** play like Instagram stories (4 s per page, hold to pause, filling segments). Finishing is a peak-end moment: confetti, chime, celebration haptic. One next-step card shimmers.
- **Me time**: no dots; lines type themselves out, rest 5.5 s, then the next one. New default sound, Calm garden (`scripts/synth-calm-garden.py`). The summary plays in beats: ticket slides in and counts up, grid fades in at low light, her squares light up with a pop, haptic and glow, then the buttons.

### Round 2

- Home: Libo is back to the original peeking cat (PNG) and blinks every 6–8 s (eyelids drawn on top). Libo holds a soft ledge that spans the screen; a very faint room (window, moon, plant, lamp) sits behind the wall.
- Me time: the first-time intro has a "Tap to continue" button; the chosen sound starts softly on the intro and carries into the session. Sound now starts only once the file has loaded (Android dropped early `play()` calls).
- Stories: holding to pause shows nothing over the text.
- Paws: Fist bump is now earned by saving a story you liked and gives the Forest morning sound (no more tear/let-go paw).
- Me time ending: one square lights per minute on its own beat (650 ms each for short sessions, quicker for long ones), each with a rising bell note and a soft haptic, then the closing chime.
- Sounds: the most-heard effects were re-made to feel softer and more premium (`scripts/synth-premium-sfx.py`): type-tick (every typed line), success-chime, tick, heart-pop, paw-unlock, soft-bell, plus the new glow bells.
- Confetti now follows Magic UI's "Custom Shapes" example: triangles, squares, coins and dots burst out from one point in three quick shots with no gravity, tumble and fade in about a second (paw unlock, paw collect, story finished, Day 1).
- Fix: tapping the story card on Libo's first reply (during onboarding) no longer restarts onboarding. The story opens at `/first-story/[id]` inside onboarding; finishing or closing it goes on to Day 1, then sign-up and Home.

### Update 1 (Figma "Update 1")

- **Intro cats are animated SVGs** (`assets/images/cats/svg`, compiled by `scripts/svg_paths.py`): "Hi, I'm Libo" blinks, wags its tail and glances down; the Me time cat's whiskers and tail sway while music notes rise and fade.
- **Building your wall** pauses before the last two rows to ask "Is this right for you?" (yes, or tweak topics and minutes).
- **Home** has no journal cards on the wall; the Marcus pole ends in a rounded cap; the Me time ending says each lit square is a minute she gave herself.
- **Me time sounds**: soothing music made with Magnific (Lyria) and gentle nature (ElevenLabs), grouped as Soothing music, Nature, Cosy and Quiet. Rain, ocean hush, brown noise and kettle are gone. Locked sounds play a 20-second preview, then offer Libo+.
- **Stories**: 12 new reads in two collections, *Old wisdom, new days* (Plato, Seneca, Epictetus, Aristotle, Nietzsche, Jung) and *Famous experiments* (marshmallow test, peak-end rule, London taxi drivers, wandering mind, walking, learned hope), with Magnific covers in the Libo style.
- **Paws: 30 on a gentle ladder** in four tiers (first steps, first week, a habit forming, the devoted). 18 new paws drawn with Magnific in the same sticker style and traced to vectors (`scripts/vectorize_paw.py`, then `scripts/paw_svg.py`).

### Accounts and encrypted backup

Sign-in (Google, Apple on iPhone, emailed 6-digit code) and an end-to-end encrypted backup of the wall run on Supabase. Notes are sealed on the phone with a key only the user's recovery code can unlock. Until `.env.local` has the Supabase keys, the app keeps working fully on the phone. Setup steps, the database schema and how the encryption works: [docs/BACKEND.md](docs/BACKEND.md).
