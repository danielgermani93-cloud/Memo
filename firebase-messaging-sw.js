// ╔══════════════════════════════════════════════════════════╗
// ║  Firebase Messaging Service Worker                      ║
// ║  IMPORTANTE: aggiorna FIREBASE_CONFIG con le tue chiavi ║
// ╚══════════════════════════════════════════════════════════╝
importScripts('https://www.gstatic.com/firebasejs/10.14.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.0/firebase-messaging-compat.js');

const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

try {
  firebase.initializeApp(FIREBASE_CONFIG);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const d = payload.data || {};
    const n = payload.notification || {};
    const title = n.title || d.title || 'Memo — Promemoria';
    const body  = n.body  || d.body  || 'Hai un promemoria!';
    self.registration.showNotification(title, {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
      tag: 'memo-reminder-' + Date.now(),
      renotify: true,
      requireInteraction: true,
      actions: [{ action: 'open', title: 'Apri Memo' }]
    });
  });
} catch (e) {
  console.warn('[SW] Firebase non inizializzato:', e.message);
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) return c.focus();
      }
      if (clients.openWindow) return clients.openWindow('/');
    })
  );
});
