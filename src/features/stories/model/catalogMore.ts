import type { Story } from './catalog';

/**
 * Old wisdom and famous experiments (added in the device review round).
 * Research lines are paraphrased. Quotes come from public-domain translations
 * (Ross 1925); everything else is a takeaway in Libo's words.
 */
export const MORE_STORIES: Story[] = [
  // ── Old wisdom, new days ──
  {
    id: 'turning-around-in-the-cave',
    topic: 'Old wisdom',
    title: 'Turning around in the cave',
    description: 'Plato’s oldest image for an overthinking mind, and why the light hurts at first.',
    author: 'Plato · The Republic, Book VII',
    readMinutes: 2,
    shape: 'cylinder',
    cover: 'platoCave',
    tags: ['myself', 'mood:anxious', 'reason:understand'],
    slides: [
      {
        kind: 'idea',
        lead: 'Plato imagined people chained in a cave, watching shadows on a wall and taking them for the whole world.',
        body: 'When one of them turns around and sees the fire and the daylight, it hurts their eyes before it frees them.',
        source: 'Plato · The Republic, Book VII (about 375 BC)',
      },
      {
        kind: 'research',
        lead: 'Psychologists call the shadows “cognitive distortions”: the stories a worried mind tells, like “everyone noticed” or “it will go wrong”.',
        body: 'Cognitive therapy, founded by Aaron Beck in the 1960s, works by turning around to look at what is actually there.',
        source: 'Aaron Beck · cognitive therapy',
      },
      {
        kind: 'shift',
        lead: 'The first look at the real thing can sting. That doesn’t mean you should go back to the shadows.',
        body: 'Writing a worry down is one way to turn around. On paper, a shadow is easier to check against the light.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write one worry. Under it, write what actually happened the last time you felt this way.',
      source: 'Based on Plato’s cave and cognitive therapy',
    },
  },
  {
    id: 'a-why-makes-the-how-lighter',
    topic: 'Old wisdom',
    title: 'A why makes the how lighter',
    description: 'Nietzsche’s idea that a reason can carry you through almost anything.',
    author: 'Friedrich Nietzsche · Twilight of the Idols, 1889',
    readMinutes: 2,
    shape: 'pyramid',
    cover: 'nietzscheWhy',
    tags: ['heavy', 'work', 'studies', 'mood:tired', 'reason:lighter'],
    slides: [
      {
        kind: 'idea',
        lead: 'Nietzsche wrote that if you have a why for your life, you can bear almost any how.',
        body: 'Hard days feel different when you can see what they are for.',
        source: 'Friedrich Nietzsche · Twilight of the Idols, Maxims 12 (paraphrased)',
      },
      {
        kind: 'research',
        lead: 'The psychiatrist Viktor Frankl quoted the line again and again after surviving the camps of the Second World War.',
        body: 'Later studies link a sense of purpose with better mood, sleep and health, even when life stays difficult.',
        source: 'Viktor Frankl · Man’s Search for Meaning, 1946',
      },
      {
        kind: 'shift',
        lead: 'A why doesn’t have to be grand. “So my sister can rely on me” counts. “So I can rest on Sunday” counts.',
        body: 'Small reasons, named out loud, are often enough to carry a heavy week.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Finish this sentence tonight: “The hard part of this week is worth it because…”',
      source: 'Based on Nietzsche and Viktor Frankl',
    },
  },
  {
    id: 'life-is-long-if-you-use-it',
    topic: 'Old wisdom',
    title: 'Life is long, if you use it',
    description: 'Seneca’s 2,000-year-old answer to “where did the day go?”',
    author: 'Seneca · On the Shortness of Life',
    readMinutes: 2,
    shape: 'stack',
    cover: 'senecaTime',
    tags: ['work', 'loudest:allday', 'mood:tired'],
    slides: [
      {
        kind: 'idea',
        lead: 'Seneca argued that life isn’t short. We make it short by handing our hours to everything except ourselves.',
        body: 'We guard our money carefully, he said, and give our time away to anyone who asks.',
        source: 'Seneca · On the Shortness of Life (about AD 49), paraphrased',
      },
      {
        kind: 'research',
        lead: 'Researchers call the modern version “time poverty”: the feeling of having too much to do and no time for it.',
        body: 'In large surveys, people who felt time-poor were less happy than people with less money but more free time.',
        source: 'Ashley Whillans · Harvard Business School',
      },
      {
        kind: 'shift',
        lead: 'You can’t add hours to the day. You can decide that a few of them are yours.',
        body: 'Even five protected minutes tell your mind that your time belongs to you.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Pick five minutes tomorrow that nobody else can have. Put them in your calendar like a meeting.',
      source: 'Based on Seneca',
    },
  },
  {
    id: 'meeting-your-shadow',
    topic: 'Old wisdom',
    title: 'Meeting your shadow',
    description:
      'Carl Jung on the parts of ourselves we hide, and why they get louder when ignored.',
    author: 'Carl Jung · psychiatrist',
    readMinutes: 2,
    shape: 'sphere',
    cover: 'jungShadow',
    tags: ['myself', 'mood:angry', 'reason:understand'],
    slides: [
      {
        kind: 'idea',
        lead: 'Jung called the parts of ourselves we don’t like to see “the shadow”: jealousy, anger, neediness, fear.',
        body: 'Pushed away, they don’t disappear. They show up sideways, in snapping at people or in sudden low moods.',
        source: 'Carl Jung · Aion, 1951 (paraphrased)',
      },
      {
        kind: 'research',
        lead: 'Jung noticed that what irritates us most in other people often points to something we refuse in ourselves.',
        body: 'Psychologists today call this projection. Studies on emotion suppression find that hiding a feeling doesn’t make it go away, and tends to leave people feeling worse.',
        source: 'Gross & John · Stanford, 2003',
      },
      {
        kind: 'shift',
        lead: 'You don’t have to like your shadow. You only have to say hello to it.',
        body: 'Naming “I felt jealous today” takes away most of its sting.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Think of someone who annoyed you lately. Write one line: “What it might say about me is…”',
      source: 'Based on Carl Jung',
    },
  },
  {
    id: 'only-some-things-are-yours',
    topic: 'Old wisdom',
    title: 'Only some things are yours',
    description:
      'The opening line of a slave-turned-philosopher’s handbook, still the best worry filter.',
    author: 'Epictetus · Enchiridion',
    readMinutes: 2,
    shape: 'cube',
    cover: 'epictetusControl',
    tags: ['future', 'mood:anxious', 'loudest:night', 'heavy'],
    slides: [
      {
        kind: 'idea',
        lead: 'Epictetus was born a slave in the Roman Empire and became one of its most loved teachers.',
        body: 'His handbook starts by splitting life in two: what is up to us, and what is not.',
        source: 'Epictetus · Enchiridion (about AD 125)',
      },
      {
        kind: 'research',
        lead: 'Modern therapy uses the same split. Acceptance and commitment therapy asks: can I change this, or can I make room for it?',
        body: 'Worry shrinks when effort goes only to the part you can actually move.',
        source: 'Steven Hayes · acceptance and commitment therapy',
      },
      {
        kind: 'shift',
        lead: 'Their reply, the weather, the result: not yours. Your effort, your words, your next step: yours.',
        body: 'Sorting a worry into those two piles is often enough to let half of it go.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Sort tonight’s worry into two piles: mine, and not mine. Spend your energy only on the first.',
      source: 'Based on Epictetus, Enchiridion 1',
    },
  },
  {
    id: 'you-become-what-you-repeat',
    topic: 'Old wisdom',
    title: 'You become what you repeat',
    description: 'Aristotle on character, and the famous quote he never actually wrote.',
    author: 'Aristotle · Nicomachean Ethics, Book II',
    readMinutes: 2,
    shape: 'stack',
    cover: 'aristotleHabit',
    tags: ['myself', 'reason:understand', 'mood:good'],
    slides: [
      {
        kind: 'idea',
        lead: 'Aristotle believed nobody is simply born brave or kind. We become those things by doing them, again and again.',
        body: 'Character, for him, is a habit you practise.',
        source: 'Aristotle · Nicomachean Ethics, Book II (about 340 BC)',
      },
      {
        kind: 'research',
        lead: '“We are what we repeatedly do” is often credited to Aristotle. It was really the historian Will Durant, summing him up in 1926.',
        body: 'Habit research agrees with both: small actions repeated in the same place and time slowly become automatic.',
        source: 'Phillippa Lally et al. · University College London, 2010',
      },
      {
        kind: 'shift',
        lead: 'You don’t need to become a calm person overnight. You need one calm minute, repeated.',
        body: 'Every note on your wall is a small vote for who you are becoming.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'We become just by doing just acts, temperate by doing temperate acts, brave by doing brave acts.',
      author: 'Aristotle',
      source: 'Nicomachean Ethics, II.1 (W. D. Ross translation, 1925)',
    },
  },
  // ── Famous experiments ──
  {
    id: 'the-marshmallow-test',
    topic: 'Experiments',
    title: 'The marshmallow test, retold',
    description: 'The famous willpower study, and what a bigger replication found decades later.',
    author: 'Walter Mischel · Stanford, 1972',
    readMinutes: 2,
    shape: 'sphere',
    cover: 'marshmallowTest',
    tags: ['studies', 'future', 'reason:understand'],
    slides: [
      {
        kind: 'idea',
        lead: 'Children were offered one marshmallow now, or two if they could wait alone with it for about 15 minutes.',
        body: 'Some sang, covered their eyes or turned away. Those tricks worked better than sheer willpower.',
        source: 'Walter Mischel et al. · Stanford, 1972',
      },
      {
        kind: 'research',
        lead: 'For years the test was said to predict success in life. A larger study in 2018 found the link was much weaker once family background was counted.',
        body: 'Waiting depends a lot on whether you can trust the second marshmallow will really come.',
        source: 'Watts, Duncan & Quan · Psychological Science, 2018',
      },
      {
        kind: 'shift',
        lead: 'Self-control isn’t a fixed trait you either have or don’t. It is mostly strategy and trust.',
        body: 'Make the temptation harder to see, and make the reward feel real.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Put one distraction out of sight tonight, like your phone in another room for your Me time.',
      source: 'Based on Walter Mischel’s research',
    },
  },
  {
    id: 'how-endings-colour-memories',
    topic: 'Experiments',
    title: 'How endings colour memories',
    description: 'Why a day is remembered by its best moment and its last one: the peak-end rule.',
    author: 'Daniel Kahneman · psychologist',
    readMinutes: 2,
    shape: 'pyramid',
    cover: 'peakEnd',
    tags: ['mood:low', 'reason:lighter'],
    slides: [
      {
        kind: 'idea',
        lead: 'In a 1990s study, patients rated an uncomfortable medical procedure. Their memory of it barely depended on how long it lasted.',
        body: 'What mattered was the worst moment and the last few minutes.',
        source: 'Redelmeier & Kahneman · 1996',
      },
      {
        kind: 'research',
        lead: 'Kahneman called it the peak-end rule. When a procedure ended more gently, people remembered the whole thing as less bad.',
        body: 'Our memory keeps a highlight reel, not a full recording.',
        source: 'Daniel Kahneman · Thinking, Fast and Slow, 2011',
      },
      {
        kind: 'shift',
        lead: 'You can’t always fix a hard day. You can give it a softer ending.',
        body: 'A few quiet minutes or one kind line before bed changes how the day is stored.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'End tonight on purpose: one line about the best moment of your day, however small.',
      source: 'Based on the peak-end rule',
    },
  },
  {
    id: 'the-taxi-drivers-brains',
    topic: 'Experiments',
    title: 'The taxi drivers’ brains',
    description: 'London cabbies showed that adult brains keep changing with practice.',
    author: 'Eleanor Maguire · University College London',
    readMinutes: 2,
    shape: 'cylinder',
    cover: 'taxiBrain',
    tags: ['studies', 'work', 'reason:understand'],
    slides: [
      {
        kind: 'idea',
        lead: 'To earn their licence, London taxi drivers memorise about 25,000 streets. It takes years and is known as “the Knowledge”.',
        source: 'Transport for London',
      },
      {
        kind: 'research',
        lead: 'Brain scans showed that experienced drivers had a larger back part of the hippocampus, the area that maps space.',
        body: 'The longer they had driven, the bigger the difference. Their brains had grown to fit their practice.',
        source: 'Maguire et al. · PNAS, 2000',
      },
      {
        kind: 'shift',
        lead: 'Your brain is still being shaped by what you do every day, including how you speak to yourself.',
        body: 'Calm, practised often, gets easier to find.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Choose one small thing to practise this week, like one minute of slow breathing. Same time each day.',
      source: 'Based on research on neuroplasticity',
    },
  },
  {
    id: 'a-wandering-mind',
    topic: 'Experiments',
    title: 'A wandering mind',
    description:
      'A study that pinged thousands of phones found where our minds go, and how it feels.',
    author: 'Killingsworth & Gilbert · Harvard, 2010',
    readMinutes: 2,
    shape: 'sphere',
    cover: 'wanderingMind',
    tags: ['loudest:allday', 'mood:anxious', 'reason:night'],
    slides: [
      {
        kind: 'idea',
        lead: 'An iPhone app asked thousands of people at random moments: what are you doing, and what are you thinking about?',
        source: 'Killingsworth & Gilbert · Science, 2010',
      },
      {
        kind: 'research',
        lead: 'Nearly half the time, people were thinking about something other than what they were doing.',
        body: 'They were usually less happy when it wandered. Even pleasant daydreams didn’t make them happier than staying present.',
        source: 'Killingsworth & Gilbert · Science, 2010',
      },
      {
        kind: 'shift',
        lead: 'A wandering mind isn’t a flaw. It’s the default. Coming back is the skill.',
        body: 'Each time you notice you drifted and return to your breath or your cup of tea, that is the practice.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Next time you catch your mind elsewhere, name where it went (“planning”, “replaying”), then come back.',
      source: 'Based on Killingsworth & Gilbert',
    },
  },
  {
    id: 'walking-for-ideas',
    topic: 'Experiments',
    title: 'Walking for ideas',
    description: 'Why a short walk can unstick a problem that hours at a desk could not.',
    author: 'Oppezzo & Schwartz · Stanford, 2014',
    readMinutes: 2,
    shape: 'stack',
    cover: 'walkIdeas',
    tags: ['work', 'studies', 'mood:tired'],
    slides: [
      {
        kind: 'idea',
        lead: 'Philosophers have long walked to think. Nietzsche said his best thoughts came while walking.',
        source: 'Friedrich Nietzsche · Twilight of the Idols, 1889 (paraphrased)',
      },
      {
        kind: 'research',
        lead: 'Stanford students came up with more creative uses for everyday objects while walking, even on a treadmill facing a wall.',
        body: 'Creative output went up by around 60 percent compared with sitting, and stayed higher just after the walk.',
        source: 'Oppezzo & Schwartz · Journal of Experimental Psychology, 2014',
      },
      {
        kind: 'shift',
        lead: 'Stuck isn’t always a thinking problem. Sometimes it’s a sitting problem.',
        body: 'A ten-minute walk is not a break from the work. It is part of it.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Take your next worry for a ten-minute walk. No phone. Write down whatever comes up after.',
      source: 'Based on Oppezzo & Schwartz',
    },
  },
  {
    id: 'hope-can-be-learned',
    topic: 'Experiments',
    title: 'Hope can be learned',
    description: 'How the scientist behind “learned helplessness” discovered he had it backwards.',
    author: 'Martin Seligman & Steven Maier',
    readMinutes: 2,
    shape: 'pyramid',
    cover: 'hopeCircuit',
    tags: ['heavy', 'mood:low', 'reason:lighter', 'coping:keep'],
    slides: [
      {
        kind: 'idea',
        lead: 'In the 1960s, Seligman and Maier described “learned helplessness”: after setbacks we can’t control, we stop trying.',
        source: 'Seligman & Maier · 1967',
      },
      {
        kind: 'research',
        lead: 'Fifty years later, with brain science, they revised it. Feeling stuck is the brain’s default. What we learn is that we have some control.',
        body: 'A circuit in the prefrontal cortex can switch the alarm off when we notice that our actions matter.',
        source: 'Maier & Seligman · Psychological Review, 2016',
      },
      {
        kind: 'shift',
        lead: 'Hope isn’t a mood you wait for. It grows each time you see that something you did made a difference.',
        body: 'Small wins count. They teach the brain it can move things.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write down one thing you did today that changed something, even slightly. That’s the circuit learning.',
      source: 'Based on Maier & Seligman, 2016',
    },
  },
];
