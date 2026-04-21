import { useState } from 'react';
import {
  MessageSquare, Calendar, DollarSign, AlarmClock,
  Sword, Sun, Settings, ChevronLeft, ChevronRight,
  Zap, Star, Trophy
} from 'lucide-react';
import useStore from '../store/useStore';
import clsx from 'clsx';

const NAV_ITEMS = [
  { id: 'chat', icon: MessageSquare, label: 'ARIA Chat', color: 'text-iris-400' },
  { id: 'reminders', icon: Calendar, label: 'Reminders', color: 'text-neon-cyan' },
  { id: 'finance', icon: DollarSign, label: 'Finance', color: 'text-neon-green' },
  { id: 'alarm', icon: AlarmClock, label: 'Alarm', color: 'text-neon-orange' },
  { id: 'quests', icon: Sword, label: 'Quests', color: 'text-neon-yellow' },
  { id: 'vibe', icon: Sun, label: 'Daily Vibe', color: 'text-neon-pink' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const activeView = useStore((s) => s.activeView);
  const setActiveView = useStore((s) => s.setActiveView);
  const settings = useStore((s) => s.settings);
  const userXP = useStore((s) => s.userXP);
  const userLevel = useStore((s) => s.userLevel);
  const reminders = useStore((s) => s.reminders);
  const alarms = useStore((s) => s.alarms);

  const xpToNext = userLevel * 500;
  const xpPercent = Math.min((userXP % 500) / 500 * 100, 100);

  const pendingReminders = reminders.filter(
    (r) => !r.done && new Date(`${r.date}T${r.time || '23:59'}`) >= new Date()
  ).length;

  const activeAlarms = alarms.filter((a) => a.enabled).length;

  return (
    <aside
      className={clsx(
        'flex flex-col h-screen glass-strong border-r border-iris-600/20 transition-all duration-300 relative z-10',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-iris-600/15 flex items-center gap-3 shrink-0">
        {!collapsed && (
          <>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-iris-500 to-iris-700 flex items-center justify-center iris-glow shrink-0">
              <Zap size={16} className="text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-gradient text-base tracking-wide">ZENTRY</h1>
              <p className="text-xs text-slate-500 truncate">{settings.aiName} powered</p>
            </div>
          </>
        )}
        {collapsed && (
          <div className="w-8 h-8 mx-auto rounded-lg bg-gradient-to-br from-iris-500 to-iris-700 flex items-center justify-center iris-glow">
            <Zap size={16} className="text-white" />
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto no-scrollbar">
        {NAV_ITEMS.map(({ id, icon: Icon, label, color }) => {
          const isActive = activeView === id;
          const badge =
            id === 'reminders' && pendingReminders > 0
              ? pendingReminders
              : id === 'alarm' && activeAlarms > 0
              ? activeAlarms
              : null;

          return (
            <button
              key={id}
              onClick={() => setActiveView(id)}
              title={collapsed ? label : undefined}
              className={clsx(
                'nav-item w-full',
                isActive && 'nav-item-active',
                collapsed && 'justify-center px-0'
              )}
            >
              <Icon
                size={18}
                className={clsx(isActive ? color : 'text-slate-500 group-hover:text-slate-300', 'shrink-0')}
              />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{label}</span>
                  {badge && (
                    <span className="badge bg-iris-600/30 text-iris-300 border border-iris-600/30">
                      {badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* XP Bar */}
      {!collapsed && (
        <div className="px-3 py-2 border-t border-iris-600/10">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <Trophy size={12} className="text-neon-yellow" />
              <span className="text-xs font-medium text-slate-400">
                Lv.{userLevel}
              </span>
            </div>
            <span className="text-xs text-slate-500">{userXP} XP</span>
          </div>
          <div className="w-full h-1.5 bg-void-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-iris-600 to-iris-400 rounded-full transition-all duration-500"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-600 mt-1">{xpToNext - (userXP % 500)} XP to next level</p>
        </div>
      )}

      {/* Bottom */}
      <div className="p-2 border-t border-iris-600/10 flex items-center gap-1">
        <button
          onClick={() => setActiveView('settings')}
          className={clsx(
            'nav-item flex-1',
            activeView === 'settings' && 'nav-item-active',
            collapsed && 'justify-center px-0'
          )}
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings size={18} className="shrink-0 text-slate-500" />
          {!collapsed && <span>Settings</span>}
        </button>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="p-2 rounded-lg hover:bg-white/5 text-slate-600 hover:text-slate-400 transition-colors shrink-0"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>
    </aside>
  );
}
