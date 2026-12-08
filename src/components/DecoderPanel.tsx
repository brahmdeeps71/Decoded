import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  BODY_TYPES,
  HUMOR_STYLES,
  INTERESTS,
  type BodyType,
  type HumorStyle,
  type Interest,
  type UserPreferences,
} from '../types/decoded';

interface DecoderPanelProps {
  preferences: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onReset: () => void;
  isSaving: boolean;
  matchedCount: number;
  totalCount: number;
}

const MIN_AGE_BOUND = 18;
const MAX_AGE_BOUND = 50;

export const DecoderPanel: React.FC<DecoderPanelProps> = ({
  preferences,
  onChange,
  onReset,
  isSaving,
  matchedCount,
  totalCount,
}) => {
  const toggleBodyType = (type: BodyType) => {
    const exists = preferences.preferred_body_types.includes(type);
    const next = exists
      ? preferences.preferred_body_types.filter((t) => t !== type)
      : [...preferences.preferred_body_types, type];
    onChange({ ...preferences, preferred_body_types: next });
  };

  const toggleHumor = (style: HumorStyle) => {
    const exists = preferences.preferred_humor.includes(style);
    const next = exists
      ? preferences.preferred_humor.filter((s) => s !== style)
      : [...preferences.preferred_humor, style];
    onChange({ ...preferences, preferred_humor: next });
  };

  const toggleInterest = (interest: Interest) => {
    const exists = preferences.preferred_interests.includes(interest);
    const next = exists
      ? preferences.preferred_interests.filter((i) => i !== interest)
      : [...preferences.preferred_interests, interest];
    onChange({ ...preferences, preferred_interests: next });
  };

  const handleMinAgeChange = (val: number) => {
    const clamped = Math.min(val, preferences.max_age - 1);
    onChange({ ...preferences, min_age: clamped });
  };

  const handleMaxAgeChange = (val: number) => {
    const clamped = Math.max(val, preferences.min_age + 1);
    onChange({ ...preferences, max_age: clamped });
  };

  const minPercent =
    ((preferences.min_age - MIN_AGE_BOUND) / (MAX_AGE_BOUND - MIN_AGE_BOUND)) *
    100;
  const maxPercent =
    ((preferences.max_age - MIN_AGE_BOUND) / (MAX_AGE_BOUND - MIN_AGE_BOUND)) *
    100;

  return (
    <aside
      aria-label="The Decoder Preference Calibration"
      className="rounded-2xl border border-white/[0.08] bg-[#1E1E1E] p-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#F59E0B]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Preference Calibration</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#EDEDEA]">
            The Decoder
          </h2>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#161616] px-3 py-1.5 text-xs font-medium text-[#9E9E98] hover:border-white/[0.16] hover:text-[#EDEDEA] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Live calibration readout */}
      <div className="mt-4 flex items-center justify-between text-xs text-[#9E9E98]">
        <span className="font-mono-tabular">
          {matchedCount} of {totalCount} in age window
        </span>
        <span className="text-[#9E9E98]">
          {isSaving ? 'Saving...' : 'Synced'}
        </span>
      </div>

      <div className="mt-6 space-y-6">
        {/* Age Range Dual Slider */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#EDEDEA]">
              Age Window
            </span>
            <span className="font-mono-tabular text-xs font-medium text-[#F59E0B]">
              {preferences.min_age} – {preferences.max_age} yrs
            </span>
          </div>

          <div className="relative flex h-6 items-center">
            <div className="h-1.5 w-full rounded-full bg-[#121212]" />
            <div
              className="absolute h-1.5 rounded-full bg-[#F59E0B]"
              style={{
                left: `${minPercent}%`,
                width: `${Math.max(0, maxPercent - minPercent)}%`,
              }}
            />
            <input
              type="range"
              aria-label="Minimum age"
              min={MIN_AGE_BOUND}
              max={MAX_AGE_BOUND}
              value={preferences.min_age}
              onChange={(e) => handleMinAgeChange(Number(e.target.value))}
              className="decoded-slider absolute inset-0 w-full"
            />
            <input
              type="range"
              aria-label="Maximum age"
              min={MIN_AGE_BOUND}
              max={MAX_AGE_BOUND}
              value={preferences.max_age}
              onChange={(e) => handleMaxAgeChange(Number(e.target.value))}
              className="decoded-slider absolute inset-0 w-full"
            />
          </div>
          <div className="mt-1 flex justify-between font-mono-tabular text-[11px] text-[#6B6B66]">
            <span>{MIN_AGE_BOUND}</span>
            <span>{MAX_AGE_BOUND}</span>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Body Type Preferences (40% Weight) */}
        <div>
          <div className="mb-2.5 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-[#EDEDEA]">
              Body Type
            </span>
            <span className="font-mono-tabular text-[11px] text-[#9E9E98]">
              40% weight
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {BODY_TYPES.map((type) => {
              const active = preferences.preferred_body_types.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleBodyType(type)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-white/[0.08] bg-[#141414] text-[#9E9E98] hover:border-white/[0.16] hover:text-[#EDEDEA]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
          {preferences.preferred_body_types.length === 0 && (
            <p className="mt-2 text-[11px] text-[#6B6B66]">
              No filter selected — open to all body types.
            </p>
          )}
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Humor Style Preferences (35% Weight) */}
        <div>
          <div className="mb-2.5 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-[#EDEDEA]">
              Humor Style
            </span>
            <span className="font-mono-tabular text-[11px] text-[#9E9E98]">
              35% weight
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {HUMOR_STYLES.map((style) => {
              const active = preferences.preferred_humor.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleHumor(style)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-white/[0.08] bg-[#141414] text-[#9E9E98] hover:border-white/[0.16] hover:text-[#EDEDEA]'
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
          {preferences.preferred_humor.length === 0 && (
            <p className="mt-2 text-[11px] text-[#6B6B66]">
              No filter selected — open to all humor styles.
            </p>
          )}
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Interests Preferences (25% Weight) */}
        <div>
          <div className="mb-2.5 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-[#EDEDEA]">
              Shared Interests
            </span>
            <span className="font-mono-tabular text-[11px] text-[#9E9E98]">
              25% weight
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((interest) => {
              const active = preferences.preferred_interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleInterest(interest)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-white/[0.08] bg-[#141414] text-[#9E9E98] hover:border-white/[0.16] hover:text-[#EDEDEA]'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
          {preferences.preferred_interests.length === 0 && (
            <p className="mt-2 text-[11px] text-[#6B6B66]">
              No filter selected — open to all interests.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};
