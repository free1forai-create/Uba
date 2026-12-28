import { FormEvent, useEffect, useState } from 'react';
import { Send, Trash2, RotateCcw } from 'lucide-react';
import {
  ChatMessage,
  SITE_META,
  STARTER_CHAT_MESSAGES,
} from '../data/ubaData';
import { validateChatPost } from '../utils/ubaLogic';

const STORAGE_KEY = 'uba-rit-demo-chat-v1';

function loadMessages(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_CHAT_MESSAGES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to starter messages when storage is unavailable
  }
  return STARTER_CHAT_MESSAGES;
}

export function YourVoiceSection() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages());
  const [nickname, setNickname] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore quota errors in private mode
    }
  }, [messages]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateChatPost(nickname, message);
    if (!check.valid) {
      setError(check.error ?? 'Please complete both fields.');
      return;
    }
    setError('');
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newEntry: ChatMessage = {
      id: `local-${Date.now()}`,
      nickname: nickname.trim(),
      message: message.trim(),
      timestamp: `Saved here · ${nowLabel}`,
      isStarter: false,
    };
    setMessages((prev) => [newEntry, ...prev]);
    setMessage('');
  };

  const handleDelete = (id: string) => {
    setMessages((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    setMessages(STARTER_CHAT_MESSAGES);
    setError('');
  };

  const hasCustomPosts = messages.some((m) => !m.isStarter);

  return (
    <section
      id="your-voice"
      aria-labelledby="your-voice-heading"
      className="relative z-10 border-t border-[#4B3321]/12 px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-4xl">
        <div className="max-w-2xl">
          <h2
            id="your-voice-heading"
            className="font-display text-[clamp(2rem,4.6vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#1E3B27]"
          >
            Your Voice
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#62564B]">
            Leave a note of encouragement for our members or share what drew you to Unnat Bharat Abhiyan.
          </p>
          <p className="mt-2 text-xs font-semibold text-[#6A4D35]">
            {SITE_META.demoChatNote}
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Post form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92 p-5 shadow-xs sm:p-6 lg:col-span-5"
          >
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="voice-nickname"
                  className="block text-sm font-medium text-[#241C16]"
                >
                  Nickname
                </label>
                <input
                  id="voice-nickname"
                  type="text"
                  maxLength={32}
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g. FirstYearECE"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#F6F1E6] px-3.5 py-2.5 text-sm text-[#241C16] placeholder:text-[#62564B]/60 focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="voice-message"
                  className="block text-sm font-medium text-[#241C16]"
                >
                  Message
                </label>
                <textarea
                  id="voice-message"
                  rows={3}
                  maxLength={280}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Say hello or appreciate a team effort..."
                  className="mt-1.5 w-full rounded-xl border border-[#4B3321]/22 bg-[#F6F1E6] px-3.5 py-2.5 text-sm text-[#241C16] placeholder:text-[#62564B]/60 focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
                />
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#62564B] tabular-nums">
                  <span>Stored only in this browser</span>
                  <span>{message.length}/280</span>
                </div>
              </div>

              {error && (
                <p className="text-xs font-medium text-[#7A271A]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#2E5639] px-5 py-2.5 text-sm font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E3B27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5639]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Post note
              </button>
            </div>
          </form>

          {/* Messages list */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#62564B] tabular-nums">
                {messages.length} {messages.length === 1 ? 'note' : 'notes'} in this browser
              </p>
              {hasCustomPosts && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4B3321] hover:text-[#1E3B27]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset demo notes
                </button>
              )}
            </div>

            {messages.map((item) => (
              <article
                key={item.id}
                data-testid="voice-message"
                className="rounded-2xl border border-[#4B3321]/14 bg-[#EDE5D4]/70 p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-[#6A4D35]">
                    <span className="font-semibold text-[#1E3B27]">
                      {item.nickname}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.timestamp}</span>
                  </div>
                  {!item.isStarter && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete note by ${item.nickname}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full text-[#62564B] hover:bg-[#E2D8C3] hover:text-[#4B3321]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#241C16]">
                  {item.message}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
