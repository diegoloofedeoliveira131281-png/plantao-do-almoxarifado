/**
 * Renderizador animado dos 8 personagens ("nada de boneco travado!").
 * Animações via GPU (transform + opacity) para manter 60fps em celulares comuns:
 * - Respirar contínuo em fase própria
 * - Piscar periódico suave alinhado aos olhos de cada personagem
 * - Estados: idle, pointing, celebrating, angry
 * - Balão de fala estilizado para bordões e reações
 */
window.PlantaoChars = {
  /**
   * Cria o elemento DOM de um personagem animado.
   */
  createActor(charData, opts = {}) {
    const sizeClass = opts.sizeClass || 'actor-md';
    const root = document.createElement('div');
    root.className = `actor ${sizeClass} state-idle`;
    root.dataset.charId = charData.id;
    root.style.setProperty('--bob-delay', `${-(charData.bobPhase || 0).toFixed(2)}s`);
    root.style.setProperty('--char-accent', charData.accent || '#E8B93C');

    // Balão de fala
    const bubble = document.createElement('div');
    bubble.className = 'actor-bubble';
    bubble.setAttribute('aria-hidden', 'true');
    root.appendChild(bubble);

    // Palco com respiração, squash & stretch e piscar
    const stage = document.createElement('div');
    stage.className = 'actor-stage';

    const img = document.createElement('img');
    img.src = charData.sprite;
    img.alt = charData.name;
    img.draggable = false;
    img.decoding = 'async';
    stage.appendChild(img);

    // Camada de pálpebras (piscar suave) posicionada em % relativa ao sprite
    const blinkLayer = document.createElement('div');
    blinkLayer.className = 'actor-blink-layer';
    const leftLid = document.createElement('span');
    leftLid.className = 'eyelid';
    leftLid.style.left = `${charData.eyeLeftX * 100}%`;
    leftLid.style.top = `${charData.eyeY * 100}%`;
    leftLid.style.width = `${charData.eyeSpan * 100}%`;
    leftLid.style.background = charData.skinTone || '#D39B73';

    const rightLid = document.createElement('span');
    rightLid.className = 'eyelid';
    rightLid.style.left = `${charData.eyeRightX * 100}%`;
    rightLid.style.top = `${charData.eyeY * 100}%`;
    rightLid.style.width = `${charData.eyeSpan * 100}%`;
    rightLid.style.background = charData.skinTone || '#D39B73';

    blinkLayer.appendChild(leftLid);
    blinkLayer.appendChild(rightLid);
    stage.appendChild(blinkLayer);

    // Seta/efeito de apontar (aparece no estado pointing)
    const pointerFx = document.createElement('div');
    pointerFx.className = 'actor-fx-pointer';
    pointerFx.innerHTML = '<span>👇</span>';
    stage.appendChild(pointerFx);

    // Efeito de comemoração (estrelinhas douradas)
    const cheerFx = document.createElement('div');
    cheerFx.className = 'actor-fx-cheer';
    cheerFx.innerHTML = '<span>✦</span><span>★</span><span>✦</span>';
    stage.appendChild(cheerFx);

    // Efeito de raiva (vapor / exclamação)
    const angryFx = document.createElement('div');
    angryFx.className = 'actor-fx-angry';
    angryFx.innerHTML = '<span>!</span>';
    stage.appendChild(angryFx);

    root.appendChild(stage);

    // Sombra suave no chão
    const shadow = document.createElement('div');
    shadow.className = 'actor-shadow';
    root.appendChild(shadow);

    // Agenda piscar natural aleatório
    let blinkTimer = null;
    const scheduleBlink = () => {
      if (!root.isConnected && opts.autoClean !== false) {
        // Espera estar no DOM
      }
      const delay = 2200 + Math.random() * 3400;
      blinkTimer = setTimeout(() => {
        if (!root.isConnected) return;
        blinkLayer.classList.add('blinking');
        setTimeout(() => {
          blinkLayer.classList.remove('blinking');
          // Chance de piscada dupla natural
          if (Math.random() < 0.16 && root.isConnected) {
            setTimeout(() => {
              blinkLayer.classList.add('blinking');
              setTimeout(() => blinkLayer.classList.remove('blinking'), 120);
            }, 140);
          }
          scheduleBlink();
        }, 125);
      }, delay);
    };
    setTimeout(scheduleBlink, 700 + Math.random() * 1400);

    let stateTimer = null;
    let bubbleTimer = null;

    const api = {
      el: root,
      char: charData,
      setState(nextState, durationMs = 0) {
        root.classList.remove('state-idle', 'state-pointing', 'state-celebrating', 'state-angry');
        void root.offsetWidth; // Reinicia keyframe imediatamente
        root.classList.add(`state-${nextState}`);
        if (stateTimer) clearTimeout(stateTimer);
        if (durationMs > 0) {
          stateTimer = setTimeout(() => {
            root.classList.remove('state-pointing', 'state-celebrating', 'state-angry');
            root.classList.add('state-idle');
          }, durationMs);
        }
      },
      say(text, tone = 'gold', durationMs = 1500) {
        bubble.textContent = text;
        bubble.className = `actor-bubble visible tone-${tone}`;
        if (bubbleTimer) clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => {
          bubble.classList.remove('visible');
        }, durationMs);
      },
      destroy() {
        if (blinkTimer) clearTimeout(blinkTimer);
        if (stateTimer) clearTimeout(stateTimer);
        if (bubbleTimer) clearTimeout(bubbleTimer);
      }
    };

    return api;
  }
};
