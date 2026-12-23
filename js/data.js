/**
 * Dados centrais de "Plantão do Almoxarifado", by NexTechnologic.
 * Todos os equipamentos, patrimônios e etiquetas são 100% fictícios.
 */
window.PLANTAO_DATA = {
  GAME_DURATION: 120, // segundos (~2 minutos)

  // Os 8 personagens oficiais (ordem confirmada da foto de referência)
  CHARACTERS: [
    {
      id: 'bruno',
      name: 'Bruno',
      role: 'Equipe',
      sprite: './assets/chars/bruno.webp',
      catchphrase: 'Sbirichi powpow!',
      winLines: ['Sbirichi powpow!', 'Mandou bem!', 'Show de bola!'],
      angryLines: ['Ei, confere aí!', 'Opa, errado!', 'Atenção, patrão!'],
      accent: '#2CC387',
      eyeY: 0.145,
      eyeLeftX: 0.565,
      eyeRightX: 0.635,
      eyeSpan: 0.036,
      skinTone: '#CF8F64',
      bobPhase: 0.0
    },
    {
      id: 'brito',
      name: 'Brito',
      role: 'Equipe',
      sprite: './assets/chars/brito.webp',
      catchphrase: 'Na medida certa!',
      winLines: ['Na medida certa!', 'Certinho!', 'Tranquilo demais!'],
      angryLines: ['Troquei não!', 'Olha o número!', 'Faltou foco!'],
      accent: '#E8B93C',
      eyeY: 0.155,
      eyeLeftX: 0.455,
      eyeRightX: 0.545,
      eyeSpan: 0.034,
      skinTone: '#D49E78',
      bobPhase: 0.8
    },
    {
      id: 'erenildo',
      name: 'Erenildo',
      role: 'Equipe',
      sprite: './assets/chars/erenildo.webp',
      catchphrase: 'Agilidade pura!',
      winLines: ['Agilidade pura!', 'Impecável!', 'Arrasou!'],
      angryLines: ['Não é esse!', 'Confere a tag!', 'Putz, errou!'],
      accent: '#4CD99B',
      eyeY: 0.195,
      eyeLeftX: 0.495,
      eyeRightX: 0.585,
      eyeSpan: 0.038,
      skinTone: '#D8A27A',
      bobPhase: 1.7
    },
    {
      id: 'saulo',
      name: 'Saulo',
      role: 'Equipe',
      sprite: './assets/chars/saulo.webp',
      catchphrase: 'Padrão ouro!',
      winLines: ['Padrão ouro!', 'Velocidade!', 'Valeu demais!'],
      angryLines: ['Opa, trocou!', 'Olha direito!', 'Vixi, não!'],
      accent: '#F0C752',
      eyeY: 0.185,
      eyeLeftX: 0.455,
      eyeRightX: 0.545,
      eyeSpan: 0.034,
      skinTone: '#D6A078',
      bobPhase: 2.5
    },
    {
      id: 'fernandinho',
      name: 'Fernandinho',
      role: 'Equipe',
      sprite: './assets/chars/fernandinho.webp',
      catchphrase: 'É isso aí!',
      winLines: ['É isso aí!', 'Beleza pura!', 'Rapidão!'],
      angryLines: ['Quase, hein!', 'Eita, não!', 'Bateu trave!'],
      accent: '#34D399',
      eyeY: 0.185,
      eyeLeftX: 0.435,
      eyeRightX: 0.515,
      eyeSpan: 0.034,
      skinTone: '#D49A74',
      bobPhase: 3.2
    },
    {
      id: 'diego',
      name: 'Diego',
      role: 'Inspetor de Içamento',
      isInspector: true,
      sprite: './assets/chars/diego.webp',
      catchphrase: 'Estrela de Excelência!',
      winLines: ['Estrela de Excelência!', 'Inspeção 100%!', 'Aprovado no rigor!'],
      angryLines: ['Risco de içamento!', 'Reprovado!', 'Inspeciona melhor!'],
      accent: '#F6D26A',
      eyeY: 0.165,
      eyeLeftX: 0.495,
      eyeRightX: 0.575,
      eyeSpan: 0.034,
      skinTone: '#D8A37E',
      bobPhase: 4.1
    },
    {
      id: 'henrique',
      name: 'Henrique',
      role: 'Equipe',
      sprite: './assets/chars/henrique.webp',
      catchphrase: 'Cabritão seu gostoso!',
      winLines: ['Cabritão seu gostoso!', 'Tá voando!', 'Aí sim!'],
      angryLines: ['Ô cabritão!', 'Errou o item!', 'De novo não!'],
      accent: '#2EE59D',
      eyeY: 0.145,
      eyeLeftX: 0.465,
      eyeRightX: 0.555,
      eyeSpan: 0.034,
      skinTone: '#CFA079',
      bobPhase: 4.9
    },
    {
      id: 'sawio',
      name: 'Sawio',
      role: 'Equipe',
      sprite: './assets/chars/sawio.webp',
      catchphrase: 'No esquema!',
      winLines: ['No esquema!', 'Certo, chefe!', 'Top demais!'],
      angryLines: ['Deu ruim!', 'Olha a caixa!', 'Corrige aí!'],
      accent: '#E5B842',
      eyeY: 0.135,
      eyeLeftX: 0.455,
      eyeRightX: 0.545,
      eyeSpan: 0.035,
      skinTone: '#D39E76',
      bobPhase: 5.6
    }
  ],

  // Catálogo 100% fictício de equipamentos do almoxarifado
  EQUIPMENT: [
    { id: 'talha', name: 'Talha', code: 'TLH', prefix: '71', color: '#E8B93C' },
    { id: 'manilha', name: 'Manilha', code: 'MNL', prefix: '34', color: '#94A3B8' },
    { id: 'cinta', name: 'Cinta', code: 'CNT', prefix: '52', color: '#A855F7' },
    { id: 'parafusadeira', name: 'Parafusadeira', code: 'PRF', prefix: '18', color: '#38BDF8' },
    { id: 'multimetro', name: 'Multímetro', code: 'MLT', prefix: '64', color: '#FBBF24' },
    { id: 'capacete', name: 'Capacete', code: 'CPC', prefix: '29', color: '#22C55E' },
    { id: 'torquimetro', name: 'Torquímetro', code: 'TRQ', prefix: '85', color: '#CBD5E1' },
    { id: 'paquimetro', name: 'Paquímetro', code: 'PQM', prefix: '43', color: '#64748B' },
    { id: 'luva', name: 'Luva EPI', code: 'LVA', prefix: '11', color: '#F59E0B' },
    { id: 'cabo', name: 'Cabo de Aço', code: 'CBA', prefix: '90', color: '#78909C' },
    { id: 'oculos', name: 'Óculos EPI', code: 'OCL', prefix: '26', color: '#2DD4BF' },
    { id: 'moitao', name: 'Moitão', code: 'MTN', prefix: '77', color: '#FB923C' }
  ],

  // Casos de inspeção de cinta de elevação (Quiz do Inspetor Diego)
  // Cada item é 100% fictício e visualmente distinguível
  SLING_CASES: [
    {
      id: 'ok-violet',
      safe: true,
      color: '#7C3AED',
      stripeColor: '#6D28D9',
      capacity: '1.0t',
      tagCode: 'FX-1042',
      defect: 'none',
      shortLabel: 'Íntegra + etiqueta legível'
    },
    {
      id: 'ok-green',
      safe: true,
      color: '#16A34A',
      stripeColor: '#15803D',
      capacity: '2.0t',
      tagCode: 'FX-2088',
      defect: 'none',
      shortLabel: 'Costura ok + selo íntegro'
    },
    {
      id: 'ok-yellow',
      safe: true,
      color: '#D97706',
      stripeColor: '#B45309',
      capacity: '3.0t',
      tagCode: 'FX-3015',
      defect: 'none',
      shortLabel: 'Olhal protegido + tag ok'
    },
    {
      id: 'bad-cut',
      safe: false,
      color: '#16A34A',
      stripeColor: '#15803D',
      capacity: '2.0t',
      tagCode: 'FX-2019',
      defect: 'cut',
      shortLabel: 'Corte lateral nas fibras'
    },
    {
      id: 'bad-stitch',
      safe: false,
      color: '#D97706',
      stripeColor: '#B45309',
      capacity: '3.0t',
      tagCode: 'FX-3074',
      defect: 'stitch',
      shortLabel: 'Costura de carga rompida'
    },
    {
      id: 'bad-tag',
      safe: false,
      color: '#7C3AED',
      stripeColor: '#6D28D9',
      capacity: '---',
      tagCode: '????',
      defect: 'tag',
      shortLabel: 'Etiqueta ilegível'
    },
    {
      id: 'bad-fray',
      safe: false,
      color: '#2563EB',
      stripeColor: '#1D4ED8',
      capacity: '4.0t',
      tagCode: 'FX-4091',
      defect: 'fray',
      shortLabel: 'Desgaste e desfiamento'
    },
    {
      id: 'bad-knot',
      safe: false,
      color: '#DC2626',
      stripeColor: '#B91C1C',
      capacity: '5.0t',
      tagCode: 'FX-5033',
      defect: 'burn',
      shortLabel: 'Queimadura / dano químico'
    }
  ],

  // Notas finais do plantão
  GRADES: [
    { min: 0, title: 'Bagunça total', badge: '😅', tier: 'tier-1', color: '#EF4444' },
    { min: 600, title: 'Quase lá', badge: '🧰', tier: 'tier-2', color: '#F59E0B' },
    { min: 1300, title: 'Bom plantão', badge: '👍', tier: 'tier-3', color: '#38BDF8' },
    { min: 2200, title: 'Mestre do balcão', badge: '⚡', tier: 'tier-4', color: '#22C55E' },
    { min: 3200, title: 'Estrela de Excelência', badge: '⭐', tier: 'tier-5', color: '#F6D26A' }
  ]
};
