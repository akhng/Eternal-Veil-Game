import { exposeTestHook } from './core/testhooks';
import './ui/styles.css';
import { Session } from './game/Session';
import { Renderer } from './render/Renderer';
import { Audio } from './audio/Audio';
import { UI, applyAccessibility } from './ui/UI';
import type { StorageAdapter } from './core/save';
import { MemoryStorage } from './core/save';

function storage(): StorageAdapter {
  try {
    const k = '__ev_probe';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    return new MemoryStorage(); // private mode etc.: game still runs, progress is session-only
  }
}

function boot() {
  const container = document.getElementById('world')!;
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) {
    document.getElementById('overlay')!.innerHTML = '<div class="title-screen"><div class="logo"><h1>THE ETERNAL VEIL</h1><p>This device does not support WebGL.</p></div></div>';
    return;
  }
  const session = new Session(storage());
  const renderer = new Renderer(container, session.state.settings.quality);
  const audio = new Audio();
  audio.enabled = session.state.settings.audio;
  audio.musicOn = session.state.settings.music;
  applyAccessibility(session.state.settings);
  const ui = new UI(session, renderer, audio);
  ui.showTitle();
  // Read-only handle for automated tests and diagnostics.
  exposeTestHook('__veil', { session, renderer, ui });
}

boot();

// Offline play (installed PWA). Production builds only, and never inside a native shell
// (Capacitor serves files locally) or for automated test runs.
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http') && !(window as any).Capacitor && !new URLSearchParams(location.search).has('e2e')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is optional */ }); });
}
