/**
 * Motor de jogo de "Plantão do Almoxarifado", by NexTechnologic.
 * Mistura os 3 desafios em uma partida de ~2 minutos (120s):
 *  1) CORRERIA (prateleira -> conferir patrimônio -> entregar ao encarregado certo)
 *  2) CAÇA AO PATRIMÔNIO (plaquinha borrada entre 3 parecidas)
 *  3) QUIZ DO INSPETOR DIEGO (cinta de elevação: LIBERAR com selo ou QUARENTENA, 2× pontos)
 */
(function () {
  const DATA = window.PLANTAO_DATA;
  const ICONS = window.PLANTAO_ICONS;
  const AUDIO = window.plantaoAudio;
  const CHARS = window.PlantaoChars;

  const $ = (id) => document.getElementById(id);

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Gera patrimônio fictício com dificuldade progressiva
  function makeAssetCode(equip, similarTo = null) {
    if (similarTo) {
      // Troca 1 dígito (ou 2 no turno mais leve) para criar confusão realista
      const parts = similarTo.split('-');
      const digits = parts[1].split('');
      const idx = rand(1, 3);
      let next = String(rand(0, 9));
      while (next === digits[idx]) next = String(rand(0, 9));
      // Prefere dígitos visualmente parecidos
      const lookalikes = { '0': '8', '8': '0', '1': '7', '7': '1', '3': '8', '5': '6', '6': '5', '9': '8', '4': '9', '2': '7' };
      if (Math.random() < 0.65 && lookalikes[digits[idx]]) next = lookalikes[digits[idx]];
      digits[idx] = next;
      return `${parts[0]}-${digits.join('')}`;
    }
    const tail = `${rand(10, 99)}`;
    return `${equip.code}-${equip.prefix}${tail}`;
  }

  class PlantaoGame {
    constructor(onGameOver) {
      this.onGameOver = onGameOver;
      this.running = false;
      this.paused = false;
      this.rafId = null;
      this.lastTs = 0;

      // Estado da partida
      this.timeLeft = DATA.GAME_DURATION;
      this.elapsed = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.delivered = 0;
      this.slingsCorrect = 0;
      this.slingsTotal = 0;
      this.patrimonyCorrect = 0;
      this.lastTickSec = -1;

      // Controle de mistura dos 3 modos
      this.mode = 'rush'; // 'rush' | 'patrimony' | 'inspector'
      this.deliveriesSinceSpecial = 0;
      this.inspectorTriggered = 0;
      this.lockInput = false;

      // Estado da Correria
      this.customers = [];
      this.shelves = [];
      this.heldShelf = null;
      this.customerSeq = 1;
      this.nextSpawnTimer = 0;

      // Estado de desafio especial
      this.currentPatrimony = null;
      this.currentSling = null;
      this.inspectorActor = null;
    }

    start() {
      this.stop();
      this.running = true;
      this.paused = false;
      this.timeLeft = DATA.GAME_DURATION;
      this.elapsed = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.delivered = 0;
      this.slingsCorrect = 0;
      this.slingsTotal = 0;
      this.patrimonyCorrect = 0;
      this.lastTickSec = Math.ceil(this.timeLeft);
      this.mode = 'rush';
      this.deliveriesSinceSpecial = 0;
      this.inspectorTriggered = 0;
      this.lockInput = false;
      this.customers = [];
      this.shelves = [];
      this.heldShelf = null;
      this.nextSpawnTimer = 0;

      this._clearActors();
      $('held-tray').classList.add('hidden');
      this._switchPanel('rush');
      this._spawnCustomer();
      this._rebuildShelves();
      this._updateHUD();

      AUDIO.startShift();

      this.lastTs = performance.now();
      const loop = (ts) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        if (!this.paused) {
          this._tick(dt);
        }
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this._clearActors();
    }

    setPaused(p) {
      this.paused = !!p;
      if (!this.paused) this.lastTs = performance.now();
    }

    _clearActors() {
      this.customers.forEach((c) => c.actor && c.actor.destroy());
      this.customers = [];
      if (this.inspectorActor) {
        this.inspectorActor.destroy();
        this.inspectorActor = null;
      }
      $('counter-actors').innerHTML = '';
    }

    _getShift() {
      if (this.elapsed < 30) return 1;
      if (this.elapsed < 60) return 2;
      if (this.elapsed < 90) return 3;
      return 4;
    }

    _getMaxCustomers() {
      const shift = this._getShift();
      const isNarrow = window.innerWidth < 520;
      if (shift === 1) return 1;
      if (shift === 2) return 2;
      if (shift === 3) return 2;
      return isNarrow ? 2 : 3;
    }

    _getOrderDuration() {
      const shift = this._getShift();
      return [0, 17, 15, 13, 11][shift];
    }

    _getShelfCount() {
      const shift = this._getShift();
      return shift >= 3 ? 6 : 4;
    }

    _tick(dt) {
      this.elapsed += dt;
      this.timeLeft = Math.max(0, this.timeLeft - dt);

      // Som de tique-taque nos últimos 10 segundos
      const sec = Math.ceil(this.timeLeft);
      if (sec !== this.lastTickSec) {
        this.lastTickSec = sec;
        if (sec > 0 && sec <= 10) {
          AUDIO.tick(sec <= 5);
        }
      }

      if (this.timeLeft <= 0) {
        this._finish();
        return;
      }

      // Dispara Quiz do Inspetor Diego no meio da partida e perto do final
      if (this.mode === 'rush' && !this.heldShelf) {
        if (this.inspectorTriggered === 0 && this.elapsed >= 42) {
          this.inspectorTriggered = 1;
          this._startInspectorQuiz();
          return;
        }
        if (this.inspectorTriggered === 1 && this.elapsed >= 86) {
          this.inspectorTriggered = 2;
          this._startInspectorQuiz();
          return;
        }
      }

      // Atualiza temporizadores dos pedidos no modo Correria
      if (this.mode === 'rush') {
        let expired = [];
        this.customers.forEach((c) => {
          c.patience -= dt;
          if (c.timerBar) {
            const pct = Math.max(0, c.patience / c.maxPatience);
            c.timerBar.style.transform = `scaleX(${pct})`;
            c.timerBar.classList.toggle('low', pct < 0.3);
          }
          if (c.patience <= 0 && !c.leaving) {
            expired.push(c);
          }
        });
        expired.forEach((c) => this._handleOrderExpired(c));

        // Mantém fluxo de encarregados no balcão
        if (this.customers.length < this._getMaxCustomers()) {
          this.nextSpawnTimer -= dt;
          if (this.nextSpawnTimer <= 0 || this.customers.length === 0) {
            this._spawnCustomer();
            this._rebuildShelves();
            this.nextSpawnTimer = Math.max(0.9, 2.2 - this._getShift() * 0.3);
          }
        }
      }

      this._updateHUD();
    }

    _updateHUD() {
      const s = Math.ceil(this.timeLeft);
      const mm = Math.floor(s / 60);
      const ss = String(s % 60).padStart(2, '0');
      $('hud-time').textContent = `${mm}:${ss}`;
      $('hud-timer-box').classList.toggle('urgent', s <= 10);

      const pct = Math.max(0, Math.min(1, this.timeLeft / DATA.GAME_DURATION));
      const bar = $('hud-time-bar');
      bar.style.transform = `scaleX(${pct})`;
      bar.classList.toggle('danger', s <= 15);

      $('hud-score').textContent = this.score.toLocaleString('pt-BR');
      const mult = this._getMultiplier();
      const comboEl = $('hud-combo');
      comboEl.textContent = `×${mult}`;
      comboEl.classList.toggle('hot', this.combo >= 2);
      $('hud-shift-badge').textContent = `${this._getShift()}/4`;
    }

    _getMultiplier() {
      if (this.combo >= 8) return 4;
      if (this.combo >= 5) return 3;
      if (this.combo >= 2) return 2;
      return 1;
    }

    _switchPanel(mode) {
      this.mode = mode;
      $('mode-rush').classList.toggle('active', mode === 'rush');
      $('mode-patrimony').classList.toggle('active', mode === 'patrimony');
      $('mode-inspector').classList.toggle('active', mode === 'inspector');
    }

    _spawnCustomer() {
      const activeIds = this.customers.map((c) => c.char.id);
      const pool = DATA.CHARACTERS.filter((ch) => !activeIds.includes(ch.id));
      const char = pick(pool.length ? pool : DATA.CHARACTERS);

      const equip = pick(DATA.EQUIPMENT);
      const code = makeAssetCode(equip);
      const maxPatience = this._getOrderDuration();

      const card = document.createElement('div');
      card.className = 'customer-card';
      card.dataset.customerId = String(this.customerSeq);

      // Balão de pedido (ícone grande + patrimônio)
      const orderBubble = document.createElement('div');
      orderBubble.className = 'order-bubble';
      orderBubble.innerHTML = `
        <div class="order-ico">${ICONS.getEquipmentSVG(equip.id, 34)}</div>
        <div class="order-meta">
          <span class="order-name">${equip.name}</span>
          <span class="order-code">${code}</span>
        </div>
        <div class="order-timer"><span></span></div>
        <span class="deliver-hint hidden">ENTREGAR</span>
      `;
      card.appendChild(orderBubble);

      const actor = CHARS.createActor(char, { sizeClass: 'actor-counter' });
      actor.setState('pointing');
      card.appendChild(actor.el);

      const nameTag = document.createElement('span');
      nameTag.className = 'customer-tag';
      nameTag.textContent = char.name;
      card.appendChild(nameTag);

      const customer = {
        id: this.customerSeq++,
        char,
        equip,
        code,
        patience: maxPatience,
        maxPatience,
        card,
        actor,
        timerBar: orderBubble.querySelector('.order-timer > span'),
        deliverHint: orderBubble.querySelector('.deliver-hint'),
        leaving: false
      };

      card.addEventListener('click', () => this.tryDeliverToCustomer(customer.id));
      $('counter-actors').appendChild(card);
      this.customers.push(customer);
      this._refreshDeliverHighlights();
    }

    _rebuildShelves() {
      const targetCount = this._getShelfCount();
      const shift = this._getShift();
      const items = [];

      // Garante que TODO pedido ativo está presente nas prateleiras
      this.customers.forEach((c) => {
        if (!c.leaving) {
          items.push({ equip: c.equip, code: c.code });
        }
      });

      // Turno 2+: adiciona um item distrator DO MESMO equipamento com patrimônio parecido!
      if (shift >= 2 && items.length > 0 && items.length < targetCount) {
        const ref = pick(items);
        const trickyCode = makeAssetCode(ref.equip, ref.code);
        items.push({ equip: ref.equip, code: trickyCode, isTricky: true });
      }
      if (shift >= 4 && items.length > 0 && items.length < targetCount) {
        const ref = items[0];
        let trickyCode = makeAssetCode(ref.equip, ref.code);
        if (items.some((i) => i.code === trickyCode)) {
          trickyCode = makeAssetCode(ref.equip, ref.code);
        }
        items.push({ equip: ref.equip, code: trickyCode, isTricky: true });
      }

      // Completa com outros equipamentos fictícios
      const usedEquipIds = new Set(items.map((x) => x.equip.id));
      const fillerPool = shuffle(DATA.EQUIPMENT.filter((e) => !usedEquipIds.has(e.id)));
      while (items.length < targetCount && fillerPool.length > 0) {
        const eq = fillerPool.pop();
        items.push({ equip: eq, code: makeAssetCode(eq) });
      }

      this.shelves = shuffle(items);
      this._renderShelves();
    }

    _renderShelves() {
      const grid = $('shelves-grid');
      grid.innerHTML = '';
      this.shelves.forEach((shelf, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shelf-btn';
        if (this.heldShelf && this.heldShelf.code === shelf.code && this.heldShelf.equip.id === shelf.equip.id) {
          btn.classList.add('selected');
        }
        btn.dataset.shelfIndex = String(idx);
        btn.innerHTML = `
          <span class="shelf-key">${idx + 1}</span>
          <div class="shelf-ico">${ICONS.getEquipmentSVG(shelf.equip.id, 44)}</div>
          <div class="shelf-info">
            <span class="shelf-name">${shelf.equip.name}</span>
            <span class="shelf-tag">${shelf.code}</span>
          </div>
        `;
        btn.addEventListener('click', () => this.selectShelf(idx));
        grid.appendChild(btn);
      });
    }

    selectShelf(idx) {
      if (!this.running || this.paused || this.mode !== 'rush' || this.lockInput) return;
      const shelf = this.shelves[idx];
      if (!shelf) return;

      // Confere se o item existe em algum pedido ativo
      const matches = this.customers.filter((c) => !c.leaving && c.equip.id === shelf.equip.id && c.code === shelf.code);
      if (matches.length === 0) {
        // Errou equipamento ou patrimônio!
        AUDIO.error();
        const btn = $('shelves-grid').children[idx];
        if (btn) {
          btn.classList.remove('wrong');
          void btn.offsetWidth;
          btn.classList.add('wrong');
          this._spawnFloat(btn, '-3s', 'bad');
        }
        this._applyPenalty(3);
        const target = this.customers[0];
        if (target && target.actor) {
          target.actor.setState('angry', 800);
          target.actor.say(pick(target.char.angryLines), 'danger', 1100);
        }
        return;
      }

      // Acertou a prateleira! Agora segura o item e entrega ao encarregado certo
      AUDIO.pick();
      this.heldShelf = shelf;
      $('held-tray-icon').innerHTML = ICONS.getEquipmentSVG(shelf.equip.id, 28);
      $('held-tray-code').textContent = shelf.code;
      $('held-tray').classList.remove('hidden');

      this._renderShelves();
      this._refreshDeliverHighlights();

      // Se só há 1 encarregado no balcão, mostra a bandeja e permite clicar direto nele para entregar
    }

    cancelHeld() {
      if (!this.heldShelf) return;
      this.heldShelf = null;
      $('held-tray').classList.add('hidden');
      this._renderShelves();
      this._refreshDeliverHighlights();
      AUDIO.tap();
    }

    _refreshDeliverHighlights() {
      this.customers.forEach((c) => {
        const canDeliver =
          this.heldShelf &&
          !c.leaving &&
          c.equip.id === this.heldShelf.equip.id &&
          c.code === this.heldShelf.code;
        c.card.classList.toggle('deliverable', !!canDeliver);
        c.deliverHint.classList.toggle('hidden', !canDeliver);
      });
    }

    tryDeliverToCustomer(customerId) {
      if (!this.running || this.paused || this.mode !== 'rush' || this.lockInput) return;
      const customer = this.customers.find((c) => c.id === customerId && !c.leaving);
      if (!customer) return;

      if (!this.heldShelf) {
        // Feedback suave: lembra de pegar na prateleira primeiro
        customer.actor.setState('pointing', 600);
        customer.actor.say(`${customer.code}!`, 'gold', 900);
        AUDIO.tap();
        return;
      }

      const match =
        customer.equip.id === this.heldShelf.equip.id &&
        customer.code === this.heldShelf.code;

      if (!match) {
        AUDIO.error();
        customer.actor.setState('angry', 800);
        customer.actor.say(pick(customer.char.angryLines), 'danger', 1100);
        this._spawnFloat(customer.card, '-3s', 'bad');
        this._applyPenalty(3);
        return;
      }

      // ENTREGA CERTA!
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.delivered++;
      this.deliveriesSinceSpecial++;

      const speedBonus = Math.round((customer.patience / customer.maxPatience) * 40);
      const pts = (100 + speedBonus) * this._getMultiplier();
      this.score += pts;

      if (this.combo > 0 && this.combo % 3 === 0) {
        AUDIO.comboMilestone(this.combo);
      } else {
        AUDIO.correct(this.combo);
      }

      // Comemoração do personagem + bordão obrigatório (Bruno / Henrique / Diego)
      customer.leaving = true;
      customer.actor.setState('celebrating', 1100);
      const useCatchphrase =
        customer.char.id === 'bruno' ||
        customer.char.id === 'henrique' ||
        customer.char.isInspector ||
        this.combo >= 2;
      const line = useCatchphrase ? customer.char.catchphrase : pick(customer.char.winLines);
      customer.actor.say(line, 'gold', 1350);

      this._spawnFloat(customer.card, `+${pts}`, this.combo >= 3 ? 'great' : 'good');
      this._spawnConfetti(customer.card, this.combo >= 3 ? 18 : 10);

      this.heldShelf = null;
      $('held-tray').classList.add('hidden');
      this._updateHUD();

      // Remove o card após breve comemoração e verifica se dispara desafio especial
      setTimeout(() => {
        if (!this.running) return;
        customer.card.classList.add('is-leaving');
        setTimeout(() => {
          customer.actor.destroy();
          customer.card.remove();
          this.customers = this.customers.filter((c) => c.id !== customer.id);

          // A cada 3 entregas, puxa uma Caça ao Patrimônio!
          if (this.mode === 'rush' && this.deliveriesSinceSpecial >= 3 && this.timeLeft > 12) {
            this.deliveriesSinceSpecial = 0;
            this._startPatrimonyChallenge();
          } else if (this.mode === 'rush') {
            if (this.customers.length === 0) this._spawnCustomer();
            this._rebuildShelves();
          }
        }, 180);
      }, 620);
    }

    _handleOrderExpired(customer) {
      customer.leaving = true;
      AUDIO.error();
      customer.actor.setState('angry', 600);
      customer.actor.say('Demorou!', 'danger', 900);
      this._spawnFloat(customer.card, '-4s', 'bad');
      this._applyPenalty(4);
      if (this.heldShelf && this.heldShelf.code === customer.code) {
        this.heldShelf = null;
        $('held-tray').classList.add('hidden');
      }
      setTimeout(() => {
        customer.actor.destroy();
        customer.card.remove();
        this.customers = this.customers.filter((c) => c.id !== customer.id);
        if (this.running && this.mode === 'rush') {
          if (this.customers.length === 0) this._spawnCustomer();
          this._rebuildShelves();
        }
      }, 420);
    }

    _applyPenalty(seconds) {
      this.combo = 0;
      this.timeLeft = Math.max(0, this.timeLeft - seconds);
      this._updateHUD();
    }

    /* ============== DESAFIO 2: CAÇA AO PATRIMÔNIO ============== */
    _startPatrimonyChallenge() {
      this.lockInput = false;
      this.heldShelf = null;
      $('held-tray').classList.add('hidden');
      this._switchPanel('patrimony');

      // Mantém 1 personagem animado assistindo no balcão
      const host = pick(DATA.CHARACTERS.filter((c) => c.id !== 'diego'));
      this._showSingleCounterActor(host, '🔎 Confere!');

      const equip = pick(DATA.EQUIPMENT);
      const targetCode = makeAssetCode(equip);
      const distractor1 = makeAssetCode(equip, targetCode);
      let distractor2 = makeAssetCode(equip, targetCode);
      let guard = 0;
      while ((distractor2 === distractor1 || distractor2 === targetCode) && guard++ < 15) {
        distractor2 = makeAssetCode(equip, targetCode);
      }

      const opts = shuffle([
        { code: targetCode, equip, correct: true },
        { code: distractor1, equip, correct: false },
        { code: distractor2, equip, correct: false }
      ]);

      this.currentPatrimony = { targetCode, opts, host };
      $('patrimony-target-plate').textContent = targetCode;

      const wrap = $('patrimony-options');
      wrap.innerHTML = '';
      opts.forEach((opt, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pat-opt-btn';
        b.innerHTML = `
          <div class="pat-ico">${ICONS.getEquipmentSVG(opt.equip.id, 42)}</div>
          <span class="pat-code">${opt.code}</span>
        `;
        b.addEventListener('click', () => this.answerPatrimony(i, b));
        wrap.appendChild(b);
      });
    }

    answerPatrimony(idx, btnEl) {
      if (!this.running || this.paused || this.mode !== 'patrimony' || this.lockInput) return;
      this.lockInput = true;
      const chosen = this.currentPatrimony.opts[idx];

      if (chosen.correct) {
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.patrimonyCorrect++;
        const pts = 180 * this._getMultiplier();
        this.score += pts;
        btnEl.classList.add('correct');
        AUDIO.comboMilestone(this.combo);
        if (this.inspectorActor) {
          this.inspectorActor.setState('celebrating', 900);
          this.inspectorActor.say(this.inspectorActor.char.catchphrase, 'gold', 1100);
        }
        this._spawnFloat(btnEl, `+${pts}`, 'great');
        this._spawnConfetti(btnEl, 18);
      } else {
        btnEl.classList.add('wrong');
        AUDIO.error();
        if (this.inspectorActor) {
          this.inspectorActor.setState('angry', 800);
          this.inspectorActor.say('Perdeu tempo!', 'danger', 950);
        }
        this._spawnFloat(btnEl, '-5s', 'bad');
        this._applyPenalty(5);
      }

      this._updateHUD();
      setTimeout(() => {
        if (!this.running) return;
        this._returnToRush();
      }, 850);
    }

    /* ============== DESAFIO 3: QUIZ DO INSPETOR DIEGO ============== */
    _startInspectorQuiz() {
      this.lockInput = false;
      this.heldShelf = null;
      $('held-tray').classList.add('hidden');
      this._switchPanel('inspector');

      const diego = DATA.CHARACTERS.find((c) => c.id === 'diego');
      this._showSingleCounterActor(diego, 'Olha a cinta!');

      // Escolhe aleatoriamente entre cinta íntegra ou com avaria
      const wantSafe = Math.random() < 0.45;
      const pool = DATA.SLING_CASES.filter((s) => s.safe === wantSafe);
      this.currentSling = pick(pool);

      $('inspector-sling-view').innerHTML = ICONS.getSlingSVG(this.currentSling);
      const stamp = $('inspector-stamp-overlay');
      stamp.classList.remove('show');
      stamp.innerHTML = '';
    }

    answerInspector(approve) {
      if (!this.running || this.paused || this.mode !== 'inspector' || this.lockInput) return;
      this.lockInput = true;
      this.slingsTotal++;
      const isRight = approve === this.currentSling.safe;

      const stamp = $('inspector-stamp-overlay');
      if (approve) {
        stamp.innerHTML = ICONS.getExcellenceSealSVG(106);
      } else {
        stamp.innerHTML = `<div class="quarantine-stamp">QUARENTENA</div>`;
      }
      stamp.classList.add('show');

      if (isRight) {
        this.slingsCorrect++;
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        const pts = 260 * 2; // Ponto dobrado obrigatório!
        this.score += pts;
        if (approve) AUDIO.stampApprove();
        else AUDIO.stampReject();
        if (this.inspectorActor) {
          this.inspectorActor.setState('celebrating', 1100);
          this.inspectorActor.say(approve ? 'Estrela de Excelência!' : 'Bem barrada!', 'gold', 1300);
        }
        this._spawnFloat($('inspector-sling-view'), `2× +${pts}!`, 'great');
        this._spawnConfetti($('inspector-sling-view'), 26);
      } else {
        AUDIO.error();
        if (this.inspectorActor) {
          this.inspectorActor.setState('angry', 900);
          this.inspectorActor.say(this.currentSling.shortLabel, 'danger', 1200);
        }
        this._spawnFloat($('inspector-sling-view'), '-5s', 'bad');
        this._applyPenalty(5);
      }

      this._updateHUD();
      setTimeout(() => {
        if (!this.running) return;
        this._returnToRush();
      }, 1150);
    }

    _showSingleCounterActor(charData, bubbleText) {
      this._clearActors();
      const wrap = document.createElement('div');
      wrap.className = 'customer-card';
      const actor = CHARS.createActor(charData, { sizeClass: 'actor-counter' });
      actor.setState('pointing');
      actor.say(bubbleText, charData.isInspector ? 'emerald' : 'gold', 1800);
      wrap.appendChild(actor.el);
      const tag = document.createElement('span');
      tag.className = 'customer-tag';
      tag.textContent = charData.isInspector ? 'Diego • Inspetor' : charData.name;
      wrap.appendChild(tag);
      $('counter-actors').appendChild(wrap);
      this.inspectorActor = actor;
    }

    _returnToRush() {
      this.lockInput = false;
      this._clearActors();
      this._switchPanel('rush');
      this._spawnCustomer();
      if (this._getShift() >= 2) this._spawnCustomer();
      this._rebuildShelves();
    }

    handleKey(e) {
      if (!this.running || this.paused) return;
      const k = e.key.toLowerCase();
      if (this.mode === 'rush') {
        if (k >= '1' && k <= '6') {
          this.selectShelf(Number(k) - 1);
        } else if (k === 'q' && this.customers[0]) {
          this.tryDeliverToCustomer(this.customers[0].id);
        } else if (k === 'w' && this.customers[1]) {
          this.tryDeliverToCustomer(this.customers[1].id);
        } else if (k === 'e' && this.customers[2]) {
          this.tryDeliverToCustomer(this.customers[2].id);
        } else if (k === ' ' && this.heldShelf && this.customers.length === 1) {
          this.tryDeliverToCustomer(this.customers[0].id);
        }
      } else if (this.mode === 'patrimony') {
        if (k >= '1' && k <= '3') {
          const btn = $('patrimony-options').children[Number(k) - 1];
          if (btn) this.answerPatrimony(Number(k) - 1, btn);
        }
      } else if (this.mode === 'inspector') {
        if (k === 'arrowleft' || k === 'a' || k === '1') this.answerInspector(true);
        if (k === 'arrowright' || k === 'd' || k === '2') this.answerInspector(false);
      }
    }

    _finish() {
      this.stop();
      const grade = DATA.GRADES.slice().reverse().find((g) => this.score >= g.min) || DATA.GRADES[0];
      AUDIO.endShift(this.score >= 2200);
      this.onGameOver({
        score: this.score,
        delivered: this.delivered,
        maxCombo: Math.max(1, this.maxCombo),
        slingsCorrect: this.slingsCorrect,
        slingsTotal: this.slingsTotal,
        grade
      });
    }

    _spawnFloat(anchorEl, text, kind = 'good') {
      const layer = $('float-layer');
      const rect = anchorEl.getBoundingClientRect();
      const el = document.createElement('div');
      el.className = `float-pop ${kind}`;
      el.textContent = text;
      el.style.left = `${rect.left + rect.width / 2}px`;
      el.style.top = `${rect.top + rect.height / 2}px`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }

    _spawnConfetti(anchorEl, count = 14) {
      const layer = $('fx-layer');
      const rect = anchorEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const colors = ['#F6D26A', '#34D399', '#FFFFFF', '#E8B93C', '#22C55E'];
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        dot.className = 'confetti-dot';
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 48 + Math.random() * 88;
        dot.style.left = `${cx}px`;
        dot.style.top = `${cy}px`;
        dot.style.background = pick(colors);
        dot.style.setProperty('--tx', `${Math.cos(ang) * dist}px`);
        dot.style.setProperty('--ty', `${Math.sin(ang) * dist - 26}px`);
        dot.style.setProperty('--rot', `${rand(-220, 220)}deg`);
        layer.appendChild(dot);
        setTimeout(() => dot.remove(), 750);
      }
    }
  }

  window.PlantaoGame = PlantaoGame;
})();
