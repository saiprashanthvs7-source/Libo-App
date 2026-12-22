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
| 22    | `/sign-up`                                              | Apple or Google, then Home.                                                                                               |
| 23    | `/home`                                                 | Five stories picked from the answers (and the first note's mood).                                                         |

## Swapped in during phase 2

- `features/auth/services/authService.ts`: Supabase Auth with Apple and Google.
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
