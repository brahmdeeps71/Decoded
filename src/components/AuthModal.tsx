import React, { useState } from 'react';
import { Lock, Mail, Sparkles, X } from 'lucide-react';
import {
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../lib/dataService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { AuthUser } from '../types/decoded';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser, isNewSignUp: boolean) => void;
  onUseDemoMode: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
  onUseDemoMode,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const res = await signInWithEmail(email, password);
        if (res.error) {
          setErrorMsg(res.error);
        } else if (res.user) {
          onAuthenticated(res.user, false);
          onClose();
        }
      } else {
        const res = await signUpWithEmail(email, password);
        if (res.error) {
          setErrorMsg(res.error);
        } else if (res.needsConfirmation) {
          setInfoMsg(
            'Confirmation email sent. Verify your inbox, then sign in to finish your profile.'
          );
        } else if (res.user) {
          onAuthenticated(res.user, true);
          onClose();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const { error } = await signInWithGoogle();
    if (error) {
      setErrorMsg(error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#1E1E1E] p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-lg text-[#9E9E98] hover:bg-white/[0.06] hover:text-[#EDEDEA] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-6">
          <p className="text-xs font-medium text-[#F59E0B]">
            {isSupabaseConfigured ? 'Supabase Authentication' : 'Preview & Auth'}
          </p>
          <h2
            id="auth-modal-title"
            className="mt-1 font-display text-2xl font-semibold text-[#EDEDEA]"
          >
            {mode === 'signin' ? 'Welcome back to Decoded' : 'Create your profile'}
          </h2>
          <p className="mt-1.5 text-sm text-[#9E9E98]">
            {mode === 'signin'
              ? 'Access your calibrated preferences, saved shortlists, and live chats.'
              : 'Set your exact preferences and rank compatible matches immediately.'}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-[#141414] p-1 border border-white/[0.06]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'signin'
                ? 'bg-[#262626] text-[#EDEDEA]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'signup'
                ? 'bg-[#262626] text-[#EDEDEA]'
                : 'text-[#9E9E98] hover:text-[#EDEDEA]'
            }`}
          >
            Create Account
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3.5 py-2.5 text-xs text-[#FCD34D]">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-[#9E9E98] mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E9E98]" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] py-2.5 pl-10 pr-3.5 text-sm text-[#EDEDEA] placeholder-[#6B6B66] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-[#9E9E98] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E9E98]" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-white/[0.1] bg-[#121212] py-2.5 pl-10 pr-3.5 text-sm text-[#EDEDEA] placeholder-[#6B6B66] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#F59E0B] py-2.5 px-4 text-sm font-semibold text-[#121212] hover:bg-[#D97706] disabled:opacity-50 transition-colors"
          >
            {loading
              ? 'Authenticating...'
              : mode === 'signin'
                ? 'Sign In with Email'
                : 'Create Account'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/[0.08]" />
          <span className="text-xs text-[#6B6B66]">or</span>
          <div className="h-px flex-1 bg-white/[0.08]" />
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleGoogleAuth}
            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/[0.1] bg-[#161616] py-2.5 px-4 text-sm font-medium text-[#EDEDEA] hover:border-white/[0.2] hover:bg-[#222222] transition-colors"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
              />
            </svg>
            Continue with Google
          </button>

          <button
            type="button"
            onClick={() => {
              onUseDemoMode();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/[0.08] py-2.5 px-4 text-sm font-medium text-[#F59E0B] hover:bg-[#F59E0B]/[0.14] transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            Explore Interactive Demo Mode
          </button>
        </div>

        {!isSupabaseConfigured && (
          <p className="mt-4 text-center text-xs text-[#6B6B66]">
            Demo Mode is active because Supabase environment keys are not configured yet.
          </p>
        )}
      </div>
    </div>
  );
};
