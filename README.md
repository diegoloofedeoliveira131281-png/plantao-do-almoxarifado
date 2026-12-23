# Plantão do Almoxarifado — by NexTechnologic

Jogo web rápido (~2 minutos por partida), leve e responsivo para **celular (retrato/toque)** e **PC (mouse/teclado)**, ambientado em um almoxarifado industrial brasileiro.

Funciona **offline após o primeiro acesso** (PWA + Service Worker), com ranking semanal por código de sala, recorde pessoal e áudio leve via Web Audio API.

## Como jogar

Uma partida mistura 3 desafios com dificuldade progressiva:

1. **Correria:** pedidos aparecem no balcão mostrando o equipamento e o patrimônio fictício. Escolha a prateleira correta (toque ou teclas `1–6`), confira o número e entregue ao encarregado certo (`Q/W/E` no PC). Sequências geram combo (`×1` a `×4`) e bordões em balão de fala.
2. **Caça ao Patrimônio:** aparece uma plaquinha metálica meio borrada; escolha o equipamento/número exato entre 3 parecidos. Errar desconta tempo.
3. **Quiz do Inspetor Diego:** aparece uma cinta de elevação para decidir entre **LIBERAR** (carimbo dourado *Estrela de Excelência*) ou **QUARENTENA**. Acerto vale **ponto dobrado (`2×`)**.

Ao final, o jogador recebe a nota do plantão — de **"Bagunça total"** até **"Estrela de Excelência"**.

## Equipe (8 personagens)

- **Bruno** — *"Sbirichi powpow!"*
- **Brito**
- **Erenildo**
- **Saulo**
- **Fernandinho**
- **Diego** — Inspetor de materiais de içamento (*Estrela de Excelência*)
- **Henrique** — *"Cabritão seu gostoso!"*
- **Sawio**

## Executar localmente

```bash
python3 -m http.server 8173
```

Depois abra `http://localhost:8173` no navegador.

## Publicar no GitHub Pages

No repositório, acesse **Settings → Pages → Build and deployment**, selecione a branch `main` e a pasta `/ (root)`. Em instantes o jogo ficará disponível em HTTPS para toda a equipe jogar no celular e instalar como app (PWA).

## Estrutura

```text
├── index.html          # Estrutura semântica e modais
├── manifest.json       # Manifesto PWA
├── sw.js               # Service Worker offline-first
├── css/styles.css      # Tema industrial verde escuro + grafite + dourado
├── js/
│   ├── data.js         # 8 personagens, equipamentos e cintas fictícias
│   ├── icons.js        # Ícones vetoriais SVG, cintas e selo do Diego
│   ├── audio.js        # Sintetizador de efeitos sonoros (Web Audio API)
│   ├── storage.js      # Recorde, sala semanal, BroadcastChannel e fila offline
│   ├── characters.js   # Animações (respirar, piscar, apontar, comemorar, bravo)
│   ├── game.js         # Loop de 2 min e os 3 desafios
│   └── app.js          # Controlador de telas, ranking e configurações (⚙️)
└── assets/
    ├── bg/             # Fundos WebP (paisagem e retrato)
    ├── chars/          # Sprites WebP transparentes dos 8 personagens
    └── icons/          # Ícones PWA (192×192 e 512×512)
```

---

Sem anúncios, sem compras internas e sem login obrigatório. Todos os equipamentos, códigos e patrimônios do jogo são fictícios.
