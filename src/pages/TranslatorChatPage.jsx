import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Edit3,
  Languages,
  Loader2,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState, LoadingState } from '../components/EmptyState';
import { ModeBadge } from '../components/Badges';

const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'jv', label: 'Javanese' },
  { code: 'ur', label: 'Urdu' },
  { code: 'ar', label: 'Arabic' },
  { code: 'ms', label: 'Malay' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh', label: 'Chinese' },
];

const MODES = [
  { value: 'CASUAL_TRANSLATE', label: 'Casual Everyday', desc: 'How young locals really speak' },
  { value: 'FORMAL_TRANSLATE', label: 'Formal / Polite', desc: 'For lecturers, elders & officials' },
  { value: 'CULTURE_BUDDY', label: 'Culture Buddy', desc: 'Translation + etiquette do’s & don’ts' },
];

export function TranslatorChatPage() {
  const toast = useToast();
  const [sessions, setSessions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);

  const [searchQ, setSearchQ] = useState('');
  const [modeFilter, setModeFilter] = useState('');

  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [sessionForm, setSessionForm] = useState({
    title: '',
    source_lang: 'en',
    target_lang: 'id',
    mode: 'CASUAL_TRANSLATE',
  });
  const [savingSession, setSavingSession] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const endRef = useRef(null);

  const fetchSessions = async (q = searchQ, mode = modeFilter) => {
    setLoadingSessions(true);
    try {
      const res = await api.chat.listSessions({ q, mode });
      const list = res.data || [];
      setSessions(list);
      if (!selectedId && list.length > 0) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchSessions(searchQ, modeFilter), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQ, modeFilter]);

  useEffect(() => {
    if (!selectedId) {
      setActiveSession(null);
      return;
    }
    let active = true;
    setLoadingChat(true);
    setSendError('');
    api.chat
      .getSession(selectedId)
      .then((res) => {
        if (active) setActiveSession(res.data);
      })
      .catch((err) => {
        if (active) toast.error(err.message);
      })
      .finally(() => {
        if (active) setLoadingChat(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length, sending]);

  const openCreateModal = () => {
    setEditingSession(null);
    setSessionForm({
      title: '',
      source_lang: 'en',
      target_lang: 'id',
      mode: 'CASUAL_TRANSLATE',
    });
    setModalOpen(true);
  };

  const openEditModal = (session) => {
    setEditingSession(session);
    setSessionForm({
      title: session.title,
      source_lang: session.source_lang,
      target_lang: session.target_lang,
      mode: session.mode,
    });
    setModalOpen(true);
  };

  const handleSaveSession = async (e) => {
    e.preventDefault();
    if (!sessionForm.title.trim()) {
      toast.error('Please enter a session title.');
      return;
    }
    setSavingSession(true);
    try {
      if (editingSession) {
        const res = await api.chat.updateSession(editingSession.id, sessionForm);
        setSessions((prev) => prev.map((s) => (s.id === editingSession.id ? res.data : s)));
        if (activeSession?.id === editingSession.id) {
          setActiveSession((prev) => ({ ...prev, ...res.data }));
        }
        toast.success('Chat session updated.');
      } else {
        const res = await api.chat.createSession(sessionForm);
        setSessions((prev) => [res.data, ...prev]);
        setSelectedId(res.data.id);
        toast.success('New translator chat created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingSession(false);
    }
  };

  const handleDeleteSession = async () => {
    if (!deleteTarget) return;
    try {
      await api.chat.deleteSession(deleteTarget.id);
      setSessions((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      if (selectedId === deleteTarget.id) {
        const remaining = sessions.filter((s) => s.id !== deleteTarget.id);
        setSelectedId(remaining[0]?.id || null);
      }
      toast.success('Chat session deleted.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = messageText.trim();
    if (!text || !selectedId || sending) return;
    if (text.length > 1000) {
      setSendError('Message must be 1000 characters or fewer.');
      return;
    }
    setSending(true);
    setSendError('');
    try {
      const res = await api.chat.sendMessage(selectedId, text);
      const { userMessage, assistantMessage } = res.data;
      setActiveSession((prev) => ({
        ...prev,
        messages: [...(prev?.messages || []), userMessage, assistantMessage],
      }));
      setMessageText('');
    } catch (err) {
      setSendError(err.message || 'AI translation failed. Please retry.');
    } finally {
      setSending(false);
    }
  };

  const copyText = (txt) => {
    navigator.clipboard.writeText(txt);
    toast.success('Translation copied!');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">AI Translator Chat</h1>
          <p className="mt-1 text-sm text-slate-500">
            Multi-turn contextual translator with casual, formal & cultural etiquette modes.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          New Chat Session
        </button>
      </div>

      <div className="grid min-h-[68vh] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs lg:grid-cols-12">
        {/* Sessions Sidebar */}
        <div className="flex flex-col border-b border-slate-200 bg-slate-50/70 lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="space-y-2.5 border-b border-slate-200 p-4">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search chat sessions…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-brand-500"
            >
              <option value="">All modes</option>
              {MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-72 flex-1 divide-y divide-slate-100 overflow-y-auto lg:max-h-[58vh]">
            {loadingSessions ? (
              <LoadingState label="Loading chats…" />
            ) : sessions.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                No chat sessions yet. Start a new chat!
              </div>
            ) : (
              sessions.map((s) => {
                const active = s.id === selectedId;
                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`group cursor-pointer p-4 transition ${
                      active ? 'bg-brand-50/90 border-l-4 border-brand-700' : 'hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className={`truncate text-sm font-bold ${active ? 'text-brand-900' : 'text-slate-800'}`}>
                        {s.title}
                      </p>
                      <div className="flex shrink-0 gap-1 opacity-0 transition group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(s);
                          }}
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                          aria-label="Edit session"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(s);
                          }}
                          className="rounded-md p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                          aria-label="Delete session"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <ModeBadge mode={s.mode} />
                      <span className="text-[11px] font-semibold uppercase text-slate-400">
                        {s.source_lang} → {s.target_lang}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex flex-col lg:col-span-8">
          {!selectedId ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <EmptyState
                icon={Languages}
                title="Start your first translation chat"
                description="Create a session for ordering food, chatting with classmates, or emailing a lecturer politely."
                action={
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800"
                  >
                    <Plus className="h-4 w-4" />
                    New Chat Session
                  </button>
                }
              />
            </div>
          ) : loadingChat ? (
            <LoadingState label="Loading conversation…" />
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{activeSession?.title}</h2>
                  <div className="mt-1 flex items-center gap-2">
                    <ModeBadge mode={activeSession?.mode} />
                    <span className="text-xs font-semibold uppercase text-slate-500">
                      {activeSession?.source_lang} → {activeSession?.target_lang}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(activeSession)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Settings
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="max-h-[46vh] flex-1 space-y-4 overflow-y-auto bg-slate-50/40 p-5">
                {(!activeSession?.messages || activeSession.messages.length === 0) && (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center">
                    <Sparkles className="mx-auto h-7 w-7 text-brand-500" />
                    <p className="mt-2 text-sm font-semibold text-slate-800">Say anything to translate!</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try: “Can I get iced tea without sugar?” or “How do I greet my professor politely?”
                    </p>
                  </div>
                )}

                {activeSession?.messages?.map((msg) => {
                  const isUser = msg.sender === 'USER';
                  return (
                    <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {isUser ? (
                        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-brand-700 px-4 py-3 text-sm text-white shadow-sm">
                          <p className="whitespace-pre-wrap">{msg.original_text}</p>
                        </div>
                      ) : (
                        <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 shadow-xs">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-semibold leading-relaxed text-slate-900 whitespace-pre-wrap">
                              {msg.translated_text || msg.original_text}
                            </p>
                            <button
                              type="button"
                              onClick={() => copyText(msg.translated_text || msg.original_text)}
                              className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
                              title="Copy translation"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {msg.cultural_note && (
                            <div className="mt-2.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                              <span className="font-bold">Cultural note:</span> {msg.cultural_note}
                            </div>
                          )}
                          <div className="mt-2 flex items-center gap-2 text-[10px] font-medium text-slate-400">
                            {msg.provider && (
                              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold uppercase text-slate-500">
                                {msg.provider}
                              </span>
                            )}
                            <span>AI-generated · double-check important phrases</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {sending && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
                      Translating with context…
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Error & Composer */}
              <div className="border-t border-slate-200 bg-white p-4">
                {sendError && (
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      {sendError}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSend()}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
                    >
                      Retry
                    </button>
                  </div>
                )}
                <form onSubmit={handleSend} className="flex gap-2.5">
                  <input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type a message to translate (1–1000 chars)…"
                    disabled={sending}
                    className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-brand-600 focus:ring-3 focus:ring-brand-500/15 disabled:bg-slate-50"
                  />
                  <button
                    type="submit"
                    disabled={sending || !messageText.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create / Edit Session Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="animate-fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingSession ? 'Edit Chat Session' : 'New Translator Chat'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSession} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Session Title</label>
                <input
                  value={sessionForm.title}
                  onChange={(e) => setSessionForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Ordering at Warung"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-brand-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">From</label>
                  <select
                    value={sessionForm.source_lang}
                    onChange={(e) => setSessionForm((p) => ({ ...p, source_lang: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-600"
                  >
                    {LANGS.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">To</label>
                  <select
                    value={sessionForm.target_lang}
                    onChange={(e) => setSessionForm((p) => ({ ...p, target_lang: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-600"
                  >
                    {LANGS.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Translation Mode</label>
                <div className="space-y-2">
                  {MODES.map((m) => (
                    <label
                      key={m.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                        sessionForm.mode === m.value
                          ? 'border-brand-600 bg-brand-50'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="mode"
                        checked={sessionForm.mode === m.value}
                        onChange={() => setSessionForm((p) => ({ ...p, mode: m.value }))}
                        className="mt-1 accent-brand-700"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{m.label}</p>
                        <p className="text-xs text-slate-500">{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSession}
                  className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60"
                >
                  {savingSession ? 'Saving…' : editingSession ? 'Save Changes' : 'Create Chat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete chat session?"
        message={`This will permanently remove "${deleteTarget?.title}" and all of its translated messages.`}
        onConfirm={handleDeleteSession}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
