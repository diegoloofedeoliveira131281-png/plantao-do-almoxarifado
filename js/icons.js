/**
 * Biblioteca de ícones vetoriais SVG premium para:
 * - 12 equipamentos industriais fictícios
 * - Cinta de elevação detalhada (OK vs defeitos claros de inspeção)
 * - Selo dourado "Estrela de Excelência" do Inspetor Diego
 */
window.PLANTAO_ICONS = {
  getEquipmentSVG(id, size = 64) {
    const s = `width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"`;
    const map = {
      talha: `<svg ${s}>
        <defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F6D26A"/><stop offset="100%" stop-color="#B97F13"/></linearGradient></defs>
        <path d="M32 6c3.5 0 6 2.5 6 5.5 0 2.5-1.8 4.4-4 5.1V20h-4v-3.4c2.2-.7 4-2.6 4-5.1 0-1.2-.8-2-2-2s-2 .8-2 2h-3.5C26.5 8.2 29 6 32 6z" fill="#CBD5E1"/>
        <rect x="17" y="18" width="30" height="20" rx="8" fill="url(#tg)" stroke="#182024" stroke-width="2.5"/>
        <circle cx="32" cy="28" r="6" fill="#222D32" stroke="#F6D26A" stroke-width="2"/>
        <circle cx="32" cy="28" r="2.2" fill="#F6D26A"/>
        <path d="M23 38v10M41 38v10" stroke="#94A3B8" stroke-width="3" stroke-dasharray="3 2.5"/>
        <path d="M32 38v8c2.8 0 5 2.2 5 5s-2.2 5-5 5c-2.2 0-4.2-1.4-4.8-3.4" stroke="#CBD5E1" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`,

      manilha: `<svg ${s}>
        <defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#64748B"/></linearGradient></defs>
        <path d="M22 44c-6-6-7.5-16-2.5-24C23 14.5 27.5 12 32 12s9 2.5 12.5 8c5 8 3.5 18-2.5 24" stroke="url(#mg)" stroke-width="8" stroke-linecap="round"/>
        <path d="M22 44c-6-6-7.5-16-2.5-24C23 14.5 27.5 12 32 12s9 2.5 12.5 8c5 8 3.5 18-2.5 24" stroke="#182024" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>
        <rect x="13" y="42" width="38" height="9" rx="4.5" fill="#475569" stroke="#182024" stroke-width="2"/>
        <circle cx="48" cy="46.5" r="5" fill="#EF4444" stroke="#182024" stroke-width="2"/>
        <circle cx="48" cy="46.5" r="1.8" fill="#FEE2E2"/>
      </svg>`,

      cinta: `<svg ${s}>
        <path d="M16 14c-6 0-8 10-8 18s2 18 8 18h32c6 0 8-10 8-18s-2-18-8-18H16z" fill="#7C3AED" stroke="#182024" stroke-width="2.5"/>
        <rect x="19" y="18" width="26" height="28" rx="4" fill="#9333EA"/>
        <path d="M19 25h26M19 39h26" stroke="#4C1D95" stroke-width="2.5"/>
        <rect x="26" y="21" width="12" height="22" rx="2" fill="#F8FAFC" stroke="#182024" stroke-width="1.5"/>
        <path d="M29 26h6M29 30h6M29 34h4" stroke="#0F172A" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,

      parafusadeira: `<svg ${s}>
        <rect x="10" y="16" width="32" height="16" rx="5" fill="#0EA5E9" stroke="#182024" stroke-width="2.4"/>
        <rect x="15" y="20" width="14" height="5" rx="2" fill="#E0F2FE" opacity="0.5"/>
        <path d="M42 20h7l3 2v4l-3 2h-7V20z" fill="#475569" stroke="#182024" stroke-width="2"/>
        <path d="M52 24h7" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>
        <path d="M21 32h11l-3 18h-9l1-18z" fill="#1E293B" stroke="#182024" stroke-width="2.2"/>
        <rect x="15" y="48" width="19" height="8" rx="2.5" fill="#F59E0B" stroke="#182024" stroke-width="2.2"/>
        <path d="M31 35l4 2-1 4-4-1" fill="#F59E0B" stroke="#182024" stroke-width="1.5"/>
      </svg>`,

      multimetro: `<svg ${s}>
        <rect x="15" y="7" width="34" height="50" rx="6" fill="#F59E0B" stroke="#182024" stroke-width="2.5"/>
        <rect x="20" y="12" width="24" height="14" rx="2.5" fill="#1E293B" stroke="#182024" stroke-width="1.8"/>
        <path d="M24 19h5l2-3 2 6 2-3h5" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="32" cy="37" r="8" fill="#1E293B" stroke="#182024" stroke-width="2"/>
        <path d="M32 37l5-5" stroke="#F8FAFC" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="24" cy="50" r="2.8" fill="#EF4444" stroke="#182024" stroke-width="1.3"/>
        <circle cx="32" cy="50" r="2.8" fill="#1E293B" stroke="#182024" stroke-width="1.3"/>
        <circle cx="40" cy="50" r="2.8" fill="#EF4444" stroke="#182024" stroke-width="1.3"/>
      </svg>`,

      capacete: `<svg ${s}>
        <path d="M12 38c0-13 9-23 20-23s20 10 20 23H12z" fill="#22C55E" stroke="#182024" stroke-width="2.5"/>
        <path d="M28 15h8v17h-8z" fill="#16A34A" stroke="#182024" stroke-width="1.8"/>
        <path d="M8 38h48c1.5 0 2.5 1.2 2.5 2.8S57.5 44 56 44H8c-1.5 0-2.5-1.2-2.5-2.8S6.5 38 8 38z" fill="#15803D" stroke="#182024" stroke-width="2.5"/>
        <path d="M19 29c2-5 6-8 10-9" stroke="#BBF7D0" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
      </svg>`,

      torquimetro: `<svg ${s}>
        <g transform="rotate(-40 32 32)">
          <rect x="6" y="28" width="40" height="8" rx="3" fill="#CBD5E1" stroke="#182024" stroke-width="2.2"/>
          <rect x="6" y="27" width="16" height="10" rx="3" fill="#1E293B" stroke="#182024" stroke-width="2"/>
          <circle cx="49" cy="32" r="9" fill="#94A3B8" stroke="#182024" stroke-width="2.4"/>
          <circle cx="49" cy="32" r="3.5" fill="#1E293B"/>
          <path d="M26 30h12M26 34h8" stroke="#1E293B" stroke-width="1.5"/>
        </g>
      </svg>`,

      paquimetro: `<svg ${s}>
        <rect x="8" y="22" width="48" height="10" rx="2" fill="#94A3B8" stroke="#182024" stroke-width="2.2"/>
        <path d="M10 32v18l6-10V32zM22 32v18l5-10V32z" fill="#CBD5E1" stroke="#182024" stroke-width="2"/>
        <path d="M10 22v-9h4l2 9zM22 22v-9h4l2 9z" fill="#CBD5E1" stroke="#182024" stroke-width="2"/>
        <rect x="21" y="20" width="16" height="14" rx="2" fill="#334155" stroke="#182024" stroke-width="2"/>
        <rect x="24" y="23" width="10" height="6" rx="1" fill="#34D399"/>
        <path d="M39 27h14" stroke="#182024" stroke-width="1.4" stroke-dasharray="2 2"/>
      </svg>`,

      luva: `<svg ${s}>
        <path d="M17 48V28c0-2.5 2-4 4-4s4 1.5 4 4v5h2V16c0-2.5 2-4 4-4s4 1.5 4 4v14h2V18c0-2.5 2-4 4-4s4 1.5 4 4v15h2V24c0-2.2 1.8-3.8 3.8-3.8s3.8 1.6 3.8 3.8v16c0 8-5.5 13-13 13H26c-5 0-9-2-9-5z" fill="#F59E0B" stroke="#182024" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M17 44h33v6c0 2-2 4-5 4H22c-3 0-5-2-5-4v-6z" fill="#B45309" stroke="#182024" stroke-width="2"/>
        <path d="M25 36h18" stroke="#FEF3C7" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </svg>`,

      cabo: `<svg ${s}>
        <circle cx="32" cy="32" r="20" stroke="#475569" stroke-width="9"/>
        <circle cx="32" cy="32" r="20" stroke="#CBD5E1" stroke-width="5" stroke-dasharray="4 4"/>
        <circle cx="32" cy="32" r="11" stroke="#64748B" stroke-width="6"/>
        <circle cx="32" cy="32" r="11" stroke="#E2E8F0" stroke-width="2.5" stroke-dasharray="3 3"/>
        <circle cx="32" cy="32" r="20" stroke="#182024" stroke-width="1.5" opacity="0.5"/>
        <rect x="44" y="25" width="9" height="14" rx="2" fill="#E8B93C" stroke="#182024" stroke-width="2"/>
      </svg>`,

      oculos: `<svg ${s}>
        <path d="M8 28c0-5 4-8 10-8h28c6 0 10 3 10 8v7c0 6-5 10-12 10h-3c-4 0-6-3-7-7h-4c-1 4-3 7-7 7h-3c-7 0-12-4-12-10v-7z" fill="#2DD4BF" fill-opacity="0.45" stroke="#182024" stroke-width="2.6"/>
        <path d="M12 27h40" stroke="#0F766E" stroke-width="3" stroke-linecap="round"/>
        <path d="M14 29c2 0 4 1 6 5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
        <path d="M38 29c2 0 4 1 6 5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
      </svg>`,

      moitao: `<svg ${s}>
        <path d="M32 6v10" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
        <rect x="19" y="14" width="26" height="28" rx="13" fill="#FB923C" stroke="#182024" stroke-width="2.5"/>
        <circle cx="32" cy="28" r="7" fill="#1E293B" stroke="#FED7AA" stroke-width="2"/>
        <circle cx="32" cy="28" r="2.5" fill="#FB923C"/>
        <path d="M32 42v6c3 0 5 2 5 4.8S35 58 32 58s-4.5-1.5-5-3.8" stroke="#CBD5E1" stroke-width="3.6" stroke-linecap="round"/>
      </svg>`
    };
    return map[id] || map.talha;
  },

  /**
   * Desenha uma cinta de elevação detalhada para o Quiz do Inspetor Diego.
   * O jogador precisa olhar visualmente o estado da cinta e da etiqueta!
   */
  getSlingSVG(slingCase) {
    const c = slingCase.color;
    const sc = slingCase.stripeColor;
    const defect = slingCase.defect;

    let defectOverlay = '';
    if (defect === 'cut') {
      // Corte nítido na lateral da cinta com fibras soltas
      defectOverlay = `
        <path d="M150 56 L176 92 L162 96 L142 60 Z" fill="#0F172A" stroke="#EF4444" stroke-width="2.5"/>
        <path d="M152 64 L140 72 M162 76 L148 86 M170 86 L158 98 M174 72 L188 68" stroke="#FEF08A" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="163" cy="78" r="24" stroke="#EF4444" stroke-width="3" stroke-dasharray="6 4" fill="none" opacity="0.85"/>
      `;
    } else if (defect === 'stitch') {
      // Costura de carga rompida perto do olhal esquerdo
      defectOverlay = `
        <path d="M98 62 L112 72 L102 82 L118 94 L106 106" stroke="#EF4444" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M100 66 L82 60 M112 80 L128 74 M110 98 L94 110 M118 92 L134 100" stroke="#F8FAFC" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="107" cy="84" r="25" stroke="#EF4444" stroke-width="3" stroke-dasharray="6 4" fill="none" opacity="0.85"/>
      `;
    } else if (defect === 'fray') {
      // Desgaste severo e desfiamento em toda a borda
      defectOverlay = `
        <path d="M196 54 c8-10 18-8 24-2 c8-8 18-4 22 4" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
        <path d="M188 112 c10 10 20 8 28 2 c8 10 18 8 26-2" stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"/>
        <path d="M194 66 L242 74 M192 84 L244 82 M198 100 L240 96" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
        <circle cx="218" cy="84" r="30" stroke="#EF4444" stroke-width="3" stroke-dasharray="6 4" fill="none" opacity="0.85"/>
      `;
    } else if (defect === 'burn') {
      // Mancha escura de queimadura/ataque químico com borda amarelada
      defectOverlay = `
        <ellipse cx="188" cy="84" rx="28" ry="20" fill="#18181B" stroke="#F59E0B" stroke-width="3"/>
        <ellipse cx="186" cy="83" rx="18" ry="12" fill="#450A0A" opacity="0.9"/>
        <path d="M174 80 L198 88 M178 90 L196 76" stroke="#F97316" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="188" cy="84" r="32" stroke="#EF4444" stroke-width="3" stroke-dasharray="6 4" fill="none" opacity="0.85"/>
      `;
    }

    const isTagBad = defect === 'tag';
    const tagBlock = isTagBad
      ? `<g transform="translate(226, 62)">
           <rect x="0" y="0" width="58" height="44" rx="5" fill="#94A3B8" stroke="#182024" stroke-width="2.5"/>
           <path d="M8 10h42M8 22h36M8 34h40" stroke="#475569" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
           <path d="M6 6L52 38M52 6L6 38" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
         </g>`
      : `<g transform="translate(226, 62)">
           <rect x="0" y="0" width="58" height="44" rx="5" fill="#F8FAFC" stroke="#182024" stroke-width="2.5"/>
           <rect x="5" y="5" width="48" height="12" rx="2" fill="#0D3324"/>
           <text x="29" y="14" text-anchor="middle" fill="#F6D26A" font-size="8.5" font-weight="800" font-family="monospace">${slingCase.tagCode}</text>
           <text x="29" y="34" text-anchor="middle" fill="#0F172A" font-size="14" font-weight="900" font-family="sans-serif">${slingCase.capacity}</text>
         </g>`;

    const okBadge = slingCase.safe
      ? `<g transform="translate(20, 14)">
           <circle cx="10" cy="10" r="8" fill="#16A34A" opacity="0.2"/>
         </g>`
      : '';

    return `<svg viewBox="0 0 360 168" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Sombra suave -->
      <ellipse cx="180" cy="144" rx="145" ry="11" fill="#000" opacity="0.28"/>
      <!-- Olhal esquerdo -->
      <path d="M78 58 C24 58 24 110 78 110" stroke="#182024" stroke-width="24" stroke-linecap="round"/>
      <path d="M78 58 C24 58 24 110 78 110" stroke="${c}" stroke-width="18" stroke-linecap="round"/>
      <path d="M78 58 C24 58 24 110 78 110" stroke="#1E293B" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 8" opacity="0.25"/>
      <!-- Olhal direito -->
      <path d="M282 58 C336 58 336 110 282 110" stroke="#182024" stroke-width="24" stroke-linecap="round"/>
      <path d="M282 58 C336 58 336 110 282 110" stroke="${c}" stroke-width="18" stroke-linecap="round"/>
      <!-- Corpo plano principal -->
      <rect x="72" y="54" width="216" height="60" rx="8" fill="${c}" stroke="#182024" stroke-width="4"/>
      <!-- Faixas de reforço longitudinais -->
      <rect x="76" y="65" width="208" height="8" fill="${sc}" opacity="0.7"/>
      <rect x="76" y="95" width="208" height="8" fill="${sc}" opacity="0.7"/>
      <!-- Costura reforçada esquerda -->
      <rect x="78" y="58" width="42" height="52" rx="4" stroke="#E2E8F0" stroke-width="2.5" stroke-dasharray="5 4" fill="none"/>
      <path d="M84 62L114 106M114 62L84 106" stroke="#F8FAFC" stroke-width="2" stroke-dasharray="4 4" opacity="0.8"/>
      <!-- Costura reforçada direita -->
      <rect x="240" y="58" width="42" height="52" rx="4" stroke="#E2E8F0" stroke-width="2.5" stroke-dasharray="5 4" fill="none" opacity="0.45"/>
      <!-- Brilho sutil -->
      <rect x="78" y="58" width="204" height="10" rx="4" fill="#FFFFFF" opacity="0.16"/>
      ${tagBlock}
      ${defectOverlay}
      ${okBadge}
    </svg>`;
  },

  /**
   * Selo dourado "Estrela de Excelência" do Inspetor Diego
   */
  getExcellenceSealSVG(size = 86) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sealGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF0A8"/>
          <stop offset="45%" stop-color="#E8B93C"/>
          <stop offset="100%" stop-color="#9A6B12"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#sealGold)" stroke="#422B05" stroke-width="4"/>
      <circle cx="60" cy="60" r="45" fill="#0E3B2B" stroke="#F6D26A" stroke-width="2.5" stroke-dasharray="5 3"/>
      <path d="M60 24 L68.8 42.2 L88.8 45 L74.2 59 L77.8 79 L60 69.5 L42.2 79 L45.8 59 L31.2 45 L51.2 42.2 Z" fill="url(#sealGold)" stroke="#FFF7D1" stroke-width="1.5"/>
      <text x="60" y="96" text-anchor="middle" fill="#F6D26A" font-size="9.5" font-weight="900" letter-spacing="1.2" font-family="sans-serif">DIEGO ✓</text>
    </svg>`;
  }
};
