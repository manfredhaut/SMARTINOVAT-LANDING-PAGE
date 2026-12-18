// EduMaxia · abertura 3D. Tudo vem em direção a quem assiste: a câmera só avança.
// Paisagem realista do Vale Europeu ao fundo (névoa que limpa com a rolagem), água com reflexo e ondas do mouse,
// coruja (logo → realista, piscando), estrela dourada metálica, palavras e telas que surgem à frente.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const TELAS = [
  { img: 'assets/img/tela-professor.jpg', titulo: ['PORTAL', 'DO', 'PROFESSOR'], rotulo: 'Portal 01 de 04',
    h: 'Professor: <em>planejar, criar e acompanhar.</em>', p: 'Plano pelo livro adotado ou por um pedido, correção sugerida pela IA e confirmada por quem ensina.' },
  { img: 'assets/img/tela-estudante.jpg', titulo: ['PORTAL', 'DO', 'ESTUDANTE'], rotulo: 'Portal 02 de 04',
    h: 'Estudante: <em>a missão do dia, sem distrações.</em>', p: 'Trilha por habilidade, atividades com devolutiva e um copiloto que explica o caminho em vez de entregar a resposta.' },
  { img: 'assets/img/tela-secretaria.jpg', titulo: ['SECRETARIA', 'DE', 'EDUCAÇÃO'], rotulo: 'Portal 03 de 04',
    h: 'Secretaria: <em>a rede inteira à vista.</em>', p: 'Indicadores por escola sempre em grupos de dez ou mais, frequência para a busca ativa e o copiloto de gestão.' },
  { img: 'assets/img/tela-escola.jpg', titulo: ['GESTÃO', 'DA', 'ESCOLA'], rotulo: 'Portal 04 de 04',
    h: 'Escola: <em>do conselho de classe ao Censo.</em>', p: 'Aprovação de planejamentos, fechamento de notas, matrícula, documentos e o que fazer hoje, com auditoria que não se apaga.' },
];

export const FASES = { intro: 0.10, palavrasFim: 0.15, telasIni: 0.19, telasFim: 0.87 };

// [voo-da-corujinha] corujinha do final: vídeo com transparência embutida (metade de cima = cor, metade de baixo = recorte),
// gerado por landing/ferramentas/coruja_voo_video.py. A rolagem comanda a piscada e a abertura das asas; no voo,
// ela bate as asas em tempo real enquanto sobe em direção a quem assiste.
const VOO = {
  webm: 'assets/video/coruja-voo.webm?v=3', mp4: 'assets/video/coruja-voo.mp4?v=3', dados: 'assets/video/coruja-voo.json',
  // vídeo v3 (27/11): asas fofas aprovadas; piscadela de um olho só (ferramentas/piscadela_um_olho.py) entre 0,9 e 1,5 s;
  // as asas abrem de 2,0 a 4,0 s e batem até o fim. corpo/centroY = altura e centro do corpo no quadro (do JSON)
  aspecto: 1024 / 568, corpo: 0.710, centroY: 0.553, alturaPacote: 1136,
  parado: 0.3, piscadaFim: 1.8, asasFim: 4.0, repeteDe: 130 / 24, repetePara: 115 / 24,
  // 27/11 (Manfred): "dobrar o batimento das asas" e "começar a bater mais rapidamente": o vídeo tem os quadros 0 a 96
  // do original (parada, piscadela, asas abrindo), as primeiras batidas (97 a 131) em velocidade dobrada e as três
  // batidas mais amplas (132 a 192) em velocidade quádrupla (16 quadros); o voo repete só esse último trecho.
  // O original de 240 quadros está em publicacao-edumaxia/trabalho/video-coruja-original-27-11/
};
// o fim da abertura ganhou só um pouco mais de rolagem para o voo (pedido: manter o tempo o mais próximo possível):
// até p = 0,9 tudo continua na mesma distância; a seção passa de 950vh para 1000vh e o trecho final de 85vh para 135vh.
const ALONGA = 0.85;
const pInterno = (r) => (r < ALONGA ? 0.9 * r / ALONGA : 0.9 + 0.1 * (r - ALONGA) / (1 - ALONGA));

// paisagem do Vale Europeu (gerada, mesma vila e enquadramento nas três fotos, alinhadas abaixo de 1 px):
// hora azul (escuro) → nascer do sol → dia de sol com céu azul; a rolagem faz a passagem por dissolução
const PAISAGEM = {
  fases: ['assets/img/paisagem-hora-azul.webp', 'assets/img/paisagem-nascer.webp', 'assets/img/paisagem-dia.webp?v=20261127a'],
  // versões só para o reflexo na água: céu limpo, sem nuvens (a água não reflete a forma das nuvens)
  reflexo: ['assets/img/paisagem-hora-azul-reflexo.webp', 'assets/img/paisagem-nascer-reflexo.webp', 'assets/img/paisagem-dia-reflexo.webp'],
  horizonte: 0.462,
};
const SOL = { nascerIni: 0.035, nascerFim: 0.12, diaIni: 0.14, diaFim: 0.23 };
// névoa e água acompanham a luz de cada fase
const NEVOA_FASE = ['#5D72A0', '#EFD3B8', '#EEF3FA'];
const AGUA_FASE = [['#030C26', '#0F2B5F'], ['#0A2A62', '#3068B2'], ['#0D3B7A', '#3E86D6']];
// letreiro: prateado sobre o escuro (com a coruja); marinho e azul sobre o dia (letreiro final)
const LETREIRO = {
  noturno: { eduA: '#8E9FCB', eduB: '#FFFFFF', eduLado: '#2A3566', maxA: '#2370FF', maxB: '#BFDAFF', maxLado: '#0A3590' },
  diurno: { eduA: '#071652', eduB: '#6F86D6', eduLado: '#040B33', maxA: '#0350D8', maxB: '#9CC6FF', maxLado: '#02308A' },
};

const PALETAS = {
  claro: {
    ceuTopo: '#6F8ED0', ceuMeio: '#B4C6EA', horizonte: '#EADBC7', brilho: '#FFE0A8',
    morroLonge: '#8EA3C1', morroPerto: '#5F7E82', luzes: '#FFC46B', luzesForca: 0,
    aguaFundo: '#0D3B7A', aguaRaso: '#3E86D6', bruma: '#BCD3EE', sol: '#FFE9C4',
    metalA: '#0A1747', metalB: '#3B4F8A', metalC: '#14225A', metalD: '#C9D5F0', estrelas: 0,
    vidro: '#FFFFFF', vidroA: 0.42, borda: '#0363F6', noite: 0, nevoa: '#F4EEE5',
    eduA: '#071652', eduB: '#6F86D6', eduLado: '#040B33', maxA: '#0350D8', maxB: '#9CC6FF', maxLado: '#02308A',
  },
  escuro: {
    ceuTopo: '#010312', ceuMeio: '#050E36', horizonte: '#16307A', brilho: '#8FB1FF',
    morroLonge: '#0B1A50', morroPerto: '#050D2E', luzes: '#FFC46B', luzesForca: 1,
    aguaFundo: '#01050F', aguaRaso: '#0D2463', bruma: '#0A1546', sol: '#C9D8FF',
    metalA: '#F4F8FF', metalB: '#9FB2E2', metalC: '#55679E', metalD: '#E6EDFF', estrelas: 1,
    vidro: '#0A1446', vidroA: 0.55, borda: '#3CC3FF', noite: 1, nevoa: '#22336E',
    eduA: '#8E9FCB', eduB: '#FFFFFF', eduLado: '#2A3566', maxA: '#2370FF', maxB: '#BFDAFF', maxLado: '#0A3590',
  },
};

const CORUJA = { olhoE: [0.3247, 0.4841], olhoD: [0.5828, 0.4796] };
const FONTE_3D = '"Cormorant Garamond", Georgia, serif';

export function criarAbertura(canvas, { aoCarregar, aoProgresso } = {}) {
  const reduzir = (function () { try { return localStorage.getItem('edumaxia-movimento') === 'reduzido'; } catch (e) { return false; } })();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.documentElement.classList.add('sem-webgl');
    aoCarregar && aoCarregar();
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 900);
  const relogio = new THREE.Clock();

  // ---------- paleta (transição suave entre temas) ----------
  const cor = {}, corAlvo = {};
  const nums = ['luzesForca', 'estrelas', 'vidroA', 'noite'];
  function definirPaleta(nome, instantaneo) {
    const p = PALETAS[nome];
    for (const k in p) {
      if (nums.includes(k)) { corAlvo[k] = p[k]; if (instantaneo || cor[k] === undefined) cor[k] = p[k]; }
      else { corAlvo[k] = new THREE.Color(p[k]); if (instantaneo || !cor[k]) cor[k] = new THREE.Color(p[k]); }
    }
  }
  definirPaleta(document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro', true);
  // cores por fase de luz (hora azul, nascer, dia): mix(mix(a, b, s), c, d), igual ao shader
  const corDe = (lista) => lista.map((c) => new THREE.Color(c));
  const nevoaFase = corDe(NEVOA_FASE), aguaFundoFase = corDe(AGUA_FASE.map((a) => a[0])), aguaRasoFase = corDe(AGUA_FASE.map((a) => a[1]));
  const misturar = (alvo, lista, s, d) => alvo.copy(lista[0]).lerp(lista[1], s).lerp(lista[2], d);
  const letNoite = Object.fromEntries(Object.entries(LETREIRO.noturno).map(([k, v]) => [k, new THREE.Color(v)]));
  const letDia = Object.fromEntries(Object.entries(LETREIRO.diurno).map(([k, v]) => [k, new THREE.Color(v)]));
  const tmpCor = { nevoa: new THREE.Color(), fundo: new THREE.Color(), raso: new THREE.Color(), topo: new THREE.Color(), meio: new THREE.Color(), horiz: new THREE.Color(), bruma: new THREE.Color(), sol: new THREE.Color() };

  // ---------- carregamento ----------
  const gerente = new THREE.LoadingManager();
  gerente.onProgress = (_u, feitos, total) => aoProgresso && aoProgresso(feitos / total);
  gerente.onLoad = () => aoCarregar && aoCarregar();
  const carregador = new THREE.TextureLoader(gerente);
  const tex = (url, aoOk) => { const t = carregador.load(url, aoOk, undefined, () => { t.userData.falhou = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // ---------- céu procedural (reserva) ----------
  const ceuMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTopo: { value: cor.ceuTopo.clone() }, uMeio: { value: cor.ceuMeio.clone() }, uHoriz: { value: cor.horizonte.clone() }, uBrilho: { value: cor.brilho.clone() },
      uEstrelas: { value: 0 }, uTempo: { value: 0 }, uSolDir: { value: new THREE.Vector3(-0.2, 0.12, -1).normalize() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform vec3 uTopo, uMeio, uHoriz, uBrilho, uSolDir; uniform float uEstrelas, uTempo; varying vec3 vDir;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      void main(){
        vec3 d = normalize(vDir); float y = max(d.y, 0.0);
        vec3 c = mix(uHoriz, uMeio, smoothstep(0.0, 0.22, y)); c = mix(c, uTopo, smoothstep(0.18, 0.75, y));
        float s = max(dot(d, uSolDir), 0.0); c += uBrilho * (pow(s, 18.0) * 0.55 + pow(s, 260.0) * 0.6);
        vec2 uv = vec2(atan(d.z, d.x) * 60.0, d.y * 120.0); vec2 id = floor(uv); vec2 f = fract(uv) - 0.5;
        float r = h(id); float tw = 0.6 + 0.4 * sin(uTempo * (1.5 + r * 3.0) + r * 40.0);
        c += vec3(0.85, 0.9, 1.0) * step(0.985, r) * smoothstep(0.14, 0.0, length(f)) * tw * smoothstep(0.03, 0.25, y) * uEstrelas;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), ceuMat);
  cena.add(ceu);

  // ---------- paisagem realista ao fundo: hora azul → nascer do sol → dia de sol ----------
  // cada foto é medida ao carregar (topo e meio do céu, horizonte, água junto à margem) para o céu de reserva,
  // a cor de fundo e a bruma da água casarem com a imagem em qualquer proporção de tela
  const amostras = [null, null, null];
  let paisagemPronta = false;
  function amostrar(t, i) {
    try {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(t.image, 0, 0, 64, 64);
      const media = (y, n) => { const d = g.getImageData(0, y, 64, n).data; let r = 0, gg = 0, b = 0, k = 0; for (let q = 0; q < d.length; q += 4) { r += d[q]; gg += d[q + 1]; b += d[q + 2]; k++; } return new THREE.Color(`rgb(${Math.round(r / k)},${Math.round(gg / k)},${Math.round(b / k)})`); };
      const linha = Math.round(64 * (1 - PAISAGEM.horizonte));
      amostras[i] = { topo: media(0, 3), meio: media(16, 3), horiz: media(linha - 5, 2), agua: media(linha + 2, 2) };
    } catch (e) { /* sem amostra: fica a paleta */ }
  }
  const texPais = PAISAGEM.fases.map((url, i) => tex(url, (t) => { amostrar(t, i); if (i === 0) paisagemPronta = true; }));
  const texReflexo = PAISAGEM.reflexo.map((url) => tex(url));
  const PAIS_EXT = 1.6;
  const paisMat = new THREE.ShaderMaterial({
    depthWrite: false, transparent: true,
    uniforms: { uH: { value: texPais[0] }, uS: { value: texPais[1] }, uD: { value: texPais[2] }, uMixS: { value: 0 }, uMixD: { value: 0 },
      uHR: { value: texReflexo[0] }, uSR: { value: texReflexo[1] }, uDR: { value: texReflexo[2] }, uReflexo: { value: 0 }, uLimpo: { value: 0 },
      uTempo: { value: 0 }, uOpac: { value: 0 }, uNevoa: { value: 0 }, uNevoaCor: { value: new THREE.Color() }, uAzul: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `
      uniform sampler2D uH, uS, uD, uHR, uSR, uDR; uniform float uMixS, uMixD, uTempo, uOpac, uNevoa, uAzul, uReflexo, uLimpo; uniform vec3 uNevoaCor; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += n(p) * a; p *= 2.03; a *= 0.5; } return v; }
      void main(){
        // a foto ocupa o miolo do plano; nas laterais ela continua em espelho
        float ux = (vUv.x - 0.5) * ${PAIS_EXT.toFixed(3)} + 0.5;
        vec2 uv = vec2(ux < 0.0 ? -ux : (ux > 1.0 ? 2.0 - ux : ux), vUv.y);
        // dissolução entre as três fotos alinhadas
        vec3 c = uReflexo > 0.5
          ? mix(mix(texture2D(uHR, uv).rgb, texture2D(uSR, uv).rgb, uMixS), texture2D(uDR, uv).rgb, uMixD)
          : mix(mix(texture2D(uH, uv).rgb, texture2D(uS, uv).rgb, uMixS), mix(texture2D(uD, uv).rgb, texture2D(uDR, uv).rgb, uLimpo), uMixD);
        float lum = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(lum), c, 1.06);                                   // cor viva sem perder o natural
        // névoa viva sobre o vale e o lago, que se desfaz com a rolagem
        float nev = fbm(vec2(ux * 3.0 + uTempo * 0.012, vUv.y * 5.0 - uTempo * 0.004));
        float faixa = smoothstep(0.36, 0.47, vUv.y) * smoothstep(0.66, 0.5, vUv.y);
        c = mix(c, uNevoaCor, smoothstep(0.32, 0.82, nev) * faixa * uNevoa);
        // no fim, o céu se aproxima do azul da marca antes da inundação
        c = mix(c, c * vec3(0.9, 0.97, 1.08), uAzul * smoothstep(0.55, 1.0, vUv.y));
        float borda = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x) * smoothstep(1.0, 0.93, vUv.y);
        gl_FragColor = vec4(c, uOpac * borda);
        #include <colorspace_fragment>
      }`,
  });
  const PAIS_DIST = 300, PAIS_ALT = 230, PAIS_LARG = PAIS_ALT * (2752 / 1536);
  // o plano é mais largo que a foto (PAIS_EXT) e as laterais repetem a foto em espelho: em tela larga, as bordas
  // nunca aparecem como faixas claras; o miolo (a foto inteira) fica com o mesmo tamanho e lugar de antes
  const paisagem = new THREE.Mesh(new THREE.PlaneGeometry(PAIS_LARG * PAIS_EXT, PAIS_ALT), paisMat);
  paisagem.renderOrder = -1;
  cena.add(paisagem);

  // ---------- água: reflexo + ondas do mouse ----------
  const normalTex = gerarNormaisAgua(256);
  const SIM = 256;
  const ripRect = new THREE.Vector4(-14, -36, 28, 44);
  const ripAnt = new THREE.Vector2(-14, -36);
  const rtOpts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false };
  let rtA = new THREE.WebGLRenderTarget(SIM, SIM, rtOpts), rtB = new THREE.WebGLRenderTarget(SIM, SIM, rtOpts);
  const simCena = new THREE.Scene(), simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const simMat = new THREE.ShaderMaterial({
    uniforms: { uPrev: { value: null }, uDelta: { value: new THREE.Vector2(1 / SIM, 1 / SIM) }, uGota: { value: new THREE.Vector4(-9, -9, 0.02, 0) }, uDesloc: { value: new THREE.Vector2() } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      uniform sampler2D uPrev; uniform vec2 uDelta, uDesloc; uniform vec4 uGota; varying vec2 vUv;
      vec4 ler(vec2 uv){ vec2 q = uv + uDesloc; float dentro = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); return texture2D(uPrev, q) * dentro; }
      void main(){
        vec4 info = ler(vUv);
        float d = length((vUv - uGota.xy) * vec2(1.0, 0.64)) / uGota.z; float g = max(0.0, 1.0 - d); g = 0.5 - cos(g * 3.14159) * 0.5;
        info.r += g * uGota.w;
        vec2 dx = vec2(uDelta.x, 0.0), dy = vec2(0.0, uDelta.y);
        float media = (ler(vUv - dx).r + ler(vUv + dx).r + ler(vUv - dy).r + ler(vUv + dy).r) * 0.25;
        info.g += (media - info.r) * 2.0; info.g *= 0.986; info.r += info.g; info.r *= 0.996;
        float borda = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x) * smoothstep(0.0, 0.04, vUv.y) * smoothstep(1.0, 0.96, vUv.y);
        gl_FragColor = vec4(info.r * borda, info.g * borda, 0.0, 1.0);
      }`,
  });
  simCena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), simMat));

  const aguaShader = {
    uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
      uNormais: { value: normalTex }, uOnda: { value: null }, uOndaRect: { value: ripRect }, uOndaTexel: { value: new THREE.Vector2(1 / SIM, 1 / SIM) },
      uTempo: { value: 0 }, uCam: { value: new THREE.Vector3() }, uFundo: { value: cor.aguaFundo }, uRaso: { value: cor.aguaRaso },
      uBruma: { value: cor.bruma }, uSol: { value: cor.sol }, uSolDir: { value: new THREE.Vector3(0.47, 0.2, -0.86).normalize() },
    },
    vertexShader: `
      uniform mat4 textureMatrix; varying vec4 vUvR; varying vec3 vW;
      void main(){ vUvR = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform sampler2D tDiffuse, uNormais, uOnda; uniform vec4 uOndaRect; uniform vec2 uOndaTexel; uniform float uTempo;
      uniform vec3 uCam, uFundo, uRaso, uBruma, uSol, uSolDir, color; varying vec4 vUvR; varying vec3 vW;
      vec2 nrm(vec2 uv){ return texture2D(uNormais, uv).xy * 2.0 - 1.0; }
      void main(){
        vec2 p = vW.xz;
        vec2 n = nrm(p * 0.050 + vec2(uTempo * 0.010, uTempo * 0.006)) * 0.55
               + nrm(p * 0.115 - vec2(uTempo * 0.018, -uTempo * 0.013)) * 0.35
               + nrm(p * 0.260 + vec2(-uTempo * 0.030, uTempo * 0.024)) * 0.22;
        vec2 ruv = (p - uOndaRect.xy) / uOndaRect.zw;
        float dentro = step(0.0, ruv.x) * step(ruv.x, 1.0) * step(0.0, ruv.y) * step(ruv.y, 1.0);
        float h0 = texture2D(uOnda, ruv).r, hx = texture2D(uOnda, ruv + vec2(uOndaTexel.x, 0.0)).r, hz = texture2D(uOnda, ruv + vec2(0.0, uOndaTexel.y)).r;
        vec2 onda = vec2(hx - h0, hz - h0) * 26.0 * dentro;
        float dist = length(vW - uCam);
        float calma = 1.0 / (1.0 + dist * 0.03);
        vec2 off = (n * 0.045 * calma + onda * 0.9);
        vec4 uvr = vUvR; uvr.xy += off * uvr.w;
        vec3 refl = texture2DProj(tDiffuse, uvr).rgb;
        vec3 V = normalize(uCam - vW);
        vec3 N = normalize(vec3(n.x * 0.35 * calma + onda.x * 6.0, 1.0, n.y * 0.35 * calma + onda.y * 6.0));
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        vec3 agua = mix(uFundo, uRaso, clamp(0.35 + n.x * 0.25 + h0 * 6.0, 0.0, 1.0));
        vec3 c = mix(agua, refl, clamp(fres * 1.2 + 0.5, 0.0, 1.0));
        vec3 H = normalize(uSolDir + V); c += uSol * pow(max(dot(N, H), 0.0), 240.0) * 1.3;
        c += vec3(0.6, 0.8, 1.0) * clamp(length(onda) * 2.0, 0.0, 0.25);
        c = mix(c, uBruma, smoothstep(40.0, 260.0, dist));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  };
  const agua = new Reflector(new THREE.PlaneGeometry(2000, 2000), {
    shader: aguaShader, textureWidth: Math.max(2, Math.round(innerWidth * dpr * 0.6)), textureHeight: Math.max(2, Math.round(innerHeight * dpr * 0.6)), clipBias: 0.002, color: 0xffffff,
  });
  agua.rotation.x = -Math.PI / 2;
  cena.add(agua);
  const desenharReflexo = agua.onBeforeRender;
  // [voo-da-corujinha] objetos que não entram no reflexo: a coruja do vídeo é levantada na tela (subirNaTela), então o
  // espelho a colocaria lá embaixo, cortada na borda da tela
  const semReflexo = [];
  // 27/11 (vídeo do Manfred): as telas dos portais também sobem na tela (subirNaTela) e o reflexo delas aparecia invertido
  // lá embaixo na água; elas saem do reflexo só enquanto estão levantadas (userData.levantada)
  const semReflexoSe = [];
  agua.onBeforeRender = function (...args) {
    paisMat.uniforms.uReflexo.value = 1;
    const fora = semReflexo.concat(semReflexoSe.filter((o) => o.userData.levantada));
    const vis = fora.map((o) => o.visible); fora.forEach((o) => { o.visible = false; });
    desenharReflexo.apply(this, args);
    fora.forEach((o, i) => { o.visible = vis[i]; });
    paisMat.uniforms.uReflexo.value = 0;
  };
  const aguaU = agua.material.uniforms;

  // ---------- texto metálico (canvas dá o alfa; o metal é calculado no shader) ----------
  function texturaTexto(linhas, { px = 240, peso = 600, entrelinha = 0.92, folga = 0.08, espaco = '0.08em' } = {}) {
    const c = document.createElement('canvas'); const g = c.getContext('2d');
    const fonte = `${peso} ${px}px ${FONTE_3D}`;
    g.font = fonte; if ('letterSpacing' in g) g.letterSpacing = espaco;
    const larg = Math.max(...linhas.map((l) => g.measureText(l).width));
    c.width = Math.ceil(larg + px * folga * 2); c.height = Math.ceil(px * entrelinha * linhas.length + px * 0.25 + px * folga * 2);
    g.font = fonte; if ('letterSpacing' in g) g.letterSpacing = espaco; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    linhas.forEach((l, i) => g.fillText(l, px * folga, px * folga + px * 0.8 + i * px * entrelinha));
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter;
    return { t, asp: c.width / c.height };
  }
  const vertUv = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
  const metalFrag = `
    uniform sampler2D map; uniform vec3 uA, uB, uC, uD, uBruma; uniform float uTempo, uOpac, uNevoa; varying vec2 vUv;
    void main(){
      float a = texture2D(map, vUv).a; if (a < 0.01) discard;
      float y = vUv.y;
      vec3 c = mix(uC, uB, smoothstep(0.0, 0.42, y)); c = mix(c, uA, smoothstep(0.42, 0.5, y)); c = mix(c, uD, smoothstep(0.5, 1.0, y));
      float s = fract(vUv.x * 0.6 + vUv.y * 0.25 - uTempo * 0.07); c += vec3(1.0) * smoothstep(0.0, 0.05, s) * smoothstep(0.12, 0.05, s) * 0.5;
      c = mix(c, uBruma, uNevoa);
      gl_FragColor = vec4(c, a * uOpac);
      #include <colorspace_fragment>
    }`;
  const materiaisMetal = [];
  function criarTexto(linhas, altura, opts) {
    const { t, asp } = texturaTexto(linhas, opts);
    const m = new THREE.ShaderMaterial({ uniforms: { map: { value: t }, uA: { value: cor.metalA.clone() }, uB: { value: cor.metalB.clone() }, uC: { value: cor.metalC.clone() }, uD: { value: cor.metalD.clone() }, uBruma: { value: cor.bruma.clone() }, uNevoa: { value: 0 }, uTempo: { value: 0 }, uOpac: { value: 1 } },
      vertexShader: vertUv, fragmentShader: metalFrag, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    materiaisMetal.push(m);
    const malha = new THREE.Mesh(new THREE.PlaneGeometry(altura * asp, altura), m);
    malha.userData.larg = altura * asp;
    return malha;
  }

  // ---------- coruja (logo → realista, piscadas) ----------
  const texCoruja = { logo: tex('assets/img/coruja-logo.webp'), real: tex('assets/img/coruja-real.webp'), pisca: tex('assets/img/coruja-piscadela.webp'), fecha: tex('assets/img/coruja-fechada.webp') };
  const corujaMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uLogo: { value: texCoruja.logo }, uReal: { value: texCoruja.real }, uPisca: { value: texCoruja.pisca }, uFecha: { value: texCoruja.fecha },
      uMorph: { value: 0 }, uPiscada: { value: 0 }, uFechado: { value: 0 }, uOpac: { value: 1 }, uLuz: { value: 1 } },
    vertexShader: vertUv,
    fragmentShader: `
      uniform sampler2D uLogo, uReal, uPisca, uFecha; uniform float uMorph, uPiscada, uFechado, uOpac, uLuz; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec4 real = texture2D(uReal, vUv);
        real = mix(real, texture2D(uPisca, vUv), uPiscada);
        real = mix(real, texture2D(uFecha, vUv), uFechado);
        vec4 logo = texture2D(uLogo, vUv);
        float ruido = n(vUv * 9.0) * 0.65 + n(vUv * 23.0) * 0.35;
        float frente = uMorph * 1.25 - 0.12;
        float m = smoothstep(frente - 0.06, frente + 0.06, ruido);
        vec4 c = mix(real, logo, m);
        float faixa = smoothstep(0.09, 0.0, abs(ruido - frente)) * step(0.001, uMorph) * step(uMorph, 0.999);
        c.rgb += mix(vec3(1.0, 0.78, 0.22), vec3(0.3, 0.8, 1.0), ruido) * faixa * 1.6 * max(real.a, logo.a);
        c.rgb *= mix(vec3(0.84, 0.89, 1.0), vec3(1.0), uLuz);
        gl_FragColor = vec4(c.rgb, c.a * uOpac);
        #include <colorspace_fragment>
      }`,
  });
  const CORUJA_ALT = 3.1, CORUJA_LARG = CORUJA_ALT * (1169 / 1200);
  const coruja = new THREE.Mesh(new THREE.PlaneGeometry(CORUJA_LARG, CORUJA_ALT), corujaMat);
  coruja.renderOrder = 5;
  const grupoCoruja = new THREE.Group(); grupoCoruja.add(coruja);
  grupoCoruja.position.set(0, 2.72, 0.4);
  cena.add(grupoCoruja);

  const faiscaTex = texturaFaisca();
  const faiscas = [CORUJA.olhoE, CORUJA.olhoD].map(([u, v], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: faiscaTex, color: 0xffe7a6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.set((u - 0.5) * CORUJA_LARG + 0.07, (0.5 - v) * CORUJA_ALT + 0.085, 0.02); s.scale.setScalar(0.16); s.userData.fase = i * 1.7;
    grupoCoruja.add(s); return s;
  });

  // estrela dourada metálica (PBR + ambiente)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  const forma = new THREE.Shape(); const R = 0.5, r = 0.11;
  forma.moveTo(0, R); forma.quadraticCurveTo(r, r, R, 0); forma.quadraticCurveTo(r, -r, 0, -R); forma.quadraticCurveTo(-r, -r, -R, 0); forma.quadraticCurveTo(-r, r, 0, R);
  const estrelaGeo = new THREE.ExtrudeGeometry(forma, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.035, bevelSegments: 6, curveSegments: 24 }); estrelaGeo.center();
  const estrela = new THREE.Mesh(estrelaGeo, new THREE.MeshPhysicalMaterial({ color: 0xFDB710, metalness: 1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, envMap: ambiente, envMapIntensity: 1.6, emissive: 0x7a4b00, emissiveIntensity: 0.35, transparent: true }));
  estrela.scale.setScalar(0.72);
  const estrelaHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: faiscaTex, color: 0xffcf5a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 }));
  estrelaHalo.scale.setScalar(0.9);
  const grupoEstrela = new THREE.Group(); grupoEstrela.add(estrelaHalo, estrela);
  grupoEstrela.position.set(1.12, 1.22, 0.12);
  grupoCoruja.add(grupoEstrela);
  // ---------- letreiro EduMaxia: sólido e metalizado, levado pela coruja ----------
  const texLetreiro = carregador.load('assets/img/letreiro.png'); texLetreiro.colorSpace = THREE.NoColorSpace; texLetreiro.anisotropy = 8;
  const LET_LARG = 4.5, LET_ALT = LET_LARG * (418 / 2048);
  const letreiro = new THREE.Group();
  const letFrente = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { map: { value: texLetreiro }, uTexel: { value: new THREE.Vector2(1 / 2048, 1 / 418) }, uEduA: { value: cor.eduA.clone() }, uEduB: { value: cor.eduB.clone() },
      uMaxA: { value: cor.maxA.clone() }, uMaxB: { value: cor.maxB.clone() }, uTempo: { value: 0 }, uOpac: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uCanal: { value: new THREE.Vector2(1, 1) } },
    vertexShader: vertUv,
    fragmentShader: `
      uniform sampler2D map; uniform vec2 uTexel, uMouse, uCanal; uniform vec3 uEduA, uEduB, uMaxA, uMaxB; uniform float uTempo, uOpac; varying vec2 vUv;
      void main(){
        vec4 t = texture2D(map, vUv); float dono = smoothstep(0.03, 0.22, dot(t.rg, uCanal) - dot(t.rg, vec2(1.0) - uCanal)); t.r *= uCanal.x; t.g *= uCanal.y; t.a *= clamp((t.r + t.g) * 4.0, 0.0, 1.0) * dono; if (t.a < 0.02) discard;
        float hL = texture2D(map, vUv - vec2(uTexel.x * 3.0, 0.0)).b, hR = texture2D(map, vUv + vec2(uTexel.x * 3.0, 0.0)).b;
        float hD = texture2D(map, vUv - vec2(0.0, uTexel.y * 3.0)).b, hU = texture2D(map, vUv + vec2(0.0, uTexel.y * 3.0)).b;
        vec3 N = normalize(vec3((hL - hR) * 4.0, (hD - hU) * 4.0, 1.0));
        vec3 V = vec3(0.0, 0.0, 1.0); vec3 Rf = reflect(-V, N);
        float amb = Rf.y * 0.5 + 0.5 + sin((vUv.x * 2.2 + uTempo * 0.05) * 3.1416) * 0.06;
        float banda = smoothstep(0.38, 0.62, amb);
        float peso = max(t.r + t.g, 0.001);
        vec3 base = (mix(uEduA, uEduB, banda) * t.r + mix(uMaxA, uMaxB, banda) * t.g) / peso;
        vec3 L = normalize(vec3(uMouse.x * 0.7 - 0.25, 0.55 + uMouse.y * 0.35, 0.8));
        float esp = pow(max(dot(reflect(-L, N), V), 0.0), 36.0);
        vec3 c = base + vec3(1.0, 0.97, 0.9) * esp * 0.85;
        c *= 1.0 - (1.0 - smoothstep(0.5, 0.92, t.b)) * 0.28;
        float s = fract(vUv.x * 0.45 - uTempo * 0.06);
        c += vec3(1.0) * smoothstep(0.0, 0.035, s) * smoothstep(0.09, 0.035, s) * 0.4 * smoothstep(0.6, 1.0, t.b);
        gl_FragColor = vec4(c, t.a * uOpac);
        #include <colorspace_fragment>
      }`,
  });
  const letLado = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { map: { value: texLetreiro }, uEdu: { value: cor.eduLado.clone() }, uMax: { value: cor.maxLado.clone() }, uOpac: { value: 0 }, uCanal: { value: new THREE.Vector2(1, 1) } },
    vertexShader: vertUv,
    fragmentShader: `
      uniform sampler2D map; uniform vec3 uEdu, uMax; uniform vec2 uCanal; uniform float uOpac; varying vec2 vUv;
      void main(){ vec4 t = texture2D(map, vUv); float dono = smoothstep(0.03, 0.22, dot(t.rg, uCanal) - dot(t.rg, vec2(1.0) - uCanal)); t.r *= uCanal.x; t.g *= uCanal.y; if (t.a * clamp((t.r + t.g) * 4.0, 0.0, 1.0) * dono < 0.35) discard; float peso = max(t.r + t.g, 0.001);
        vec3 c = (uEdu * t.r + uMax * t.g) / peso; gl_FragColor = vec4(c, uOpac);
        #include <colorspace_fragment>
      }`,
  });
  const geoLet = new THREE.PlaneGeometry(LET_LARG, LET_ALT);
  for (let i = 14; i >= 1; i--) { const m = new THREE.Mesh(geoLet, letLado); m.position.z = -i * 0.011; m.renderOrder = 6; letreiro.add(m); }
  const frente = new THREE.Mesh(geoLet, letFrente); frente.renderOrder = 7; letreiro.add(frente);
  letreiro.position.set(0, -2.12, 0.05);
  grupoCoruja.add(letreiro);

  // metades do letreiro final (mesmos materiais, canal próprio)
  function metade(canal) {
    const g = new THREE.Group();
    const lado = letLado.clone(); lado.uniforms = THREE.UniformsUtils.clone(letLado.uniforms); lado.uniforms.map.value = texLetreiro; lado.uniforms.uCanal.value.set(...canal);
    const fr = letFrente.clone(); fr.uniforms = THREE.UniformsUtils.clone(letFrente.uniforms); fr.uniforms.map.value = texLetreiro; fr.uniforms.uCanal.value.set(...canal);
    for (let i = 14; i >= 1; i--) { const m = new THREE.Mesh(geoLet, lado); m.position.z = -i * 0.011; m.renderOrder = 6; g.add(m); }
    const f = new THREE.Mesh(geoLet, fr); f.renderOrder = 7; g.add(f);
    g.userData = { fr, lado }; return g;
  }
  const finalEdu = metade([1, 0]), finalMax = metade([0, 1]);
  // corujinha do final (mesma coruja realista, sem letreiro)
  const corujinhaMat = corujaMat.clone();
  corujinhaMat.uniforms = THREE.UniformsUtils.clone(corujaMat.uniforms);
  for (const k of ['uLogo', 'uReal', 'uPisca', 'uFecha']) corujinhaMat.uniforms[k].value = corujaMat.uniforms[k].value;
  corujinhaMat.uniforms.uMorph.value = 1; corujinhaMat.uniforms.uLuz.value = 1; corujinhaMat.uniforms.uOpac.value = 0;
  const corujinha = new THREE.Mesh(new THREE.PlaneGeometry(CORUJA_LARG, CORUJA_ALT), corujinhaMat);
  corujinha.renderOrder = 9; corujinha.visible = false;
  cena.add(corujinha);
  // [voo-da-corujinha] vídeo da corujinha (carrega perto do fim da abertura)
  const vooMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uVideo: { value: null }, uOpac: { value: 0 }, uAlt: { value: VOO.alturaPacote } },
    vertexShader: vertUv,
    fragmentShader: `
      uniform sampler2D uVideo; uniform float uOpac, uAlt; varying vec2 vUv;
      vec3 linear(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
      void main(){
        float m = 1.5 / uAlt;
        vec2 uc = vec2(vUv.x, mix(0.5 + m, 1.0, vUv.y));   // metade de cima: cor
        vec2 ua = vec2(vUv.x, mix(0.0, 0.5 - m, vUv.y));   // metade de baixo: recorte
        float a = smoothstep(0.04, 0.96, texture2D(uVideo, ua).r);
        if (a < 0.004) discard;
        gl_FragColor = vec4(linear(texture2D(uVideo, uc).rgb), a * uOpac);
        #include <colorspace_fragment>
      }`,
  });
  // o corpo da coruja fica sempre do mesmo tamanho e no mesmo lugar (3,3 × 0,845 de altura, centro 0,523 do quadro,
  // como no primeiro vídeo), qualquer que seja a abertura das asas no vídeo
  const VOO_ALT = 3.3 * 0.845 / VOO.corpo;
  const geoVoo = new THREE.PlaneGeometry(VOO_ALT * VOO.aspecto, VOO_ALT);
  geoVoo.translate(0, (0.5 - 0.523) * 3.3 - (0.5 - VOO.centroY) * VOO_ALT, 0);
  const corujaVoo = new THREE.Mesh(geoVoo, vooMat);
  semReflexo.push(corujaVoo);
  corujaVoo.renderOrder = 9; corujaVoo.visible = false;
  cena.add(corujaVoo);
  let videoVoo = null, texVoo = null, voaSuave = 0, vooPronto = false, vooSaiu = true;
  function prepararVoo() {
    if (videoVoo) return;
    const v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.crossOrigin = 'anonymous';
    v.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none;';
    // 27/11: o vídeo vem inteiro para a memória (blob) antes de tocar: assim o navegador salta dentro dele em qualquer
    // servidor (o Cloudflare do www entrega o arquivo sem atender pedidos de trecho, e sem isso a coruja voltava ao quadro 0)
    const url = v.canPlayType('video/webm; codecs="vp9"') ? VOO.webm : VOO.mp4;
    document.body.appendChild(v);
    fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
      .then((b) => { v.src = URL.createObjectURL(b); v.load(); })
      .catch(() => { v.src = url; v.load(); });
    texVoo = new THREE.VideoTexture(v);
    texVoo.colorSpace = THREE.NoColorSpace; texVoo.minFilter = THREE.LinearFilter; texVoo.magFilter = THREE.LinearFilter; texVoo.generateMipmaps = false;
    v.addEventListener('seeked', () => { texVoo.needsUpdate = true; });
    vooMat.uniforms.uVideo.value = texVoo;
    videoVoo = v;
  }
  // leva o vídeo até o tempo pedido pela rolagem sem saltos: toca mais rápido ou mais devagar até alcançar
  function conduzirVideo(alvo, voando) {
    const v = videoVoo; if (!v || v.readyState < 2) return;
    const tocar = () => { if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } };
    if (voando) {
      // volta ao começo das batidas ANTES de tocar: se o vídeo chegasse ao fim, o play() recomeçaria do quadro 0 (a coruja
      // aparecia de asas fechadas, piscando, no meio do voo). Folga de 0,1 s para quadros lentos
      if (v.ended || v.currentTime >= VOO.repeteDe - 0.1) v.currentTime = VOO.repetePara;
      v.playbackRate = v.currentTime < VOO.asasFim ? 3 : 2.0; tocar();   // com as batidas já dobradas no vídeo: 6 no tempo de 3
      return;
    }
    const dif = alvo - v.currentTime;
    if (dif > 0.05) { v.playbackRate = Math.min(4, Math.max(0.5, dif * 3)); tocar(); }
    else if (dif < -0.3) { if (!v.paused) v.pause(); if (!v.seeking) v.currentTime = alvo; }
    else if (!v.paused) v.pause();
  }
  const letreiroFinal = new THREE.Group(); letreiroFinal.add(finalEdu, finalMax); letreiroFinal.scale.setScalar(1.25);
  cena.add(letreiroFinal);
  // o letreiro final e a corujinha reserva também são levantados na tela (subirNaTela): o espelho os jogaria
  // de cabeça para baixo na borda de baixo da água, longe das letras
  semReflexo.push(letreiroFinal, corujinha);

  const nevoas = [];
  function criarNevoa(larg, alt, x, y, z, peso, relativa = false, dz = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTempo: { value: 0 }, uCor: { value: cor.nevoa.clone() }, uDens: { value: 1 }, uSemente: { value: Math.random() * 20 } },
      vertexShader: vertUv,
      fragmentShader: `
        uniform float uTempo, uDens, uSemente; uniform vec3 uCor; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += n(p) * a; p = p * 2.07 + 3.1; a *= 0.5; } return v; }
        void main(){
          vec2 p = vUv * vec2(3.2, 1.3) + vec2(uTempo * 0.018 + uSemente, -uTempo * 0.005);
          float f = fbm(p) * 0.65 + fbm(p * 2.3 + 7.0) * 0.35;
          float forma = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.42, vUv.y) * smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
          float a = smoothstep(0.32, 0.82, f) * forma * uDens;
          gl_FragColor = vec4(uCor, clamp(a, 0.0, 0.9));
          #include <colorspace_fragment>
        }`,
    }));
    m.position.set(x, y, z); m.renderOrder = 8; m.userData = { peso, relativa, dz, z };
    cena.add(m); nevoas.push(m);
  }
  criarNevoa(24, 7.5, 0.6, 2.3, 2.6, 0.85);      // à frente da coruja: ela sai daqui
  criarNevoa(30, 8.5, -2.5, 1.9, 1.1, 0.7);
  criarNevoa(34, 7, 3.5, 1.4, -3.5, 0.6);
  criarNevoa(70, 16, 0, 3.5, 0, 0.32, true, 20); // camadas que andam com a câmera
  criarNevoa(110, 24, 0, 5, 0, 0.28, true, 46);

  const luz = new THREE.DirectionalLight(0xffffff, 2.2); luz.position.set(-2, 4, 6); cena.add(luz);
  cena.add(new THREE.AmbientLight(0xffffff, 0.6));

  // ---------- palavras e telas ao longo do caminho (sempre à frente) ----------
  const ZP = [-10, -20, -30];                    // palavras
  const ZT = TELAS.map((_, i) => -24 - 14 * i);  // telas
  const ZPORTAL = -24 - 14 * TELAS.length;
  let nome = null, palavras = [], telas = [], pronto3d = false;
  function montarTextos() {
    palavras = [];
    telas = TELAS.map((d, i) => {
      const g = new THREE.Group();
      const W = 6.0, H = W / (2200 / 1228);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: true,
        uniforms: { map: { value: tex(d.img) }, uAsp: { value: W / H }, uOpac: { value: 0 }, uBorda: { value: cor.borda.clone() }, uTempo: { value: 0 } },
        vertexShader: vertUv,
        fragmentShader: `
          uniform sampler2D map, uTit; uniform vec4 uTitRect; uniform float uAsp, uOpac, uTempo; uniform vec3 uBorda; varying vec2 vUv;
          float caixa(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
          void main(){
            vec2 p = (vUv - 0.5) * vec2(uAsp, 1.0);
            vec3 c = texture2D(map, vUv).rgb;
            vec2 tuv = (vUv - uTitRect.xy) / uTitRect.zw;
            float dentro = step(0.0, tuv.x) * step(tuv.x, 1.0) * step(0.0, tuv.y) * step(tuv.y, 1.0);
            vec4 tt = texture2D(uTit, clamp(tuv, 0.0, 1.0));
            c = mix(c, tt.rgb, tt.a * dentro);
            float lateral = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
            float vertical = smoothstep(0.0, 0.07, vUv.y) * smoothstep(1.0, 0.95, vUv.y);
            float a = lateral * vertical;
            gl_FragColor = vec4(c, uOpac * a * a * (3.0 - 2.0 * a));
            #include <colorspace_fragment>
          }`,
      });
      const quadro = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat); g.add(quadro);
      const titulo = criarTexto(d.titulo, 0.95, { entrelinha: 0.95, espaco: '0.1em' });
      titulo.visible = false;
      const tt = texturaTitulo(d.titulo); const tw = 0.5, th = (tw * W / tt.asp) / H;
      mat.uniforms.uTit = { value: tt.t }; mat.uniforms.uTitRect = { value: new THREE.Vector4(0.25, 0.07, tw, th) };
      g.userData = { quadro, titulo, mat, W, H, x0: 0 };
      g.position.set(g.userData.x0, H / 2 + 0.38, ZT[i]);
      cena.add(g); semReflexoSe.push(g); return g;
    });
    pronto3d = true;
  }

  // ---------- estado e interação ----------
  let progresso = 0, progressoSuave = 0, entrou = false, tEntrada = 0;
  const mouse = new THREE.Vector2(0, 0), mouseSuave = new THREE.Vector2(0, 0);
  const raio = new THREE.Raycaster(), planoAgua = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pontoAgua = new THREE.Vector3();
  let ultimaGota = null; const gotas = [];
  function aoMover(x, y, forte) {
    const rect = canvas.getBoundingClientRect();
    mouse.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    raio.setFromCamera(mouse, camera);
    if (raio.ray.intersectPlane(planoAgua, pontoAgua)) {
      const u = (pontoAgua.x - ripRect.x) / ripRect.z, v = (pontoAgua.z - ripRect.y) / ripRect.w;
      if (u > 0 && u < 1 && v > 0 && v < 1) {
        const dist = ultimaGota ? Math.hypot(u - ultimaGota.x, v - ultimaGota.y) : 0;
        const f = forte ? 0.12 : Math.min(0.06, 0.012 + dist * 2.2);
        if (forte || !ultimaGota || dist > 0.004) { gotas.push({ x: u, y: v, f }); ultimaGota = { x: u, y: v }; }
        api.aoOnda && (forte || dist > 0.02) && api.aoOnda(forte ? 1 : Math.min(1, dist * 20));
      }
    }
  }
  canvas.addEventListener('pointermove', (e) => aoMover(e.clientX, e.clientY, false), { passive: true });
  canvas.addEventListener('pointerdown', (e) => aoMover(e.clientX, e.clientY, true), { passive: true });

  let proximaPiscada = 2.5, piscando = null;
  // onde a coruja 3D começa: no lugar e no tamanho do logo plano do portão (sem pulo na troca)
  let inicioCoruja = { x: 0, y: 2.72, z: 5.6, s: 0.55 };
  // estrela e letreiro também nascem onde estavam a estrela e a marca do portão (posição e tamanho, no grupo da
  // coruja); depois seguem, com o voo, para o lugar de sempre
  const POS_ESTRELA = new THREE.Vector3(1.12, 1.22, 0.12), POS_LETREIRO = new THREE.Vector3(0, -2.12, 0.05);
  const LET_TINTA = 0.962;                        // fração da largura do letreiro.png ocupada pelas letras (centradas)
  let inicioEstrela = { pos: POS_ESTRELA.clone(), esc: 1, rot: 0 }, inicioLetreiro = { pos: POS_LETREIRO.clone(), esc: 1 };
  const raioLogo = new THREE.Raycaster(), dirCam = new THREE.Vector3(), finalCoruja = new THREE.Vector3(0, 2.72, 0.4);
  function casarComLogo(ret, extras = {}) {
    if (!ret || !ret.height) return;
    const r = canvas.getBoundingClientRect();
    camera.updateMatrixWorld();
    camera.getWorldDirection(dirCam);
    const prof = finalCoruja.clone().sub(camera.position).dot(dirCam);
    // ponto do mundo, na profundidade da coruja, que aparece no pixel (x, y) da janela
    const noMundo = (x, y) => {
      raioLogo.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
      return raioLogo.ray.at(prof / raioLogo.ray.direction.dot(dirCam), new THREE.Vector3());
    };
    const pxMundo = 2 * prof * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.zoom / r.height;
    const pto = noMundo(ret.left + ret.width / 2, ret.top + ret.height / 2);
    const s = ret.height * pxMundo / CORUJA_ALT;
    inicioCoruja = { x: pto.x, y: pto.y, z: pto.z, s };
    const { estrela: e, marca: m } = extras;
    inicioEstrela = { pos: POS_ESTRELA.clone(), esc: 1, rot: 0 };
    if (e && e.pontas) {
      estrelaGeo.computeBoundingBox();
      const pontas3d = (estrelaGeo.boundingBox.max.x - estrelaGeo.boundingBox.min.x) * estrela.scale.x;
      inicioEstrela = { pos: noMundo(e.cx, e.cy).sub(pto).divideScalar(s), esc: (e.pontas * pxMundo / s) / pontas3d, rot: -(e.ang || 0) };
    }
    inicioLetreiro = { pos: POS_LETREIRO.clone(), esc: 1 };
    if (m && m.w) inicioLetreiro = { pos: noMundo(m.cx, m.cy).sub(pto).divideScalar(s), esc: (m.w * pxMundo / s) / (LET_LARG * LET_TINTA) };
  }
  const agendarPiscada = (t) => { proximaPiscada = t + 2.8 + Math.random() * 3.6; };

  let largura = 2, altura = 2, desloc = null, escalaEstreita = 1;
  function redimensionar() {
    const w = Math.max(2, canvas.clientWidth), h = Math.max(2, canvas.clientHeight); largura = w; altura = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w / h < 0.8 ? 54 : 38; camera.updateProjectionMatrix();
    agua.getRenderTarget().setSize(Math.max(2, Math.round(w * dpr * 0.6)), Math.max(2, Math.round(h * dpr * 0.6)));
  }
  window.addEventListener('resize', redimensionar);

  // ---------- trajeto: só para a frente ----------
  const suave = (t) => t * t * (3 - 2 * t);
  const cl = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
  const fatia = (FASES.telasFim - FASES.telasIni) / TELAS.length;
  function zCamera(p) {
    if (p < FASES.intro) return lerp(10.8, 9.4, suave(p / FASES.intro));
    if (p < FASES.telasIni) return lerp(9.4, ZT[0] + 15, suave((p - FASES.intro) / (FASES.telasIni - FASES.intro)));
    if (p < FASES.telasFim) {
      const i = Math.min(TELAS.length - 1, Math.floor((p - FASES.telasIni) / fatia)); const u = (p - FASES.telasIni - i * fatia) / fatia;
      return u < 0.72 ? ZT[i] + lerp(15, 6.4, suave(u / 0.72)) : ZT[i] + lerp(6.4, 1, suave((u - 0.72) / 0.28));
    }
    return lerp(ZT[TELAS.length - 1] + 1, ZPORTAL + 5.2, suave(cl((p - FASES.telasFim) / 0.07, 0, 1)));
  }
  const alvo = new THREE.Vector3(), OLHAR = new THREE.Vector3(0, 0.12, -10);   // direção fixa do olhar (a do portão)

  function animar() {
    const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
    const k = 1 - Math.pow(0.02, dt);
    for (const c in corAlvo) { if (nums.includes(c)) cor[c] += (corAlvo[c] - cor[c]) * k; else cor[c].lerp(corAlvo[c], k); }

    progressoSuave += (progresso - progressoSuave) * (1 - Math.pow(0.0008, dt));
    const p = progressoSuave;
    mouseSuave.lerp(mouse, 1 - Math.pow(0.03, dt));
    const zc = zCamera(p);
    const naTela = ss(p, FASES.telasIni - 0.05, FASES.telasIni + 0.01);
    // 27/11 (Manfred): o fundo fica sempre com o enquadramento do portão; ao rolar só muda a tonalidade.
    // A câmera só anda (para a frente e, de leve, com o mouse), sem girar nem mudar o recorte da tela; a paisagem
    // anda junto, à mesma distância: fica parada na tela, sem se deslocar, aproximar ou deformar
    camera.position.set(mouseSuave.x * 0.1, 2.0 + mouseSuave.y * 0.04 + naTela * 0.15, zc);
    camera.lookAt(alvo.copy(camera.position).add(OLHAR));
    const larga = camera.aspect >= 1.15; escalaEstreita = THREE.MathUtils.clamp(camera.aspect / 1.5, 0.42, 1);
    const deslocBase = larga ? 0.05 : -0.16;
    let alvoDesloc = deslocBase;
    if (p > FASES.telasIni - 0.03 && p < FASES.telasFim + 0.02) alvoDesloc += larga ? 0.07 : 0.12;
    desloc = desloc === null ? alvoDesloc : desloc + (alvoDesloc - desloc) * k;
    camera.setViewOffset(largura, altura, 0, altura * deslocBase, largura, altura);
    // a subida das telas na tela (antes feita movendo o recorte da câmera inteira) agora é feita nos próprios objetos
    const tanMeia = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const subirNaTela = (d) => (desloc - deslocBase) * 2 * Math.max(d, 0) * tanMeia;

    paisagem.position.set(camera.position.x, camera.position.y - 2.0 + PAIS_ALT * (0.5 - PAISAGEM.horizonte), zc - PAIS_DIST);
    const pu = paisMat.uniforms;
    pu.uOpac.value += ((paisagemPronta ? 1 : 0) - pu.uOpac.value) * k;
    // luz do dia pela rolagem: hora azul → nascer do sol → dia de sol (dissolução entre as fotos)
    const mixS = ss(p, SOL.nascerIni, SOL.nascerFim), mixD = ss(p, SOL.diaIni, SOL.diaFim);
    pu.uMixS.value = mixS; pu.uMixD.value = mixD; pu.uTempo.value = t;
    pu.uNevoa.value = 0.34 * (1 - ss(p, 0.08, 0.26)); pu.uAzul.value = ss(p, 0.62, 1.0);
    // 27/11 (Manfred): quando o letreiro final surge, as nuvens se desfazem devagar e o céu fica todo azul
    pu.uLimpo.value = ss(p, 0.85, 0.935);
    misturar(tmpCor.nevoa, nevoaFase, mixS, mixD); pu.uNevoaCor.value.copy(tmpCor.nevoa);
    if (amostras[0] && amostras[1] && amostras[2]) {
      for (const c of ['topo', 'meio', 'horiz']) misturar(tmpCor[c], amostras.map((a) => a[c]), mixS, mixD);
      misturar(tmpCor.bruma, amostras.map((a) => a.agua), mixS, mixD);
    } else { tmpCor.topo.copy(cor.ceuTopo); tmpCor.meio.copy(cor.ceuMeio); tmpCor.horiz.copy(cor.horizonte); tmpCor.bruma.copy(cor.bruma); }
    misturar(tmpCor.fundo, aguaFundoFase, mixS, mixD); misturar(tmpCor.raso, aguaRasoFase, mixS, mixD);
    // reflexo do sol na água: forte no nascer, discreto antes dele e com o sol já alto
    tmpCor.sol.copy(cor.sol).multiplyScalar(0.18 + 0.82 * mixS * (1 - 0.65 * mixD));
    ceuMat.uniforms.uEstrelas.value = 0; ceuMat.uniforms.uTempo.value = t;

    // entrada: o logo sai da tela e vira a coruja realista
    // a coruja, a estrela e o letreiro 3D ficam por baixo do logo, da estrela e da marca do portão, no mesmo lugar e
    // tamanho; entram depressa (0,2 s) e o portão, por cima, se dissolve sobre eles: troca sem pulo e sem piscar
    let voo = 1, aparece = 0, marcaEntra = 1;
    if (entrou) {
      const e = cl((t - tEntrada - 0.25) / 3.0, 0, 1);
      corujaMat.uniforms.uMorph.value = suave(cl((e - 0.1) / 0.72, 0, 1));
      voo = suave(e); aparece = 1 - Math.pow(1 - cl((t - tEntrada) / 0.2, 0, 1), 3); marcaEntra = aparece;
      grupoEstrela.rotation.y = (1 - voo) * Math.PI * 2;
    }
    const ini = inicioCoruja;
    const bob = reduzir ? 0 : Math.sin(t * 1.15) * 0.07 * voo;
    const sobe = ss(p, 0.07, 0.16);
    const zBase = Math.min(lerp(ini.z, 0.4, voo), zc - 9.6 + (1 - voo) * 50);
    grupoCoruja.scale.setScalar(lerp(ini.s, 1, voo));
    grupoCoruja.position.set(lerp(ini.x, 0, voo), lerp(ini.y, 2.72, voo) + bob + Math.pow(sobe, 1.6) * 4.6, lerp(zBase, zc - 2.2, Math.pow(sobe, 1.3)));
    corujaMat.uniforms.uOpac.value = (1 - ss(p, 0.15, 0.175)) * aparece;
    estrela.material.opacity = corujaMat.uniforms.uOpac.value;
    corujaMat.uniforms.uLuz.value = ss(p, 0.0, 0.11);
    grupoCoruja.visible = entrou && p < 0.21;
    coruja.rotation.y = mouseSuave.x * 0.16; coruja.rotation.x = -mouseSuave.y * 0.06;
    // estrela: nasce de frente, no lugar e no tamanho da estrela do portão, e só então começa a girar
    grupoEstrela.position.lerpVectors(inicioEstrela.pos, POS_ESTRELA, voo);
    grupoEstrela.scale.setScalar(lerp(inicioEstrela.esc, 1, voo));
    grupoEstrela.rotation.z = lerp(inicioEstrela.rot, Math.sin(t * 0.6) * 0.18, voo); estrela.rotation.y = (entrou ? t - tEntrada : t) * 0.8;
    const lu = letFrente.uniforms;
    lu.uOpac.value = marcaEntra * (1 - ss(p, 0.15, 0.175)); letLado.uniforms.uOpac.value = lu.uOpac.value;
    lu.uTempo.value = t; lu.uMouse.value.copy(mouseSuave);
    lu.uEduA.value.copy(letNoite.eduA); lu.uEduB.value.copy(letNoite.eduB); lu.uMaxA.value.copy(letNoite.maxA); lu.uMaxB.value.copy(letNoite.maxB);
    letLado.uniforms.uEdu.value.copy(letNoite.eduLado); letLado.uniforms.uMax.value.copy(letNoite.maxLado);
    letreiro.rotation.z = Math.sin(t * 0.9) * 0.02 + sobe * Math.sin(t * 3.2) * 0.05;
    letreiro.rotation.x = 0.25 * sobe - mouseSuave.y * 0.08; letreiro.rotation.y = mouseSuave.x * 0.18;
    letreiro.position.lerpVectors(inicioLetreiro.pos, POS_LETREIRO, voo); letreiro.position.y -= sobe * 0.35;
    letreiro.scale.setScalar(lerp(inicioLetreiro.esc, 1, voo));
    const pulso = 0.9 + Math.sin(t * 2.6) * 0.18; estrelaHalo.scale.setScalar(0.95 * pulso); estrelaHalo.material.opacity = (0.22 + cor.estrelas * 0.35) * (0.8 + Math.sin(t * 2.6) * 0.2) * corujaMat.uniforms.uOpac.value;

    if ((entrou && corujaMat.uniforms.uMorph.value > 0.98) || corujinha.visible) {
      if (!piscando && t > proximaPiscada) piscando = { ini: t, tipo: Math.random() < 0.34 ? 'pisca' : 'fecha' };
      if (piscando) {
        const d = t - piscando.ini, dur = piscando.tipo === 'pisca' ? 0.75 : 0.2;
        const v = d < dur * 0.25 ? d / (dur * 0.25) : d < dur * 0.75 ? 1 : 1 - (d - dur * 0.75) / (dur * 0.25);
        corujaMat.uniforms.uPiscada.value = piscando.tipo === 'pisca' ? Math.max(0, v) : 0;
        corujaMat.uniforms.uFechado.value = piscando.tipo === 'fecha' ? Math.max(0, v) : 0;
        if (d > dur) { piscando = null; corujaMat.uniforms.uPiscada.value = 0; corujaMat.uniforms.uFechado.value = 0; agendarPiscada(t); }
      }
    }
    const olhos = 1 - corujaMat.uniforms.uFechado.value;
    faiscas.forEach((s, i) => {
      const f = 0.5 + 0.5 * Math.sin(t * 2.2 + s.userData.fase);
      s.material.opacity = (0.35 + f * 0.65) * corujaMat.uniforms.uMorph.value * (i === 1 ? 1 - corujaMat.uniforms.uPiscada.value : 1) * olhos * corujaMat.uniforms.uOpac.value;
      s.scale.setScalar(0.1 + f * 0.09); s.material.rotation = t * 0.6 + i;
    });

    for (const m of materiaisMetal) { const u = m.uniforms; u.uTempo.value = t; u.uA.value.copy(cor.metalA); u.uB.value.copy(cor.metalB); u.uC.value.copy(cor.metalC); u.uD.value.copy(cor.metalD); }
    if (pronto3d) {
      palavras.forEach((w) => {
        const d = zc - w.position.z;                           // distância à frente da câmera
        w.material.uniforms.uOpac.value = ss(-d, -62, -30) * ss(d, 2.4, 7) * ss(p, 0.13, 0.2);
        w.material.uniforms.uNevoa.value = ss(d, 14, 60) * 0.85;
        w.material.uniforms.uBruma.value.copy(cor.bruma);
      });
      telas.forEach((g, i) => {
        const d = zc - ZT[i];
        const vis = ss(-d, -26, -13.5) * ss(d, 3.4, 5.6);
        const { mat, titulo } = g.userData; g.scale.setScalar(escalaEstreita);
        g.position.y = g.userData.H / 2 + 0.38 + subirNaTela(d); g.userData.levantada = subirNaTela(d) > 0.02;
        mat.uniforms.uOpac.value = vis;
        titulo.material.uniforms.uOpac.value = vis * ss(-d, -30, -18);
        titulo.material.uniforms.uNevoa.value = ss(d, 12, 45) * 0.8; titulo.material.uniforms.uBruma.value.copy(cor.bruma);
        g.visible = vis > 0.002;
      });
    }
    // letreiro final: nasce do ponto de fuga, chega perto e se abre ao meio
    {
      const ZF = ZPORTAL; const d = zc - ZF;
      const vis = ss(-d, -60, -22) * ss(p, 0.86, 0.9);
      const abre = ss(p, 0.905, 0.945);
      letreiroFinal.position.set(0, 2.25 + subirNaTela(d), ZF); letreiroFinal.scale.setScalar(1.25 * escalaEstreita);
      // as metades deslizam para os lados, de frente (sem girar: as camadas laterais não aparecem de quina)
      finalEdu.position.set(-abre * 1.1, 0, 0); finalEdu.rotation.y = 0;
      finalMax.position.set(abre * 1.1, 0, 0); finalMax.rotation.y = 0;
      for (const h of [finalEdu, finalMax]) {
        const { fr, lado } = h.userData; const u = fr.uniforms;
        u.uOpac.value = vis * (1 - ss(p, 0.978, 0.993)); lado.uniforms.uOpac.value = u.uOpac.value;
        u.uTempo.value = t; u.uMouse.value.copy(mouseSuave);
        u.uEduA.value.copy(letDia.eduA); u.uEduB.value.copy(letDia.eduB); u.uMaxA.value.copy(letDia.maxA); u.uMaxB.value.copy(letDia.maxB);
        lado.uniforms.uEdu.value.copy(letDia.eduLado); lado.uniforms.uMax.value.copy(letDia.maxLado);
      }
      letreiroFinal.visible = vis > 0.003;
      // [voo-da-corujinha] a corujinha vem do ponto de fuga até a fresta, pisca um olho, abre as asas e voa por cima,
      // em direção a quem assiste. Com o vídeo pronto, ele substitui a corujinha antiga (que fica como reserva).
      if (p > 0.55) prepararVoo();
      if (videoVoo && videoVoo.readyState >= 2) vooPronto = true;   // pronto uma vez, o vídeo segue no comando
      const comVideo = vooPronto;
      if (comVideo) {
        const chega = ss(p, 0.9, 0.936), pisca = ss(p, 0.936, 0.95), asas = ss(p, 0.95, 0.966);
        // 27/11 (Manfred, vídeo): "câmera lenta", saindo por cima "com o bater das asas", "não é suave, é um solavanco":
        // o voo, uma vez pedido pela rolagem com as asas abertas, segue sozinho até sair por cima, numa subida contínua
        // (cerca de 3,6 s); pequenas voltas da roda do mouse não o puxam para baixo (só volta se a pessoa rolar de volta
        // para antes das asas)
        const asasAbertas = videoVoo.currentTime >= VOO.asasFim - 0.15;
        if (p < 0.95) voaSuave = Math.max(0, voaSuave - dt / 0.8);
        else if (asasAbertas && (p >= 0.966 || voaSuave > 0)) voaSuave = Math.min(1, voaSuave + dt / 3.6);
        const voa = ss(voaSuave, 0, 1);
        const zz = lerp(lerp(lerp(ZF - 30, ZF - 6, Math.pow(chega, 0.75)), ZF - 5.2, pisca), ZF - 3, asas);
        const zVoo = lerp(zz, zc - 2.5, Math.pow(voa, 1.4));
        const yVoo = 2.25 + asas * 0.2 + Math.pow(voa, 1.2) * 4.2 + (reduzir ? 0 : Math.sin(t * 2.1) * 0.05 * (1 - voa));
        corujaVoo.position.set(Math.sin(t * 1.3) * 0.06 * (1 - voa), yVoo + subirNaTela(zc - zVoo), zVoo);
        corujaVoo.scale.setScalar(0.78 * escalaEstreita);
        corujaVoo.rotation.x = -0.12 * voa; corujaVoo.rotation.z = reduzir ? 0 : Math.sin(t * 1.6) * 0.03;
        corujaVoo.renderOrder = zVoo < ZF + 0.05 ? 5 : 9;      // atrás das letras até passar pela fresta
        vooMat.uniforms.uOpac.value = ss(p, 0.905, 0.918) * (1 - ss(voaSuave, 0.9, 1));
        corujaVoo.visible = vooMat.uniforms.uOpac.value > 0.003;
        const alvo = p < 0.936 ? VOO.parado : p < 0.95 ? lerp(VOO.parado, VOO.piscadaFim, pisca) : lerp(VOO.piscadaFim, VOO.asasFim, asas);
        conduzirVideo(alvo, p >= 0.966 || voaSuave > 0.001);
        corujinha.visible = false;
      } else corujaVoo.visible = false;
      // 27/11 (Manfred): a barra só entra depois que a corujinha sai por cima
      const saiu = !comVideo || voaSuave > 0.9 || p < 0.95;
      if (saiu !== vooSaiu) { vooSaiu = saiu; api.aoVoo && api.aoVoo(saiu); }
      const u = cl((p - 0.9) / 0.085, 0, 1);
      const cu = corujinhaMat.uniforms;
      cu.uOpac.value = comVideo ? 0 : ss(u, 0.04, 0.2) * (1 - ss(u, 0.96, 1));
      corujinha.visible = cu.uOpac.value > 0.003;
      if (corujinha.visible) {
        const zz = lerp(ZF - 30, ZF + 3.4, Math.pow(u, 0.8));
        const subir = Math.pow(ss(u, 0.5, 1), 1.5);
        corujinha.position.set(Math.sin(t * 1.3) * 0.08 * (1 - u), 2.25 + subir * 2.8 + Math.sin(t * 2.2) * 0.05 + subirNaTela(zc - zz), zz);
        corujinha.scale.setScalar(0.9 * escalaEstreita);
        corujinha.renderOrder = zz < ZF + 0.05 ? 5 : 9;   // atrás das letras até passar pela fresta
        corujinha.rotation.z = Math.sin(t * 1.7) * 0.06; corujinha.rotation.x = -0.25 * subir;
        cu.uPiscada.value = corujaMat.uniforms.uPiscada.value; cu.uFechado.value = corujaMat.uniforms.uFechado.value;
      }
    }
    // névoa: a coruja sai dela; limpa com a rolagem e volta no fim, na passagem para a página
    const dens = 0.66 * (1 - ss(p, 0.0, 0.11)) + 0.04 * (1 - ss(p, 0.5, 0.8));
    nevoas.forEach((n) => {
      const u = n.material.uniforms; u.uTempo.value = t; u.uCor.value.copy(tmpCor.nevoa); u.uDens.value = dens * n.userData.peso;
      n.position.z = n.userData.relativa ? zc - n.userData.dz : n.userData.z;
      n.visible = u.uDens.value > 0.01;
    });

    // ondas: a região simulada acompanha a câmera, com as ondas presas ao mundo
    ripRect.x = camera.position.x - 14; ripRect.y = zc - 36;
    simMat.uniforms.uDesloc.value.set((ripRect.x - ripAnt.x) / ripRect.z, (ripRect.y - ripAnt.y) / ripRect.w);
    ripAnt.set(ripRect.x, ripRect.y);
    if (!reduzir) {
      for (let s = 0; s < 2; s++) {
        const gt = gotas.shift();
        if (gt) simMat.uniforms.uGota.value.set(gt.x, gt.y, 0.012, gt.f); else simMat.uniforms.uGota.value.set(-9, -9, 0.01, 0);
        simMat.uniforms.uPrev.value = rtA.texture;
        renderer.setRenderTarget(rtB); renderer.render(simCena, simCam);
        const tmp = rtA; rtA = rtB; rtB = tmp;
        if (s === 0) simMat.uniforms.uDesloc.value.set(0, 0);
      }
      if (gotas.length > 6) gotas.splice(0, gotas.length - 6);
      if (Math.random() < dt * 0.5) gotas.push({ x: 0.25 + Math.random() * 0.5, y: 0.45 + Math.random() * 0.35, f: 0.01 });
    }
    renderer.setRenderTarget(null);
    aguaU.uOnda.value = rtA.texture; aguaU.uTempo.value = t; aguaU.uCam.value.copy(camera.position);
    // 27/11: o Reflector copia os uniforms na montagem; sem isto a água mostrava as ondas só na área inicial (o começo da
    // abertura) e, com a câmera mais à frente, o mouse mexia a simulação sem nada aparecer
    aguaU.uOndaRect.value.copy(ripRect);
    aguaU.uFundo.value.copy(tmpCor.fundo); aguaU.uRaso.value.copy(tmpCor.raso); aguaU.uBruma.value.copy(tmpCor.bruma); aguaU.uSol.value.copy(tmpCor.sol);
    ceuMat.uniforms.uTopo.value.copy(tmpCor.topo); ceuMat.uniforms.uMeio.value.copy(tmpCor.meio); ceuMat.uniforms.uHoriz.value.copy(tmpCor.horiz); ceuMat.uniforms.uBrilho.value.copy(cor.brilho).multiplyScalar(mixS * (1 - mixD));
    ceu.position.copy(camera.position);
    renderer.setClearColor(tmpCor.horiz);
    renderer.render(cena, camera);
  }

  let ativo = true, rodando = false;
  const depura = (window.__abertura = { renderer, cena, camera, quadros: 0, erro: null, saltar: (v) => { progresso = v; progressoSuave = v; } });
  function laco() {
    if (!ativo) { rodando = false; return; }
    rodando = true;
    try { animar(); depura.quadros++; } catch (e) { depura.erro = String((e && e.stack) || e); console.error('[abertura]', e); }
    requestAnimationFrame(laco);
  }

  const api = {
    async iniciar() {
      try { await document.fonts.load(`600 120px ${FONTE_3D}`); } catch (e) { /* segue com a fonte reserva */ }
      try { montarTextos(); } catch (e) { depura.erro = 'montarTextos: ' + String((e && e.stack) || e); console.error('[abertura]', e); }
      redimensionar(); laco();
    },
    entrar(retLogo, extras) { casarComLogo(retLogo, extras); entrou = true; tEntrada = relogio.elapsedTime; agendarPiscada(relogio.elapsedTime + 3.6); },
    sair() {
      entrou = false; piscando = null; progresso = 0; progressoSuave = 0;
      const u = corujaMat.uniforms; u.uMorph.value = 0; u.uPiscada.value = 0; u.uFechado.value = 0;
    },
    definirProgresso(p) { progresso = pInterno(p); },
    definirTema(nome) { definirPaleta(nome, false); },
    pausar(v) { ativo = !v; if (v && videoVoo && !videoVoo.paused) videoVoo.pause(); if (ativo && !rodando) { relogio.getDelta(); laco(); } },
    piscar() { if (!piscando) piscando = { ini: relogio.elapsedTime, tipo: 'pisca' }; },
    aoOnda: null,
    aoVoo: null,
  };
  return api;
}

function gerarNormaisAgua(N) {
  const alt = new Float32Array(N * N), ondas = [];
  for (let i = 0; i < 46; i++) {
    let kx = Math.round((Math.random() * 2 - 1) * 14), ky = Math.round((Math.random() * 2 - 1) * 14);
    if (kx === 0 && ky === 0) kx = 1;
    ondas.push([kx, ky, Math.pow(Math.hypot(kx, ky), -1.25) * (0.6 + Math.random() * 0.8), Math.random() * Math.PI * 2]);
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let h = 0; for (const [kx, ky, a, f] of ondas) h += a * Math.sin(2 * Math.PI * (kx * x + ky * y) / N + f); alt[y * N + x] = h; }
  const dados = new Uint8Array(N * N * 4), s = 2.6;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const hx = alt[y * N + ((x + 1) % N)] - alt[y * N + ((x - 1 + N) % N)], hy = alt[((y + 1) % N) * N + x] - alt[((y - 1 + N) % N) * N + x];
    let nx = -hx * s, ny = -hy * s, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * N + x) * 4; dados[i] = (nx * 0.5 + 0.5) * 255; dados[i + 1] = (ny * 0.5 + 0.5) * 255; dados[i + 2] = (nz * 0.5 + 0.5) * 255; dados[i + 3] = 255;
  }
  const t = new THREE.DataTexture(dados, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// placa do título dentro da imagem: azul vivo com leve degradê, só o nome do portal
function texturaTitulo(linhas) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const px = 112, padX = 66, padY = 44;
  const titulo = linhas.join(' ');
  const fonte = `800 ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
  g.font = fonte;
  c.width = Math.ceil(g.measureText(titulo).width + padX * 2); c.height = Math.ceil(padY * 2 + px * 0.74);
  const r = 30;
  const forma = () => { g.beginPath(); g.roundRect(0, 0, c.width, c.height, r); };
  const fundo = g.createLinearGradient(0, 0, c.width, c.height);
  fundo.addColorStop(0, '#0352E8'); fundo.addColorStop(0.55, '#0A6CFF'); fundo.addColorStop(1, '#1B8CFF');
  g.fillStyle = fundo; forma(); g.fill();
  const luz = g.createLinearGradient(0, 0, 0, c.height);
  luz.addColorStop(0, 'rgba(255,255,255,0.20)'); luz.addColorStop(0.48, 'rgba(255,255,255,0.05)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = luz; forma(); g.fill();
  g.strokeStyle = 'rgba(200,230,255,0.75)'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(1.25, 1.25, c.width - 2.5, c.height - 2.5, r - 1); g.stroke();
  g.fillStyle = '#FFFFFF'; g.font = fonte; g.textBaseline = 'alphabetic';
  g.fillText(titulo, padX, c.height / 2 + px * 0.36);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.minFilter = THREE.LinearMipmapLinearFilter;
  return { t, asp: c.width / c.height };
}

function texturaFaisca() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,240,200,.65)'); r.addColorStop(1, 'rgba(255,220,140,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.9)';
  g.beginPath(); g.moveTo(64, 4); g.quadraticCurveTo(70, 58, 124, 64); g.quadraticCurveTo(70, 70, 64, 124); g.quadraticCurveTo(58, 70, 4, 64); g.quadraticCurveTo(58, 58, 64, 4); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
