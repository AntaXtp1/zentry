import { useEffect, useCallback } from 'react';
import useStore from './store/useStore';
import Sidebar from './components/Sidebar';
import ChatView from './components/views/ChatView';
import ReminderView from './components/views/ReminderView';
import FinanceView from './components/views/FinanceView';
import AlarmView from './components/views/AlarmView';
import QuestView from './components/views/QuestView';
import VibeView from './components/views/VibeView';
import SettingsView from './components/views/SettingsView';
import AlarmOverlay from './components/AlarmOverlay';
import {
  registerServiceWorker,
  requestNotificationPermission,
  startAlarmChecker,
  playAlarm,
  sendSwMessage,
} from './lib/audio';

const VIEWS = {
  chat: ChatView,
  reminders: ReminderView,
  finance: FinanceView,
  alarm: AlarmView,
  quests: QuestView,
  vibe: VibeView,
  settings: SettingsView,
};

export default function App() {
  const activeView = useStore((s) => s.activeView);
  const alarms = useStore((s) => s.alarms);
  const activeAlarm = useStore((s) => s.activeAlarm);
  const setActiveAlarm = useStore((s) => s.setActiveAlarm);
  const dismissActiveAlarm = useStore((s) => s.dismissActiveAlarm);
  const resetDailyQuests = useStore((s) => s.resetDailyQuests);
  const settings = useStore((s) => s.settings);

  // Handle alarm fire
  const handleAlarmFire = useCallback((alarm) => {
    setActiveAlarm(alarm);
    playAlarm(alarm.sound || 'digital');

    // Send notification via SW
    sendSwMessage({
      type: 'TRIGGER_ALARM',
      label: alarm.label || 'Alarm',
      time: alarm.time,
    });
  }, [setActiveAlarm]);

  useEffect(() => {
    // Boot
    registerServiceWorker();
    requestNotificationPermission();
    resetDailyQuests();

    // Expose snooze for SW message handler
    window.__zentry_snooze = () => {
      dismissActiveAlarm();
      // re-trigger after 5 minutes
      setTimeout(() => {
        const snap = alarms.find((a) => a.id === activeAlarm?.id);
        if (snap) handleAlarmFire(snap);
      }, 5 * 60 * 1000);
    };

    // Start alarm checker
    const stop = startAlarmChecker(() => alarms, handleAlarmFire);
    return stop;
  }, []); // eslint-disable-line

  const ActiveView = VIEWS[activeView] || ChatView;

  return (
    <div className="flex h-screen bg-void-950 overflow-hidden">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-iris-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-neon-cyan/3 rounded-full blur-3xl" />
      </div>

      {/* Grid background */}
      <div className="fixed inset-0 bg-grid pointer-events-none opacity-40" />

      <Sidebar />

      <main className="flex-1 overflow-hidden relative">
        <ActiveView />
      </main>

      {/* Alarm Overlay */}
      {activeAlarm && (
        <AlarmOverlay
          alarm={activeAlarm}
          onDismiss={dismissActiveAlarm}
          onSnooze={() => {
            dismissActiveAlarm();
            setTimeout(() => handleAlarmFire(activeAlarm), 5 * 60 * 1000);
          }}
        />
      )}
    </div>
  );
}
