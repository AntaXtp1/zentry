import { useEffect } from 'react';
import { AlarmClock, X, Clock } from 'lucide-react';
import { stopAlarm } from '../lib/audio';

export default function AlarmOverlay({ alarm, onDismiss, onSnooze }) {
  useEffect(() => {
    return () => stopAlarm();
  }, []);

  const handleDismiss = () => {
    stopAlarm();
    onDismiss();
  };

  const handleSnooze = () => {
    stopAlarm();
    onSnooze();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="alarm-pulse glass-strong rounded-2xl p-8 max-w-sm w-full mx-4 border border-red-500/40 text-center">
        <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-red-500/20 border-2 border-red-500/50 flex items-center justify-center">
          <AlarmClock size={36} className="text-red-400 animate-bounce-gentle" />
        </div>

        <div className="text-5xl font-bold text-white font-mono mb-2">
          {alarm.time}
        </div>

        <h2 className="text-xl font-semibold text-red-300 mb-1">
          {alarm.label || 'Alarm'}
        </h2>

        {alarm.note && (
          <p className="text-sm text-slate-400 mb-6">{alarm.note}</p>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSnooze}
            className="flex-1 flex items-center justify-center gap-2 bg-void-700 hover:bg-void-600 text-slate-300 font-medium py-3 rounded-xl transition-all active:scale-95"
          >
            <Clock size={16} />
            Snooze 5m
          </button>
          <button
            onClick={handleDismiss}
            className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
          >
            <X size={16} />
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
