import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { ChatDrawer } from './components/ChatDrawer';
import { DecoderPanel } from './components/DecoderPanel';
import { DiscoveryCard } from './components/DiscoveryCard';
import { ProfileSetupView } from './components/ProfileSetupView';
import { SchemaModal } from './components/SchemaModal';
import { ShortlistedView } from './components/ShortlistedView';
import { TopBar, type ActiveTab } from './components/TopBar';
import {
  DEFAULT_DEMO_MALE_PROFILE,
  DEFAULT_PREFERENCES,
  FEMALE_SEED_PROFILES,
} from './data/mockProfiles';
import {
  clearShortlistStatus,
  enterDemoMode,
  fetchFemaleProfiles,
  fetchShortlists,
  fetchUserPreferences,
  fetchUserProfile,
  getInitialSession,
  resetPassedProfiles,
  saveUserPreferences,
  setShortlistStatus,
  signOutUser,
  upsertUserProfile,
} from './lib/dataService';
import { rankDiscoveryProfiles } from './lib/matching';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import type {
  AuthUser,
  Profile,
  ShortlistEntry,
  ShortlistStatus,
  UserPreferences,
} from './types/decoded';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('discover');
  const [isOnboarding, setIsOnboarding] = useState(false);

  const [userProfile, setUserProfile] = useState<Profile>(
    DEFAULT_DEMO_MALE_PROFILE
  );
  const [preferences, setPreferences] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [femaleProfiles, setFemaleProfiles] = useState<Profile[]>(
    FEMALE_SEED_PROFILES
  );
  const [shortlists, setShortlists] = useState<ShortlistEntry[]>([]);

  const [isSavingPrefs, setIsSavingPrefs] = useState(false);
  const [showMobileDecoder, setShowMobileDecoder] = useState(false);
  const [showPassedNotice, setShowPassedNotice] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [schemaModalOpen, setSchemaModalOpen] = useState(false);
  const [chatPartnerId, setChatPartnerId] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);

  const hydrateUserData = useCallback(async (activeUser: AuthUser) => {
    const [profile, prefs, females, savedShortlists] = await Promise.all([
      fetchUserProfile(activeUser),
      fetchUserPreferences(activeUser),
      fetchFemaleProfiles(activeUser),
      fetchShortlists(activeUser),
    ]);

    if (profile) {
      setUserProfile(profile);
      setIsOnboarding(false);
    } else {
      setUserProfile({
        ...DEFAULT_DEMO_MALE_PROFILE,
        id: activeUser.id,
        name: activeUser.email.split('@')[0] || 'New Member',
      });
      setIsOnboarding(true);
      setActiveTab('profile');
    }

    setPreferences(prefs);
    setFemaleProfiles(females);
    setShortlists(savedShortlists);
  }, []);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const sessionUser = await getInitialSession();
      if (!mounted) return;
      setUser(sessionUser);
      if (sessionUser) {
        await hydrateUserData(sessionUser);
      }
      if (mounted) setAuthReady(true);
    };

    init();

    if (isSupabaseConfigured && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!mounted) return;
        if (session?.user) {
          const authUser: AuthUser = {
            id: session.user.id,
            email: session.user.email ?? '',
            isDemo: false,
          };
          setUser(authUser);
          await hydrateUserData(authUser);
        } else {
          setUser(null);
        }
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, [hydrateUserData]);

  const handlePreferencesChange = (nextPrefs: UserPreferences) => {
    setPreferences(nextPrefs);
    if (!user) return;

    setIsSavingPrefs(true);
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(async () => {
      await saveUserPreferences(user, nextPrefs);
      setIsSavingPrefs(false);
    }, 280);
  };

  const handleResetPreferences = () => {
    const reset: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      user_id: user?.id ?? DEFAULT_PREFERENCES.user_id,
    };
    handlePreferencesChange(reset);
  };

  const handleShortlistAction = async (
    targetProfileId: string,
    status: ShortlistStatus
  ) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const next = await setShortlistStatus(user, targetProfileId, status);
    setShortlists(next);
  };

  const handleRemoveShortlist = async (targetProfileId: string) => {
    if (!user) return;
    const next = await clearShortlistStatus(user, targetProfileId);
    setShortlists(next);
  };

  const handleResetPassed = async () => {
    if (!user) return;
    const next = await resetPassedProfiles(user);
    setShortlists(next);
    setShowPassedNotice(true);
    setTimeout(() => setShowPassedNotice(false), 2200);
  };

  const handleSaveProfile = async (updatedProfile: Profile) => {
    if (!user) return;
    const { profile, error } = await upsertUserProfile(user, updatedProfile);
    if (error) {
      throw new Error(error);
    }
    setUserProfile(profile);
    if (isOnboarding) {
      setIsOnboarding(false);
      setActiveTab('discover');
    }
  };

  const handleAuthenticated = async (
    authUser: AuthUser,
    isNewSignUp: boolean
  ) => {
    setUser(authUser);
    await hydrateUserData(authUser);
    if (isNewSignUp) {
      setIsOnboarding(true);
      setActiveTab('profile');
    }
  };

  const handleUseDemoMode = async () => {
    const demoUser = enterDemoMode();
    setUser(demoUser);
    await hydrateUserData(demoUser);
    setActiveTab('discover');
  };

  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
    setChatPartnerId(null);
  };

  const allRanked = useMemo(
    () => rankDiscoveryProfiles(femaleProfiles, preferences, shortlists),
    [femaleProfiles, preferences, shortlists]
  );

  const discoveryRanked = useMemo(
    () =>
      allRanked.filter(
        (item) =>
          item.compatibility.inAgeRange && item.shortlistStatus !== 'passed'
      ),
    [allRanked]
  );

  const inAgeWindowCount = useMemo(
    () => allRanked.filter((item) => item.compatibility.inAgeRange).length,
    [allRanked]
  );

  const passedCount = useMemo(
    () => allRanked.filter((item) => item.shortlistStatus === 'passed').length,
    [allRanked]
  );

  const savedRanked = useMemo(
    () =>
      allRanked.filter(
        (item) =>
          item.shortlistStatus === 'shortlisted' ||
          item.shortlistStatus === 'connected'
      ),
    [allRanked]
  );

  const activeChatPartner = useMemo(
    () => allRanked.find((item) => item.profile.id === chatPartnerId) ?? null,
    [allRanked, chatPartnerId]
  );

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121212] text-sm text-[#9E9E98]">
        Loading Decoded...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-[#EDEDEA]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'profile') {
            setIsOnboarding(false);
          }
        }}
        shortlistCount={savedRanked.length}
        user={user}
        userProfile={userProfile}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenSchema={() => setSchemaModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {!user ? (
        <main className="mx-auto flex max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
          <p className="text-xs font-medium text-[#F59E0B]">
            Preference-First Dating
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-[#EDEDEA] sm:text-5xl text-balance">
            Signal over noise. Compatibility, decoded.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9E9E98]">
            Define your exact standards across physical preferences, humor
            style, and shared interests. Every profile is ranked in real time
            by weighted match score.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#121212] hover:bg-[#D97706] transition-colors"
            >
              Sign In or Create Account
            </button>
            <button
              type="button"
              onClick={handleUseDemoMode}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#1E1E1E] px-6 py-3 text-sm font-semibold text-[#EDEDEA] hover:border-[#F59E0B]/60 hover:text-[#F59E0B] transition-colors"
            >
              <Sparkles className="h-4 w-4 text-[#F59E0B]" />
              Launch Interactive Demo
            </button>
          </div>
        </main>
      ) : activeTab === 'profile' ? (
        <main>
          <ProfileSetupView
            user={user}
            initialProfile={userProfile}
            isOnboarding={isOnboarding}
            onSaveProfile={handleSaveProfile}
            onCancel={
              isOnboarding ? undefined : () => setActiveTab('discover')
            }
          />
        </main>
      ) : (
        <main className="mx-auto max-w-[1440px] px-6 py-8">
          <div className="grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
            {/* Left Sidebar: The Decoder Calibration Engine */}
            <div className="lg:sticky lg:top-24">
              {/* Mobile Toggle */}
              <div className="mb-4 flex items-center justify-between lg:hidden">
                <button
                  type="button"
                  onClick={() => setShowMobileDecoder((prev) => !prev)}
                  className="inline-flex w-full items-center justify-between rounded-xl border border-white/[0.1] bg-[#1E1E1E] px-4 py-3 text-sm font-semibold text-[#EDEDEA]"
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#F59E0B]" />
                    The Decoder Filters
                  </span>
                  <span className="font-mono-tabular text-xs text-[#F59E0B]">
                    {showMobileDecoder ? 'Hide' : 'Calibrate'}
                  </span>
                </button>
              </div>

              <div
                className={`${showMobileDecoder ? 'block' : 'hidden'} lg:block`}
              >
                <DecoderPanel
                  preferences={preferences}
                  onChange={handlePreferencesChange}
                  onReset={handleResetPreferences}
                  isSaving={isSavingPrefs}
                  matchedCount={inAgeWindowCount}
                  totalCount={femaleProfiles.length}
                />
              </div>
            </div>

            {/* Right Main Viewport */}
            <div>
              {activeTab === 'discover' ? (
                <section aria-label="Ranked Discovery Feed" className="space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
                    <div>
                      <p className="text-xs font-medium text-[#F59E0B]">
                        Weighted Matching Engine · 40% Body / 35% Humor / 25%
                        Interests
                      </p>
                      <h1 className="mt-1 font-display text-3xl font-semibold text-[#EDEDEA]">
                        Ranked Discovery
                      </h1>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-[#9E9E98]">
                      <span className="font-mono-tabular">
                        {discoveryRanked.length} visible
                      </span>
                      {passedCount > 0 && (
                        <button
                          type="button"
                          onClick={handleResetPassed}
                          className="inline-flex items-center gap-1.5 font-medium text-[#F59E0B] hover:underline whitespace-nowrap"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore {passedCount} passed
                        </button>
                      )}
                      {showPassedNotice && (
                        <span className="text-emerald-400">Restored</span>
                      )}
                    </div>
                  </div>

                  {discoveryRanked.length === 0 ? (
                    <div className="rounded-2xl border border-white/[0.08] bg-[#1E1E1E] px-8 py-16 text-center">
                      <h2 className="font-display text-2xl font-semibold text-[#EDEDEA]">
                        No profiles match this exact window
                      </h2>
                      <p className="mx-auto mt-2 max-w-md text-sm text-[#9E9E98]">
                        Widen your age range in The Decoder or restore profiles
                        you previously passed on.
                      </p>
                      <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          onClick={handleResetPreferences}
                          className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-xs font-semibold text-[#121212] hover:bg-[#D97706] transition-colors"
                        >
                          Reset Decoder Window
                        </button>
                        {passedCount > 0 && (
                          <button
                            type="button"
                            onClick={handleResetPassed}
                            className="rounded-lg border border-white/[0.12] bg-[#161616] px-5 py-2.5 text-xs font-semibold text-[#EDEDEA] hover:border-[#F59E0B]/60 transition-colors"
                          >
                            Restore Passed ({passedCount})
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                      {discoveryRanked.map((ranked) => (
                        <DiscoveryCard
                          key={ranked.profile.id}
                          ranked={ranked}
                          onAction={handleShortlistAction}
                          onOpenChat={(id) => setChatPartnerId(id)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              ) : (
                <ShortlistedView
                  items={savedRanked}
                  onOpenChat={(id) => setChatPartnerId(id)}
                  onUpdateStatus={handleShortlistAction}
                  onRemove={handleRemoveShortlist}
                  onBackToDiscover={() => setActiveTab('discover')}
                />
              )}
            </div>
          </div>
        </main>
      )}

      {/* Modals & Drawers */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        onUseDemoMode={handleUseDemoMode}
      />

      <SchemaModal
        isOpen={schemaModalOpen}
        onClose={() => setSchemaModalOpen(false)}
      />

      {user && (
        <ChatDrawer
          isOpen={Boolean(chatPartnerId && activeChatPartner)}
          user={user}
          partner={activeChatPartner}
          onClose={() => setChatPartnerId(null)}
        />
      )}
    </div>
  );
}
