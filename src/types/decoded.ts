export const BODY_TYPES = [
  'Athletic',
  'Slim',
  'Curvy',
  'Petite',
  'Average',
  'Tall',
  'Plus-Size',
] as const;

export type BodyType = (typeof BODY_TYPES)[number];

export const HUMOR_STYLES = [
  'Dry/Sarcastic',
  'Dark Humor',
  'Goofy/Slapstick',
  'Witty/Wordplay',
  'Meme-heavy',
  'Wholesome',
] as const;

export type HumorStyle = (typeof HUMOR_STYLES)[number];

export const INTERESTS = [
  'Fitness',
  'Gaming',
  'Travel',
  'Cooking',
  'Music',
  'Movies',
  'Outdoors',
  'Nightlife',
] as const;

export type Interest = (typeof INTERESTS)[number];

export type Gender = 'male' | 'female';

export type ShortlistStatus = 'shortlisted' | 'connected' | 'passed';

export interface Profile {
  id: string;
  gender: Gender;
  name: string;
  age: number;
  bio: string;
  body_type: BodyType;
  humor_style: HumorStyle;
  interests: Interest[];
  avatar_url: string;
  humor_prompt_question: string;
  humor_prompt_answer: string;
  city?: string;
  occupation?: string;
  created_at?: string;
}

export interface UserPreferences {
  user_id: string;
  preferred_body_types: BodyType[];
  preferred_humor: HumorStyle[];
  preferred_interests: Interest[];
  min_age: number;
  max_age: number;
  updated_at?: string;
}

export interface ShortlistEntry {
  id: string;
  male_user_id: string;
  target_profile_id: string;
  status: ShortlistStatus;
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
}

export interface CompatibilityBreakdown {
  totalScore: number;
  bodyScore: number;
  bodyMax: number;
  bodyMatched: boolean;
  bodyOpen: boolean;
  humorScore: number;
  humorMax: number;
  humorMatched: boolean;
  humorOpen: boolean;
  interestScore: number;
  interestMax: number;
  matchedInterests: Interest[];
  interestOpen: boolean;
  inAgeRange: boolean;
}

export interface RankedProfile {
  profile: Profile;
  compatibility: CompatibilityBreakdown;
  shortlistStatus: ShortlistStatus | null;
}

export interface AuthUser {
  id: string;
  email: string;
  isDemo: boolean;
}
