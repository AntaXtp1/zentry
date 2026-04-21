import { useState } from 'react';
import {
  Sword, Plus, X, Flame, Trophy, Check, Trash2,
  Zap, Shield, Heart, Brain, Dumbbell, BookOpen, Coffee, Moon
} from 'lucide-react';
import useStore from '../../store/useStore';
import clsx from 'clsx';

const CATEGORIES = [
  { id: 'health', label: 'Health', icon: Heart, color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/25' },
  { id: 'fitness', label: 'Fitness', icon: Dumbbell, color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/25' },
  { id: 'mind', label: 'Mind', icon: Brain, color: 'text-purple-400', bg: 'bg-purple-500/15 border-purple-500/25' },
  { id: 'learn', label: 'Learning', icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/25' },
  { id: 'lifestyle', label: 'Lifestyle', icon: Coffee, color: 'text-yellow-400', bg: 'bg-yellow-500/15 border-yellow-500/25' },
  { id: 'sleep', label: 'Sleep', icon: Moon, color: 'text-indigo-400', bg: 'bg-indigo-500/15 border-indigo-500/25' },
  { id: 'general', label: 'General', icon: Shield, color: 'text-slate-400', bg: 'bg-slate-500/15 border-slate-500/25' },
];

const QUEST_TEMPLATES = [
  { title: '💧 Minum 8 gelas air', category: 'health', xp: 50, difficulty: 'easy' },
  { title: '🏃 Olahraga 30 menit', category: 'fitness', xp: 100, difficulty: 'medium' },
  { title: '📚 Baca 20 halaman', category: 'learn', xp: 75, difficulty: 'easy' },
  { title: '🧘 Meditasi 10 menit', category: 'mind', xp: 60, difficulty: 'easy' },
  { title: '😴 Tidur sebelum 11 malam', category: 'sleep', xp: 80, difficulty: 'medium' },
  { title: '📵 No sosmed 2 jam', category: 'lifestyle', xp: 90, difficulty: 'hard' },
  { title: '🥗 Makan sayur hari ini', category: 'health', xp: 50, difficulty: 'easy' },
  { title: '💻 Coding 1 jam', category: 'learn', xp: 100, difficulty: 'medium' },
  { title: '🚶 10.000 langkah', category: 'fitness', xp: 120, difficulty: 'hard' },
  { title: '📓 Nulis jurnal', category: 'mind', xp: 40, difficulty: 'easy' },
  { title: '🧹 Beresin kamar', category: 'lifestyle', xp: 60, difficulty: 'easy' },
  { title: '📞 Hubungi keluarga', category: 'lifestyle', xp: 70, difficulty: 'easy' },
];

const DIFFICULTY = {
  easy: { label: 'Easy', color: 'text-neon-green bg-green-900/20 border-green-800/30' },
  medium: { label: 'Medium', color: 'text-neon-yellow bg-yellow-900/20 border-yellow-800/30' },
  hard: { label: 'Hard', color: 'text-neon-orange bg-orange-900/20 border-orange-800/30' },
};

function getCatInfo(catId) {
  return CATEGORIES.find((c) => c.id === catId) || CATEGORIES.at(-1);
}

function XPToast({ xp }) {
  return (
    <div className="fixed top-6 right-6 z-50 animate-fade-in pointer-events-none">
      <div className="glass-strong border border-neon-yellow/40 rounded-xl px-4 py-2 flex items-center gap-2">
        <Zap size={16} className="text-neon-yellow" />
        <span className="font-bold text-neon-yellow text-lg">+{xp} XP!</span>
      </div>
    </div>
  );
}

function QuestForm({ onClose }) {
  const addQuest = useStore((s) => s.addQuest);
  const [tab, setTab] = useState('templates');
  const [form, setForm] = useState({ title: '', description: '', category: 'general', xp: 50, difficulty: 'easy' });

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    addQuest(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-strong rounded-2xl p-6 w-full max-w-md mx-4 border border-iris-600/25 animate-fade-in max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-4 shrink-0">
          <h3 className="font-bold text-white text-lg flex items-center gap-2">
            <Sword size={18} className="text-neon-yellow" /> New Quest
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={18} /></button>
        </div>

        <div className="flex gap-1 mb-4 bg-void-800 rounded-xl p-1 shrink-0">
          {[{ id: 'templates', label: '⚡ Templates' }, { id: 'custom', label: '✏️ Custom' }].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={clsx('flex-1 py-1.5 rounded-lg text-xs font-medium transition-all',
                tab === t.id ? 'bg-iris-600/30 text-iris-300 border border-iris-600/20' : 'text-slate-500 hover:text-white')}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto flex-1 scrollbar-thin">
          {tab === 'templates' && (
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500 mb-2">Tap to instantly add to your quest log ⚔️</p>
              {QUEST_TEMPLATES.map((t, i) => {
                const diff = DIFFICULTY[t.difficulty];
                return (
                  <button key={i} onClick={() => { addQuest({ ...t, description: '' }); onClose(); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl glass hover:border-iris-600/40 text-left transition-all active:scale-[0.98]">
                    <span className="flex-1 text-sm text-white">{t.title}</span>
                    <span className={clsx('badge border text-xs', diff.color)}>{diff.label}</span>
                    <div className="flex items-center gap-1 text-neon-yellow text-xs font-bold">
                      <Zap size={10} />{t.xp}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'custom' && (
            <div className="space-y-3">
              <input className="input-field" placeholder="Quest name" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
              <input className="input-field" placeholder="Description (optional)" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />

              <div>
                <label className="text-xs text-slate-500 mb-2 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button key={cat.id} onClick={() => setForm({ ...form, category: cat.id })}
                        className={clsx('flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all',
                          form.category === cat.id ? `${cat.bg} ${cat.color}` : 'border-slate-700 text-slate-500 hover:text-white')}>
                        <Icon size={11} />{cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500 mb-2 block">Difficulty</label>
                <div className="flex gap-2">
                  {Object.entries(DIFFICULTY).map(([id, d]) => (
                    <button key={id} onClick={() => setForm({ ...form, difficulty: id, xp: id === 'easy' ? 50 : id === 'medium' ? 100 : 150 })}
                      className={clsx('flex-1 py-2 rounded-lg border text-xs font-medium transition-all',
                        form.difficulty === id ? d.color : 'border-slate-700 text-slate-500 hover:text-white')}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-500">XP:</label>
                <input type="number" className="input-field w-20 py-1 text-xs" value={form.xp} min={10} max={500}
                  onChange={(e) => setForm({ ...form, xp: parseInt(e.target.value) || 50 })} />
                <Zap size={12} className="text-neon-yellow" />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
                <button onClick={handleSubmit} className="btn-primary flex-1 justify-center">
                  <Sword size={13} /> Add Quest
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuestView() {
  const [showForm, setShowForm] = useState(false);
  const [xpToast, setXpToast] = useState(null);
  const [filter, setFilter] = useState('all');

  const quests = useStore((s) => s.quests);
  const userXP = useStore((s) => s.userXP);
  const userLevel = useStore((s) => s.userLevel);
  const completeQuest = useStore((s) => s.completeQuest);
  const deleteQuest = useStore((s) => s.deleteQuest);

  const xpInLevel = userXP % 500;
  const xpPercent = Math.min((xpInLevel / 500) * 100, 100);
  const todayCompleted = quests.filter((q) => q.completedToday).length;
  const bestStreak = quests.reduce((max, q) => Math.max(max, q.streak || 0), 0);

  const RANK_LABELS = ['Pejuang Baru', 'Petualang', 'Pejuang Elite', 'Ksatria', 'Legenda', 'Dewa Produktif'];
  const rank = RANK_LABELS[Math.min(userLevel - 1, RANK_LABELS.length - 1)];

  const handleComplete = (q) => {
    if (q.completedToday) return;
    completeQuest(q.id);
    setXpToast(q.xp);
    setTimeout(() => setXpToast(null), 2500);
  };

  const filtered = quests.filter((q) => {
    if (filter === 'done') return q.completedToday;
    if (filter === 'todo') return !q.completedToday;
    return true;
  });

  const grouped = filtered.reduce((acc, q) => {
    const cat = q.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(q);
    return acc;
  }, {});

  return (
    <div className="flex flex-col h-full">
      {xpToast && <XPToast xp={xpToast} />}

      {/* Header */}
      <div className="p-6 border-b border-iris-600/15 glass shrink-0">
        {/* Level card */}
        <div className="glass rounded-2xl p-4 border border-neon-yellow/20 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-yellow/20 to-neon-orange/20 border border-neon-yellow/30 flex items-center justify-center text-2xl">
                {userLevel < 2 ? '⚔️' : userLevel < 3 ? '🛡️' : userLevel < 4 ? '🏆' : userLevel < 5 ? '⭐' : '👑'}
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">Level {userLevel}</p>
                <h3 className="font-bold text-white">{rank}</h3>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gradient">{userXP}</p>
              <p className="text-xs text-slate-500">Total XP</p>
            </div>
          </div>
          <div className="w-full h-2 bg-void-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-neon-yellow to-neon-orange rounded-full transition-all duration-700"
              style={{ width: `${xpPercent}%` }} />
          </div>
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>{xpInLevel} / 500 XP</span>
            <span>{500 - xpInLevel} XP to Lv.{userLevel + 1}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: 'Done Today', value: todayCompleted, color: 'text-neon-green' },
            { label: 'Total Quests', value: quests.length, color: 'text-white' },
            { label: `Best Streak 🔥`, value: bestStreak, color: 'text-neon-orange' },
          ].map((s) => (
            <div key={s.label} className="glass rounded-xl p-3 text-center border border-iris-600/10">
              <p className={clsx('text-xl font-bold', s.color)}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex gap-2 items-center justify-between">
          <div className="flex gap-1">
            {[{ id: 'all', label: 'All' }, { id: 'todo', label: 'To-do' }, { id: 'done', label: 'Done' }].map((f) => (
              <button key={f.id} onClick={() => setFilter(f.id)}
                className={clsx('text-xs px-3 py-1.5 rounded-lg transition-all',
                  filter === f.id ? 'bg-iris-600/30 text-iris-300 border border-iris-600/40' : 'text-slate-500 hover:text-white hover:bg-white/5')}>
                {f.label}
              </button>
            ))}
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus size={14} /> Quest
          </button>
        </div>
      </div>

      {/* Quest list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {quests.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div className="text-5xl mb-3">⚔️</div>
            <p className="text-slate-400 font-medium">No quests yet, hero!</p>
            <p className="text-xs text-slate-600 mt-1">Build habits, earn XP, level up your life.</p>
            <button onClick={() => setShowForm(true)} className="btn-primary mt-4 text-sm">
              <Plus size={14} /> Start First Quest
            </button>
          </div>
        )}

        {Object.entries(grouped).map(([catId, catQuests]) => {
          const catInfo = getCatInfo(catId);
          const CatIcon = catInfo.icon;
          return (
            <div key={catId}>
              <div className="flex items-center gap-2 mb-2 px-1">
                <CatIcon size={13} className={catInfo.color} />
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{catInfo.label}</span>
                <div className="flex-1 h-px bg-void-700" />
              </div>
              <div className="space-y-2">
                {catQuests.map((q) => {
                  const diff = DIFFICULTY[q.difficulty || 'easy'];
                  return (
                    <div key={q.id} className={clsx('card flex items-center gap-3 group', q.completedToday && 'opacity-55')}>
                      <button onClick={() => handleComplete(q)} disabled={q.completedToday}
                        className={clsx('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border-2 transition-all',
                          q.completedToday
                            ? 'bg-neon-green/15 border-neon-green/40 cursor-default'
                            : 'border-slate-600 hover:border-neon-green/60 hover:bg-neon-green/10 cursor-pointer active:scale-90')}>
                        {q.completedToday
                          ? <Check size={18} className="text-neon-green" />
                          : <Sword size={15} className="text-slate-500 group-hover:text-neon-green transition-colors" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className={clsx('font-medium text-sm', q.completedToday ? 'line-through text-slate-500' : 'text-white')}>
                            {q.title}
                          </p>
                          {diff && <span className={clsx('badge border text-xs', diff.color)}>{diff.label}</span>}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          <div className="flex items-center gap-1 text-neon-yellow text-xs">
                            <Zap size={10} /><span className="font-medium">{q.xp} XP</span>
                          </div>
                          {q.streak > 0 && (
                            <div className="flex items-center gap-1 text-neon-orange text-xs">
                              <Flame size={10} /><span>{q.streak}🔥</span>
                            </div>
                          )}
                          {q.description && <span className="text-xs text-slate-600 truncate">{q.description}</span>}
                        </div>
                      </div>

                      <button onClick={() => deleteQuest(q.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-900/30 text-slate-600 hover:text-red-400 transition-all shrink-0">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {showForm && <QuestForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
