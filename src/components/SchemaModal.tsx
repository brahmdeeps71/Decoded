import React, { useState } from 'react';
import { Check, Copy, Database, X } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

interface SchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SCHEMA_SQL_SNIPPET = `-- Run in Supabase SQL Editor (see full /schema.sql in project root)
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  gender text not null check (gender in ('male', 'female')),
  name text not null,
  age integer not null check (age >= 18 and age <= 99),
  bio text not null default '',
  body_type text not null,
  humor_style text not null,
  interests text[] not null default '{}',
  avatar_url text not null default '',
  humor_prompt_question text not null default '',
  humor_prompt_answer text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_body_types text[] not null default '{}',
  preferred_humor text[] not null default '{}',
  preferred_interests text[] not null default '{}',
  min_age integer not null default 21,
  max_age integer not null default 35,
  updated_at timestamptz not null default now()
);

create table if not exists public.shortlists (
  id uuid primary key default gen_random_uuid(),
  male_user_id uuid not null references public.profiles(id) on delete cascade,
  target_profile_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('shortlisted', 'connected', 'passed')),
  created_at timestamptz not null default now(),
  unique (male_user_id, target_profile_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

alter publication supabase_realtime add table public.messages;`;

export const SchemaModal: React.FC<SchemaModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SCHEMA_SQL_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schema-modal-title"
    >
      <div className="relative flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl border border-white/[0.1] bg-[#1E1E1E] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] p-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#F59E0B]">
              <Database className="h-3.5 w-3.5" />
              <span>Supabase PostgreSQL & Storage</span>
            </div>
            <h2
              id="schema-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#EDEDEA]"
            >
              Database Schema & Setup
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close database setup modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9E9E98] hover:bg-white/[0.06] hover:text-[#EDEDEA] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4 text-xs leading-relaxed text-[#D4D4CE]">
            <p className="font-semibold text-[#EDEDEA]">
              Connection Mode:{' '}
              <span className="text-[#F59E0B]">
                {isSupabaseConfigured
                  ? 'Live Supabase Connected'
                  : 'Demo Mode Fallback Active'}
              </span>
            </p>
            <p className="mt-1.5 text-[#9E9E98]">
              To connect your live Supabase backend, set{' '}
              <code className="font-mono text-[#EDEDEA]">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="font-mono text-[#EDEDEA]">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              in your environment, then execute the full{' '}
              <code className="font-mono text-[#EDEDEA]">schema.sql</code> file
              in the Supabase SQL Editor (includes RLS policies,{' '}
              <code className="font-mono text-[#EDEDEA]">avatars</code> Storage
              bucket, and Realtime publication).
            </p>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#EDEDEA]">
                Core PostgreSQL Tables (schema.sql)
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#EDEDEA] hover:border-[#F59E0B]/60 hover:text-[#F59E0B] transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied SQL
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy SQL
                  </>
                )}
              </button>
            </div>

            <pre className="max-h-72 overflow-auto rounded-xl border border-white/[0.08] bg-[#121212] p-4 font-mono text-xs leading-relaxed text-[#C7C7C1]">
              {SCHEMA_SQL_SNIPPET}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
