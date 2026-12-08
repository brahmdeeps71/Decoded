import React from 'react';
import { Check, MessageSquare, Star, X } from 'lucide-react';
import type { RankedProfile, ShortlistStatus } from '../types/decoded';
import { ProfilePortrait } from './ProfilePortrait';

interface DiscoveryCardProps {
  ranked: RankedProfile;
  onAction: (profileId: string, status: ShortlistStatus) => void;
  onOpenChat: (profileId: string) => void;
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({
  ranked,
  onAction,
  onOpenChat,
}) => {
  const { profile, compatibility, shortlistStatus } = ranked;
  const isShortlisted = shortlistStatus === 'shortlisted';
  const isConnected = shortlistStatus === 'connected';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1E1E1E] transition-colors hover:border-white/[0.15]">
      {/* Portrait Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#141414]">
        <ProfilePortrait
          profile={profile}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />

        {/* Measured Contrast Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1E1E] via-[#1E1E1E]/25 to-transparent"
        />

        {/* Match Score Readout */}
        <div className="absolute right-4 top-4 rounded-lg border border-white/[0.12] bg-[#121212]/85 px-3 py-1.5 backdrop-blur-md">
          <span className="font-mono-tabular text-sm font-semibold text-[#F59E0B]">
            {compatibility.totalScore}% Match
          </span>
        </div>

        {/* Name & Sub-line over scrim */}
        <div className="absolute inset-x-0 bottom-0 px-6 pb-4">
          <h3 className="font-display text-2xl font-semibold tracking-tight text-[#EDEDEA]">
            {profile.name},{' '}
            <span className="font-mono-tabular text-xl font-normal text-[#EDEDEA]/90">
              {profile.age}
            </span>
          </h3>
          {(profile.occupation || profile.city) && (
            <p className="mt-0.5 text-xs text-[#C7C7C1]">
              {[profile.occupation, profile.city].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-6 pt-4">
        <div className="space-y-4">
          {/* Unboxed Trait Metadata with Match Highlights */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span
              className={
                compatibility.bodyMatched && !compatibility.bodyOpen
                  ? 'inline-flex items-center gap-1 font-semibold text-[#F59E0B]'
                  : 'text-[#9E9E98]'
              }
            >
              {compatibility.bodyMatched && !compatibility.bodyOpen && (
                <Check className="h-3 w-3" />
              )}
              {profile.body_type}
            </span>

            <span aria-hidden="true" className="text-[#52524E]">
              ·
            </span>

            <span
              className={
                compatibility.humorMatched && !compatibility.humorOpen
                  ? 'inline-flex items-center gap-1 font-semibold text-[#F59E0B]'
                  : 'text-[#9E9E98]'
              }
            >
              {compatibility.humorMatched && !compatibility.humorOpen && (
                <Check className="h-3 w-3" />
              )}
              {profile.humor_style}
            </span>
          </div>

          {/* Bio */}
          <p className="text-sm leading-relaxed text-[#D4D4CE]">
            {profile.bio}
          </p>

          {/* Interests Line */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="text-[#6B6B66]">Interests:</span>
            {profile.interests.map((interest, idx) => {
              const isMatch = compatibility.matchedInterests.includes(interest);
              return (
                <React.Fragment key={interest}>
                  <span
                    className={
                      isMatch
                        ? 'font-medium text-[#F59E0B]'
                        : 'text-[#9E9E98]'
                    }
                  >
                    {interest}
                  </span>
                  {idx < profile.interests.length - 1 && (
                    <span aria-hidden="true" className="text-[#52524E]">
                      ·
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Humor Prompt Answer (clean hairline divider, zero left border bar) */}
          <div className="border-t border-white/[0.06] pt-3.5">
            <p className="text-xs font-medium text-[#9E9E98]">
              {profile.humor_prompt_question}
            </p>
            <p className="mt-1 font-display text-sm italic leading-relaxed text-[#EDEDEA]">
              "{profile.humor_prompt_answer}"
            </p>
          </div>
        </div>

        {/* Score Breakdown & Action Footer */}
        <div className="mt-5 space-y-4 border-t border-white/[0.06] pt-4">
          {/* Weighted Breakdown Micro-Bars */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono-tabular text-[11px] text-[#9E9E98]">
              <span>
                Body {compatibility.bodyScore}/{compatibility.bodyMax}
              </span>
              <span>
                Humor {compatibility.humorScore}/{compatibility.humorMax}
              </span>
              <span>
                Interests {compatibility.interestScore}/
                {compatibility.interestMax}
              </span>
            </div>
            <div className="grid grid-cols-[40fr_35fr_25fr] gap-1 h-1">
              <div className="overflow-hidden rounded-full bg-[#121212]">
                <div
                  className="h-full bg-[#F59E0B] transition-all duration-300"
                  style={{
                    width: `${(compatibility.bodyScore / compatibility.bodyMax) * 100}%`,
                  }}
                />
              </div>
              <div className="overflow-hidden rounded-full bg-[#121212]">
                <div
                  className="h-full bg-[#F59E0B] transition-all duration-300"
                  style={{
                    width: `${(compatibility.humorScore / compatibility.humorMax) * 100}%`,
                  }}
                />
              </div>
              <div className="overflow-hidden rounded-full bg-[#121212]">
                <div
                  className="h-full bg-[#F59E0B] transition-all duration-300"
                  style={{
                    width: `${(compatibility.interestScore / compatibility.interestMax) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onAction(profile.id, 'passed')}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151515] px-3 py-2 text-xs font-semibold text-[#9E9E98] hover:border-red-400/50 hover:text-red-300 transition-colors whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              Pass
            </button>

            <button
              type="button"
              onClick={() => onAction(profile.id, 'shortlisted')}
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isShortlisted
                  ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                  : 'border-white/[0.1] bg-[#151515] text-[#EDEDEA] hover:border-[#F59E0B]/60 hover:text-[#F59E0B]'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${isShortlisted ? 'fill-[#F59E0B]' : ''}`}
              />
              {isShortlisted ? 'Saved' : 'Shortlist'}
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isConnected) {
                  onAction(profile.id, 'connected');
                }
                onOpenChat(profile.id);
              }}
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isConnected
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-[#F59E0B] text-[#121212] hover:bg-[#D97706]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {isConnected ? 'Chat' : 'Connect'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
