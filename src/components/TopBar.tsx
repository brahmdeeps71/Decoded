import React from 'react';
import type { AuthUser, Profile } from '../types/decoded';

export type ActiveTab = 'discover' | 'shortlisted' | 'profile';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  shortlistCount: number;
  user: AuthUser | null;
  userProfile: Profile | null;
  onOpenAuth: () => void;
  onOpenSchema: () => void;
  onSignOut: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  shortlistCount,
  user,
  userProfile,
  onOpenAuth,
  onOpenSchema,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#121212]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="font-display text-2xl font-semibold tracking-tight text-[#EDEDEA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm"
        >
          Decoded
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-6 md:gap-8 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => onSelectTab('discover')}
            className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm ${
              activeTab === 'discover'
                ? 'text-[#F59E0B]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            Discover
            {activeTab === 'discover' && (
              <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#F59E0B]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('shortlisted')}
            className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm ${
              activeTab === 'shortlisted'
                ? 'text-[#F59E0B]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            Shortlisted
            {shortlistCount > 0 && (
              <span className="ml-1.5 font-mono-tabular text-xs text-[#F59E0B]">
                ({shortlistCount})
              </span>
            )}
            {activeTab === 'shortlisted' && (
              <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#F59E0B]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm ${
              activeTab === 'profile'
                ? 'text-[#F59E0B]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            My Profile
            {activeTab === 'profile' && (
              <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#F59E0B]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSchema}
            className="hidden sm:inline-block py-1 text-sm font-medium text-[#9E9E98] hover:text-[#EDEDEA] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm"
          >
            Schema & Setup
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={user.isDemo ? onOpenAuth : onSignOut}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-white/[0.12] bg-[#1E1E1E] text-[#EDEDEA] hover:border-[#F59E0B]/60 hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
            >
              {user.isDemo
                ? 'Demo Account · Sign In'
                : `Sign Out (${userProfile?.name?.split(' ')[0] || 'Account'})`}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#F59E0B] text-[#121212] hover:bg-[#D97706] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
