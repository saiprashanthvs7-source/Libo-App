/**
 * Single registry for every bundled asset. Screens import from here instead of
 * calling `require()` themselves, so renaming or swapping an asset is a one-line
 * change and Metro bundles each file exactly once.
 */

export const images = {
  onboarding: {
    splashPawHeart: require('@assets/images/onboarding/splash-paw-heart.png'),
    helloCatSitting: require('@assets/images/onboarding/hello-cat-sitting.png'),
    /** Looping line-art animation: a hand writing in a notebook, steam rising from a mug. */
    explainerWriting: require('@assets/images/onboarding/explainer-writing.webp'),
    explainerTornPapers: require('@assets/images/onboarding/explainer-torn-papers.png'),
  },
  cats: {
    peekLedge: require('@assets/images/cats/cat-peek-ledge.png'),
    hanging: require('@assets/images/cats/cat-hanging.png'),
    peekNote: require('@assets/images/cats/cat-peek-note.png'),
    sidePeek: require('@assets/images/cats/cat-side-peek.png'),
    reading: require('@assets/images/cats/cat-reading.png'),
    happy: require('@assets/images/cats/cat-happy.png'),
  },
  /** Story covers (Magnific, monochrome clay renders on near-black). */
  storyCovers: {
    platoCave: require('@assets/images/stories/plato-cave.jpg'),
    nietzscheWhy: require('@assets/images/stories/nietzsche-why.jpg'),
    senecaTime: require('@assets/images/stories/seneca-time.jpg'),
    jungShadow: require('@assets/images/stories/jung-shadow.jpg'),
    epictetusControl: require('@assets/images/stories/epictetus-control.jpg'),
    aristotleHabit: require('@assets/images/stories/aristotle-habit.jpg'),
    marshmallowTest: require('@assets/images/stories/marshmallow-test.jpg'),
    peakEnd: require('@assets/images/stories/peak-end.jpg'),
    taxiBrain: require('@assets/images/stories/taxi-brain.jpg'),
    wanderingMind: require('@assets/images/stories/wandering-mind.jpg'),
    walkIdeas: require('@assets/images/stories/walk-ideas.jpg'),
    hopeCircuit: require('@assets/images/stories/hope-circuit.jpg'),
  },
  home: {
    catPeek: require('@assets/images/home/cat-home-peek.png'),
  },
} as const;

/** Lottie compositions exported from the Figma cats (4 s, 30 fps unless noted). */
export const lottie = {
  pawHeart: require('@assets/lottie/paw-heart.json'),
  sit: require('@assets/lottie/sit.json'),
  peek: require('@assets/lottie/peek.json'),
  peekSmall: require('@assets/lottie/peek-small.json'),
  hanging: require('@assets/lottie/hanging.json'),
  behind: require('@assets/lottie/behind.json'),
  bar: require('@assets/lottie/bar.json'),
  sidePeek: require('@assets/lottie/side-peek.json'),
  waving: require('@assets/lottie/waving.json'),
  reading: require('@assets/lottie/reading.json'),
  happy: require('@assets/lottie/happy.json'),
  wall: require('@assets/lottie/wall.json'),
  chair: require('@assets/lottie/chair.json'),
} as const;

/** Short one-shot effects. */
export const sounds = {
  tick: require('@assets/sounds/sfx/tick.wav'),
  heartPop: require('@assets/sounds/sfx/heart-pop.wav'),
  successChime: require('@assets/sounds/sfx/success-chime.wav'),
  pawUnlock: require('@assets/sounds/sfx/paw-unlock.wav'),
  paperRip: require('@assets/sounds/sfx/paper-rip.wav'),
  softBell: require('@assets/sounds/sfx/soft-bell.wav'),
  typeTick: require('@assets/sounds/sfx/type-tick.wav'),
  /** One soft bell per lit minute on the Me time ending, rising through a pentatonic scale. */
  glow1: require('@assets/sounds/sfx/glow-1.wav'),
  glow2: require('@assets/sounds/sfx/glow-2.wav'),
  glow3: require('@assets/sounds/sfx/glow-3.wav'),
  glow4: require('@assets/sounds/sfx/glow-4.wav'),
  glow5: require('@assets/sounds/sfx/glow-5.wav'),
  glow6: require('@assets/sounds/sfx/glow-6.wav'),
  glow7: require('@assets/sounds/sfx/glow-7.wav'),
  glow8: require('@assets/sounds/sfx/glow-8.wav'),
  meTimeAmbient: require('@assets/sounds/ambience/onboarding-ambient.wav'),
} as const;

/** Me time sounds: seamless loops (nature) and slow pieces with soft fades (music). */
export const ambience = {
  // music
  calmGarden: require('@assets/sounds/ambience/calm-garden.m4a'),
  softPiano: require('@assets/sounds/ambience/soft-piano.m4a'),
  warmPads: require('@assets/sounds/ambience/warm-pads.m4a'),
  guitarLullaby: require('@assets/sounds/ambience/guitar-lullaby.m4a'),
  nightLofi: require('@assets/sounds/ambience/night-lofi.m4a'),
  singingBowls: require('@assets/sounds/ambience/singing-bowls.m4a'),
  harmony: require('@assets/sounds/ambience/harmony.m4a'),
  musicBox: require('@assets/sounds/ambience/music-box.m4a'),
  universe: require('@assets/sounds/ambience/universe.m4a'),
  templeBells: require('@assets/sounds/ambience/temple-bells.m4a'),
  windChimes: require('@assets/sounds/ambience/wind-chimes.m4a'),
  // water
  gentleStream: require('@assets/sounds/ambience/gentle-stream.m4a'),
  ocean: require('@assets/sounds/ambience/ocean.m4a'),
  lake: require('@assets/sounds/ambience/lake.m4a'),
  creek: require('@assets/sounds/ambience/creek.m4a'),
  babblingBrook: require('@assets/sounds/ambience/babbling-brook.m4a'),
  gardenBrook: require('@assets/sounds/ambience/garden-brook.m4a'),
  waterfall: require('@assets/sounds/ambience/waterfall.m4a'),
  underwater: require('@assets/sounds/ambience/underwater.m4a'),
  caveDrips: require('@assets/sounds/ambience/cave-drips.m4a'),
  // rain
  rain: require('@assets/sounds/ambience/rain.m4a'),
  rainOnRoof: require('@assets/sounds/ambience/rain-on-roof.m4a'),
  monsoon: require('@assets/sounds/ambience/monsoon.m4a'),
  // nature
  forestMorning: require('@assets/sounds/ambience/forest-morning.m4a'),
  nightCrickets: require('@assets/sounds/ambience/night-crickets.m4a'),
  frogHealing: require('@assets/sounds/ambience/frog-pond.m4a'),
  grassland: require('@assets/sounds/ambience/grassland.m4a'),
  farm: require('@assets/sounds/ambience/farm.m4a'),
  desert: require('@assets/sounds/ambience/desert.m4a'),
  bambooGrove: require('@assets/sounds/ambience/bamboo-grove.m4a'),
  jungleDawn: require('@assets/sounds/ambience/jungle-dawn.m4a'),
  mountainWind: require('@assets/sounds/ambience/mountain-wind.m4a'),
  blizzard: require('@assets/sounds/ambience/blizzard.m4a'),
  // cosy and travel
  catPurr: require('@assets/sounds/ambience/cat-purr.m4a'),
  cabinInWoods: require('@assets/sounds/ambience/cabin.m4a'),
  campfire: require('@assets/sounds/ambience/campfire.m4a'),
  nightTrain: require('@assets/sounds/ambience/night-train.m4a'),
  sailboat: require('@assets/sounds/ambience/sailboat.m4a'),
} as const;

export type LottieName = keyof typeof lottie;
export type SoundName = keyof typeof sounds;
export type AmbienceName = keyof typeof ambience;
export type StoryCoverName = keyof typeof images.storyCovers;
/**
 * The 30 paw rewards. The art lives as SVG in assets/images/paws/svg and is compiled to
 * animatable path data by scripts/paw_svg.py (src/features/rewards/model/pawVectors.ts).
 */
export const PAW_IMAGE_NAMES = [
  'highFive',
  'yo',
  'love',
  'thumbsUp',
  'hello',
  'fistBump',
  'cozyCup',
  'bookworm',
  'micDrop',
  'napTime',
  'patPat',
  'tinyCrown',
  'boop',
  'peekaboo',
  'biscuits',
  'nightOwl',
  'earlyBird',
  'storySnack',
  'doubleTap',
  'purrsistent',
  'zoomies',
  'slowBlink',
  'feelingsDetective',
  'comebackCat',
  'perfectTen',
  'libraryCat',
  'fortnightFloof',
  'zenWhiskers',
  'moonPaw',
  'grandMeowster',
] as const;
export type PawImageName = (typeof PAW_IMAGE_NAMES)[number];
