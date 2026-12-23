/**
 * Armazenamento local offline-first:
 * - Recorde pessoal
 * - Nome de exibição e código de sala da equipe
 * - Placar da semana por código de sala
 * - Sincronização entre abas via BroadcastChannel + fila pendingSync
 * - Código de compartilhamento rápido da sala (copiar/colar no grupo da equipe)
 */
(function () {
  const KEY = 'plantao_almoxarifado_v1';
  const CHANNEL_NAME = 'plantao_almox_sync';

  function getWeekId() {
    const now = new Date();
    const firstJan = new Date(now.getFullYear(), 0, 1);
    const days = Math.floor((now - firstJan) / 86400000);
    const week = Math.ceil((days + firstJan.getDay() + 1) / 7);
    return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      playerName: 'Almoxarife',
      roomCode: 'TURNO-A',
      bestScore: 0,
      muted: false,
      weekId: getWeekId(),
      rooms: {},
      pendingSync: [],
      lastSyncAt: null
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const currentWeek = getWeekId();
      const state = Object.assign(defaultState(), parsed);
      // Renova o placar semanal automaticamente quando muda a semana
      if (state.weekId !== currentWeek) {
        state.weekId = currentWeek;
        state.rooms = {};
      }
      if (!state.rooms || typeof state.rooms !== 'object') state.rooms = {};
      if (!Array.isArray(state.pendingSync)) state.pendingSync = [];
      return state;
    } catch {
      return defaultState();
    }
  }

  let state = load();
  let channel = null;
  try {
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (ev) => {
        if (ev.data && ev.data.type === 'SCORE_ENTRY') {
          mergeEntry(ev.data.entry, false);
          if (typeof window.onPlantaoRankingUpdated === 'function') {
            window.onPlantaoRankingUpdated();
          }
        }
      };
    }
  } catch {}

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }

  function sanitizeRoom(code) {
    const clean = String(code || 'TURNO-A')
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 12);
    return clean || 'TURNO-A';
  }

  function sanitizeName(name) {
    const clean = String(name || 'Almoxarife').trim().slice(0, 18);
    return clean || 'Almoxarife';
  }

  function mergeEntry(entry, shouldBroadcast = true) {
    if (!entry || !entry.roomCode || !entry.playerName) return;
    if (entry.weekId && entry.weekId !== getWeekId()) return;
    const room = sanitizeRoom(entry.roomCode);
    if (!state.rooms[room]) state.rooms[room] = [];
    const list = state.rooms[room];
    const id = entry.id || `${entry.playerName}-${entry.score}-${entry.ts}`;
    if (!list.some((item) => item.id === id)) {
      list.push({
        id,
        playerName: sanitizeName(entry.playerName),
        score: Math.max(0, Math.round(Number(entry.score) || 0)),
        grade: entry.grade || 'Bom plantão',
        ts: entry.ts || Date.now(),
        roomCode: room,
        weekId: getWeekId()
      });
      list.sort((a, b) => b.score - a.score || a.ts - b.ts);
      state.rooms[room] = list.slice(0, 25);
      save();
    }
    if (shouldBroadcast && channel) {
      try {
        channel.postMessage({ type: 'SCORE_ENTRY', entry });
      } catch {}
    }
  }

  function flushPendingSync() {
    if (!navigator.onLine || !state.pendingSync.length) return;
    const endpoint = window.PLANTAO_SYNC_URL;
    if (!endpoint) {
      // Sem servidor remoto configurado: mantém na fila local até um endpoint ser conectado
      return;
    }
    const batch = state.pendingSync.slice();
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries: batch })
    })
      .then((res) => {
        if (res.ok) {
          state.pendingSync = [];
          state.lastSyncAt = Date.now();
          save();
        }
      })
      .catch(() => {});
  }

  window.addEventListener('online', flushPendingSync);

  window.plantaoStorage = {
    getWeekId,
    getState: () => ({ ...state }),
    getPlayerName: () => state.playerName,
    getRoomCode: () => state.roomCode,
    getBestScore: () => state.bestScore,
    isMuted: () => !!state.muted,
    getPendingCount: () => state.pendingSync.length,

    setPlayerName(name) {
      state.playerName = sanitizeName(name);
      save();
      return state.playerName;
    },

    setRoomCode(code) {
      state.roomCode = sanitizeRoom(code);
      save();
      return state.roomCode;
    },

    setMuted(muted) {
      state.muted = !!muted;
      save();
    },

    recordScore(score, grade) {
      const cleanScore = Math.max(0, Math.round(score));
      const isNewRecord = cleanScore > state.bestScore;
      if (isNewRecord) {
        state.bestScore = cleanScore;
      }
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        playerName: state.playerName,
        score: cleanScore,
        grade: grade,
        roomCode: state.roomCode,
        weekId: getWeekId(),
        ts: Date.now()
      };
      mergeEntry(entry, true);
      state.pendingSync.push(entry);
      if (state.pendingSync.length > 50) {
        state.pendingSync = state.pendingSync.slice(-50);
      }
      save();
      flushPendingSync();
      return { isNewRecord, bestScore: state.bestScore, entry };
    },

    getRanking(roomCode) {
      const room = sanitizeRoom(roomCode || state.roomCode);
      return (state.rooms[room] || []).slice().sort((a, b) => b.score - a.score || a.ts - b.ts);
    },

    // Gera um código compacto para compartilhar resultados da sala no grupo (ex.: WhatsApp)
    exportRoomBundle(roomCode) {
      const room = sanitizeRoom(roomCode || state.roomCode);
      const list = this.getRanking(room).slice(0, 10);
      const payload = { r: room, w: getWeekId(), e: list.map((x) => [x.playerName, x.score, x.grade, x.ts]) };
      try {
        return 'PLT1:' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
      } catch {
        return '';
      }
    },

    importRoomBundle(rawText) {
      try {
        const text = String(rawText || '').trim();
        const match = text.match(/PLT1:([A-Za-z0-9+/=]+)/);
        if (!match) return { ok: false, error: 'Código inválido' };
        const json = decodeURIComponent(escape(atob(match[1])));
        const payload = JSON.parse(json);
        if (!payload || !payload.r || !Array.isArray(payload.e)) {
          return { ok: false, error: 'Formato inválido' };
        }
        let added = 0;
        payload.e.forEach((arr) => {
          const [playerName, score, grade, ts] = arr;
          mergeEntry({
            id: `imp-${payload.r}-${playerName}-${score}-${ts}`,
            playerName,
            score,
            grade,
            ts,
            roomCode: payload.r,
            weekId: payload.w || getWeekId()
          }, true);
          added++;
        });
        state.roomCode = sanitizeRoom(payload.r);
        save();
        return { ok: true, roomCode: state.roomCode, count: added };
      } catch {
        return { ok: false, error: 'Não foi possível ler o código' };
      }
    }
  };
})();
