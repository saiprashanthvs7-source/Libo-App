import type { StoryCoverName } from '@/constants/assets';
import type { Coping, Loudest, Reason, Topic } from '@/features/onboarding/model/types';

import { MORE_STORIES } from './catalogMore';

export type StoryShapeName = 'cube' | 'stack' | 'pyramid' | 'cylinder' | 'sphere';

export type StoryTag =
  | Topic
  | `loudest:${Loudest}`
  | `coping:${Coping}`
  | `reason:${Reason}`
  | `mood:${'anxious' | 'low' | 'angry' | 'tired' | 'calm' | 'good'}`
  | 'heavy';

/** One full-screen slide in the dark reader. */
export type StorySlide = {
  kind: 'idea' | 'research' | 'shift';
  /** Big line, set in the display font. */
  lead: string;
  /** One or two supporting sentences. */
  body?: string;
  source?: string;
};

export type StoryEnding =
  | { kind: 'quote'; text: string; author: string; source: string }
  | { kind: 'takeaway'; text: string; source: string };

export type Story = {
  id: string;
  /** Short topic label shown in the eyebrow, e.g. "NIGHT". */
  topic: string;
  title: string;
  description: string;
  /** The person behind the idea, shown on cards: "Blaise Pascal · Pensées". */
  author: string;
  readMinutes: number;
  shape: StoryShapeName;
  /** Optional cover art (assets/images/stories); the shape is the fallback. */
  cover?: StoryCoverName;
  tags: StoryTag[];
  slides: StorySlide[];
  ending: StoryEnding;
};

export type Collection = {
  id: string;
  title: string;
  subtitle: string;
  storyIds: string[];
};

/**
 * Phase 2 ships a local library. Later it moves to Supabase and "For you"
 * uses note embeddings; the `Story` shape stays the same. Research lines are
 * paraphrased; quotes are from public-domain translations unless noted.
 */
export const STORIES: Story[] = [
  // ── Stories Libo picks from your answers and notes (tags drive pickStories) ──
  {
    id: 'loud-at-night',
    topic: 'Night',
    title: 'Why your mind gets loud at night',
    description: 'Quiet rooms turn up the volume on worry. One small habit turns it down.',
    author: 'Michael Scullin · Baylor, 2018',
    readMinutes: 2,
    shape: 'cube',
    tags: ['loudest:night', 'reason:night', 'mood:anxious', 'mood:tired'],
    slides: [
      {
        kind: 'idea',
        lead: 'At night, nothing competes with your thoughts.',
        body: 'All day, noise and tasks keep worries in the background. In a dark, quiet room they finally get the whole stage.',
      },
      {
        kind: 'research',
        lead: 'Writing tomorrow down helped people fall asleep faster.',
        body: 'In a sleep-lab study, people who spent five minutes writing a to-do list for the next day fell asleep sooner than people who wrote about what they had already done.',
        source: 'Scullin et al. · Journal of Experimental Psychology, 2018',
      },
      {
        kind: 'shift',
        lead: 'Your brain can let go once it trusts the paper.',
        body: 'An open loop keeps asking to be remembered. A written line tells it the job is held somewhere safe until morning.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Tonight, write three things for tomorrow. Then let the page hold them.',
      source: 'Based on Scullin et al., 2018',
    },
  },
  {
    id: 'holding-it-in',
    topic: 'Keeping it in',
    title: 'Holding it in has a weight',
    description: 'Why naming a feeling makes it smaller, from a UCLA study.',
    author: 'Matthew Lieberman · UCLA',
    readMinutes: 3,
    shape: 'stack',
    tags: ['coping:keep', 'heavy'],
    slides: [
      {
        kind: 'idea',
        lead: 'Pushing a feeling down takes effort.',
        body: 'Keeping a calm face while something hurts uses energy, even when no one can tell.',
      },
      {
        kind: 'research',
        lead: 'People who often hide their feelings report feeling worse.',
        body: 'Studies of emotion suppression found it linked to lower wellbeing and closer relationships feeling harder, compared with people who reframe or express what they feel.',
        source: 'Gross & John · Journal of Personality and Social Psychology, 2003',
      },
      {
        kind: 'shift',
        lead: 'You don’t have to tell anyone. Just tell the page.',
        body: 'Putting a feeling into words, even privately, is a different move from hiding it. Naming it gives it edges.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Finish this line tonight: “Right now I feel…”. One word is enough.',
      source: 'Based on research on affect labelling (Lieberman et al., 2007)',
    },
  },
  {
    id: 'work-follows-home',
    topic: 'Work',
    title: 'When work follows you home',
    description: 'How to leave the day at the door, even when your inbox doesn’t.',
    author: 'Sabine Sonnentag · psychologist',
    readMinutes: 2,
    shape: 'pyramid',
    tags: ['work', 'loudest:allday', 'reason:quiet', 'mood:tired'],
    slides: [
      {
        kind: 'idea',
        lead: 'You left work. Your head didn’t.',
        body: 'Replaying a meeting at dinner is your mind trying to finish something it never got to close.',
      },
      {
        kind: 'research',
        lead: 'Switching off after work is linked to feeling better the next day.',
        body: 'Research on “psychological detachment” finds that people who mentally step away from work in the evening report more energy and less exhaustion.',
        source: 'Sonnentag & Fritz · research on recovery from work',
      },
      {
        kind: 'shift',
        lead: 'Give the day a clear ending.',
        body: 'A short shutdown ritual helps: note what’s unfinished, pick tomorrow’s first task, then say “done for today”.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write one line: the first thing you’ll do tomorrow. Then close the laptop on purpose.',
      source: 'Based on research on psychological detachment',
    },
  },
  {
    id: 'kind-to-yourself',
    topic: 'Myself',
    title: 'Being kind to yourself, for real',
    description: 'Talk to yourself the way you’d talk to a friend. It works.',
    author: 'Kristin Neff · psychologist',
    readMinutes: 3,
    shape: 'cylinder',
    tags: ['myself', 'reason:understand', 'mood:low'],
    slides: [
      {
        kind: 'idea',
        lead: 'You’d never talk to a friend the way you talk to yourself.',
        body: 'Most of us save our harshest words for the person in the mirror.',
      },
      {
        kind: 'research',
        lead: 'Kindness after a mistake made people try harder, not less.',
        body: 'In experiments, people who were encouraged to treat a failure with self-compassion studied longer for a retake than those who were just told to feel good about themselves.',
        source: 'Breines & Chen · Personality and Social Psychology Bulletin, 2012',
      },
      {
        kind: 'shift',
        lead: 'Self-compassion isn’t letting yourself off the hook.',
        body: 'It’s staying on your own side while you fix things. That makes it easier to look at what went wrong.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write what you’d say to a friend in your place. Then read it as if it’s for you.',
      source: 'Based on Kristin Neff’s work on self-compassion',
    },
  },
  {
    id: 'worrying-about-later',
    topic: 'The future',
    title: 'Worrying about later, today',
    description: 'Why the mind rehearses tomorrow, and how to bring it back.',
    author: 'Thomas Borkovec · psychologist',
    readMinutes: 2,
    shape: 'sphere',
    tags: ['future', 'mood:anxious'],
    slides: [
      {
        kind: 'idea',
        lead: 'Worry feels useful. It rarely is.',
        body: 'Your mind runs every bad version of tomorrow, as if rehearsing could protect you.',
      },
      {
        kind: 'research',
        lead: 'Giving worry a set time made it smaller.',
        body: 'In early studies, people who postponed their worries to one short daily “worry period” reported worrying less through the rest of the day.',
        source: 'Borkovec et al. · Behaviour Research and Therapy, 1983',
      },
      {
        kind: 'shift',
        lead: 'You don’t have to stop the worry. Just give it an appointment.',
        body: 'When it shows up early, tell it: “Not now. Tonight, on the page.”',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'There are more things, Lucilius, likely to frighten us than there are to crush us.',
      author: 'Seneca',
      source: 'Letters to Lucilius, Letter 13 (Gummere translation, 1917)',
    },
  },
  {
    id: 'exam-brain',
    topic: 'Studies',
    title: 'Exam brain is a real thing',
    description: 'Stress narrows focus. Ten minutes of writing widens it again.',
    author: 'Ramirez & Beilock · University of Chicago',
    readMinutes: 2,
    shape: 'stack',
    tags: ['studies', 'mood:anxious'],
    slides: [
      {
        kind: 'idea',
        lead: 'You know it. Then the exam starts and it’s gone.',
        body: 'Worry uses the same working memory you need to recall what you studied.',
      },
      {
        kind: 'research',
        lead: 'Writing worries down before a test raised anxious students’ scores.',
        body: 'Students who wrote freely about their test worries for ten minutes beforehand did better than anxious students who sat quietly.',
        source: 'Ramirez & Beilock · Science, 2011',
      },
      {
        kind: 'shift',
        lead: 'Empty the worry onto paper, so your head has room.',
        body: 'It isn’t about fixing the fear. It’s about getting it out of the space you need.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Before your next exam or viva, write for ten minutes about what scares you.',
      source: 'Based on Ramirez & Beilock, 2011',
    },
  },
  {
    id: 'family-weather',
    topic: 'Family',
    title: 'Love and friction under one roof',
    description: 'You can care deeply and still need a door that closes.',
    author: 'Murray Bowen · family systems theory',
    readMinutes: 3,
    shape: 'cube',
    tags: ['family', 'mood:angry'],
    slides: [
      {
        kind: 'idea',
        lead: 'Family knows exactly where your buttons are.',
        body: 'They helped install them. That’s why one comment can undo a whole good day.',
      },
      {
        kind: 'research',
        lead: 'Staying close without being swept up is a skill.',
        body: 'Family systems theory calls it differentiation: keeping your own feelings and choices while still staying connected to the people you love.',
        source: 'Murray Bowen · family systems theory',
      },
      {
        kind: 'shift',
        lead: 'Notice the pull before you react.',
        body: 'Naming it to yourself (“I’m getting pulled in”) buys a second to choose your answer.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write what you felt, then what you actually want. They’re often different.',
      source: 'Based on Bowen family systems theory',
    },
  },
  {
    id: 'missing-someone',
    topic: 'Love life',
    title: 'The quiet after a message',
    description: 'Why waiting for a reply feels so loud, and what helps.',
    author: 'de Berker et al. · UCL',
    readMinutes: 2,
    shape: 'sphere',
    tags: ['love', 'mood:low', 'mood:anxious'],
    slides: [
      {
        kind: 'idea',
        lead: 'Two blue ticks. No reply. Your mind fills the silence.',
        body: 'Not knowing can feel worse than bad news.',
      },
      {
        kind: 'research',
        lead: 'Uncertainty was more stressful than certain bad news.',
        body: 'In a lab study, people were most stressed when they couldn’t predict whether something unpleasant would happen, more than when they knew it would.',
        source: 'de Berker et al. · Nature Communications, 2016',
      },
      {
        kind: 'shift',
        lead: 'You can’t control the reply. You can control the wait.',
        body: 'Put the phone face down. Write the story your mind is telling, then ask if it’s the only one.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write the worst story, then one kinder story. Both are guesses.',
      source: 'Based on research on uncertainty and stress',
    },
  },
  {
    id: 'friends-drift',
    topic: 'Friends',
    title: 'When friends drift a little',
    description: 'Most friendships bend, not break. Here is how to tell.',
    author: 'Robin Dunbar · Oxford',
    readMinutes: 2,
    shape: 'cylinder',
    tags: ['friends', 'mood:low'],
    slides: [
      {
        kind: 'idea',
        lead: 'Fewer calls doesn’t always mean less care.',
        body: 'New jobs, cities and seasons pull people in different directions.',
      },
      {
        kind: 'research',
        lead: 'Friendships fade without time, not without love.',
        body: 'Robin Dunbar’s research suggests closeness depends a lot on how often we see or talk to someone, and drops slowly when contact stops.',
        source: 'Robin Dunbar · research on friendship',
      },
      {
        kind: 'shift',
        lead: 'A small message often restarts a big friendship.',
        body: '“Saw this and thought of you” costs ten seconds and says a lot.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write the name of one friend you miss. Tomorrow, send them one line.',
      source: 'Based on Robin Dunbar’s friendship research',
    },
  },
  {
    id: 'money-weight',
    topic: 'Money',
    title: 'Money worries take up room',
    description: 'Worry about money uses up the same space you think with.',
    author: 'Mullainathan & Shafir · Scarcity',
    readMinutes: 2,
    shape: 'pyramid',
    tags: ['money', 'heavy'],
    slides: [
      {
        kind: 'idea',
        lead: 'Money stress follows you into every room.',
        body: 'Even when you’re not looking at the bank app, part of your mind is.',
      },
      {
        kind: 'research',
        lead: 'Thinking about money problems lowered test performance.',
        body: 'When people with tight budgets were asked to think about a big expense, they scored lower on reasoning tasks, as if worry used up mental bandwidth.',
        source: 'Mani et al. · Science, 2013',
      },
      {
        kind: 'shift',
        lead: 'Writing the number down gives it a size.',
        body: 'A vague fear feels endless. A written amount, with one next step, is something you can work on.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write the one money thing on your mind, and one small step for this week.',
      source: 'Based on research on scarcity and bandwidth',
    },
  },
  {
    id: 'body-signals',
    topic: 'Health',
    title: 'Your body notices first',
    description: 'Tight jaw, short sleep: small signals worth noticing.',
    author: 'Research on interoception',
    readMinutes: 3,
    shape: 'sphere',
    tags: ['health', 'mood:tired'],
    slides: [
      {
        kind: 'idea',
        lead: 'Stress often shows up in the body before the mind.',
        body: 'A clenched jaw, shallow breaths, shoulders up near your ears.',
      },
      {
        kind: 'research',
        lead: 'Noticing body signals is a skill you can practise.',
        body: 'Psychologists call it interoception: sensing what’s happening inside your body. People who tune in can often name their feelings earlier.',
        source: 'Research on interoception and emotion',
      },
      {
        kind: 'shift',
        lead: 'Check in from the top of your head to your feet.',
        body: 'Where is it tight? You don’t have to fix it. Just notice, and breathe out slowly.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write where you feel today in your body. One word for each place.',
      source: 'Based on research on interoception',
    },
  },
  {
    id: 'lighter-after-hard-days',
    topic: 'Hard days',
    title: 'How to feel lighter after a hard day',
    description: 'A three-line note that helps your brain close the loop.',
    author: 'Martin Seligman · positive psychology',
    readMinutes: 2,
    shape: 'cube',
    tags: ['reason:lighter', 'heavy', 'mood:low'],
    slides: [
      {
        kind: 'idea',
        lead: 'Hard days leave a heavy last scene.',
        body: 'The mind tends to replay the worst moment, not the whole day.',
      },
      {
        kind: 'research',
        lead: 'Three good things, every night for a week.',
        body: 'People who wrote down three things that went well each day, and why, reported feeling happier for months afterwards in one well-known study.',
        source: 'Seligman et al. · American Psychologist, 2005',
      },
      {
        kind: 'shift',
        lead: 'You’re not ignoring the hard part. You’re adding the rest.',
        body: 'The good things were real too. They just didn’t shout.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Before bed, write three small things that went okay today, and why.',
      source: 'Based on Seligman et al., 2005',
    },
  },

  // ── Time with yourself ──
  {
    id: 'sitting-quietly',
    topic: 'Time with yourself',
    title: 'Sitting quietly in a room',
    description:
      'Why a few minutes alone feels so hard, and what a 17th-century mathematician noticed about it.',
    author: 'Blaise Pascal · Pensées, 1670',
    readMinutes: 2,
    shape: 'cube',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'Pascal believed much of our restlessness comes from one thing: we struggle to sit still with our own thoughts.',
        body: 'So we reach for noise, news, anything, to avoid being alone with ourselves.',
        source: 'Blaise Pascal · Pensées, fragment 139',
      },
      {
        kind: 'research',
        lead: 'In 2014, researchers asked people to sit alone with their thoughts for 6–15 minutes.',
        body: 'Many chose to give themselves a mild electric shock instead of just sitting there. Quiet felt harder than pain.',
        source: 'Timothy Wilson et al. · Science, 2014',
      },
      {
        kind: 'shift',
        lead: 'Being alone isn’t the hard part. Being alone with nothing to hold on to is.',
        body: 'A slow breath, a soft sound, a few written lines: give the mind one gentle anchor and solitude turns into rest.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'All of humanity’s problems stem from man’s inability to sit quietly in a room alone.',
      author: 'Blaise Pascal',
      source: 'Pensées, 1670 (fragment 139, common English translation)',
    },
  },
  {
    id: 'glory-of-being-alone',
    topic: 'Time with yourself',
    title: 'The glory of being alone',
    description: 'Loneliness and solitude look the same from outside. They feel nothing alike.',
    author: 'Paul Tillich · theologian',
    readMinutes: 3,
    shape: 'sphere',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'Being alone can hurt, or it can heal.',
        body: 'The room is the same. What changes is whether you feel left, or whether you chose to be there.',
      },
      {
        kind: 'research',
        lead: 'Chosen solitude tends to calm people down.',
        body: 'In studies where people spent fifteen minutes alone without a phone, strong feelings, good and bad, softened. Many described it as relaxing.',
        source: 'Nguyen, Ryan & Deci · Personality and Social Psychology Bulletin, 2018',
      },
      {
        kind: 'shift',
        lead: 'Call it solitude, and it starts to feel like a choice.',
        body: 'Five minutes you picked for yourself is not the same as five minutes you were left with.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'It has created the word “solitude” to express the glory of being alone.',
      author: 'Paul Tillich',
      source: 'The Eternal Now, 1963 (short excerpt)',
    },
  },
  {
    id: 'boredom-is-good',
    topic: 'Time with yourself',
    title: 'Why boredom is good for you',
    description: 'A dull task, then a spark. What a boring study found about ideas.',
    author: 'Sandi Mann · psychologist',
    readMinutes: 2,
    shape: 'pyramid',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'We fill every empty minute with a screen.',
        body: 'Waiting in line, the lift, the kettle. Boredom barely gets a chance.',
      },
      {
        kind: 'research',
        lead: 'People who did something boring came up with more ideas afterwards.',
        body: 'Participants who first copied numbers from a phone book then thought of more creative uses for plastic cups than people who skipped the dull task.',
        source: 'Mann & Cadman · Creativity Research Journal, 2014',
      },
      {
        kind: 'shift',
        lead: 'A wandering mind is a working mind.',
        body: 'When nothing pulls at you, your thoughts start to connect things on their own.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Next time you wait for something, leave the phone in your pocket. See where your mind goes.',
      source: 'Based on Mann & Cadman, 2014',
    },
  },
  {
    id: 'doing-nothing',
    topic: 'Time with yourself',
    title: 'Doing nothing, on purpose',
    description: 'Rest isn’t a reward you earn. It’s part of the work of being a person.',
    author: 'Jenny Odell · How to Do Nothing',
    readMinutes: 2,
    shape: 'cylinder',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'Every app wants a slice of your attention.',
        body: 'Feeds are built to keep you scrolling. Your own thoughts don’t send notifications.',
      },
      {
        kind: 'research',
        lead: 'Writer Jenny Odell argues that “doing nothing” is a way to take your attention back.',
        body: 'In her book, she describes simply watching birds in a park as a practice: noticing what’s around you instead of what’s trending.',
        source: 'Jenny Odell · How to Do Nothing, 2019 (paraphrased)',
      },
      {
        kind: 'shift',
        lead: 'Nothing is something, if you choose it.',
        body: 'Five minutes of looking out of a window is time you spent on yourself.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'I never found the companion that was so companionable as solitude.',
      author: 'Henry David Thoreau',
      source: 'Walden, 1854',
    },
  },
  {
    id: 'alone-not-lonely',
    topic: 'Time with yourself',
    title: 'Alone, not lonely',
    description: 'Why being able to be alone makes you better at being with others.',
    author: 'Sherry Turkle · MIT',
    readMinutes: 3,
    shape: 'stack',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'We reach for the phone the moment we’re alone.',
        body: 'A few seconds of quiet, and the hand is already moving.',
      },
      {
        kind: 'research',
        lead: 'Sherry Turkle argues that the ability to be alone is where connection starts.',
        body: 'In her research on technology and conversation, she suggests that if we can’t be alone, we tend to use other people just to feel less anxious.',
        source: 'Sherry Turkle · Reclaiming Conversation, 2015 (paraphrased)',
      },
      {
        kind: 'shift',
        lead: 'Time with yourself is practice for time with others.',
        body: 'When you know your own thoughts, you bring more of yourself to every conversation.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Next time you’re alone for a minute, don’t reach for the phone. Notice what you’re thinking about.',
      source: 'Based on Sherry Turkle’s research on solitude and conversation',
    },
  },

  // ── Words make it lighter ──
  {
    id: 'naming-the-storm',
    topic: 'Words',
    title: 'Naming the storm',
    description: 'Put a feeling into a word and your brain’s alarm gets quieter.',
    author: 'Matthew Lieberman · UCLA',
    readMinutes: 2,
    shape: 'stack',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'A feeling without a name feels bigger than it is.',
        body: 'It’s everywhere and nowhere. You just know something’s off.',
      },
      {
        kind: 'research',
        lead: 'Naming an emotion quieted the brain’s alarm.',
        body: 'In brain scans, people who labelled the emotion in a photo (“angry”, “scared”) showed less activity in the amygdala than people who just looked.',
        source: 'Lieberman et al. · Psychological Science, 2007',
      },
      {
        kind: 'shift',
        lead: 'You don’t need the perfect word. Any word helps.',
        body: '“Annoyed”, “heavy”, “a bit lost”. Close enough is enough.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Pick one word for how you feel right now, and write it at the top of a note.',
      source: 'Based on Lieberman et al., 2007',
    },
  },
  {
    id: 'fifteen-minutes-writing',
    topic: 'Words',
    title: '15 minutes of writing',
    description: 'The study that started it all: writing about hard things, a few days in a row.',
    author: 'James Pennebaker · psychologist',
    readMinutes: 3,
    shape: 'cube',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'Some things are too heavy to say out loud.',
        body: 'But they can still come out, one line at a time.',
      },
      {
        kind: 'research',
        lead: 'Writing about deep feelings for 15 minutes, four days in a row.',
        body: 'Students who wrote about their hardest experiences made fewer visits to the health centre in the following months than students who wrote about everyday topics.',
        source: 'Pennebaker & Beall · Journal of Abnormal Psychology, 1986',
      },
      {
        kind: 'shift',
        lead: 'It works best when you write for yourself.',
        body: 'No audience, no grammar, no fixing. That’s what your wall is for.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Pick one thing you’ve been carrying. Write about it for a few minutes, just for you.',
      source: 'Based on Pennebaker’s expressive writing research',
    },
  },
  {
    id: 'emperors-notebook',
    topic: 'Words',
    title: 'An emperor’s private notebook',
    description: 'The most powerful man in Rome kept a journal no one was meant to read.',
    author: 'Marcus Aurelius · Meditations',
    readMinutes: 3,
    shape: 'pyramid',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'Meditations was never meant to be a book.',
        body: 'Marcus Aurelius wrote it to himself, in Greek, during long military campaigns.',
      },
      {
        kind: 'research',
        lead: 'He wrote reminders, not speeches.',
        body: 'Most entries are short notes on staying patient, letting go of anger and doing his duty. He returned to the same lessons again and again.',
        source: 'Marcus Aurelius · Meditations, c. 170–180 CE',
      },
      {
        kind: 'shift',
        lead: 'Repeating yourself isn’t failing. It’s practice.',
        body: 'If an emperor needed the same reminder twenty times, you can too.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'Nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul.',
      author: 'Marcus Aurelius',
      source: 'Meditations, Book IV (George Long translation, 1862)',
    },
  },

  // ── How your mind works ──
  {
    id: 'spotlight-effect',
    topic: 'Your mind',
    title: 'The spotlight effect',
    description: 'People notice you far less than you think. A T-shirt study proved it.',
    author: 'Thomas Gilovich · Cornell',
    readMinutes: 2,
    shape: 'sphere',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'You walk in. You’re sure everyone saw.',
        body: 'The stumble, the stain, the awkward thing you said.',
      },
      {
        kind: 'research',
        lead: 'Students wore an embarrassing T-shirt into a room.',
        body: 'They guessed about half the room would notice. In fact, only about a quarter did.',
        source: 'Gilovich, Medvec & Savitsky · Journal of Personality and Social Psychology, 2000',
      },
      {
        kind: 'shift',
        lead: 'Everyone else is busy in their own spotlight.',
        body: 'They’re worrying about how they came across, not about you.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'What I must do is all that concerns me, not what the people think.',
      author: 'Ralph Waldo Emerson',
      source: 'Self-Reliance, 1841',
    },
  },
  {
    id: 'unfinished-loops',
    topic: 'Your mind',
    title: 'Why unfinished things nag',
    description: 'Half-done tasks stick in memory. A plan is enough to quiet them.',
    author: 'Bluma Zeigarnik · psychologist',
    readMinutes: 2,
    shape: 'cylinder',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'The task you didn’t finish is the one you can’t stop thinking about.',
        body: 'Finished tasks fade. Open ones keep tapping your shoulder.',
      },
      {
        kind: 'research',
        lead: 'Making a plan quieted the nagging, even without doing the task.',
        body: 'People distracted by an unfinished goal did better on other tasks once they wrote down a specific plan for when and how they’d finish it.',
        source: 'Masicampo & Baumeister · Journal of Personality and Social Psychology, 2011',
      },
      {
        kind: 'shift',
        lead: 'You don’t have to finish it tonight. Just decide when.',
        body: 'A plan closes the loop enough for your mind to rest.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'My experience is what I agree to attend to.',
      author: 'William James',
      source: 'The Principles of Psychology, 1890',
    },
  },
  {
    id: 'bad-is-stronger',
    topic: 'Your mind',
    title: 'Why one bad comment outweighs ten good ones',
    description: 'Your brain is wired to hold on to the negative. Knowing that helps.',
    author: 'Roy Baumeister · psychologist',
    readMinutes: 2,
    shape: 'pyramid',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'Ten compliments. One criticism. Guess which one you remember.',
        body: 'It’s not just you. It’s how minds are built.',
      },
      {
        kind: 'research',
        lead: 'Across many studies, bad events had a stronger effect than good ones.',
        body: 'A large review found that negative feedback, emotions and experiences tend to weigh more heavily on us than positive ones of the same size.',
        source: 'Baumeister et al. · Review of General Psychology, 2001',
      },
      {
        kind: 'shift',
        lead: 'Good moments need a little extra help to stick.',
        body: 'Writing them down gives them weight your brain won’t give them on its own.',
      },
    ],
    ending: {
      kind: 'quote',
      text: 'Men are disturbed not by things, but by the views which they take of things.',
      author: 'Epictetus',
      source: 'Enchiridion, 5 (Elizabeth Carter translation, 1758)',
    },
  },
  {
    id: 'why-yes-heavy',
    topic: 'Your mind',
    title: 'Why “yes” gets so heavy',
    description: 'People-pleasing starts as kindness. Over time it costs you.',
    author: 'Harriet Braiker · psychologist',
    readMinutes: 3,
    shape: 'stack',
    tags: [],
    slides: [
      {
        kind: 'idea',
        lead: 'People-pleasing often starts as a way to keep the peace.',
        body: 'Over time, every yes costs a little more of your own time, until there’s none left for you.',
      },
      {
        kind: 'research',
        lead: 'Psychologist Harriet Braiker called it “the disease to please”.',
        body: 'She described a pattern of saying yes to avoid conflict or disapproval, and how it often ends in tiredness and quiet resentment.',
        source: 'Harriet Braiker · The Disease to Please, 2001 (paraphrased)',
      },
      {
        kind: 'shift',
        lead: 'That tiredness isn’t weakness. It’s a signal.',
        body: 'A small, kind no protects the yeses that matter.',
      },
    ],
    ending: {
      kind: 'takeaway',
      text: 'Write one thing you said yes to this week that you wish you hadn’t. Next time, try “Let me check and get back to you.”',
      source: 'Based on Harriet Braiker’s work',
    },
  },
];

STORIES.push(...MORE_STORIES);

export const STORY_BY_ID: Record<string, Story> = Object.fromEntries(STORIES.map((s) => [s.id, s]));

export const COLLECTIONS: Collection[] = [
  {
    id: 'time-with-yourself',
    title: 'Time with yourself',
    subtitle: 'Short reads on being alone without feeling lonely',
    storyIds: [
      'sitting-quietly',
      'glory-of-being-alone',
      'boredom-is-good',
      'doing-nothing',
      'alone-not-lonely',
    ],
  },
  {
    id: 'words-make-it-lighter',
    title: 'Words make it lighter',
    subtitle: 'Why putting feelings on paper helps',
    storyIds: [
      'naming-the-storm',
      'fifteen-minutes-writing',
      'emperors-notebook',
      'loud-at-night',
      'holding-it-in',
    ],
  },
  {
    id: 'how-your-mind-works',
    title: 'How your mind works',
    subtitle: 'Small laws that explain big feelings',
    storyIds: [
      'spotlight-effect',
      'unfinished-loops',
      'bad-is-stronger',
      'why-yes-heavy',
      'worrying-about-later',
    ],
  },
  {
    id: 'life-up-close',
    title: 'Life, up close',
    subtitle: 'Work, family, love, money and the rest',
    storyIds: [
      'work-follows-home',
      'exam-brain',
      'family-weather',
      'missing-someone',
      'friends-drift',
      'money-weight',
      'body-signals',
      'lighter-after-hard-days',
      'kind-to-yourself',
    ],
  },
];

COLLECTIONS.unshift(
  {
    id: 'old-wisdom',
    title: 'Old wisdom, new days',
    subtitle: 'Plato, Seneca, Epictetus, Aristotle, Nietzsche and Jung, for tonight',
    storyIds: [
      'turning-around-in-the-cave',
      'life-is-long-if-you-use-it',
      'only-some-things-are-yours',
      'you-become-what-you-repeat',
      'a-why-makes-the-how-lighter',
      'meeting-your-shadow',
    ],
  },
  {
    id: 'famous-experiments',
    title: 'Famous experiments',
    subtitle: 'What psychology and brain science found, in two minutes',
    storyIds: [
      'the-marshmallow-test',
      'how-endings-colour-memories',
      'the-taxi-drivers-brains',
      'a-wandering-mind',
      'walking-for-ideas',
      'hope-can-be-learned',
    ],
  },
);

export const COLLECTION_BY_ID: Record<string, Collection> = Object.fromEntries(
  COLLECTIONS.map((c) => [c.id, c]),
);
