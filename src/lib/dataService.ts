import {
  DEFAULT_DEMO_MALE_PROFILE,
  DEFAULT_PREFERENCES,
  DEMO_MALE_USER_ID,
  FEMALE_SEED_PROFILES,
  INITIAL_DEMO_MESSAGES,
  INITIAL_DEMO_SHORTLISTS,
} from '../data/mockProfiles';
import type {
  AuthUser,
  Message,
  Profile,
  ShortlistEntry,
  ShortlistStatus,
  UserPreferences,
} from '../types/decoded';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEYS = {
  profile: 'decoded_demo_profile_v1',
  preferences: 'decoded_demo_prefs_v1',
  shortlists: 'decoded_demo_shortlists_v1',
  messages: 'decoded_demo_messages_v1',
  demoSignedIn: 'decoded_demo_signed_in_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export async function getInitialSession(): Promise<AuthUser | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      return {
        id: data.session.user.id,
        email: data.session.user.email ?? '',
        isDemo: false,
      };
    }
    return null;
  }

  // Demo mode: auto-signed-in as Julian Vance for instant interactivity unless explicitly signed out
  const signedOut = window.localStorage.getItem(STORAGE_KEYS.demoSignedIn) === 'false';
  if (signedOut) return null;
  return {
    id: DEMO_MALE_USER_ID,
    email: 'julian@decoded.demo',
    isDemo: true,
  };
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) {
      return { user: null, error: error?.message ?? 'Unable to sign in.' };
    }
    return {
      user: {
        id: data.user.id,
        email: data.user.email ?? email,
        isDemo: false,
      },
      error: null,
    };
  }

  window.localStorage.setItem(STORAGE_KEYS.demoSignedIn, 'true');
  return {
    user: {
      id: DEMO_MALE_USER_ID,
      email: email || 'julian@decoded.demo',
      isDemo: true,
    },
    error: null,
  };
}

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null; needsConfirmation?: boolean }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) {
      return { user: null, error: error.message };
    }
    if (!data.session && data.user) {
      return {
        user: null,
        error: null,
        needsConfirmation: true,
      };
    }
    if (data.user) {
      return {
        user: {
          id: data.user.id,
          email: data.user.email ?? email,
          isDemo: false,
        },
        error: null,
      };
    }
    return { user: null, error: 'Check your email to confirm your account.' };
  }

  window.localStorage.setItem(STORAGE_KEYS.demoSignedIn, 'true');
  return {
    user: {
      id: DEMO_MALE_USER_ID,
      email: email || 'julian@decoded.demo',
      isDemo: true,
    },
    error: null,
  };
}

export async function signInWithGoogle(): Promise<{ error: string | null }> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    return { error: error ? error.message : null };
  }
  return {
    error:
      'Google OAuth requires live Supabase credentials. Use Demo Mode or configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.',
  };
}

export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  window.localStorage.setItem(STORAGE_KEYS.demoSignedIn, 'false');
}

export function enterDemoMode(): AuthUser {
  window.localStorage.setItem(STORAGE_KEYS.demoSignedIn, 'true');
  return {
    id: DEMO_MALE_USER_ID,
    email: 'julian@decoded.demo',
    isDemo: true,
  };
}

export async function fetchUserProfile(user: AuthUser): Promise<Profile | null> {
  if (!user.isDemo && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    if (!error && data) {
      return data as Profile;
    }
    return null;
  }
  return readStorage<Profile>(STORAGE_KEYS.profile, DEFAULT_DEMO_MALE_PROFILE);
}

export async function upsertUserProfile(
  user: AuthUser,
  profile: Profile
): Promise<{ profile: Profile; error: string | null }> {
  if (!user.isDemo && supabase) {
    const payload = {
      ...profile,
      id: user.id,
    };
    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (error) {
      return { profile, error: error.message };
    }
    return { profile: data as Profile, error: null };
  }

  writeStorage(STORAGE_KEYS.profile, profile);
  return { profile, error: null };
}

export async function uploadAvatarFile(
  user: AuthUser,
  file: File
): Promise<{ url: string | null; error: string | null }> {
  if (!user.isDemo && supabase) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true });

    if (uploadError) {
      return { url: null, error: uploadError.message };
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    return { url: data.publicUrl, error: null };
  }

  // Demo Mode: convert image file to Data URL for immediate local preview
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({ url: String(reader.result || ''), error: null });
    };
    reader.onerror = () => {
      resolve({ url: null, error: 'Failed to read image file.' });
    };
    reader.readAsDataURL(file);
  });
}

export async function fetchUserPreferences(
  user: AuthUser
): Promise<UserPreferences> {
  if (!user.isDemo && supabase) {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();
    if (!error && data) {
      return data as UserPreferences;
    }
    return { ...DEFAULT_PREFERENCES, user_id: user.id };
  }
  return readStorage<UserPreferences>(
    STORAGE_KEYS.preferences,
    DEFAULT_PREFERENCES
  );
}

export async function saveUserPreferences(
  user: AuthUser,
  prefs: UserPreferences
): Promise<{ error: string | null }> {
  const updated: UserPreferences = {
    ...prefs,
    user_id: user.id,
    updated_at: new Date().toISOString(),
  };

  if (!user.isDemo && supabase) {
    const { error } = await supabase
      .from('user_preferences')
      .upsert(updated, { onConflict: 'user_id' });
    return { error: error ? error.message : null };
  }

  writeStorage(STORAGE_KEYS.preferences, updated);
  return { error: null };
}

export async function fetchFemaleProfiles(user: AuthUser): Promise<Profile[]> {
  if (!user.isDemo && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('gender', 'female')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return data as Profile[];
    }
  }
  return FEMALE_SEED_PROFILES;
}

export async function fetchShortlists(
  user: AuthUser
): Promise<ShortlistEntry[]> {
  if (!user.isDemo && supabase) {
    const { data, error } = await supabase
      .from('shortlists')
      .select('*')
      .eq('male_user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data as ShortlistEntry[];
    }
  }
  return readStorage<ShortlistEntry[]>(
    STORAGE_KEYS.shortlists,
    INITIAL_DEMO_SHORTLISTS
  );
}

export async function setShortlistStatus(
  user: AuthUser,
  targetProfileId: string,
  status: ShortlistStatus
): Promise<ShortlistEntry[]> {
  if (!user.isDemo && supabase) {
    await supabase.from('shortlists').upsert(
      {
        male_user_id: user.id,
        target_profile_id: targetProfileId,
        status,
      },
      { onConflict: 'male_user_id,target_profile_id' }
    );
    return fetchShortlists(user);
  }

  const current = readStorage<ShortlistEntry[]>(
    STORAGE_KEYS.shortlists,
    INITIAL_DEMO_SHORTLISTS
  );
  const existingIdx = current.findIndex(
    (item) => item.target_profile_id === targetProfileId
  );

  const nextEntry: ShortlistEntry = {
    id: existingIdx >= 0 ? current[existingIdx].id : `sl-${Date.now()}`,
    male_user_id: user.id,
    target_profile_id: targetProfileId,
    status,
    created_at: new Date().toISOString(),
  };

  const next =
    existingIdx >= 0
      ? current.map((item, i) => (i === existingIdx ? nextEntry : item))
      : [nextEntry, ...current];

  writeStorage(STORAGE_KEYS.shortlists, next);
  return next;
}

export async function clearShortlistStatus(
  user: AuthUser,
  targetProfileId: string
): Promise<ShortlistEntry[]> {
  if (!user.isDemo && supabase) {
    await supabase
      .from('shortlists')
      .delete()
      .eq('male_user_id', user.id)
      .eq('target_profile_id', targetProfileId);
    return fetchShortlists(user);
  }

  const current = readStorage<ShortlistEntry[]>(
    STORAGE_KEYS.shortlists,
    INITIAL_DEMO_SHORTLISTS
  );
  const next = current.filter(
    (item) => item.target_profile_id !== targetProfileId
  );
  writeStorage(STORAGE_KEYS.shortlists, next);
  return next;
}

export async function resetPassedProfiles(
  user: AuthUser
): Promise<ShortlistEntry[]> {
  if (!user.isDemo && supabase) {
    await supabase
      .from('shortlists')
      .delete()
      .eq('male_user_id', user.id)
      .eq('status', 'passed');
    return fetchShortlists(user);
  }

  const current = readStorage<ShortlistEntry[]>(
    STORAGE_KEYS.shortlists,
    INITIAL_DEMO_SHORTLISTS
  );
  const next = current.filter((item) => item.status !== 'passed');
  writeStorage(STORAGE_KEYS.shortlists, next);
  return next;
}

export async function fetchConversationMessages(
  user: AuthUser,
  partnerId: string
): Promise<Message[]> {
  if (!user.isDemo && supabase) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`
      )
      .order('created_at', { ascending: true });

    if (!error && data) {
      return data as Message[];
    }
    return [];
  }

  const all = readStorage<Message[]>(
    STORAGE_KEYS.messages,
    INITIAL_DEMO_MESSAGES
  );
  return all
    .filter(
      (msg) =>
        (msg.sender_id === user.id && msg.receiver_id === partnerId) ||
        (msg.sender_id === partnerId && msg.receiver_id === user.id)
    )
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
}

export async function sendChatMessage(
  user: AuthUser,
  receiverId: string,
  content: string,
  senderOverrideId?: string
): Promise<Message> {
  const actualSender = senderOverrideId ?? user.id;
  const actualReceiver = senderOverrideId ? user.id : receiverId;

  if (!user.isDemo && supabase && !senderOverrideId) {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: user.id,
        receiver_id: receiverId,
        content,
      })
      .select()
      .single();

    if (!error && data) {
      return data as Message;
    }
  }

  const newMessage: Message = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender_id: actualSender,
    receiver_id: actualReceiver,
    content,
    created_at: new Date().toISOString(),
  };

  const all = readStorage<Message[]>(
    STORAGE_KEYS.messages,
    INITIAL_DEMO_MESSAGES
  );
  writeStorage(STORAGE_KEYS.messages, [...all, newMessage]);
  return newMessage;
}

export function subscribeToRealtimeMessages(
  user: AuthUser,
  partnerId: string,
  onNewMessage: (message: Message) => void
): () => void {
  if (user.isDemo || !supabase) {
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel(`decoded-chat-${user.id}-${partnerId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      },
      (payload) => {
        const msg = payload.new as Message;
        const isRelevant =
          (msg.sender_id === user.id && msg.receiver_id === partnerId) ||
          (msg.sender_id === partnerId && msg.receiver_id === user.id);
        if (isRelevant) {
          onNewMessage(msg);
        }
      }
    )
    .subscribe();

  return () => {
    client.removeChannel(channel);
  };
}
