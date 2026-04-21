import { useState, useEffect } from 'react';
import { Sun, Droplets, Wind, Smile, Meh, Frown, Heart, Star, RefreshCw, Moon, Cloud } from 'lucide-react';
import useStore from '../../store/useStore';
import { format } from 'date-fns';
import clsx from 'clsx';

const MOODS = [
  { id: 5, emoji: '🤩', label: 'Amazing', color: 'text-neon-yellow', bg: 'bg-yellow-500/20 border-yellow-500/30' },
  { id: 4, emoji: '😊', label: 'Good', color: 'text-neon-green', bg: 'bg-green-500/20 border-green-500/30' },
  { id: 3, emoji: '😐', label: 'Okay', color: 'text-neon-cyan', bg: 'bg-cyan-500/20 border-cyan-500/30' },
  { id: 2, emoji: '😔', label: 'Low', color: 'text-iris-400', bg: 'bg-iris-500/20 border-iris-500/30' },
  { id: 1, emoji: '😤', label: 'Rough', color: 'text-red-400', bg: 'bg-red-500/20 border-red-500/30' },
];

const QUOTES = [
  { text: "Kode yang bagus itu kayak lelucon yang bagus — gak perlu dijelasin.", author: "Coder Anonymous" },
  { text: "Prokrastinasi adalah seni nunggu sampe nemu inspirasi... atau deadline.", author: "Wisdom of Manusia Deadliner" },
  { text: "Tidur cukup itu investasi terbaik, ROI-nya otakmu sendiri.", author: "Sleep Scientists (serius ini ilmiah)" },
  { text: "Jangan compare progress lo sama orang lain. Server tiap orang beda specs.", author: "ARIA" },
  { text: "Setengah dari masalah hidup bisa diselesain setelah minum air putih dan tidur.", author: "Dokter Mana-Mana" },
  { text: "Done is better than perfect. Tapi perfect sambil done itu chef's kiss.", author: "Mark Zuckerberg (katanya)" },
  { text: "Setiap expert itu dulu pernah jadi total noob yang malu-maluin.", author: "Fakta Hidup" },
  { text: "Workout yang paling efektif adalah yang lo mau lakuin, bukan yang paling viral.", author: "Trainer Betulan" },
  { text: "Otak lo kayak browser — kalau kebanyakan tab terbuka, ya lemot.", author: "ARIA" },
  { text: "Kegagalan bukan lawan dari sukses, itu bagian dari proses upgrade diri.", author: "Every Successful Person Ever" },
  { text: "Versi terbaik diri lo ada di ujung kebiasaan-kebiasaan kecil yang konsisten.", author: "James Clear (Atomic Habits)" },
  { text: "Yang penting mulai. Nunggu siap itu delusion karena siap itu mitos.", author: "ARIA" },
];

const TIPS = [
  { icon: '🧠', title: 'Pomodoro Technique', body: '25 menit fokus + 5 menit istirahat. Otak butuh ritme kayak playlist Spotify lo.' },
  { icon: '💤', title: 'Sleep Hygiene', body: 'HP jauh dari kasur 1 jam sebelum tidur. Blue light bikin otak pikir masih siang.' },
  { icon: '🏃', title: 'Movement snacks', body: '5 menit jalan kaki tiap jam lebih efektif dari 1 jam gym seminggu sekali.' },
  { icon: '🥗', title: 'Eat the frog', body: 'Selesaikan task paling susah duluan di pagi hari. Sisa hari terasa ringan.' },
  { icon: '📱', title: 'Notif detox', body: 'Matiin notifikasi non-penting 2 jam. Produktivitas naik, stress turun.' },
  { icon: '✍️', title: 'Brain dump', body: 'Tulis semua yang ada di pikiran lo ke kertas/notes. Langsung lebih lega.' },
];

const WATER_GOAL = 8;

export default function VibeView() {
  const todayMood = useStore((s) => s.todayMood);
  const moodLog = useStore((s) => s.moodLog);
  const logMood = useStore((s) => s.logMood);

  const [quote, setQuote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const [water, setWater] = useState(() => {
    const saved = localStorage.getItem(`water_${format(new Date(), 'yyyy-MM-dd')}`);
    return saved ? parseInt(saved) : 0;
  });
  const [moodNote, setMoodNote] = useState('');
  const [showMoodNote, setShowMoodNote] = useState(false);
  const [pendingMood, setPendingMood] = useState(null);
  const [weather, setWeather] = useState(null);

  const addWater = () => {
    const newVal = Math.min(water + 1, WATER_GOAL + 4);
    setWater(newVal);
    localStorage.setItem(`water_${format(new Date(), 'yyyy-MM-dd')}`, newVal);
  };

  const removeWater = () => {
    const newVal = Math.max(water - 1, 0);
    setWater(newVal);
    localStorage.setItem(`water_${format(new Date(), 'yyyy-MM-dd')}`, newVal);
  };

  const handleMoodClick = (mood) => {
    setPendingMood(mood);
    setShowMoodNote(true);
  };

  const handleLogMood = () => {
    if (pendingMood !== null) {
      logMood(pendingMood, moodNote);
      setShowMoodNote(false);
      setMoodNote('');
    }
  };

  // Fetch weather
  useEffect(() => {
    fetch('https://wttr.in/Jakarta?format=j1')
      .then((r) => r.json())
      .then((d) => {
        const c = d.current_condition[0];
        setWeather({
          temp: c.temp_C,
          desc: c.weatherDesc[0].value,
          humidity: c.humidity,
          feels: c.FeelsLikeC,
        });
      })
      .catch(() => null);
  }, []);

  const currentMoodInfo = MOODS.find((m) => m.id === todayMood);
  const today = format(new Date(), 'EEEE, d MMMM yyyy');
  const hour = new Date().getHours();
  const greeting = hour < 11 ? '🌅 Selamat pagi' : hour < 15 ? '☀️ Selamat siang' : hour < 18 ? '🌤️ Selamat sore' : '🌙 Selamat malam';

  // Last 7 mood log entries
  const recentMoods = moodLog.slice(0, 7);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-iris-600/15 glass shrink-0">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sun size={20} className="text-neon-pink" />
              Daily Vibe
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">{greeting} · {today}</p>
          </div>
          {weather && (
            <div className="glass rounded-xl px-3 py-2 border border-neon-cyan/15 text-right">
              <p className="text-lg font-bold text-neon-cyan">{weather.temp}°C</p>
              <p className="text-xs text-slate-500">{weather.desc}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">

        {/* Today's mood */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-white">How's your vibe today?</p>
            {currentMoodInfo && (
              <span className={clsx('text-xs badge border', currentMoodInfo.bg, currentMoodInfo.color)}>
                {currentMoodInfo.emoji} {currentMoodInfo.label}
              </span>
            )}
          </div>
          <div className="flex gap-2 justify-between">
            {MOODS.map((m) => (
              <button key={m.id} onClick={() => handleMoodClick(m.id)}
                className={clsx('flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl border transition-all active:scale-95',
                  todayMood === m.id ? `${m.bg} ${m.color}` : 'border-slate-700 hover:border-slate-500')}>
                <span className="text-xl">{m.emoji}</span>
                <span className={clsx('text-xs hidden sm:block', todayMood === m.id ? m.color : 'text-slate-600')}>{m.label}</span>
              </button>
            ))}
          </div>

          {/* Mood note modal inline */}
          {showMoodNote && (
            <div className="mt-3 space-y-2 animate-fade-in">
              <input className="input-field text-sm" placeholder="Add a note (optional)..."
                value={moodNote} onChange={(e) => setMoodNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogMood()} autoFocus />
              <div className="flex gap-2">
                <button onClick={() => setShowMoodNote(false)} className="btn-ghost flex-1 justify-center text-sm py-1.5">Cancel</button>
                <button onClick={handleLogMood} className="btn-primary flex-1 justify-center text-sm py-1.5">Log Mood</button>
              </div>
            </div>
          )}
        </div>

        {/* Mood history mini */}
        {recentMoods.length > 0 && (
          <div className="card">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Recent Moods</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {recentMoods.map((m) => {
                const info = MOODS.find((x) => x.id === m.mood);
                return (
                  <div key={m.id} className="flex flex-col items-center gap-0.5 shrink-0">
                    <span className="text-lg">{info?.emoji || '❓'}</span>
                    <span className="text-xs text-slate-600">{m.time}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Water tracker */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Droplets size={16} className="text-neon-cyan" />
              <p className="text-sm font-semibold text-white">Water Intake</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={removeWater} className="w-7 h-7 rounded-lg bg-void-700 hover:bg-void-600 text-slate-400 flex items-center justify-center text-lg font-bold transition-colors">
                −
              </button>
              <span className="text-sm font-bold text-neon-cyan w-8 text-center">{water}/{WATER_GOAL}</span>
              <button onClick={addWater} className="w-7 h-7 rounded-lg bg-neon-cyan/20 hover:bg-neon-cyan/30 text-neon-cyan flex items-center justify-center text-lg font-bold transition-colors">
                +
              </button>
            </div>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {Array.from({ length: WATER_GOAL }).map((_, i) => (
              <button key={i} onClick={() => { setWater(i + 1); localStorage.setItem(`water_${format(new Date(), 'yyyy-MM-dd')}`, i + 1); }}
                className={clsx('w-8 h-8 rounded-lg border transition-all text-sm',
                  i < water ? 'bg-neon-cyan/25 border-neon-cyan/50 text-neon-cyan' : 'bg-void-700 border-slate-700 text-slate-600')}>
                💧
              </button>
            ))}
          </div>
          {water >= WATER_GOAL && (
            <p className="text-xs text-neon-green mt-2 text-center">🎉 Daily water goal reached! Hidrasi = cheat code kehidupan.</p>
          )}
          {water < WATER_GOAL && water > 0 && (
            <p className="text-xs text-slate-500 mt-2">{WATER_GOAL - water} glasses left to go. You got this 💪</p>
          )}
        </div>

        {/* Quote of the day */}
        <div className="card border border-iris-600/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-iris-600/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Star size={14} className="text-neon-yellow" />
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Quote of the Moment</p>
            </div>
            <button onClick={() => setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)])}
              className="p-1.5 rounded-lg hover:bg-white/5 text-slate-600 hover:text-slate-400 transition-colors">
              <RefreshCw size={12} />
            </button>
          </div>
          <blockquote className="text-slate-200 text-sm leading-relaxed italic mb-2">
            "{quote.text}"
          </blockquote>
          <p className="text-xs text-slate-500">— {quote.author}</p>
        </div>

        {/* Productivity tip */}
        <div className="card border border-neon-green/15">
          <div className="flex items-center gap-2 mb-2">
            <Wind size={14} className="text-neon-green" />
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tip Hari Ini</p>
          </div>
          <div className="flex gap-3">
            <span className="text-2xl shrink-0">{tip.icon}</span>
            <div>
              <p className="text-sm font-semibold text-white mb-0.5">{tip.title}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{tip.body}</p>
            </div>
          </div>
        </div>

        {/* Mini habit reminders / fun facts */}
        <div className="card border border-neon-pink/15">
          <div className="flex items-center gap-2 mb-3">
            <Heart size={14} className="text-neon-pink" />
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Daily Check-In</p>
          </div>
          <div className="space-y-2">
            {[
              { q: 'Udah sarapan?', icon: '🍳' },
              { q: 'Stretchin pagi ini?', icon: '🤸' },
              { q: 'Udah pause dari layar?', icon: '👁️' },
              { q: 'Bilang hal baik ke diri sendiri?', icon: '💙' },
            ].map((item, i) => (
              <CheckItem key={i} icon={item.icon} label={item.q} />
            ))}
          </div>
        </div>

        {/* Weather extended */}
        {weather && (
          <div className="card border border-neon-cyan/10">
            <div className="flex items-center gap-2 mb-3">
              <Cloud size={14} className="text-neon-cyan" />
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cuaca Jakarta</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center">
                <p className="text-xl font-bold text-neon-cyan">{weather.temp}°C</p>
                <p className="text-xs text-slate-500">Temp</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-iris-300">{weather.feels}°C</p>
                <p className="text-xs text-slate-500">Feels like</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-blue-400">{weather.humidity}%</p>
                <p className="text-xs text-slate-500">Humidity</p>
              </div>
            </div>
            <p className="text-center text-sm text-slate-400 mt-2">{weather.desc}</p>
          </div>
        )}

      </div>
    </div>
  );
}

function CheckItem({ icon, label }) {
  const [checked, setChecked] = useState(false);
  return (
    <button onClick={() => setChecked((c) => !c)}
      className={clsx('w-full flex items-center gap-3 px-3 py-2 rounded-lg border transition-all text-left',
        checked ? 'bg-neon-green/10 border-neon-green/25' : 'border-transparent hover:bg-white/5')}>
      <span className="text-base">{icon}</span>
      <span className={clsx('flex-1 text-sm', checked ? 'line-through text-slate-500' : 'text-slate-300')}>{label}</span>
      <div className={clsx('w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all shrink-0',
        checked ? 'bg-neon-green/30 border-neon-green' : 'border-slate-600')}>
        {checked && <span className="text-neon-green text-xs">✓</span>}
      </div>
    </button>
  );
}
