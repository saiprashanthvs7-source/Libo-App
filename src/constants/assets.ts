/**
 * Single registry for every bundled asset. Screens import from here instead of
 * calling `require()` themselves, so renaming or swapping an asset is a one-line
 * change and Metro bundles each file exactly once.
 */

export const images = {
  onboarding: {
    splashPawHeart: require('@assets/images/onboarding/splash-paw-heart.png'),
    helloCatSitting: require('@assets/images/onboarding/hello-cat-sitting.png'),
    explainerWallNotes: require('@assets/images/onboarding/explainer-wall-notes.png'),
    explainerMeTimeCat: require('@assets/images/onboarding/explainer-metime-cat.png'),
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
  home: {
    catPeek: require('@assets/images/home/cat-home-peek.png'),
    wallBackground: require('@assets/images/home/home-wall-bg.png'),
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

export const sounds = {
  tick: require('@assets/sounds/tick.wav'),
  heartPop: require('@assets/sounds/heart-pop.wav'),
  successChime: require('@assets/sounds/success-chime.wav'),
  meTimeAmbient: require('@assets/sounds/metime-ambient.wav'),
} as const;

export type LottieName = keyof typeof lottie;
export type SoundName = keyof typeof sounds;
