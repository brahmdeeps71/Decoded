import React, { useRef, useState } from 'react';
import { Camera, Check, Upload } from 'lucide-react';
import {
  BODY_TYPES,
  HUMOR_STYLES,
  INTERESTS,
  type AuthUser,
  type BodyType,
  type HumorStyle,
  type Interest,
  type Profile,
} from '../types/decoded';
import { uploadAvatarFile } from '../lib/dataService';

interface ProfileSetupViewProps {
  user: AuthUser;
  initialProfile: Profile;
  isOnboarding?: boolean;
  onSaveProfile: (profile: Profile) => Promise<void>;
  onCancel?: () => void;
}

export const ProfileSetupView: React.FC<ProfileSetupViewProps> = ({
  user,
  initialProfile,
  isOnboarding = false,
  onSaveProfile,
  onCancel,
}) => {
  const [form, setForm] = useState<Profile>(initialProfile);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleInterest = (interest: Interest) => {
    setForm((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadingAvatar(true);

    try {
      const res = await uploadAvatarFile(user, file);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.url) {
        setForm((prev) => ({ ...prev, avatar_url: res.url! }));
      }
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      await onSaveProfile(form);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2600);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const initials = form.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <section className="mx-auto max-w-4xl px-6 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <p className="text-xs font-medium text-[#F59E0B]">
            {isOnboarding ? 'Step 1 · Profile Setup' : 'Account & Identity'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#EDEDEA]">
            {isOnboarding ? 'Complete your Decoded profile' : 'Your Profile'}
          </h1>
          <p className="mt-1.5 text-sm text-[#9E9E98] max-w-2xl">
            Your profile details and avatar are visible to women you connect with.
            Uploads store directly in Supabase Storage when connected.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-4 py-2 text-xs font-semibold text-[#EDEDEA] hover:border-white/[0.2] transition-colors whitespace-nowrap"
          >
            Back to Discovery
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Avatar & Basic Info Row */}
        <div className="grid gap-8 rounded-2xl border border-white/[0.08] bg-[#1E1E1E] p-6 md:grid-cols-[220px_1fr]">
          <div className="flex flex-col items-center text-center">
            <div className="relative h-44 w-44 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141414]">
              {form.avatar_url ? (
                <img
                  src={form.avatar_url}
                  alt={form.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#232320] to-[#141414]">
                  <span className="font-display text-4xl font-semibold text-[#F59E0B]">
                    {initials || 'JV'}
                  </span>
                  <span className="mt-1 text-xs text-[#9E9E98]">No photo</span>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />

            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#161616] px-4 py-2 text-xs font-semibold text-[#EDEDEA] hover:border-[#F59E0B]/60 hover:text-[#F59E0B] transition-colors whitespace-nowrap"
            >
              {uploadingAvatar ? (
                <>
                  <Upload className="h-3.5 w-3.5 animate-pulse" />
                  Uploading...
                </>
              ) : (
                <>
                  <Camera className="h-3.5 w-3.5" />
                  Upload Avatar
                </>
              )}
            </button>
            <p className="mt-2 text-xs text-[#6B6B66]">
              JPG or PNG · {user.isDemo ? 'Local preview' : 'Supabase Storage'}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] px-3.5 py-2.5 text-sm text-[#EDEDEA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-1.5">
                Age
              </label>
              <input
                type="number"
                min={18}
                max={80}
                required
                value={form.age}
                onChange={(e) =>
                  setForm({
                    ...form,
                    age: Math.max(18, Math.min(80, Number(e.target.value) || 25)),
                  })
                }
                className="font-mono-tabular w-full rounded-lg border border-white/[0.1] bg-[#121212] px-3.5 py-2.5 text-sm text-[#EDEDEA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-1.5">
                Neighborhood / City
              </label>
              <input
                type="text"
                value={form.city ?? ''}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="San Francisco"
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] px-3.5 py-2.5 text-sm text-[#EDEDEA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-1.5">
                Occupation
              </label>
              <input
                type="text"
                value={form.occupation ?? ''}
                onChange={(e) =>
                  setForm({ ...form, occupation: e.target.value })
                }
                placeholder="Design Engineer"
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] px-3.5 py-2.5 text-sm text-[#EDEDEA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#9E9E98] mb-1.5">
                Bio
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] px-3.5 py-2.5 text-sm text-[#EDEDEA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Traits & Humor Prompt */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#1E1E1E] p-6 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-2">
                Your Build / Body Type
              </label>
              <div className="flex flex-wrap gap-2">
                {BODY_TYPES.map((type) => {
                  const active = form.body_type === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, body_type: type as BodyType })
                      }
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                          : 'border-white/[0.08] bg-[#151515] text-[#9E9E98] hover:text-[#EDEDEA]'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-2">
                Your Humor Style
              </label>
              <div className="flex flex-wrap gap-2">
                {HUMOR_STYLES.map((style) => {
                  const active = form.humor_style === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, humor_style: style as HumorStyle })
                      }
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                          : 'border-white/[0.08] bg-[#151515] text-[#9E9E98] hover:text-[#EDEDEA]'
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9E9E98] mb-2">
              Your Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => {
                const active = form.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                        : 'border-white/[0.08] bg-[#151515] text-[#9E9E98] hover:text-[#EDEDEA]'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 border-t border-white/[0.06] pt-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-1.5">
                Humor Prompt Question
              </label>
              <input
                type="text"
                value={form.humor_prompt_question}
                onChange={(e) =>
                  setForm({ ...form, humor_prompt_question: e.target.value })
                }
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] px-3.5 py-2.5 text-sm text-[#EDEDEA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9E9E98] mb-1.5">
                Your Answer
              </label>
              <input
                type="text"
                value={form.humor_prompt_answer}
                onChange={(e) =>
                  setForm({ ...form, humor_prompt_answer: e.target.value })
                }
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] px-3.5 py-2.5 text-sm text-[#EDEDEA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          {savedToast && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <Check className="h-4 w-4" />
              Profile saved
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#F59E0B] px-6 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#D97706] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {saving
              ? 'Saving...'
              : isOnboarding
                ? 'Save & Enter Discovery'
                : 'Save Changes'}
          </button>
        </div>
      </form>
    </section>
  );
};
