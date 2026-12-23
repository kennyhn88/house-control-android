// Generic appliances beyond lamps and ACs: washer, HomePod, router, rice cooker, NAS.
// A plan device is { id, name, room, type, pos, rot, link: { service, id }, extra: { role: entityId } }.
// The primary link is the main Home Assistant entity; `extra` binds the supporting
// entities (status / remaining time / sensors / buttons) by role, so whatever the
// integration exposes is shown and whatever it does not is simply absent.

export const DEVICE_TYPES = {
  washer: {
    label: 'Washer', icon: 'washer', color: '#5db2ff', size: [0.62, 0.62],
    roles: [['status', 'Status sensor'], ['remaining', 'Remaining time'], ['mode', 'Mode select']],
  },
  homepod: {
    label: 'HomePod', icon: 'speaker', color: '#ff9a3c', size: [0.24, 0.24],
    roles: [],
  },
  router: {
    label: 'Router', icon: 'router', color: '#62e0cf', size: [0.34, 0.24],
    roles: [['down', 'Download rate'], ['up', 'Upload rate'], ['reboot', 'Reboot button']],
  },
  ricecooker: {
    label: 'Rice cooker', icon: 'ricecooker', color: '#ffd84a', size: [0.34, 0.34],
    roles: [['mode', 'Mode select'], ['remaining', 'Remaining time'], ['start', 'Start button'], ['cancel', 'Cancel button']],
  },
  nas: {
    label: 'NAS', icon: 'nas', color: '#9bd28a', size: [0.24, 0.34],
    roles: [['cpu', 'CPU usage'], ['memory', 'Memory usage'], ['storage', 'Storage usage'],
      ['temp', 'Temperature'], ['down', 'Download rate'], ['up', 'Upload rate'],
      ['shutdown', 'Shutdown button'], ['reboot', 'Reboot button']],
  },
};

export const DEVICE_TYPE_KEYS = Object.keys(DEVICE_TYPES);

export function defaultDevice(cfg) {
  return {
    on: false, online: true, state: 'off', status: null, remaining: null, remainingUnit: null,
    mode: null, modes: [], title: null, artist: null, volume: null, playing: false,
    domain: null, values: {}, picture: null, icon: null,
  };
}

const STATE_LABEL = {
  on: 'On', off: 'Off', idle: 'Idle', standby: 'Standby', playing: 'Playing', paused: 'Paused',
  running: 'Running', washing: 'Washing', rinsing: 'Rinsing', spinning: 'Spinning', drying: 'Drying',
  finished: 'Finished', complete: 'Finished', error: 'Error', unavailable: 'Offline', unknown: 'Offline',
  cooking: 'Cooking', warming: 'Keeping warm', keep_warm: 'Keeping warm', heating: 'Heating',
  buffering: 'Buffering', home: 'Online', connected: 'Online', disconnected: 'Offline',
};

export const stateLabel = (s) => STATE_LABEL[String(s || '').toLowerCase()] || (s ? String(s) : 'Off');

/** "42 min" / "1 h 5 min" from a remaining-time value in its unit (min unless told). */
export function remainingLabel(value, unit) {
  if (value == null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  const minutes = unit === 's' || unit === 'sec' ? n / 60 : unit === 'h' ? n * 60 : n;
  if (minutes <= 0) return null;
  const m = Math.round(minutes);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

/** One extra entity's reading as display text: "42 %", "12.3 MB/s", "On"… */
export function valueLabel(v) {
  if (!v) return null;
  if (v.value != null && Number.isFinite(Number(v.value))) {
    const n = Number(v.value);
    const text = Math.abs(n) >= 100 ? String(Math.round(n)) : String(Math.round(n * 10) / 10);
    return v.unit ? `${text} ${v.unit}` : text;
  }
  return stateLabel(v.state);
}

/** The one-line status under a device tile. */
export function deviceStatus(cfg, s) {
  if (!s.online) return 'Offline';
  const left = remainingLabel(s.remaining, s.remainingUnit);
  switch (cfg.type) {
    case 'homepod':
      if (s.playing) return s.title ? `Playing · ${s.title}` : 'Playing';
      return s.title ? `Paused · ${s.title}` : stateLabel(s.state);
    case 'washer':
    case 'ricecooker': {
      const base = stateLabel(s.status || s.mode || s.state);
      return left ? `${base} · ${left} left` : base;
    }
    case 'router': {
      const down = valueLabel(s.values?.down);
      const up = valueLabel(s.values?.up);
      if (down || up) return `↓ ${down || '—'} · ↑ ${up || '—'}`;
      return s.on ? 'Online' : stateLabel(s.state);
    }
    case 'nas': {
      const cpu = valueLabel(s.values?.cpu);
      const storage = valueLabel(s.values?.storage);
      if (cpu || storage) return [cpu && `CPU ${cpu}`, storage && `Storage ${storage}`].filter(Boolean).join(' · ');
      return s.on ? 'Online' : stateLabel(s.state);
    }
    default:
      return stateLabel(s.status || s.state);
  }
}
