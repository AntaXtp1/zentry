// ZENTRY Service Worker - Alarm & Notification Handler
const CACHE_NAME = 'zentry-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

// Listen for alarm trigger messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'TRIGGER_ALARM') {
    const { label, time } = event.data;
    triggerAlarmNotification(label, time);
  }

  if (event.data && event.data.type === 'TRIGGER_REMINDER') {
    const { title, body } = event.data;
    triggerReminderNotification(title, body);
  }
});

function triggerAlarmNotification(label, time) {
  self.registration.showNotification('⏰ ZENTRY Alarm', {
    body: `${label} — ${time}`,
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [200, 100, 200, 100, 200],
    requireInteraction: true,
    actions: [
      { action: 'dismiss', title: 'Dismiss' },
      { action: 'snooze', title: 'Snooze 5min' },
    ],
    tag: 'zentry-alarm',
    renotify: true,
  });
}

function triggerReminderNotification(title, body) {
  self.registration.showNotification(`📌 ${title}`, {
    body: body || 'You have a reminder!',
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [100, 50, 100],
    tag: `zentry-reminder-${Date.now()}`,
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'snooze') {
    // Tell main thread to snooze
    event.waitUntil(
      self.clients.matchAll({ type: 'window' }).then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'SNOOZE_ALARM', minutes: 5 });
        });
      })
    );
  } else {
    // Focus the app window
    event.waitUntil(
      self.clients.matchAll({ type: 'window' }).then((clients) => {
        if (clients.length > 0) {
          clients[0].focus();
        } else {
          self.clients.openWindow('/');
        }
      })
    );
  }
});
