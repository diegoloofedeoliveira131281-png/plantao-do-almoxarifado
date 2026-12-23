/**
 * Controlador de UI, telas, vitrine animada dos 8 personagens,
 * Ranking da Semana por código de sala, Configurações (⚙️) e Service Worker offline.
 */
(function () {
  const DATA = window.PLANTAO_DATA;
  const ICONS = window.PLANTAO_ICONS;
  const AUDIO = window.plantaoAudio;
  const STORE = window.plantaoStorage;
  const CHARS = window.PlantaoChars;

  const $ = (id) => document.getElementById(id);

  let homeActors = [];
  let endActors = [];
  let currentScreen = 'home';
  let game = null;

  function showScreen(name) {
    currentScreen = name;
    $('screen-home').classList.toggle('active', name === 'home');
    $('screen-game').classList.toggle('active', name === 'game');
    $('screen-end').classList.toggle('active', name === 'end');
    $('settings-ingame-actions').classList.toggle('hidden', name !== 'game');
  }

  function updateOnlineBadge() {
    const online = navigator.onLine;
    const pill = $('btn-home-status');
    const txt = $('status-text');
    pill.classList.toggle('is-offline', !online);
    txt.textContent = online ? 'Online' : 'Offline OK';
    $('settings-offline-info').textContent = online
      ? '✅ Online • Cache offline pronto'
      : '📦 Modo Offline ativo • Placar salvo local';
    const pending = STORE.getPendingCount();
    $('ranking-sync-label').textContent = online
      ? (pending > 0 ? `${pending} pendente(s)` : 'Salvo na sala')
      : 'Offline • Sincroniza depois';
  }

  function refreshHomeStats() {
    $('home-best-score').textContent = STORE.getBestScore().toLocaleString('pt-BR');
    $('home-room-code').textContent = STORE.getRoomCode();
  }

  function buildHomeCrew() {
    homeActors.forEach((a) => a.destroy());
    homeActors = [];
    const stage = $('home-crew-stage');
    stage.innerHTML = '';

    DATA.CHARACTERS.forEach((ch) => {
      const slot = document.createElement('div');
      slot.className = 'crew-slot';
      const actor = CHARS.createActor(ch, { sizeClass: 'actor-home' });
      slot.appendChild(actor.el);

      const nameTag = document.createElement('span');
      nameTag.className = 'crew-name-tag';
      nameTag.textContent = ch.name;
      slot.appendChild(nameTag);

      // Interativo na tela inicial: tocar num personagem faz ele comemorar com o bordão!
      slot.addEventListener('click', () => {
        AUDIO.pick();
        actor.setState('celebrating', 1100);
        actor.say(ch.catchphrase, ch.isInspector ? 'emerald' : 'gold', 1550);
      });

      stage.appendChild(slot);
      homeActors.push(actor);
    });
  }

  function startMatch() {
    AUDIO.init();
    showScreen('game');
    game.start();
  }

  function onGameOver(result) {
    const saved = STORE.recordScore(result.score, result.grade.title);
    refreshHomeStats();

    $('end-grade-badge').textContent = result.grade.badge;
    $('end-grade-title').textContent = result.grade.title;
    $('end-grade-title').style.color = result.grade.color;
    $('end-record-pill').classList.toggle('hidden', !saved.isNewRecord);
    $('end-best').textContent = saved.bestScore.toLocaleString('pt-BR');
    $('end-delivered').textContent = String(result.delivered);
    $('end-max-combo').textContent = `×${result.maxCombo}`;
    $('end-slings').textContent = `${result.slingsCorrect}/${result.slingsTotal}`;

    // Mostra o selo "Estrela de Excelência" do Diego para nota máxima!
    const sealSlot = $('end-seal-slot');
    sealSlot.innerHTML = result.grade.tier === 'tier-5' ? ICONS.getExcellenceSealSVG(84) : '';

    // Trio animado reagindo ao resultado
    endActors.forEach((a) => a.destroy());
    endActors = [];
    const crewBox = $('end-crew-reaction');
    crewBox.innerHTML = '';
    const trioIds = result.score >= 2200 ? ['bruno', 'diego', 'henrique'] : ['brito', 'erenildo', 'sawio'];
    trioIds.forEach((id) => {
      const ch = DATA.CHARACTERS.find((c) => c.id === id);
      if (!ch) return;
      const actor = CHARS.createActor(ch, { sizeClass: 'actor-end' });
      actor.setState(result.score >= 600 ? 'celebrating' : 'angry');
      if (id === 'bruno' && result.score >= 600) actor.say('Sbirichi powpow!', 'gold', 2400);
      if (id === 'henrique' && result.score >= 600) actor.say('Cabritão seu gostoso!', 'gold', 2400);
      if (id === 'diego' && result.grade.tier === 'tier-5') actor.say('Estrela de Excelência!', 'emerald', 2600);
      crewBox.appendChild(actor.el);
      endActors.push(actor);
    });

    // Contagem animada da pontuação final
    const scoreEl = $('end-score');
    const target = result.score;
    const t0 = performance.now();
    const anim = (now) => {
      const p = Math.min(1, (now - t0) / 680);
      const eased = 1 - Math.pow(1 - p, 3);
      scoreEl.textContent = Math.round(target * eased).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);

    showScreen('end');
  }

  /* ============== MODAIS: RANKING & CONFIGURAÇÕES ============== */
  function openModal(id) {
    if (currentScreen === 'game' && game && game.running) {
      game.setPaused(true);
    }
    $(id).classList.remove('hidden');
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
    const anyOpen = !document.querySelectorAll('.modal:not(.hidden)').length;
    if (anyOpen && currentScreen === 'game' && game && game.running) {
      game.setPaused(false);
    }
  }

  function renderRanking() {
    $('input-rank-name').value = STORE.getPlayerName();
    $('input-rank-room').value = STORE.getRoomCode();
    $('ranking-week-label').textContent = `Semana ${STORE.getWeekId().split('-W')[1]}`;

    const list = STORE.getRanking(STORE.getRoomCode());
    const box = $('ranking-list');
    box.innerHTML = '';

    if (list.length === 0) {
      box.innerHTML = `<div class="ranking-empty">Nenhuma partida nesta sala ainda.<br/>Jogue um turno de 2 min ou cole o placar da equipe!</div>`;
      return;
    }

    list.forEach((entry, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : String(idx + 1);
      const row = document.createElement('div');
      row.className = `rank-row${idx === 0 ? ' is-top' : ''}`;
      row.innerHTML = `
        <span class="rank-pos">${medal}</span>
        <div class="rank-info">
          <span class="rank-name">${escapeHtml(entry.playerName)}</span>
          <span class="rank-grade">${escapeHtml(entry.grade)}</span>
        </div>
        <span class="rank-score">${entry.score.toLocaleString('pt-BR')}</span>
      `;
      box.appendChild(row);
    });
  }

  function syncMuteUI() {
    const muted = STORE.isMuted();
    AUDIO.setMuted(muted);
    const pill = $('mute-pill');
    pill.textContent = muted ? 'MUDO' : 'LIGADO';
    pill.classList.toggle('on', !muted);
  }

  function openSettings() {
    syncMuteUI();
    $('input-set-name').value = STORE.getPlayerName();
    $('input-set-room').value = STORE.getRoomCode();
    updateOnlineBadge();
    openModal('modal-settings');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function toastRanking(msg) {
    const el = $('ranking-toast');
    el.textContent = msg;
    setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 2800);
  }

  function bindEvents() {
    game = new window.PlantaoGame(onGameOver);

    $('btn-play').addEventListener('click', startMatch);
    $('btn-play-again').addEventListener('click', startMatch);
    $('btn-end-home').addEventListener('click', () => {
      AUDIO.tap();
      showScreen('home');
      refreshHomeStats();
    });

    $('btn-open-ranking').addEventListener('click', () => {
      AUDIO.tap();
      renderRanking();
      openModal('modal-ranking');
    });
    $('btn-end-ranking').addEventListener('click', () => {
      AUDIO.tap();
      renderRanking();
      openModal('modal-ranking');
    });

    $('btn-settings-home').addEventListener('click', () => { AUDIO.tap(); openSettings(); });
    $('btn-settings-game').addEventListener('click', () => { AUDIO.tap(); openSettings(); });

    $('btn-toggle-mute').addEventListener('click', () => {
      STORE.setMuted(!STORE.isMuted());
      syncMuteUI();
      if (!STORE.isMuted()) AUDIO.tap();
    });

    $('btn-settings-save').addEventListener('click', () => {
      STORE.setPlayerName($('input-set-name').value);
      STORE.setRoomCode($('input-set-room').value);
      refreshHomeStats();
      AUDIO.tap();
      closeModal('modal-settings');
    });

    $('btn-restart-match').addEventListener('click', () => {
      closeModal('modal-settings');
      startMatch();
    });

    $('btn-quit-match').addEventListener('click', () => {
      game.stop();
      closeModal('modal-settings');
      showScreen('home');
      refreshHomeStats();
    });

    // Fechar modais
    document.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', () => closeModal(el.dataset.close));
    });

    // Inputs do modal Ranking
    $('input-rank-name').addEventListener('change', (e) => {
      e.target.value = STORE.setPlayerName(e.target.value);
    });
    $('input-rank-room').addEventListener('change', (e) => {
      e.target.value = STORE.setRoomCode(e.target.value);
      refreshHomeStats();
      renderRanking();
    });

    // Copiar / Importar placar da sala
    $('btn-copy-room').addEventListener('click', () => {
      const code = STORE.exportRoomBundle(STORE.getRoomCode());
      if (!code) {
        toastRanking('Erro ao gerar código.');
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => {
          toastRanking('Placar copiado! Cole no grupo da equipe.');
        }).catch(() => {
          toastRanking('Use o código gerado no campo abaixo.');
        });
      } else {
        $('import-panel').classList.remove('hidden');
        $('input-import-code').value = code;
        toastRanking('Copie o código da caixa acima.');
      }
      AUDIO.tap();
    });

    $('btn-toggle-import').addEventListener('click', () => {
      $('import-panel').classList.toggle('hidden');
      AUDIO.tap();
    });

    $('btn-do-import').addEventListener('click', () => {
      const res = STORE.importRoomBundle($('input-import-code').value);
      if (res.ok) {
        toastRanking(`Sala ${res.roomCode} atualizada (+${res.count})!`);
        $('input-import-code').value = '';
        refreshHomeStats();
        renderRanking();
        AUDIO.correct(2);
      } else {
        toastRanking(res.error);
        AUDIO.error();
      }
    });

    // Bandeja cancelar + botões do Inspetor Diego
    $('btn-cancel-held').addEventListener('click', () => game.cancelHeld());
    $('btn-sling-approve').addEventListener('click', () => game.answerInspector(true));
    $('btn-sling-quarantine').addEventListener('click', () => game.answerInspector(false));

    // Teclado PC
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('modal-settings').classList.contains('hidden')) closeModal('modal-settings');
        else if (!$('modal-ranking').classList.contains('hidden')) closeModal('modal-ranking');
        else if (currentScreen === 'game') openSettings();
        return;
      }
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key.toLowerCase() === 'm') {
        STORE.setMuted(!STORE.isMuted());
        syncMuteUI();
        return;
      }
      if (currentScreen === 'game') {
        game.handleKey(e);
      }
    });

    window.addEventListener('online', updateOnlineBadge);
    window.addEventListener('offline', updateOnlineBadge);
    window.onPlantaoRankingUpdated = () => {
      if (!$('modal-ranking').classList.contains('hidden')) renderRanking();
    };
  }

  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // Boot
  window.addEventListener('DOMContentLoaded', () => {
    syncMuteUI();
    refreshHomeStats();
    updateOnlineBadge();
    buildHomeCrew();
    bindEvents();
    registerSW();
  });
})();
