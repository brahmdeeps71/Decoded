import type {
  CompatibilityBreakdown,
  Profile,
  RankedProfile,
  ShortlistEntry,
  ShortlistStatus,
  UserPreferences,
} from '../types/decoded';

const BODY_WEIGHT = 40;
const HUMOR_WEIGHT = 35;
const INTEREST_WEIGHT = 25;

export function calculateCompatibility(
  profile: Profile,
  prefs: UserPreferences
): CompatibilityBreakdown {
  const bodyOpen = prefs.preferred_body_types.length === 0;
  const bodyMatched =
    bodyOpen || prefs.preferred_body_types.includes(profile.body_type);
  const bodyScore = bodyMatched ? BODY_WEIGHT : 0;

  const humorOpen = prefs.preferred_humor.length === 0;
  const humorMatched =
    humorOpen || prefs.preferred_humor.includes(profile.humor_style);
  const humorScore = humorMatched ? HUMOR_WEIGHT : 0;

  const interestOpen = prefs.preferred_interests.length === 0;
  const matchedInterests = profile.interests.filter((interest) =>
    prefs.preferred_interests.includes(interest)
  );

  let interestScore = INTEREST_WEIGHT;
  if (!interestOpen) {
    const denominator = Math.min(
      prefs.preferred_interests.length,
      Math.max(profile.interests.length, 1)
    );
    interestScore = Math.round(
      (matchedInterests.length / denominator) * INTEREST_WEIGHT
    );
  }

  const totalScore = Math.min(100, bodyScore + humorScore + interestScore);
  const inAgeRange =
    profile.age >= prefs.min_age && profile.age <= prefs.max_age;

  return {
    totalScore,
    bodyScore,
    bodyMax: BODY_WEIGHT,
    bodyMatched,
    bodyOpen,
    humorScore,
    humorMax: HUMOR_WEIGHT,
    humorMatched,
    humorOpen,
    interestScore,
    interestMax: INTEREST_WEIGHT,
    matchedInterests,
    interestOpen,
    inAgeRange,
  };
}

export function rankDiscoveryProfiles(
  profiles: Profile[],
  prefs: UserPreferences,
  shortlists: ShortlistEntry[]
): RankedProfile[] {
  const statusMap = new Map<string, ShortlistStatus>();
  for (const entry of shortlists) {
    statusMap.set(entry.target_profile_id, entry.status);
  }

  const ageMidpoint = (prefs.min_age + prefs.max_age) / 2;

  return profiles
    .map((profile) => ({
      profile,
      compatibility: calculateCompatibility(profile, prefs),
      shortlistStatus: statusMap.get(profile.id) ?? null,
    }))
    .sort((a, b) => {
      if (b.compatibility.totalScore !== a.compatibility.totalScore) {
        return b.compatibility.totalScore - a.compatibility.totalScore;
      }
      if (
        b.compatibility.matchedInterests.length !==
        a.compatibility.matchedInterests.length
      ) {
        return (
          b.compatibility.matchedInterests.length -
          a.compatibility.matchedInterests.length
        );
      }
      const distA = Math.abs(a.profile.age - ageMidpoint);
      const distB = Math.abs(b.profile.age - ageMidpoint);
      return distA - distB;
    });
}
