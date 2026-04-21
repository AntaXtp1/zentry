import { useState } from 'react';
import {
  Settings, Key, Bot, Cpu, Eye, EyeOff, Save, RefreshCw,
  Info, ExternalLink, CheckCircle, AlertCircle, Zap, User, Bell
} from 'lucide-react';
import useStore from '../../store/useStore';
import { FREE_MODELS } from '../../lib/ai';
import { requestNotificationPermission } from '../../lib/audio';
import clsx from 'clsx';

const PROVIDERS = [
  {
    id: 'openrouter',
    name: 'OpenRouter',
    desc: 'Free & paid models. Llama, Mistral, Gemma, GPT-4, Claude, dan banyak lagi.',
    signupUrl: 'https://openrouter.ai/keys',
    freeNote: '✅ Ada model gratis! Daftar dan ambil API key.',
    color: 'border-iris-500/30 bg-iris-500/5',
    icon: '🔀',
  },
  {
    id: 'nvidia',
    name: 'NVIDIA NIM',
    desc: 'Model AI NVIDIA yang dioptimalkan. Llama, Mistral, Gemma, Phi, dan Nemotron.',
    signupUrl: 'https://build.nvidia.com/explore/discover',
    freeNote: '✅ Trial kredit gratis tersedia. Daftar di NVIDIA Build.',
    color: 'border-neon-green/30 bg-neon-green/5',
    icon: '🟢',
  },
];

export default function SettingsView() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);

  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notifStatus, setNotifStatus] = useState(
    'Notification' in window ? Notification.permission : 'unsupported'
  );

  const models = FREE_MODELS[settings.provider] || FREE_MODELS.openrouter;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleNotifRequest = async () => {
    const granted = await requestNotificationPermission();
    setNotifStatus(granted ? 'granted' : 'denied');
  };

  const clearAllData = () => {
    if (window.confirm('⚠️ Hapus SEMUA data ZENTRY? Ini ga bisa di-undo.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-iris-600/15 glass shrink-0">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings size={20} className="text-slate-400" />
          Settings
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">Configure ZENTRY dan ARIA AI assistant</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">

        {/* ─── AI Provider ─── */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Cpu size={12} /> AI Provider
          </h3>
          <div className="space-y-2">
            {PROVIDERS.map((p) => (
              <div key={p.id}
                onClick={() => {
                  const defaultModel = FREE_MODELS[p.id]?.[0]?.id;
                  updateSettings({ provider: p.id, model: defaultModel || settings.model, apiKey: '' });
                }}
                className={clsx(
                  'card cursor-pointer transition-all hover:border-iris-600/40',
                  settings.provider === p.id ? p.color + ' border-2' : ''
                )}>
                <div className="flex items-start gap-3">
                  <span className="text-xl shrink-0">{p.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-white text-sm">{p.name}</h4>
                      {settings.provider === p.id && (
                        <span className="badge bg-iris-600/20 text-iris-300 border border-iris-600/30 text-xs">Active</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{p.desc}</p>
                    <p className="text-xs text-neon-green mt-1">{p.freeNote}</p>
                    <a href={p.signupUrl} target="_blank" rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs text-iris-400 hover:text-iris-300 mt-1.5 transition-colors">
                      Get API Key <ExternalLink size={10} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── API Key ─── */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Key size={12} /> API Key
          </h3>
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <Info size={13} className="text-amber-400 shrink-0" />
              <p className="text-xs text-slate-400">
                API key disimpan <strong className="text-white">lokal di browser lo</strong> (localStorage).
                Tidak dikirim ke server kami. Aman selama lo pakai device sendiri.
              </p>
            </div>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                className="input-field pr-10 font-mono text-sm"
                placeholder={`${settings.provider === 'openrouter' ? 'sk-or-...' : 'nvapi-...'}`}
                value={settings.apiKey}
                onChange={(e) => updateSettings({ apiKey: e.target.value })}
              />
              <button onClick={() => setShowKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {settings.apiKey && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-neon-green">
                <CheckCircle size={11} />
                <span>API key tersimpan</span>
              </div>
            )}
            {!settings.apiKey && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-400">
                <AlertCircle size={11} />
                <span>Masukkan API key untuk mulai chat dengan ARIA</span>
              </div>
            )}
          </div>
        </section>

        {/* ─── Model ─── */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Bot size={12} /> Model
          </h3>
          <div className="space-y-1.5">
            {models.map((m) => (
              <button key={m.id} onClick={() => updateSettings({ model: m.id })}
                className={clsx('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all',
                  settings.model === m.id
                    ? 'bg-iris-600/20 border-iris-600/40 text-iris-300'
                    : 'border-slate-700 text-slate-400 hover:text-white hover:border-slate-500')}>
                <div className={clsx('w-2 h-2 rounded-full shrink-0 transition-colors',
                  settings.model === m.id ? 'bg-iris-400' : 'bg-slate-700')} />
                <span className="flex-1 text-sm">{m.name}</span>
                {m.id.includes(':free') && (
                  <span className="badge bg-green-900/30 text-neon-green border border-green-800/30 text-xs">Free</span>
                )}
                {settings.model === m.id && <Zap size={12} className="text-iris-400" />}
              </button>
            ))}
          </div>
          <div className="mt-2">
            <label className="text-xs text-slate-500 mb-1 block">Custom model ID</label>
            <input className="input-field text-sm font-mono" placeholder="e.g. openai/gpt-4o"
              value={models.find((m) => m.id === settings.model) ? '' : settings.model}
              onChange={(e) => e.target.value && updateSettings({ model: e.target.value })} />
          </div>
        </section>

        {/* ─── Preferences ─── */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <User size={12} /> Preferences
          </h3>
          <div className="card space-y-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Your name</label>
              <input className="input-field" placeholder="Your name (shown in UI)"
                value={settings.userName}
                onChange={(e) => updateSettings({ userName: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">AI Assistant name</label>
              <input className="input-field" placeholder="e.g. ARIA, Jarvis, Friday..."
                value={settings.aiName}
                onChange={(e) => updateSettings({ aiName: e.target.value })} />
            </div>
          </div>
        </section>

        {/* ─── Notifications ─── */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Bell size={12} /> Notifications
          </h3>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white font-medium">Browser Notifications</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Untuk alarm dan reminder walau tab beda
                </p>
                <p className={clsx('text-xs mt-1 font-medium',
                  notifStatus === 'granted' ? 'text-neon-green'
                  : notifStatus === 'denied' ? 'text-red-400'
                  : 'text-amber-400')}>
                  {notifStatus === 'granted' ? '✅ Enabled'
                    : notifStatus === 'denied' ? '❌ Denied (enable di browser settings)'
                    : notifStatus === 'unsupported' ? '⚠️ Not supported'
                    : '⏳ Not requested yet'}
                </p>
              </div>
              {notifStatus !== 'granted' && notifStatus !== 'denied' && (
                <button onClick={handleNotifRequest} className="btn-primary text-sm py-1.5 px-3">
                  Enable
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ─── About ─── */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Info size={12} /> About
          </h3>
          <div className="card space-y-2 text-sm text-slate-400">
            <div className="flex justify-between">
              <span>Version</span>
              <span className="text-white font-mono">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span>Storage</span>
              <span className="text-white font-mono">Local (browser)</span>
            </div>
            <div className="flex justify-between">
              <span>AI Provider</span>
              <span className="text-iris-300 font-mono capitalize">{settings.provider}</span>
            </div>
            <div className="flex justify-between">
              <span>Model</span>
              <span className="text-iris-300 font-mono text-xs truncate max-w-[150px]">{settings.model}</span>
            </div>
          </div>
        </section>

        {/* ─── Danger Zone ─── */}
        <section className="pb-4">
          <h3 className="text-xs font-bold text-red-500/70 uppercase tracking-widest mb-3">Danger Zone</h3>
          <div className="card border border-red-500/20">
            <p className="text-sm text-white font-medium mb-1">Reset All Data</p>
            <p className="text-xs text-slate-500 mb-3">
              Hapus semua data termasuk conversations, reminders, finance, alarms, dan quests.
              Ini permanen dan gak bisa di-undo. 💀
            </p>
            <button onClick={clearAllData} className="btn-danger text-sm">
              <RefreshCw size={13} /> Reset Everything
            </button>
          </div>
        </section>

      </div>

      {/* Floating save button */}
      <div className="p-4 border-t border-iris-600/15 glass shrink-0">
        <button onClick={handleSave} className={clsx(
          'btn-primary w-full justify-center transition-all',
          saved ? 'bg-neon-green/30 border border-neon-green/40 text-neon-green' : ''
        )}>
          {saved ? <><CheckCircle size={16} /> Saved!</> : <><Save size={16} /> Save Settings</>}
        </button>
        <p className="text-xs text-slate-600 text-center mt-2">
          Settings auto-save ke localStorage
        </p>
      </div>
    </div>
  );
}
