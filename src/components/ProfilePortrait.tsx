import React, { useState } from 'react';
import type { Profile } from '../types/decoded';

interface ProfilePortraitProps {
  profile: Profile;
  className?: string;
}

export const ProfilePortrait: React.FC<ProfilePortraitProps> = ({
  profile,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(profile.avatar_url) && !imgError;

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  if (showImage) {
    return (
      <img
        src={profile.avatar_url}
        alt={`${profile.name}, ${profile.age}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover object-center ${className}`}
      />
    );
  }

  // Bespoke editorial architectural portrait fallback for secondary/avatarless profiles
  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#25211A] via-[#1B1916] to-[#121212] ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 240 320"
        className="absolute inset-0 h-full w-full opacity-35"
      >
        <defs>
          <radialGradient id={`glow-${profile.id}`} cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#121212" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="320" fill={`url(#glow-${profile.id})`} />
        <circle
          cx="120"
          cy="118"
          r="54"
          fill="none"
          stroke="#F59E0B"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <circle
          cx="120"
          cy="118"
          r="78"
          fill="none"
          stroke="#EDEDEA"
          strokeOpacity="0.1"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <span className="font-display text-5xl font-semibold tracking-tight text-[#F59E0B]">
          {initials}
        </span>
        <span className="mt-2 text-xs font-medium text-[#9E9E98]">
          {profile.occupation || profile.body_type}
        </span>
      </div>
    </div>
  );
};
