import { useState } from 'react';
import {
  Plus, Trash2, Check, Calendar, Clock, Bell, BellOff,
  Edit2, X, Filter, ChevronDown, Tag, RepeatIcon
} from 'lucide-react';
import useStore from '../../store/useStore';
import { sendSwMessage } from '../../lib/audio';
import { format, isPast, parseISO, isToday, isTomorrow } from 'date-fns';
import clsx from 'clsx';

const CATEGORIES = [
  { id: 'work', label: 'Work', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  { id: 'health', label: 'Health', color: 'bg-green-500/20 text-green-300 border-green-500/30' },
  { id: 'personal', label: 'Personal', color: 'bg-iris-500/20 text-iris-300 border-iris-500/30' },
  { id: 'finance', label: 'Finance', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  { id: 'social', label: 'Social', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
  { id: 'other', label: 'Other', color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
];

const REPEAT_OPTIONS = [
  { id: 'none', label: 'No repeat' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

function getCatStyle(catId) {
  return CATEGORIES.find((c) => c.id === catId)?.color || CATEGORIES.at(-1).color;
}

function ReminderForm({ onClose, existing }) {
  const addReminder = useStore((s) => s.addReminder);
  const editReminder = useStore((s) => s.editReminder);

  const [form, setForm] = useState({
    title: existing?.title || '',
    description: existing?.description || '',
    date: existing?.date || format(new Date(), 'yyyy-MM-dd'),
    time: existing?.time || '',
    category: existing?.category || 'personal',
    repeat: existing?.repeat || 'none',
    notify: existing?.notify ?? true,
  });

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    if (existing) {
      editReminder(existing.id, form);
    } else {
      addReminder(form);
      // Schedule notification if permission granted
      if (form.notify && form.time && Notification.permission === 'granted') {
        const dt = new Date(`${form.date}T${form.time}`);
        const delay = dt.getTime() - Date.now();
        if (delay > 0) {
          setTimeout(() => {
            sendSwMessage({ type: 'TRIGGER_REMINDER', title: form.title, body: form.description });
          }, delay);
        }
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-md mx-4 border border-iris-600/25 animate-fade-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-white text-lg">
            {existing ? 'Edit Reminder' : 'New Reminder'}
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          <input
            className="input-field"
            placeholder="What do you need to remember?"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            autoFocus
          />

          <textarea
            className="input-field resize-none"
            placeholder="Description (optional)"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Date</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Time (optional)</label>
              <input
                type="time"
                className="input-field"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setForm({ ...form, category: cat.id })}
                  className={clsx(
                    'badge border transition-all px-2.5 py-1',
                    form.category === cat.id ? cat.color : 'bg-transparent text-slate-500 border-slate-700'
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Repeat</label>
            <select
              className="input-field"
              value={form.repeat}
              onChange={(e) => setForm({ ...form, repeat: e.target.value })}
            >
              {REPEAT_OPTIONS.map((r) => (
                <option key={r.id} value={r.id} className="bg-void-800">{r.label}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <div
              onClick={() => setForm({ ...form, notify: !form.notify })}
              className={clsx(
                'w-9 h-5 rounded-full transition-colors relative',
                form.notify ? 'bg-iris-600' : 'bg-void-600'
              )}
            >
              <div className={clsx(
                'absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow',
                form.notify ? 'translate-x-4' : 'translate-x-0.5'
              )} />
            </div>
            <span className="text-sm text-slate-300">Browser notification</span>
          </label>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={handleSubmit} className="btn-primary flex-1 justify-center">
            {existing ? 'Save Changes' : 'Add Reminder'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReminderView() {
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [filter, setFilter] = useState('all'); // all | today | upcoming | done

  const reminders = useStore((s) => s.reminders);
  const toggleReminder = useStore((s) => s.toggleReminder);
  const deleteReminder = useStore((s) => s.deleteReminder);

  const filtered = reminders.filter((r) => {
    if (filter === 'done') return r.done;
    if (filter === 'today') {
      return !r.done && r.date === format(new Date(), 'yyyy-MM-dd');
    }
    if (filter === 'upcoming') {
      return !r.done && r.date > format(new Date(), 'yyyy-MM-dd');
    }
    return filter === 'all';
  });

  const getDateLabel = (dateStr) => {
    try {
      const d = parseISO(dateStr);
      if (isToday(d)) return 'Today';
      if (isTomorrow(d)) return 'Tomorrow';
      return format(d, 'MMM dd, yyyy');
    } catch {
      return dateStr;
    }
  };

  const isOverdue = (r) => {
    if (r.done) return false;
    const dt = r.time
      ? new Date(`${r.date}T${r.time}`)
      : new Date(`${r.date}T23:59`);
    return isPast(dt);
  };

  const pending = reminders.filter((r) => !r.done).length;
  const doneCount = reminders.filter((r) => r.done).length;
  const overdueCount = reminders.filter(isOverdue).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-iris-600/15 glass shrink-0">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Calendar size={20} className="text-neon-cyan" />
              Reminders
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {pending} pending · {doneCount} done
              {overdueCount > 0 && <span className="text-red-400 ml-2">· {overdueCount} overdue!</span>}
            </p>
          </div>
          <button onClick={() => { setEditTarget(null); setShowForm(true); }} className="btn-primary text-sm">
            <Plus size={15} /> New
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {[
            { id: 'all', label: 'All' },
            { id: 'today', label: 'Today' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'done', label: 'Done' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={clsx(
                'text-xs px-3 py-1.5 rounded-lg transition-all',
                filter === f.id
                  ? 'bg-iris-600/30 text-iris-300 border border-iris-600/40'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <Bell size={32} className="text-slate-700 mb-3" />
            <p className="text-slate-500 text-sm">No reminders here</p>
            <button onClick={() => setShowForm(true)} className="text-iris-400 text-xs mt-2 hover:text-iris-300">
              Create your first reminder →
            </button>
          </div>
        )}

        {filtered.map((r) => {
          const overdue = isOverdue(r);
          return (
            <div
              key={r.id}
              className={clsx(
                'card group flex items-start gap-3 animate-fade-in',
                r.done && 'opacity-50',
                overdue && 'border-red-500/30'
              )}
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleReminder(r.id)}
                className={clsx(
                  'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all',
                  r.done
                    ? 'bg-neon-green/20 border-neon-green/50'
                    : overdue
                    ? 'border-red-500/50 hover:border-red-400'
                    : 'border-slate-600 hover:border-iris-400'
                )}
              >
                {r.done && <Check size={10} className="text-neon-green" />}
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  <p className={clsx(
                    'font-medium text-sm',
                    r.done ? 'line-through text-slate-600' : 'text-white'
                  )}>
                    {r.title}
                  </p>
                  {r.category && (
                    <span className={clsx('badge border text-xs', getCatStyle(r.category))}>
                      {r.category}
                    </span>
                  )}
                  {overdue && (
                    <span className="badge bg-red-900/30 text-red-400 border border-red-800/40 text-xs">
                      Overdue
                    </span>
                  )}
                </div>
                {r.description && (
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{r.description}</p>
                )}
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-slate-600 flex items-center gap-1">
                    <Calendar size={10} />
                    {getDateLabel(r.date)}
                  </span>
                  {r.time && (
                    <span className="text-xs text-slate-600 flex items-center gap-1">
                      <Clock size={10} />
                      {r.time}
                    </span>
                  )}
                  {r.repeat && r.repeat !== 'none' && (
                    <span className="text-xs text-slate-600 flex items-center gap-1">
                      <RepeatIcon size={10} />
                      {r.repeat}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  onClick={() => { setEditTarget(r); setShowForm(true); }}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-all"
                >
                  <Edit2 size={12} />
                </button>
                <button
                  onClick={() => deleteReminder(r.id)}
                  className="p-1.5 rounded-lg hover:bg-red-900/30 text-slate-500 hover:text-red-400 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <ReminderForm
          existing={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
        />
      )}
    </div>
  );
}
