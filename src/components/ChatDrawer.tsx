import React, { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { DEMO_REPLIES } from '../data/mockProfiles';
import {
  fetchConversationMessages,
  sendChatMessage,
  subscribeToRealtimeMessages,
} from '../lib/dataService';
import type { AuthUser, Message, RankedProfile } from '../types/decoded';
import { ProfilePortrait } from './ProfilePortrait';

interface ChatDrawerProps {
  isOpen: boolean;
  user: AuthUser;
  partner: RankedProfile | null;
  onClose: () => void;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  user,
  partner,
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !partner) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      const history = await fetchConversationMessages(user, partner.profile.id);
      if (active) {
        setMessages(history);
        setLoading(false);
      }
    };

    load();

    const unsubscribe = subscribeToRealtimeMessages(
      user,
      partner.profile.id,
      (incoming) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [isOpen, partner, user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  if (!isOpen || !partner) return null;

  const { profile, compatibility } = partner;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    setSending(true);
    setDraft('');

    try {
      const sent = await sendChatMessage(user, profile.id, content);
      setMessages((prev) => {
        if (prev.some((m) => m.id === sent.id)) return prev;
        return [...prev, sent];
      });

      // In Demo Mode, simulate a realistic natural reply after a brief pause
      if (user.isDemo) {
        const replyPool = DEMO_REPLIES[profile.id] ?? [
          'Good opening line. Tell me more.',
        ];
        const replyText =
          replyPool[Math.floor(Math.random() * replyPool.length)];
        setTimeout(async () => {
          const replyMsg = await sendChatMessage(
            user,
            profile.id,
            replyText,
            profile.id
          );
          setMessages((prev) => [...prev, replyMsg]);
        }, 900);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Chat with ${profile.name}`}
        className="flex h-full w-full max-w-md flex-col border-l border-white/[0.1] bg-[#181818] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/[0.1] bg-[#121212]">
              <ProfilePortrait profile={profile} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-display text-lg font-semibold text-[#EDEDEA]">
                  {profile.name}, {profile.age}
                </h2>
                <span className="font-mono-tabular text-xs font-semibold text-[#F59E0B] shrink-0">
                  {compatibility.totalScore}%
                </span>
              </div>
              <p className="truncate text-xs text-[#9E9E98]">
                {profile.body_type} · {profile.humor_style}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat drawer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#9E9E98] hover:bg-white/[0.06] hover:text-[#EDEDEA] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Prompt Reference Banner */}
        <div className="border-b border-white/[0.06] bg-[#141414] px-5 py-3">
          <p className="text-[11px] font-medium text-[#9E9E98]">
            {profile.humor_prompt_question}
          </p>
          <p className="mt-0.5 text-xs italic text-[#D4D4CE]">
            "{profile.humor_prompt_answer}"
          </p>
        </div>

        {/* Message List */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-3 overflow-y-auto px-5 py-5"
        >
          {loading ? (
            <div className="py-12 text-center text-xs text-[#9E9E98]">
              Loading conversation...
            </div>
          ) : messages.length === 0 ? (
            <div className="rounded-xl border border-white/[0.06] bg-[#1E1E1E] p-5 text-center">
              <p className="font-display text-base font-medium text-[#EDEDEA]">
                Break the ice with {profile.name}
              </p>
              <p className="mt-1.5 text-xs text-[#9E9E98]">
                You share{' '}
                {compatibility.matchedInterests.length > 0
                  ? compatibility.matchedInterests.join(', ')
                  : profile.humor_style}{' '}
                — reference her humor prompt to open strong.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_id === user.id;
              const timeStr = new Date(msg.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMine
                        ? 'bg-[#F59E0B] text-[#121212] font-medium'
                        : 'border border-white/[0.08] bg-[#222222] text-[#EDEDEA]'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="mt-1 px-1 font-mono-tabular text-[10px] text-[#6B6B66]">
                    {timeStr}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="border-t border-white/[0.08] bg-[#141414] p-4"
        >
          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${profile.name}...`}
              className="flex-1 rounded-xl border border-white/[0.1] bg-[#1E1E1E] px-4 py-2.5 text-sm text-[#EDEDEA] placeholder-[#6B6B66] focus:border-[#F59E0B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-[#121212] hover:bg-[#D97706] disabled:opacity-40 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[#6B6B66]">
            {user.isDemo
              ? 'Demo Chat · Messages persist locally in preview'
              : 'Powered by Supabase Realtime'}
          </p>
        </form>
      </div>
    </div>
  );
};
