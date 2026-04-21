// Web Audio API — Alarm Sounds for ZENTRY
// No external files needed — all sounds are synthesized

let audioCtx = null;
let currentAlarmNodes = [];
let alarmInterval = null;

function getCtx() {
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// --- Individual Sound Generators ---

function playDigitalBeep(ctx, startTime = 0) {
  const pattern = [0, 0.15, 0.3, 0.6, 0.75, 0.9];
  pattern.forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, ctx.currentTime + startTime + offset);
    gain.gain.setValueAtTime(0.3, ctx.currentTime + startTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + offset + 0.1);
    osc.start(ctx.currentTime + startTime + offset);
    osc.stop(ctx.currentTime + startTime + offset + 0.12);
    currentAlarmNodes.push(osc, gain);
  });
}

function playGentleBell(ctx, startTime = 0) {
  const freqs = [523, 659, 784, 1047];
  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime + i * 0.25);
    gain.gain.setValueAtTime(0.4, ctx.currentTime + startTime + i * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + i * 0.25 + 1.2);
    osc.start(ctx.currentTime + startTime + i * 0.25);
    osc.stop(ctx.currentTime + startTime + i * 0.25 + 1.5);
    currentAlarmNodes.push(osc, gain);
  });
}

function playUrgentSiren(ctx, startTime = 0) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(440, ctx.currentTime + startTime);
  osc.frequency.linearRampToValueAtTime(880, ctx.currentTime + startTime + 0.5);
  osc.frequency.linearRampToValueAtTime(440, ctx.currentTime + startTime + 1.0);
  gain.gain.setValueAtTime(0.25, ctx.currentTime + startTime);
  gain.gain.setValueAtTime(0.25, ctx.currentTime + startTime + 0.9);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + 1.1);
  osc.start(ctx.currentTime + startTime);
  osc.stop(ctx.currentTime + startTime + 1.2);
  currentAlarmNodes.push(osc, gain);
}

function playChime(ctx, startTime = 0) {
  const notes = [784, 880, 988, 1047, 880, 784];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime + i * 0.18);
    gain.gain.setValueAtTime(0.35, ctx.currentTime + startTime + i * 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + i * 0.18 + 0.8);
    osc.start(ctx.currentTime + startTime + i * 0.18);
    osc.stop(ctx.currentTime + startTime + i * 0.18 + 1.0);
    currentAlarmNodes.push(osc, gain);
  });
}

const SOUNDS = {
  digital: playDigitalBeep,
  bell: playGentleBell,
  siren: playUrgentSiren,
  chime: playChime,
};

// --- Public API ---

export function playAlarm(soundType = 'digital') {
  try {
    const ctx = getCtx();
    const playFn = SOUNDS[soundType] || SOUNDS.digital;

    // Play once immediately
    playFn(ctx, 0);

    // Repeat every 2 seconds
    let count = 1;
    alarmInterval = setInterval(() => {
      if (count >= 30) {
        stopAlarm();
        return;
      }
      playFn(getCtx(), 0);
      count++;
    }, 2000);
  } catch (e) {
    console.warn('Audio error:', e);
  }
}

export function stopAlarm() {
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
  currentAlarmNodes.forEach((node) => {
    try {
      node.disconnect();
    } catch {}
  });
  currentAlarmNodes = [];
}

export function previewSound(soundType = 'digital') {
  try {
    const ctx = getCtx();
    const playFn = SOUNDS[soundType] || SOUNDS.digital;
    playFn(ctx, 0);
  } catch (e) {
    console.warn('Preview error:', e);
  }
}

// --- Alarm Checker (run in main thread) ---

let checkerInterval = null;
let swRegistration = null;

export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      swRegistration = await navigator.serviceWorker.register('/sw.js');
      navigator.serviceWorker.addEventListener('message', (e) => {
        if (e.data?.type === 'SNOOZE_ALARM') {
          window.__zentry_snooze?.();
        }
      });
      return swRegistration;
    } catch (e) {
      console.warn('SW registration failed:', e);
    }
  }
}

export async function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    const perm = await Notification.requestPermission();
    return perm === 'granted';
  }
  return Notification.permission === 'granted';
}

export function sendSwMessage(msg) {
  if (swRegistration?.active) {
    swRegistration.active.postMessage(msg);
  }
}

export function startAlarmChecker(getAlarms, onAlarmFire) {
  if (checkerInterval) clearInterval(checkerInterval);

  const check = () => {
    const alarms = getAlarms();
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const currentDay = now.getDay(); // 0=Sun, 6=Sat

    alarms.forEach((alarm) => {
      if (!alarm.enabled) return;
      if (alarm.time !== currentTime) return;

      // Check day filter
      if (alarm.days.length > 0 && !alarm.days.includes(currentDay)) return;

      // Prevent double-firing in same minute
      const key = `alarm_fired_${alarm.id}_${currentTime}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');

      onAlarmFire(alarm);
    });
  };

  check();
  checkerInterval = setInterval(check, 30000); // check every 30s
  return () => clearInterval(checkerInterval);
}

export const SOUND_NAMES = {
  digital: '🔔 Digital Beep',
  bell: '🔕 Gentle Bell',
  siren: '🚨 Urgent Siren',
  chime: '🎵 Chime',
};
