import { useState } from 'react';
import {
  Plus, Trash2, AlarmClock, Volume2, X, Play
} from 'lucide-react';
import useStore from '../../store/useStore';
import { previewSound, SOUND_NAMES } from '../../lib/audio';
import clsx from 'clsx';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function AlarmForm({ onClose }) {
  const addAlarm = useStore((s) => s.addAlarm);
  const [form, setForm] = useState({
    label: '',
    time: '07:00',
    days: [],
    sound: 'digital',
    note: '',
  });

  const toggleDay = (d) => {
    setForm((f) => ({
      ...f,
      days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d],
    }));
  };

  const handleSubmit = () => {
    if (!form.time) return;
    addAlarm({ ...form, label: form.label || 'Alarm' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-sm mx-4 border border-iris-600/25 animate-fade-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-white text-lg">New Alarm</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={18} /></button>
        </div>

        <div className="space-y-4">
          {/* Time picker */}
          <div className="text-center">
            <input
              type="time"
              className="text-5xl font-bold font-mono bg-transparent text-white border-none outline-none text-center cursor-pointer"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
          </div>

          <input
            className="input-field"
            placeholder="Label (e.g. Wake up)"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
          />

          {/* Day selector */}
          <div>
            <label className="text-xs text-slate-500 mb-2 block">Repeat on (empty = once)</label>
            <div className="flex gap-1.5 justify-center">
              {DAYS.map((day, i) => (
                <button
                  key={day}
                  onClick={() => toggleDay(i)}
                  className={clsx(
                    'w-9 h-9 rounded-full text-xs font-medium transition-all',
                    form.days.includes(i)
                      ? 'bg-iris-600 text-white iris-glow'
                      : 'bg-void-700 text-slate-500 hover:text-white'
                  )}
                >
                  {day[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Sound selector */}
          <div>
            <label className="text-xs text-slate-500 mb-2 block">Alarm sound</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(SOUND_NAMES).map(([id, name]) => (
                <button
                  key={id}
                  onClick={() => setForm({ ...form, sound: id })}
                  className={clsx(
                    'flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-all',
                    form.sound === id
                      ? 'bg-iris-600/20 border-iris-600/40 text-iris-300'
                      : 'border-slate-700 text-slate-500 hover:text-white hover:border-slate-500'
                  )}
                >
                  <span>{name}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); previewSound(id); }}
                    className="text-slate-400 hover:text-iris-300 transition-colors"
                  >
                    <Play size={11} />
                  </button>
                </button>
              ))}
            </div>
          </div>

          <input
            className="input-field"
            placeholder="Note (optional)"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={handleSubmit} className="btn-primary flex-1 justify-center">Set Alarm</button>
        </div>
      </div>
    </div>
  );
}

export default function AlarmView() {
  const [showForm, setShowForm] = useState(false);
  const alarms = useStore((s) => s.alarms);
  const toggleAlarm = useStore((s) => s.toggleAlarm);
  const deleteAlarm = useStore((s) => s.deleteAlarm);

  const activeCount = alarms.filter((a) => a.enabled).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-iris-600/15 glass shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <AlarmClock size={20} className="text-neon-orange" />
              Alarm
            </h2>
            <p className="text-sm text-slate-500">
              {activeCount} alarm{activeCount !== 1 ? 's' : ''} active
            </p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus size={15} /> New Alarm
          </button>
        </div>

        <div className="mt-4 glass rounded-xl p-3 border border-amber-500/15 flex items-start gap-2">
          <Volume2 size={14} className="text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-400">
            <span className="text-amber-400 font-medium">Note:</span> Alarms use browser notifications and work across tabs.
            Keep the browser open for sound. Allow notifications when prompted.
          </p>
        </div>
      </div>

      {/* Alarms list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
        {alarms.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <AlarmClock size={40} className="text-slate-700 mb-3" />
            <p className="text-slate-500 text-sm">No alarms set</p>
            <button onClick={() => setShowForm(true)} className="text-iris-400 text-sm mt-2">
              Set your first alarm →
            </button>
          </div>
        )}

        {alarms.map((alarm) => (
          <div
            key={alarm.id}
            className={clsx(
              'card flex items-center gap-4 group',
              !alarm.enabled && 'opacity-50'
            )}
          >
            {/* Time */}
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className={clsx(
                  'text-3xl font-bold font-mono transition-colors',
                  alarm.enabled ? 'text-white' : 'text-slate-600'
                )}>
                  {alarm.time}
                </span>
                <span className="text-sm font-medium text-slate-400 truncate">{alarm.label}</span>
              </div>

              <div className="flex items-center gap-3 mt-1 flex-wrap">
                {/* Days */}
                <div className="flex gap-1">
                  {alarm.days.length === 0 ? (
                    <span className="text-xs text-slate-600">Once</span>
                  ) : (
                    DAYS.map((d, i) => (
                      <span
                        key={d}
                        className={clsx(
                          'text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium',
                          alarm.days.includes(i)
                            ? 'bg-iris-600/30 text-iris-300'
                            : 'text-slate-700'
                        )}
                      >
                        {d[0]}
                      </span>
                    ))
                  )}
                </div>

                {/* Sound */}
                <div className="flex items-center gap-1 text-xs text-slate-600">
                  <Volume2 size={10} />
                  <span>{SOUND_NAMES[alarm.sound] || alarm.sound}</span>
                </div>

                {alarm.note && (
                  <span className="text-xs text-slate-600 truncate">· {alarm.note}</span>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => { previewSound(alarm.sound); }}
                className="p-1.5 rounded-lg hover:bg-white/5 text-slate-600 hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-all"
                title="Preview sound"
              >
                <Play size={13} />
              </button>

              <button
                onClick={() => deleteAlarm(alarm.id)}
                className="p-1.5 rounded-lg hover:bg-red-900/30 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={13} />
              </button>

              {/* Toggle */}
              <div
                onClick={() => toggleAlarm(alarm.id)}
                className={clsx(
                  'w-11 h-6 rounded-full cursor-pointer transition-all relative',
                  alarm.enabled ? 'bg-iris-600 iris-glow' : 'bg-void-600'
                )}
              >
                <div className={clsx(
                  'absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow-md',
                  alarm.enabled ? 'translate-x-6' : 'translate-x-1'
                )} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && <AlarmForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
