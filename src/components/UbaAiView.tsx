import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Copy,
  Check,
  Eraser,
  Menu,
  MessageSquarePlus,
  RefreshCw,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { PlantCoolLogo } from './PlantCoolLogo';
import { MarkdownMessage } from './MarkdownMessage';
import {
  clearSessionMessages,
  createNewSession,
  deleteSession,
  fetchHealth,
  fetchKnowledgeOverview,
  fetchSessionMessages,
  fetchSessions,
  reindexKnowledge,
  streamChatMessage,
  type AiChatMessage,
  type AiSessionSummary,
  type AiSource,
  type KnowledgeOverview,
} from '../utils/aiClient';

interface UbaAiViewProps {
  onBack: () => void;
  onOpenJoin: () => void;
}

const SUGGESTED_QUESTIONS = [
  "I'm a first-year with zero skills — can I join UBA?",
  'How much time does UBA take during exam weeks?',
  'Tell me about Village A, Village B, and Village C.',
  'What are the 4 student tracks and first-time tasks?',
  'How do I contact the secretary or join the next visit?',
];

export function UbaAiView({ onBack, onOpenJoin }: UbaAiViewProps) {
  const [sessions, setSessions] = useState<AiSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamStatus, setStreamStatus] = useState<string>('');
  const [streamingText, setStreamingText] = useState<string>('');
  const [streamingSources, setStreamingSources] = useState<AiSource[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  const [knowledge, setKnowledge] = useState<KnowledgeOverview | null>(null);
  const [reindexing, setReindexing] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loadingSessions, setLoadingSessions] = useState(true);

  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingText, isStreaming]);

  useEffect(() => {
    let mounted = true;
    const loadInitial = async () => {
      try {
        const [health, list] = await Promise.all([fetchHealth(), fetchSessions()]);
        if (!mounted) return;
        setAiConfigured(health.aiConfigured);
        setSessions(list);
        if (list.length > 0) {
          setActiveSessionId(list[0].id);
          const history = await fetchSessionMessages(list[0].id);
          if (mounted) setMessages(history);
        }
      } catch (err) {
        if (mounted) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to connect to UBA AI server.');
        }
      } finally {
        if (mounted) setLoadingSessions(false);
      }
    };
    loadInitial();
    return () => {
      mounted = false;
      abortRef.current?.abort();
    };
  }, []);

  const refreshSessions = async () => {
    const list = await fetchSessions();
    setSessions(list);
    return list;
  };

  const handleSelectSession = async (id: string) => {
    if (isStreaming) return;
    setErrorMsg('');
    setLastFailedPrompt('');
    setActiveSessionId(id);
    setSidebarOpen(false);
    try {
      const history = await fetchSessionMessages(id);
      setMessages(history);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load that chat.');
    }
  };

  const handleNewChat = async () => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    setErrorMsg('');
    setLastFailedPrompt('');
    setStreamingText('');
    setStreamingSources([]);
    setSidebarOpen(false);
    try {
      const session = await createNewSession('New chat with UBA AI');
      setActiveSessionId(session.id);
      setMessages([]);
      await refreshSessions();
      textareaRef.current?.focus();
    } catch {
      setActiveSessionId(null);
      setMessages([]);
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (isStreaming) return;
    try {
      await deleteSession(id);
      const updated = await refreshSessions();
      if (activeSessionId === id) {
        if (updated.length > 0) {
          setActiveSessionId(updated[0].id);
          const history = await fetchSessionMessages(updated[0].id);
          setMessages(history);
        } else {
          setActiveSessionId(null);
          setMessages([]);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not delete chat.');
    }
  };

  const handleClearChat = async () => {
    if (!activeSessionId || isStreaming) return;
    try {
      await clearSessionMessages(activeSessionId);
      setMessages([]);
      setErrorMsg('');
      setLastFailedPrompt('');
      await refreshSessions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not clear messages.');
    }
  };

  const handleSend = async (promptOverride?: string) => {
    const textToSend = (promptOverride ?? input).trim();
    if (!textToSend || isStreaming) return;

    setErrorMsg('');
    setLastFailedPrompt('');
    setInput('');
    setIsStreaming(true);
    setStreamStatus('Starting…');
    setStreamingText('');
    setStreamingSources([]);

    const controller = new AbortController();
    abortRef.current = controller;

    let currentSessionId = activeSessionId;
    let accumulated = '';

    await streamChatMessage(
      currentSessionId,
      textToSend,
      {
        onMeta: ({ sessionId, userMessage }) => {
          currentSessionId = sessionId;
          setActiveSessionId(sessionId);
          setMessages((prev) => [...prev, userMessage]);
        },
        onStatus: ({ label }) => {
          setStreamStatus(label);
        },
        onSources: (sources) => {
          setStreamingSources(sources);
        },
        onDelta: (delta) => {
          accumulated += delta;
          setStreamingText(accumulated);
        },
        onDone: (assistantMessage) => {
          setMessages((prev) => [...prev, assistantMessage]);
          setStreamingText('');
          setStreamingSources([]);
          setStreamStatus('');
          setIsStreaming(false);
          refreshSessions().catch(() => undefined);
        },
        onError: (msg) => {
          setErrorMsg(msg);
          setLastFailedPrompt(textToSend);
          setStreamingText('');
          setStreamingSources([]);
          setStreamStatus('');
          setIsStreaming(false);
          refreshSessions().catch(() => undefined);
        },
      },
      controller.signal
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const openKnowledgeDrawer = async () => {
    setKnowledgeOpen(true);
    try {
      const data = await fetchKnowledgeOverview();
      setKnowledge(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load knowledge base.');
    }
  };

  const handleReindex = async () => {
    setReindexing(true);
    try {
      await reindexKnowledge();
      const data = await fetchKnowledgeOverview();
      setKnowledge(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not re-index knowledge base.');
    } finally {
      setReindexing(false);
    }
  };

  return (
    <div className="relative z-10 flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F6F1E6]/92">
      {/* Compact top bar (< 10% mobile height) */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#4B3321]/14 bg-[#F6F1E6]/95 px-3 backdrop-blur-md sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to home"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-[#1E3B27] hover:bg-[#EDE5D4]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open chat history"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#4B3321] hover:bg-[#EDE5D4] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-w-0 items-center gap-2.5">
          <PlantCoolLogo size={34} className="shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="font-display truncate text-base font-bold text-[#1E3B27]">
              UBA AI
            </p>
            <p className="truncate text-[11px] text-[#62564B]">
              RIT Chennai Guide
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openKnowledgeDrawer}
            aria-label="Inspect chapter knowledge base"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#4B3321]/18 bg-[#FBF8F1] px-3 text-xs font-medium text-[#4B3321] hover:border-[#2E5639] hover:text-[#1E3B27]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Knowledge</span>
          </button>

          <button
            type="button"
            onClick={() => void handleNewChat()}
            aria-label="Start new chat"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#2E5639] px-3 text-xs font-semibold text-[#F6F1E6] hover:bg-[#1E3B27]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">New chat</span>
          </button>
        </div>
      </header>

      {/* Main split workspace: Sidebar + Chat */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Sessions Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[#4B3321]/14 bg-[#EFE9DA]/85 lg:flex">
          <div className="flex items-center justify-between px-4 py-3 text-xs font-semibold text-[#6A4D35]">
            <span>Saved Chats</span>
            <span className="tabular-nums">{sessions.length}</span>
          </div>
          <div className="flex-1 space-y-1 overflow-y-auto px-2.5 pb-4">
            {loadingSessions ? (
              <p className="px-2 py-3 text-xs text-[#62564B]">Loading history…</p>
            ) : sessions.length === 0 ? (
              <p className="px-2 py-3 text-xs leading-relaxed text-[#62564B]">
                Your conversations are saved automatically in the chapter database.
              </p>
            ) : (
              sessions.map((sess) => {
                const active = sess.id === activeSessionId;
                return (
                  <div
                    key={sess.id}
                    className={`group flex items-center gap-1 rounded-xl px-2 py-1.5 transition-colors ${
                      active ? 'bg-[#1E3B27] text-[#F6F1E6]' : 'text-[#241C16] hover:bg-[#E4DAC4]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void handleSelectSession(sess.id)}
                      className="min-w-0 flex-1 py-1 text-left"
                    >
                      <p className="truncate text-xs font-semibold">{sess.title}</p>
                      <p
                        className={`text-[10px] tabular-nums ${
                          active ? 'text-[#DCE5D5]' : 'text-[#62564B]'
                        }`}
                      >
                        {sess.messageCount} messages
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSession(sess.id)}
                      aria-label={`Delete chat ${sess.title}`}
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg opacity-75 hover:opacity-100 ${
                        active ? 'text-[#DCE5D5] hover:bg-[#2E5639]' : 'text-[#62564B] hover:bg-[#D5C9B0]'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
          <div className="border-t border-[#4B3321]/12 p-3">
            <button
              type="button"
              onClick={onOpenJoin}
              className="min-h-[40px] w-full rounded-full border border-[#2E5639]/35 bg-[#F6F1E6] text-xs font-semibold text-[#1E3B27] hover:bg-[#DCE5D5]/70"
            >
              Ready to join? Open form
            </button>
          </div>
        </aside>

        {/* Mobile Sessions Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 flex bg-[#241C16]/50 backdrop-blur-[2px] lg:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSidebarOpen(false);
            }}
          >
            <div className="flex h-full w-72 max-w-[82vw] flex-col bg-[#F6F1E6] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#4B3321]/14 px-4 py-3">
                <span className="font-display text-base font-bold text-[#1E3B27]">Saved Chats</span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close chat history"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EDE5D4]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
                {sessions.length === 0 ? (
                  <p className="px-2 py-3 text-xs text-[#62564B]">No saved chats yet.</p>
                ) : (
                  sessions.map((sess) => (
                    <div
                      key={sess.id}
                      className={`flex items-center gap-1 rounded-xl px-2.5 py-2 ${
                        sess.id === activeSessionId
                          ? 'bg-[#1E3B27] text-[#F6F1E6]'
                          : 'bg-[#EDE5D4]/70 text-[#241C16]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => void handleSelectSession(sess.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-xs font-semibold">{sess.title}</p>
                        <p className="text-[10px] opacity-80 tabular-nums">{sess.messageCount} messages</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSession(sess.id)}
                        aria-label={`Delete chat ${sess.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Chat Stream Pane */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            <div className="mx-auto max-w-3xl space-y-5">
              {!aiConfigured && (
                <div className="rounded-2xl border border-[#7A271A]/30 bg-[#FDF2F0] px-4 py-3 text-xs leading-relaxed text-[#7A271A]">
                  <strong>Server setup needed:</strong> Set <code className="font-mono">GEMINI_API_KEY</code> in the environment (Settings &gt; Secrets) so UBA AI can generate live answers.
                </div>
              )}

              {/* Friendly Welcome Greeting — Always starts like "Hey buddy, tell me your doubts!" */}
              <div className="flex flex-col items-center rounded-3xl border border-[#4B3321]/14 bg-[#FBF8F1]/92 px-5 py-7 text-center shadow-xs sm:px-8">
                <PlantCoolLogo size={72} className="animate-gentle-float" />
                <h1 className="font-display mt-3 text-2xl font-bold text-[#1E3B27] sm:text-3xl">
                  Hey buddy, tell me your doubts!
                </h1>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#62564B]">
                  Ask me anything about UBA RIT Chennai — joining as a fresher, village roots, student tracks, schedules, or how to get involved. I answer straight from our chapter knowledge base.
                </p>

                {messages.length === 0 && !isStreaming && (
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void handleSend(q)}
                        className="rounded-full border border-[#2E5639]/25 bg-[#EDE5D4]/72 px-3.5 py-2 text-left text-xs font-medium text-[#1E3B27] transition-colors hover:border-[#2E5639] hover:bg-[#DCE5D5]/80"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Persisted Conversation Messages */}
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    data-testid={`ai-msg-${msg.role}`}
                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="mt-1 shrink-0">
                        <PlantCoolLogo size={34} />
                      </div>
                    )}
                    <div
                      className={`max-w-[86%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${
                        isUser
                          ? 'bg-[#1E3B27] text-[#F6F1E6] shadow-xs'
                          : 'border border-[#4B3321]/14 bg-[#FBF8F1]/96 text-[#241C16] shadow-xs'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed">
                          {msg.content}
                        </p>
                      ) : (
                        <>
                          <MarkdownMessage content={msg.content} />
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="mt-3 border-t border-[#4B3321]/10 pt-2">
                              <p className="text-[10.5px] font-semibold text-[#6A4D35]">
                                Grounded in chapter records:
                              </p>
                              <p className="mt-0.5 text-[11px] leading-snug text-[#62564B]">
                                {msg.sources.map((s) => s.title).join(' · ')}
                              </p>
                            </div>
                          )}
                          <div className="mt-2 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-[#62564B] hover:bg-[#EDE5D4] hover:text-[#1E3B27]"
                            >
                              {copiedId === msg.id ? (
                                <Check className="h-3 w-3 text-[#2E5639]" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              {copiedId === msg.id ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Live Streaming Bubble */}
              {isStreaming && (
                <div className="flex justify-start gap-3">
                  <div className="mt-1 shrink-0">
                    <PlantCoolLogo size={34} />
                  </div>
                  <div className="max-w-[86%] rounded-2xl border border-[#2E5639]/25 bg-[#FBF8F1]/96 px-4 py-3 shadow-xs sm:max-w-[80%]">
                    {!streamingText ? (
                      <p className="text-sm font-medium text-[#4B3321]">
                        {streamStatus || 'Thinking…'}
                      </p>
                    ) : (
                      <MarkdownMessage content={streamingText} />
                    )}
                    {streamingSources.length > 0 && (
                      <p className="mt-2 border-t border-[#4B3321]/10 pt-2 text-[11px] text-[#62564B]">
                        Using: {streamingSources.map((s) => s.title).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Error & Retry State */}
              {errorMsg && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-2xl border border-[#7A271A]/30 bg-[#FDF2F0] px-4 py-3 text-sm text-[#7A271A] sm:flex-row sm:items-center sm:justify-between"
                >
                  <span>{errorMsg}</span>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => void handleSend(lastFailedPrompt)}
                      className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#7A271A] px-4 text-xs font-semibold text-white hover:bg-[#5E1E14]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry
                    </button>
                  )}
                </div>
              )}

              <div ref={endRef} />
            </div>
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-[#4B3321]/14 bg-[#F6F1E6]/96 px-3 py-3 backdrop-blur-md sm:px-6"
          >
            <div className="mx-auto max-w-3xl">
              <div className="flex items-end gap-2 rounded-2xl border border-[#4B3321]/22 bg-[#FBF8F1] p-2 shadow-xs focus-within:border-[#2E5639] focus-within:ring-2 focus-within:ring-[#2E5639]/20">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  maxLength={1500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask your doubt here…"
                  aria-label="Message UBA AI"
                  className="max-h-32 min-h-[42px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[14.5px] text-[#241C16] placeholder:text-[#62564B]/65 focus:outline-none"
                />

                {messages.length > 0 && activeSessionId && (
                  <button
                    type="button"
                    onClick={() => void handleClearChat()}
                    disabled={isStreaming}
                    aria-label="Clear current conversation"
                    className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl text-[#6A4D35] transition-colors hover:bg-[#EDE5D4] disabled:opacity-40"
                  >
                    <Eraser className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!input.trim() || isStreaming}
                  aria-label="Send message to UBA AI"
                  className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#2E5639] px-3.5 text-[#F6F1E6] transition-colors hover:bg-[#1E3B27] disabled:bg-[#2E5639]/45"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-[#62564B]">
                <span>Answers grounded in official RIT UBA chapter records</span>
                <span className="tabular-nums">{input.length}/1500</span>
              </div>
            </div>
          </form>
        </section>
      </div>

      {/* Knowledge Base Inspector Modal */}
      {knowledgeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#241C16]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kb-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setKnowledgeOpen(false);
          }}
        >
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-t-3xl border border-[#4B3321]/18 bg-[#F6F1E6] shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[#4B3321]/14 px-6 py-4">
              <div>
                <h2 id="kb-modal-title" className="font-display text-xl font-bold text-[#1E3B27]">
                  Chapter Knowledge Base
                </h2>
                {knowledge && (
                  <p className="text-xs text-[#62564B] tabular-nums">
                    {knowledge.totalChunks} indexed records · {knowledge.embeddedChunks} semantic vectors
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleReindex()}
                  disabled={reindexing}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#2E5639]/30 bg-[#EDE5D4] px-3 text-xs font-semibold text-[#1E3B27] hover:bg-[#DCE5D5] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${reindexing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  {reindexing ? 'Syncing…' : 'Refresh'}
                </button>
                <button
                  type="button"
                  onClick={() => setKnowledgeOpen(false)}
                  aria-label="Close knowledge base"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EDE5D4]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
              {!knowledge ? (
                <p className="text-sm text-[#62564B]">Loading indexed chapter records…</p>
              ) : (
                knowledge.chunks.map((chunk) => (
                  <article
                    key={chunk.id}
                    className="rounded-xl border border-[#4B3321]/14 bg-[#FBF8F1] p-4"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-sm font-bold text-[#1E3B27]">
                        {chunk.title}
                      </h3>
                      <span className="text-[11px] font-medium text-[#6A4D35] whitespace-nowrap">
                        {chunk.section}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#62564B]">
                      {chunk.preview}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
