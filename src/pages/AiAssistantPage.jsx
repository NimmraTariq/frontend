import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileText,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState, ErrorState, LoadingState } from '../components/EmptyState';

function buildExportFilename() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `IndoFriendly_AI_History_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(
    d.getHours()
  )}${pad(d.getMinutes())}${pad(d.getSeconds())}.txt`;
}

export function AiAssistantPage() {
  const { user } = useAuth();
  const toast = useToast();

  // Ask form
  const [topic, setTopic] = useState('TRANSLATION');
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState('');
  const [latestAnswer, setLatestAnswer] = useState(null);

  // History
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [q, setQ] = useState('');
  const [topicFilter, setTopicFilter] = useState('');

  // Note editing & delete
  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadHistory = async (kw = q, tf = topicFilter) => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.ai.history({ q: kw, topic: tf });
      setEntries(res.data || []);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => loadHistory(q, topicFilter), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, topicFilter]);

  const handleAsk = async (e) => {
    e?.preventDefault();
    const clean = question.trim();
    if (!clean || clean.length > 500) {
      setAskError('Question must be between 1 and 500 characters.');
      return;
    }
    setAsking(true);
    setAskError('');
    try {
      const res = await api.ai.ask({ topic, question: clean });
      setLatestAnswer(res.data);
      setQuestion('');
      setEntries((prev) => [res.data, ...prev]);
      toast.success('AI answer saved to your history.');
    } catch (err) {
      setAskError(err.message || 'AI service unavailable. Please retry.');
    } finally {
      setAsking(false);
    }
  };

  const handleSaveNote = async (id) => {
    if (noteDraft.length > 500) {
      toast.error('Personal note must be 500 characters or fewer.');
      return;
    }
    setSavingNote(true);
    try {
      const res = await api.ai.updateNote(id, noteDraft);
      setEntries((prev) => prev.map((e) => (e.id === id ? res.data : e)));
      setEditingId(null);
      toast.success('Personal note updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.ai.removeEntry(deleteTarget.id);
      setEntries((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      toast.success('Entry deleted.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  // FR-021 UTF-8 .txt export matching SRS format
  const handleExport = () => {
    if (entries.length === 0) {
      toast.info('No entries to export');
      return;
    }
    const header = [
      'IndoFriendly AI History Export',
      `Student: ${user?.name || 'Student'}`,
      `Exported at: ${new Date().toISOString()}`,
      `Total entries: ${entries.length}`,
      '='.repeat(50),
      '',
    ].join('\n');

    const body = entries
      .map(
        (item, idx) =>
          [
            `#${idx + 1} [${item.topic}] ${new Date(item.created_at).toLocaleString()}`,
            `Question: ${item.question}`,
            `Answer:\n${item.answer}`,
            `Personal note: ${item.personal_note || '-'}`,
            '-'.repeat(50),
          ].join('\n')
      )
      .join('\n\n');

    const filename = buildExportFilename();
    const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Saved as ${filename}`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Ask AI & History</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ask for natural everyday Bahasa Indonesia or local cultural etiquette, annotate answers, and export to `.txt`.
        </p>
      </div>

      {/* Ask Card */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Sparkles className="h-5 w-5" />
            </span>
            <h2 className="font-display text-lg font-bold text-slate-900">Ask a question</h2>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {['TRANSLATION', 'CULTURE'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  topic === t ? 'bg-brand-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'TRANSLATION' ? 'Translation' : 'Culture'}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAsk} className="mt-4 space-y-3">
          <textarea
            rows={3}
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              setAskError('');
            }}
            placeholder={
              topic === 'TRANSLATION'
                ? 'e.g., How do Indonesian students casually say "I am starving"?'
                : 'e.g., What is salim and when should I do it?'
            }
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-brand-600 focus:ring-3 focus:ring-brand-500/15"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-400">{question.trim().length} / 500 characters</span>
            <button
              type="submit"
              disabled={asking}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-800 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {asking ? 'Thinking…' : 'Ask AI'}
            </button>
          </div>
        </form>

        {askError && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {askError}
            </span>
            <button
              type="button"
              onClick={() => handleAsk()}
              className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        )}

        {latestAnswer && (
          <div className="mt-5 rounded-2xl border border-brand-200 bg-brand-50/70 p-5">
            <span className="rounded-full bg-brand-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {latestAnswer.topic}
            </span>
            <p className="mt-2 text-sm font-bold text-slate-900">{latestAnswer.question}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{latestAnswer.answer}</p>
            <p className="mt-3 text-xs font-medium text-amber-800">
              AI-generated answer. Please double-check important information with local people.
            </p>
          </div>
        )}
      </section>

      {/* History Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Your AI History</h2>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-brand-300 hover:text-brand-700"
          >
            <Download className="h-4 w-4" />
            Export .txt
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search questions, answers, or notes…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-brand-600"
            />
          </div>
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-brand-600"
          >
            <option value="">All topics</option>
            <option value="TRANSLATION">Translation</option>
            <option value="CULTURE">Culture</option>
          </select>
        </div>

        {loading ? (
          <LoadingState label="Loading history…" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => loadHistory()} />
        ) : entries.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No history entries found"
            description="Ask your first Indonesian language or culture question above to build your personal study log."
          />
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => {
              const isEditing = editingId === entry.id;
              return (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          entry.topic === 'CULTURE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-brand-100 text-brand-800'
                        }`}
                      >
                        {entry.topic}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(entry.created_at).toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="mt-2.5 text-base font-bold text-slate-900">{entry.question}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{entry.answer}</p>

                  {/* Personal Note */}
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Add your personal study note (0–500 chars)…"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-600"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingNote}
                            onClick={() => handleSaveNote(entry.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
                          >
                            <Save className="h-3.5 w-3.5" />
                            Save Note
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs text-slate-500">
                          <span className="font-semibold text-slate-700">Note:</span>{' '}
                          {entry.personal_note || 'No personal note yet.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(entry.id);
                            setNoteDraft(entry.personal_note || '');
                          }}
                          className="shrink-0 text-xs font-semibold text-brand-700 hover:text-brand-800"
                        >
                          {entry.personal_note ? 'Edit note' : 'Add note'}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete AI entry?"
        message="This history entry will be permanently deleted."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
