import type { Message, Profile, UserPreferences } from '../types/decoded';

export const DEMO_MALE_USER_ID = '00000000-0000-4000-8000-000000000001';

export const DEFAULT_DEMO_MALE_PROFILE: Profile = {
  id: DEMO_MALE_USER_ID,
  gender: 'male',
  name: 'Julian Vance',
  age: 29,
  bio: 'Product architect by day, cast-iron skillet enthusiast by night. Looking for sharp banter and zero small talk.',
  body_type: 'Athletic',
  humor_style: 'Dry/Sarcastic',
  interests: ['Fitness', 'Cooking', 'Travel', 'Movies'],
  avatar_url: '',
  humor_prompt_question: 'My most controversial opinion about modern dating:',
  humor_prompt_answer:
    'If you put "fluent in sarcasm" in your bio, I should legally get to audit your timing over espresso.',
  city: 'San Francisco',
  occupation: 'Design Engineer',
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  user_id: DEMO_MALE_USER_ID,
  preferred_body_types: ['Athletic', 'Slim', 'Curvy'],
  preferred_humor: ['Dry/Sarcastic', 'Witty/Wordplay'],
  preferred_interests: ['Cooking', 'Travel', 'Music', 'Movies'],
  min_age: 23,
  max_age: 32,
};

export const FEMALE_SEED_PROFILES: Profile[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    gender: 'female',
    name: 'Elena',
    age: 26,
    city: 'Mission District',
    occupation: 'Architectural Photographer',
    bio: 'Half-marathon runner who somehow still orders two desserts. Fluent in deadpan commentary and espresso.',
    body_type: 'Athletic',
    humor_style: 'Dry/Sarcastic',
    interests: ['Fitness', 'Cooking', 'Travel', 'Movies'],
    avatar_url: '/src/assets/images/profile_elena_1796749634475.jpg',
    humor_prompt_question: 'The quickest way to win me over:',
    humor_prompt_answer:
      'Match my deadpan delivery when the waiter says "enjoy your meal" and I accidentally reply "you too."',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    gender: 'female',
    name: 'Maya',
    age: 25,
    city: 'Lower Haight',
    occupation: 'Sound Designer',
    bio: 'Crate digger, late-night ramen critic, and undefeated in overly competitive trivia.',
    body_type: 'Slim',
    humor_style: 'Witty/Wordplay',
    interests: ['Music', 'Movies', 'Nightlife', 'Cooking'],
    avatar_url: '/src/assets/images/profile_maya_1796749637301.jpg',
    humor_prompt_question: 'My red flag that I am weirdly proud of:',
    humor_prompt_answer:
      'I will pause a great movie just to explain why the score switched from Lydian to Dorian mode.',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    gender: 'female',
    name: 'Chloe',
    age: 27,
    city: 'Hayes Valley',
    occupation: 'Pastry Chef',
    bio: 'Makes croissants from scratch on Sundays and critiques thriller plot holes on Mondays.',
    body_type: 'Curvy',
    humor_style: 'Dark Humor',
    interests: ['Cooking', 'Gaming', 'Movies', 'Nightlife'],
    avatar_url: '/src/assets/images/profile_chloe_1796749635338.jpg',
    humor_prompt_question: 'A completely irrational hill I will die on:',
    humor_prompt_answer:
      'People who say "I am not a dessert person" should be placed on a gentle watchlist.',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    gender: 'female',
    name: 'Sienna',
    age: 24,
    city: 'Marin Headlands',
    occupation: 'Marine Biologist',
    bio: 'Happiest on coastal switchbacks with a thermos of pour-over and zero cell reception.',
    body_type: 'Petite',
    humor_style: 'Goofy/Slapstick',
    interests: ['Outdoors', 'Travel', 'Fitness', 'Music'],
    avatar_url: '/src/assets/images/profile_sienna_1796749638069.jpg',
    humor_prompt_question: 'My most humiliating outdoor moment:',
    humor_prompt_answer:
      'Tried to look cool leaping over a tidepool and ended up sitting waist-deep in kelp while a seagull watched.',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    gender: 'female',
    name: 'Nadia',
    age: 28,
    city: 'North Beach',
    occupation: 'Film Programmer',
    bio: 'Six feet tall in boots. Curates midnight repertory cinema and collects absurdly niche reaction images.',
    body_type: 'Tall',
    humor_style: 'Meme-heavy',
    interests: ['Movies', 'Gaming', 'Music', 'Nightlife'],
    avatar_url: '/src/assets/images/profile_nadia_1796749636845.jpg',
    humor_prompt_question: 'First round is on me if you can:',
    humor_prompt_answer:
      'Communicate an entire emotional arc using only three obscure movie stills and a shrug.',
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    gender: 'female',
    name: 'Claire',
    age: 26,
    city: 'Pacific Heights',
    occupation: 'Bookshop Buyer',
    bio: 'Slow mornings, handmade ceramics, and golden retrievers. Always has a spare paperback in her tote.',
    body_type: 'Average',
    humor_style: 'Wholesome',
    interests: ['Cooking', 'Outdoors', 'Travel', 'Movies'],
    avatar_url: '/src/assets/images/profile_claire_1796749636325.jpg',
    humor_prompt_question: 'The greenest flag I look for:',
    humor_prompt_answer:
      'You remember how I take my coffee after one date and silently fix my crooked bookshelf.',
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    gender: 'female',
    name: 'Aria',
    age: 27,
    city: 'Dogpatch',
    occupation: 'Editorial Illustrator',
    bio: 'Bold flavors, sharp puns, and late-night gallery openings. Life is too short for bland pasta.',
    body_type: 'Plus-Size',
    humor_style: 'Witty/Wordplay',
    interests: ['Cooking', 'Music', 'Nightlife', 'Travel'],
    avatar_url: '',
    humor_prompt_question: 'My signature first-date move:',
    humor_prompt_answer:
      'Rating the restaurant font before we even open the menu—bonus points if you play along.',
  },
];

export const INITIAL_DEMO_SHORTLISTS = [
  {
    id: 'sl-demo-1',
    male_user_id: DEMO_MALE_USER_ID,
    target_profile_id: '11111111-1111-4111-8111-111111111101',
    status: 'connected' as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'sl-demo-2',
    male_user_id: DEMO_MALE_USER_ID,
    target_profile_id: '11111111-1111-4111-8111-111111111102',
    status: 'shortlisted' as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
];

export const INITIAL_DEMO_MESSAGES: Message[] = [
  {
    id: 'msg-demo-1',
    sender_id: '11111111-1111-4111-8111-111111111101',
    receiver_id: DEMO_MALE_USER_ID,
    content:
      'Wait, you actually calibrate espresso timing? My deadpan sarcasm radar just spiked.',
    created_at: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
  },
  {
    id: 'msg-demo-2',
    sender_id: DEMO_MALE_USER_ID,
    receiver_id: '11111111-1111-4111-8111-111111111101',
    content:
      'Strictly 28 seconds per pull. Thursday evening espresso bar audit?',
    created_at: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
  },
  {
    id: 'msg-demo-3',
    sender_id: '11111111-1111-4111-8111-111111111101',
    receiver_id: DEMO_MALE_USER_ID,
    content:
      'Only if I get to judge your poker face when the barista wishes us a good weekend.',
    created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
];

export const DEMO_REPLIES: Record<string, string[]> = {
  '11111111-1111-4111-8111-111111111101': [
    'Bold claim. Let us test that theory over cortados.',
    'Fair warning: my dry humor has zero guardrails after 7 PM.',
    'That actually sounds dangerously well-planned.',
  ],
  '11111111-1111-4111-8111-111111111102': [
    'Ooh, strong opening line. What record are you putting on first?',
    'Wait, are we doing vinyl trivia or late-night ramen first?',
    'A+ wordplay. You just earned a second round.',
  ],
  '11111111-1111-4111-8111-111111111103': [
    'Finally, someone who understands dark comedy and butter ratios.',
    'If you bring decent taste in thrillers, I will handle the pastries.',
  ],
  '11111111-1111-4111-8111-111111111104': [
    'Haha deal! Sunrise ridge hike or sunset overlook?',
    'Promise not to laugh if I trip over another driftwood log.',
  ],
  '11111111-1111-4111-8111-111111111105': [
    'Solid energy. Are we doing a 35mm double feature this Friday?',
    '10/10 delivery, honestly.',
  ],
  '11111111-1111-4111-8111-111111111106': [
    'That is genuinely thoughtful. Bookshop coffee walk this weekend?',
    'I already have a paperback picked out for you.',
  ],
  '11111111-1111-4111-8111-111111111107': [
    'Wait, you noticed the serif kerning too? Okay, we have to grab dinner.',
    'Good taste in pasta is non-negotiable—glad we agree.',
  ],
};
