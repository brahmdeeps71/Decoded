import React, { useState } from 'react';
import { Check, MessageSquare, Star, Trash2 } from 'lucide-react';
import type { RankedProfile, ShortlistStatus } from '../types/decoded';
import { ProfilePortrait } from './ProfilePortrait';

interface ShortlistedViewProps {
  items: RankedProfile[];
  onOpenChat: (profileId: string) => void;
  onUpdateStatus: (profileId: string, status: ShortlistStatus) => void;
  onRemove: (profileId: string) => void;
  onBackToDiscover: () => void;
}

export const ShortlistedView: React.FC<ShortlistedViewProps> = ({
  items,
  onOpenChat,
  onUpdateStatus,
  onRemove,
  onBackToDiscover,
}) => {
  const [filter, setFilter] = useState<'all' | 'connected' | 'shortlisted'>(
    'all'
  );

  const visibleItems = items.filter((item) => {
    if (filter === 'all') return true;
    return item.shortlistStatus === filter;
  });

  const connectedCount = items.filter(
    (i) => i.shortlistStatus === 'connected'
  ).length;
  const shortlistedCount = items.filter(
    (i) => i.shortlistStatus === 'shortlisted'
  ).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <p className="text-xs font-medium text-[#F59E0B]">
            Curated Connections
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#EDEDEA]">
            Shortlisted & Connected
          </h1>
          <p className="mt-1 text-sm text-[#9E9E98]">
            Review full compatibility breakdowns and open 1-on-1 conversations.
          </p>
        </div>

        {/* Segmented Filter Control */}
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#181818] p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'bg-[#262626] text-[#EDEDEA]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            All ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('connected')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === 'connected'
                ? 'bg-[#262626] text-[#EDEDEA]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            Connected ({connectedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('shortlisted')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === 'shortlisted'
                ? 'bg-[#262626] text-[#EDEDEA]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            Shortlisted ({shortlistedCount})
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#1E1E1E] px-8 py-14 text-center">
          <Star className="mx-auto h-8 w-8 text-[#F59E0B]/70" />
          <h2 className="mt-4 font-display text-xl font-semibold text-[#EDEDEA]">
            No profiles in this view yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#9E9E98]">
            Star profiles you want to revisit or connect directly from the
            ranked discovery feed to start chatting.
          </p>
          <button
            type="button"
            onClick={onBackToDiscover}
            className="mt-6 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-xs font-semibold text-[#121212] hover:bg-[#D97706] transition-colors"
          >
            Browse Discovery Feed
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map(({ profile, compatibility, shortlistStatus }) => {
            const isConnected = shortlistStatus === 'connected';
            return (
              <article
                key={profile.id}
                className="grid gap-6 rounded-2xl border border-white/[0.08] bg-[#1E1E1E] p-5 md:grid-cols-[160px_1fr]"
              >
                {/* Portrait Thumbnail */}
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#141414] md:aspect-auto md:h-full md:min-h-[200px]">
                  <ProfilePortrait profile={profile} />
                </div>

                {/* Details & Breakdown */}
                <div className="flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-display text-2xl font-semibold text-[#EDEDEA]">
                            {profile.name},{' '}
                            <span className="font-mono-tabular text-xl font-normal">
                              {profile.age}
                            </span>
                          </h3>
                          <span className="text-xs font-medium text-[#9E9E98]">
                            · {isConnected ? 'Connected' : 'Shortlisted'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#9E9E98]">
                          {[profile.occupation, profile.city]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="font-mono-tabular text-2xl font-semibold text-[#F59E0B]">
                          {compatibility.totalScore}%
                        </div>
                        <div className="text-[11px] text-[#9E9E98]">
                          Overall Match
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#D4D4CE]">
                      {profile.bio}
                    </p>

                    {/* Detailed Compatibility Breakdown Grid */}
                    <div className="mt-5 grid gap-4 border-t border-white/[0.06] pt-4 sm:grid-cols-3">
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#9E9E98]">Body Type (40%)</span>
                          <span className="font-mono-tabular font-semibold text-[#EDEDEA]">
                            {compatibility.bodyScore}/{compatibility.bodyMax}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#121212]">
                          <div
                            className="h-full bg-[#F59E0B]"
                            style={{
                              width: `${(compatibility.bodyScore / compatibility.bodyMax) * 100}%`,
                            }}
                          />
                        </div>
                        <p className="mt-1.5 flex items-center gap-1 text-xs text-[#EDEDEA]">
                          {compatibility.bodyMatched && (
                            <Check className="h-3 w-3 text-[#F59E0B]" />
                          )}
                          {profile.body_type}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#9E9E98]">Humor (35%)</span>
                          <span className="font-mono-tabular font-semibold text-[#EDEDEA]">
                            {compatibility.humorScore}/{compatibility.humorMax}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#121212]">
                          <div
                            className="h-full bg-[#F59E0B]"
                            style={{
                              width: `${(compatibility.humorScore / compatibility.humorMax) * 100}%`,
                            }}
                          />
                        </div>
                        <p className="mt-1.5 flex items-center gap-1 text-xs text-[#EDEDEA]">
                          {compatibility.humorMatched && (
                            <Check className="h-3 w-3 text-[#F59E0B]" />
                          )}
                          {profile.humor_style}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#9E9E98]">Interests (25%)</span>
                          <span className="font-mono-tabular font-semibold text-[#EDEDEA]">
                            {compatibility.interestScore}/
                            {compatibility.interestMax}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#121212]">
                          <div
                            className="h-full bg-[#F59E0B]"
                            style={{
                              width: `${(compatibility.interestScore / compatibility.interestMax) * 100}%`,
                            }}
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-[#9E9E98]">
                          {compatibility.matchedInterests.length > 0
                            ? `${compatibility.matchedInterests.join(', ')}`
                            : profile.interests.join(', ')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                    <button
                      type="button"
                      onClick={() => onRemove(profile.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9E9E98] hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>

                    <div className="flex items-center gap-2.5">
                      {!isConnected && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStatus(profile.id, 'connected')
                          }
                          className="rounded-lg border border-white/[0.12] bg-[#151515] px-4 py-2 text-xs font-semibold text-[#EDEDEA] hover:border-[#F59E0B]/60 hover:text-[#F59E0B] transition-colors whitespace-nowrap"
                        >
                          Mark Connected
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (!isConnected) {
                            onUpdateStatus(profile.id, 'connected');
                          }
                          onOpenChat(profile.id);
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#D97706] transition-colors whitespace-nowrap"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Open Chat
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
