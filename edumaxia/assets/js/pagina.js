// EduMaxia · orquestra a landing: tema, entrada, rolagem, abertura 3D, som e infográficos animados.
import { criarAbertura, TELAS, FASES } from './abertura.js?v=20261127s8';
import { SomAmbiente } from './som.js?v=20261127s3';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement;
const reduzir = (function () { try { return localStorage.getItem('edumaxia-movimento') === 'reduzido'; } catch (e) { return false; } })();
if (reduzir) raiz.classList.add('movimento-reduzido');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const som = new SomAmbiente();
try { history.scrollRestoration = 'manual'; } catch (e) { /* navegador antigo */ }
scrollTo(0, 0);
const temGsap = typeof window.gsap !== 'undefined';
if (temGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

/* ---------------- tema ---------------- */
let abertura = null;
function aplicarTema(t) {
  raiz.dataset.tema = t;
  try { localStorage.setItem('edumaxia-tema', t); } catch (e) { /* sem armazenamento */ }
  $('#tema-txt').textContent = t === 'escuro' ? 'Escuro' : 'Claro';
  $('meta[name="theme-color"]').content = t === 'escuro' ? '#030923' : '#F5F8FE';
  abertura && abertura.definirTema(t);
}
$('#btn-tema').addEventListener('click', () => { aplicarTema(raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro'); som.sino(0.35, raiz.dataset.tema === 'escuro' ? 76 : 84); });
aplicarTema(raiz.dataset.tema === 'escuro' ? 'escuro' : 'claro');

/* ---------------- rolagem suave ---------------- */
let lenis = null;
if (window.Lenis && !reduzir) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  if (temGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  lenis.stop();
  lenis.scrollTo(0, { immediate: true, force: true });
  addEventListener('load', () => lenis.scrollTo(0, { immediate: true, force: true }));
  window.__lenis = lenis;
}
const irPara = (alvo) => { const el = typeof alvo === 'string' ? $(alvo) : alvo; if (!el) return; lenis ? requestAnimationFrame(() => lenis.scrollTo(el, { duration: 1.6, force: true })) :   /* 27/11: depois de o menu fechar (fechar reinicia a rolagem e cancelava o deslocamento) */ el.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth' }); };
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const h = a.getAttribute('href'); if (h.length > 1 && $(h)) { e.preventDefault(); irPara(h); } }));

/* ---------------- abertura 3D ---------------- */
const portao = $('#portao');
let carregou = false, querEntrar = false, somPedido = false;
function liberarEntrada() {
  if (carregou) return; carregou = true;
  $('#carga-barra').style.setProperty('--carga', 1);
  portao.classList.add('pronto');
  if (querEntrar) entrar();
}
/* entrada: céu natural antes do amanhecer (foto); por cima, poucas estrelas que cintilam e, às vezes, uma cadente */
let reacenderCeu = () => {};
(function ceuPortao() {
  const cv = $('#portao-ceu'); if (!cv) return; const g = cv.getContext('2d');
  let w, h, est = [], cad = [], rodando = false;
  const ajustar = () => { w = cv.width = innerWidth * Math.min(2, devicePixelRatio || 1); h = cv.height = innerHeight * Math.min(2, devicePixelRatio || 1); };
  ajustar(); addEventListener('resize', ajustar);
  for (let i = 0; i < 70; i++) est.push({ x: Math.random(), y: Math.pow(Math.random(), 1.6) * 0.42, r: Math.random() * 0.8 + 0.25, f: Math.random() * 6.3, v: 0.4 + Math.random() * 1.6 });
  reacenderCeu = () => { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };
  function quadro(t) {
    if (portao.classList.contains('saiu')) { rodando = false; return; }
    requestAnimationFrame(quadro);
    g.clearRect(0, 0, w, h); const k = w / innerWidth;
    for (const e of est) { const a = (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * 0.001 * e.v + e.f))) * (1 - e.y * 1.6); g.fillStyle = `rgba(226,236,255,${a * 0.7})`; g.beginPath(); g.arc(e.x * w, e.y * h, e.r * k, 0, 6.283); g.fill(); }
    if (!reduzir && Math.random() < 0.0035) cad.push({ x: Math.random() * w * 0.8 + w * 0.1, y: Math.random() * h * 0.22, vx: -(4 + Math.random() * 5) * k, vy: (2 + Math.random() * 2) * k, vida: 1 });
    cad = cad.filter((c) => c.vida > 0);
    for (const c of cad) {
      const gr = g.createLinearGradient(c.x, c.y, c.x - c.vx * 14, c.y - c.vy * 14); gr.addColorStop(0, `rgba(255,255,255,${c.vida})`); gr.addColorStop(1, 'rgba(127,211,255,0)');
      g.strokeStyle = gr; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x - c.vx * 14, c.y - c.vy * 14); g.stroke();
      c.x += c.vx; c.y += c.vy; c.vida -= 0.018;
    }
  }
  reacenderCeu();
  setTimeout(() => $('.portao-coruja').classList.add('mostra'), 250);
})();
abertura = criarAbertura($('#cena3d'), {
  aoProgresso: (f) => { $('#carga-barra').style.setProperty('--carga', f); },
  aoCarregar: () => setTimeout(liberarEntrada, 250),
});
if (abertura) { abertura.iniciar(); abertura.definirTema(raiz.dataset.tema); abertura.aoOnda = (f) => som.gota(0.3 + f * 0.7); abertura.aoVoo = (saiu) => { corujaSaiu = saiu; atualizarAbertura(); }; }
setTimeout(liberarEntrada, 7000);

let tTroca = 0, desceu = false;
const noPortao = () => !portao.classList.contains('saiu');
const rolagemAtual = () => (lenis ? lenis.scroll : scrollY);
function entrar() {
  if (!noPortao() || performance.now() - tTroca < 700) return;
  if (!carregou) { querEntrar = true; return; }
  tTroca = performance.now(); desceu = false;
  // a coruja 3D nasce exatamente onde está o logo plano; o escuro do portão se abre sobre a mesma cena
  const logo = $('.portao-coruja img');
  abertura && abertura.entrar(logo ? logo.getBoundingClientRect() : null, { estrela: medirEstrela(), marca: medirMarca() });
  portao.classList.add('saiu');
  document.body.classList.remove('travado');
  lenis && lenis.start();
}
// estrela do portão: centro, distância entre as pontas (o desenho vai de 2 a 98 no viewBox de 100) e giro do cintilar
function medirEstrela() {
  const el = $('.portao-estrela'); if (!el) return null;
  const b = el.getBoundingClientRect(); const cs = getComputedStyle(el);
  const m = new DOMMatrixReadOnly(cs.transform && cs.transform !== 'none' ? cs.transform : undefined);
  return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, pontas: (parseFloat(cs.width) || b.width) * 0.96 * Math.hypot(m.a, m.b), ang: Math.atan2(m.b, m.a) };
}
// marca do portão ("EduMaxia"): retângulo das letras (tinta), não da caixa de texto
function medirMarca() {
  const el = $('.portao-marca'); if (!el) return null;
  const b = el.getBoundingClientRect(); const cs = getComputedStyle(el);
  try {
    const g = document.createElement('canvas').getContext('2d');
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing;
    const m = g.measureText(el.textContent); const lh = parseFloat(cs.lineHeight) || b.height;
    const base = b.top + (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    const x0 = b.left - m.actualBoundingBoxLeft, x1 = b.left + m.actualBoundingBoxRight;
    if (!(x1 > x0) || !isFinite(base)) throw new Error('sem métrica');
    return { cx: (x0 + x1) / 2, cy: base - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, w: x1 - x0 };
  } catch (e) { return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, w: b.width }; }
}
// de volta ao topo da abertura: o site volta para o portão (céu escuro com o logo), como na primeira visita
function voltarAoPortao() {
  if (noPortao() || performance.now() - tTroca < 1200 || menu.classList.contains('aberto')) return;
  tTroca = performance.now(); desceu = false;
  lenis ? lenis.scrollTo(0, { immediate: true }) : scrollTo(0, 0);
  lenis && lenis.stop();
  document.body.classList.add('travado');
  portao.classList.remove('saiu');
  abertura && abertura.sair();
  reacenderCeu();
}
// rolar (roda, toque, teclado) ou clicar no convite: entra; rolar para cima já no topo: volta ao portão
addEventListener('wheel', (e) => {
  if (e.deltaY > 0) entrar();
  else if (e.deltaY < 0 && !noPortao() && rolagemAtual() <= 2) voltarAoPortao();
}, { passive: true });
let toqueY = null;
addEventListener('touchstart', (e) => { toqueY = e.touches[0].clientY; }, { passive: true });
addEventListener('touchmove', (e) => {
  if (toqueY === null) return; const dy = e.touches[0].clientY - toqueY;
  if (noPortao() && dy < -12) { toqueY = null; entrar(); }
  else if (!noPortao() && dy > 24 && rolagemAtual() <= 2) { toqueY = null; voltarAoPortao(); }
}, { passive: true });
addEventListener('keydown', (e) => {
  if (noPortao()) { if (['ArrowDown', 'PageDown', ' ', 'Enter', 'Escape'].includes(e.key) && e.target.id !== 'portao-som') entrar(); return; }
  if (['ArrowUp', 'PageUp', 'Home'].includes(e.key) && rolagemAtual() <= 2) voltarAoPortao();
});
$('#portao-rolar').addEventListener('click', () => entrar());
const somPortao = $('#portao-som');
somPortao.addEventListener('click', async (e) => {
  e.stopPropagation();
  if (som.ligado) { som.desligar(); atualizarSom(false); } else { const ok = await som.ligar(); atualizarSom(ok); som.sino(0.8, 84); }
});

/* som */
const botaoSom = $('#btn-som');
function atualizarSom(ligado) {
  botaoSom.classList.toggle('som-ligado', ligado); botaoSom.setAttribute('aria-pressed', String(ligado));
  $('#som-txt').textContent = ligado ? 'Som ligado' : 'Som desligado';
  const sp = $('#portao-som'); if (sp) { sp.classList.toggle('ligado', ligado); sp.setAttribute('aria-pressed', String(ligado)); sp.setAttribute('aria-label', ligado ? 'Desligar o som ambiente' : 'Ligar o som ambiente'); }
}
botaoSom.addEventListener('click', async () => { if (som.ligado) { som.desligar(); atualizarSom(false); } else { atualizarSom(await som.ligar()); } });
// 27/11 (Manfred): a página abre com o som ligado. Os navegadores só liberam áudio depois do primeiro gesto da pessoa
// (clique, toque ou tecla; a rolagem do mouse não conta): tenta já ao abrir e, se o navegador segurar, liga no primeiro
// gesto. Se o primeiro gesto for num dos botões de som, quem decide é o botão
let somAutomatico = true;
const GESTOS_SOM = ['pointerdown', 'keydown', 'touchend'];
async function ligarNoPrimeiroGesto(e) {
  if (e && e.target && e.target.closest && e.target.closest('#btn-som, #portao-som, #btn-som-topo')) somAutomatico = false;
  GESTOS_SOM.forEach((t) => removeEventListener(t, ligarNoPrimeiroGesto, true));
  if (!somAutomatico || som.ligado) return;
  atualizarSom(await som.ligar());
}
GESTOS_SOM.forEach((t) => addEventListener(t, ligarNoPrimeiroGesto, true));
som.ligar().then((ok) => { if (ok && somAutomatico) atualizarSom(true); }).catch(() => {});

/* legendas, progresso e clarão da abertura */
const secAb = $('#inicio');
const legendas = $$('.legenda');
const tracos = $$('.progresso span');
const fatia = (FASES.telasFim - FASES.telasIni) / TELAS.length;
let telaAtual = -1, corujaSaiu = true;
function progressoAbertura() {
  const r = secAb.getBoundingClientRect(); const total = secAb.offsetHeight - innerHeight;
  return clamp(-r.top / total, 0, 1);
}
function atualizarAbertura(pDado) {
  const p = typeof pDado === 'number' ? pDado : progressoAbertura();
  if (!noPortao()) { const y = rolagemAtual(); if (y > 80) desceu = true; else if (desceu && y <= 1) voltarAoPortao(); }
  abertura && abertura.definirProgresso(p);
  legendas.forEach((l) => l.classList.toggle('ativa', p >= +l.dataset.de && p < +l.dataset.ate));
  const i = clamp(Math.floor((p - FASES.telasIni) / fatia), 0, TELAS.length - 1);
  if (p >= FASES.telasIni && i !== telaAtual && $('#legenda-telas')) {
    telaAtual = i; const d = TELAS[i]; const leg = $('#legenda-telas');
    leg.classList.remove('ativa'); void leg.offsetWidth;
    $('#tela-rotulo').textContent = d.rotulo; $('#tela-titulo').innerHTML = d.h; $('#tela-texto').textContent = d.p;
    if (p < FASES.telasFim) leg.classList.add('ativa');
    som.sino(0.4);
  }
  const marcos = [0, FASES.intro, FASES.palavrasFim, FASES.telasIni, FASES.telasIni + fatia * 2, FASES.telasFim, 1];
  tracos.forEach((s, k) => s.style.setProperty('--p', ss(marcos[k], marcos[k + 1], p)));
  $('#rolar').style.opacity = 1 - ss(0.01, 0.05, p);
  // 27/11: a barra também espera a corujinha sair por cima (o voo tem ritmo próprio, em câmera lenta)
  // 27/11 (Manfred): a barra só aparece quando a seção 01 ("O que é o EduMaxia") começa a entrar na tela
  // 27/11 (Manfred): a barra aparece quando a seção 01 ("O que é o EduMaxia") começa a entrar na tela (sem depender da
  // corujinha: rolando rápido ou com o vídeo carregando tarde, ela não pode sumir nem piscar)
  document.body.classList.toggle('na-abertura', secAb.getBoundingClientRect().bottom > innerHeight * 0.8);
  const inu = $('#inundacao'); inu.style.opacity = ss(0.975, 1, p) * 0.35;
  som.volume(1 - ss(0.95, 1, p) * 0.6);
  // a trilha cresce com a abertura (pads → arpejo → baixo → piano → percussão) e fica mais contida na página
  som.intensidade(p >= 0.999 ? 0.5 : 0.22 + 0.78 * ss(0.02, 0.85, p));
}
// 27/11 (Manfred): no celular o dedo "arremessa" a página e a abertura saltava. Em tela de toque a animação segue a
// rolagem suavizada (a cada quadro chega um pouco mais perto do ponto da rolagem), no mesmo ritmo do computador
const TOQUE = matchMedia('(pointer: coarse)').matches && !reduzir;
if (TOQUE) {
  let pSuave = progressoAbertura();
  const quadro = () => {
    const alvo = progressoAbertura();
    const dif = alvo - pSuave;
    if (Math.abs(dif) > 0.0004) { pSuave += dif * 0.06; atualizarAbertura(pSuave); }
    else if (pSuave !== alvo) { pSuave = alvo; atualizarAbertura(pSuave); }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
} else if (lenis) lenis.on('scroll', () => atualizarAbertura()); else addEventListener('scroll', () => atualizarAbertura(), { passive: true });
atualizarAbertura();
new IntersectionObserver(([e]) => abertura && abertura.pausar(!e.isIntersecting), { rootMargin: '100px' }).observe(secAb);

/* movimento: completo por padrão; reduzido sob pedido (fica salvo) */
const btnMov = $('#btn-movimento');
if (btnMov) {
  btnMov.textContent = reduzir ? 'Movimento reduzido · ligar completo' : 'Reduzir movimento';
  btnMov.addEventListener('click', () => { try { localStorage.setItem('edumaxia-movimento', reduzir ? 'completo' : 'reduzido'); } catch (e) { /* sem armazenamento */ } location.reload(); });
}

/* menu */
const menu = $('#menu'), btnMenu = $('#btn-menu');
function abrirMenu(v) { menu.classList.toggle('aberto', v); menu.setAttribute('aria-hidden', String(!v)); btnMenu.setAttribute('aria-expanded', String(v)); if (v) { lenis && lenis.stop(); $('.gaveta a', menu).focus(); } else { lenis && portao.classList.contains('saiu') && lenis.start(); } }
btnMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
$$('[data-fechar]', menu).forEach((el) => el.addEventListener('click', () => abrirMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('aberto')) abrirMenu(false); });

/* botões magnéticos */
if (!reduzir && matchMedia('(pointer:fine)').matches) {
  $$('.pilula, .btn, .btn-entrar').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    b.addEventListener('pointerenter', () => som.sino(0.18, 88));
  });
}

/* ---------------- aparições ---------------- */
if (temGsap && !reduzir) {
  $$('.revela').forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  gsap.from('#manifesto h2 .linha > span', { yPercent: 115, duration: 1.25, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '#manifesto', start: 'top 70%' } });
  gsap.to('#manifesto-foto', { scale: 1, yPercent: -3, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });
} else { $$('.revela').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; }); }

/* ---------------- manifesto: poeira na luz e barra de "vídeo" ---------------- */
(function poeira() {
  const cv = $('#poeira'); if (!cv) return; const g = cv.getContext('2d');
  let w, h, ps = [], parado = reduzir, t0 = performance.now(), visivel = false;
  const ajustar = () => { const r = cv.getBoundingClientRect(); w = cv.width = r.width * 1.5; h = cv.height = r.height * 1.5; };
  ajustar(); addEventListener('resize', ajustar);
  for (let i = 0; i < 90; i++) ps.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.2, v: 0.00012 + Math.random() * 0.00035, f: Math.random() * 6.28 });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(cv);
  const pausa = $('#midia-pausa');
  pausa.addEventListener('click', () => { parado = !parado; pausa.textContent = parado ? '▶' : '❚❚'; pausa.setAttribute('aria-label', parado ? 'Retomar o movimento da imagem' : 'Pausar o movimento da imagem'); $('.midia-luz').style.animationPlayState = parado ? 'paused' : 'running'; });
  function quadro(agora) {
    requestAnimationFrame(quadro);
    if (!visivel) return;
    const seg = ((agora - t0) / 1000) % 15;
    if (!parado) { $('#midia-tempo').textContent = '0:' + String(Math.floor(seg)).padStart(2, '0'); $('#midia-trilho').style.width = (seg / 15 * 100) + '%'; }
    g.clearRect(0, 0, w, h);
    for (const p of ps) {
      if (!parado) { p.y -= p.v * 16; p.x += Math.sin(agora * 0.0004 + p.f) * 0.0002; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } }
      const naLuz = Math.exp(-Math.pow((p.x - 0.62 - (1 - p.y) * 0.2) * 3.2, 2));
      const a = (0.15 + 0.85 * naLuz) * (0.5 + 0.5 * Math.sin(agora * 0.002 + p.f));
      g.fillStyle = `rgba(255, 236, 196, ${a * 0.8})`; g.beginPath(); g.arc(p.x * w, p.y * h, p.r, 0, 6.283); g.fill();
    }
  }
  requestAnimationFrame(quadro);
  const midia = $('#manifesto-midia'), foto = $('#manifesto-foto');
  if (!reduzir) midia.addEventListener('pointermove', (e) => { const r = midia.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; foto.style.translate = `${-x * 14}px ${-y * 10}px`; });
})();

/* ---------------- portais: mídia fixa e mini-infográficos ---------------- */
const HUD = [
  [{ r: 'Missão de hoje', v: '3/4', g: 'anel', n: 0.75 }, { r: 'Trilha · Matemática', v: '7 de 12', g: 'pontos', n: 7 / 12 }, { r: 'Pausa em', v: '25 min', g: 'linha', n: 0.4 }],
  [{ r: 'Correções a conferir', v: '12', g: 'barras', n: [4, 7, 5, 9, 12] }, { r: 'Planos aprovados', v: '5', g: 'anel', n: 0.62 }, { r: 'Entregas da turma', v: '86%', g: 'linha', n: 0.86 }],
  [{ r: 'Frequência da rede', v: '96,4%', g: 'linha', n: 0.964 }, { r: 'Alertas de busca ativa', v: '3', g: 'barras', n: [6, 5, 4, 4, 3] }, { r: 'Grupos de 10 ou mais', v: 'sempre', g: 'anel', n: 1 }],
  [{ r: 'Boletim do 3º trimestre', v: '8,4', g: 'barras', n: [7.2, 7.8, 8.1, 8.4] }, { r: 'Frequência do filho', v: '98%', g: 'anel', n: 0.98 }, { r: 'Avisos da escola', v: '2 novos', g: 'pontos', n: 2 / 6 }],
];
function svgMini(c) {
  if (c.g === 'anel') { const L = 2 * Math.PI * 12; return `<svg viewBox="0 0 120 30" aria-hidden="true"><circle cx="15" cy="15" r="12" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3"/><circle cx="15" cy="15" r="12" fill="none" stroke="#7FD3FF" stroke-width="3" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" transform="rotate(-90 15 15)" data-ate="${L * (1 - c.n)}"/></svg>`; }
  if (c.g === 'pontos') { let s = ''; for (let i = 0; i < 12; i++) s += `<circle cx="${6 + i * 9.5}" cy="15" r="3.2" fill="${i < Math.round(c.n * 12) ? '#FDB710' : 'rgba(255,255,255,.25)'}" opacity="0" data-i="${i}"/>`; return `<svg viewBox="0 0 120 30" aria-hidden="true">${s}</svg>`; }
  if (c.g === 'barras') { const m = Math.max(...c.n); return `<svg viewBox="0 0 120 30" aria-hidden="true">${c.n.map((v, i) => `<rect x="${i * (120 / c.n.length) + 3}" y="${30 - (v / m) * 28}" width="${120 / c.n.length - 8}" height="${(v / m) * 28}" rx="2" fill="${i === c.n.length - 1 ? '#7FD3FF' : 'rgba(255,255,255,.35)'}" style="transform-origin:bottom;transform-box:fill-box" data-barra/>`).join('')}</svg>`; }
  const pts = Array.from({ length: 12 }, (_, i) => `${i * 10.9},${26 - (Math.sin(i * 0.9) * 0.25 + c.n) * 20 + Math.random() * 3}`).join(' ');
  return `<svg viewBox="0 0 120 30" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#7FD3FF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" data-linha/></svg>`;
}
function mostrarHud(i) {
  const hud = $('#hud');
  hud.innerHTML = HUD[i].map((c) => `<div class="cel"><span>${c.r}</span><b>${c.v}</b>${svgMini(c)}</div>`).join('');
  if (!temGsap) return;
  gsap.from($$('.cel', hud), { y: 20, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' });
  $$('[data-ate]', hud).forEach((el) => gsap.to(el, { attr: { 'stroke-dashoffset': +el.dataset.ate }, duration: 1.4, ease: 'expo.out', delay: 0.2 }));
  $$('[data-i]', hud).forEach((el) => gsap.to(el, { opacity: 1, duration: 0.3, delay: 0.2 + el.dataset.i * 0.05 }));
  $$('[data-barra]', hud).forEach((el, k) => gsap.from(el, { scaleY: 0, duration: 0.8, delay: 0.2 + k * 0.06, ease: 'expo.out' }));
  $$('[data-linha]', hud).forEach((el) => gsap.to(el, { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, ease: 'power2.out', delay: 0.2 }));
}
let portalAtivo = -1;
function ativarPortal(i) {
  if (i === portalAtivo) return; portalAtivo = i;
  $$('.portal').forEach((a, k) => a.classList.toggle('ativo', k === i));
  $$('.portais-midia .quadro').forEach((q, k) => q.classList.toggle('ativo', k === i));
  mostrarHud(i);
}
ativarPortal(0);
if (temGsap) $$('.portal').forEach((a, k) => ScrollTrigger.create({ trigger: a, start: 'top 55%', end: 'bottom 55%', onEnter: () => ativarPortal(k), onEnterBack: () => ativarPortal(k) }));

/* ---------------- inteligência: fluxo com partículas ---------------- */
(function fluxo() {
  const svg = $('#fluxo'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, pai) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (pai || g0).appendChild(e); return e; };
  const defs = el('defs', {}, svg);
  const grad = el('linearGradient', { id: 'gFluxo', x1: 0, x2: 1 }, defs); el('stop', { offset: 0, 'stop-color': '#3C7BFF' }, grad); el('stop', { offset: 1, 'stop-color': '#7FD3FF' }, grad);
  const brilho = el('filter', { id: 'fBrilho', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); el('feGaussianBlur', { stdDeviation: 3, result: 'b' }, brilho); const m = el('feMerge', {}, brilho); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m);
  // os quatro passos, numerados no alto de cada coluna
  const cab = el('g', { class: 'passos' }, svg);
  [[10, '1 · QUEM PREPARA', 'start'], [380, '2 · QUANTA CERTEZA', 'middle'], [516, '3 · O QUE ACONTECE', 'start'], [758, '4 · QUEM DECIDE', 'end']].forEach(([x, t, a]) => { const e = el('text', { x, y: 14, 'text-anchor': a }, cab); e.textContent = t; });
  el('line', { x1: 10, y1: 26, x2: 750, y2: 26, stroke: 'rgba(255,255,255,.08)' }, svg);
  const g0 = el('g', { transform: 'translate(0 40)' }, svg);
  const origens = [{ y: 52, t: 'Inteligência artificial', s: 'escreve rascunhos', c: '#7FD3FF' }, { y: 150, t: 'O sistema observa', s: 'sugere e avisa', c: '#9CB4FF' }, { y: 248, t: 'Cálculo', s: 'faz as contas', c: '#FDB710' }];
  const destinos = [{ y: 58, t: 'Muita certeza', s: 'aparece para você', c: '#12A06A' }, { y: 150, t: 'Certeza média', s: 'alguém confere antes', c: '#FDB710' }, { y: 242, t: 'Pouca certeza', s: 'não aparece', c: '#E5484D' }];
  const caminhos = [];
  origens.forEach((o) => { caminhos.push({ d: `M 212 ${o.y} C 280 ${o.y}, 304 150, 352 150`, c: o.c }); });
  destinos.forEach((d) => { caminhos.push({ d: `M 408 150 C 450 150, 470 ${d.y}, 516 ${d.y}`, c: d.c }); });
  caminhos.push({ d: 'M 700 58 C 716 58, 716 132, 722 136', c: '#12A06A' });
  caminhos.push({ d: 'M 700 150 L 714 150', c: '#FDB710' });
  const linhas = caminhos.map((c) => { const p = el('path', { d: c.d, fill: 'none', stroke: c.c, 'stroke-width': 1.2, 'stroke-opacity': 0.55, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }); c.el = p; c.len = p.getTotalLength(); return p; });
  const nos = [];
  const no = (x, y, w, t, s, cor) => {
    const g = el('g', { opacity: 0, 'data-no': '' });
    const r = el('rect', { x, y: y - 26, width: w, height: 52, rx: 14, fill: 'rgba(255,255,255,.05)', stroke: 'rgba(255,255,255,.16)' }, g);
    el('circle', { cx: x + 16, cy: y, r: 4, fill: cor, filter: 'url(#fBrilho)' }, g);
    const t1 = el('text', { x: x + 30, y: y - 4, class: 'tit' }, g); t1.textContent = t;
    const t2 = el('text', { x: x + 30, y: y + 14 }, g); t2.textContent = s;
    nos.push({ g, r }); return g;
  };
  origens.forEach((o) => no(10, o.y, 202, o.t, o.s, o.c));
  const centro = el('g', { opacity: 0, 'data-no': '' });
  el('circle', { cx: 380, cy: 150, r: 30, fill: 'rgba(60,123,255,.16)', stroke: 'url(#gFluxo)', 'stroke-width': 1.4 }, centro);
  el('circle', { cx: 380, cy: 150, r: 42, fill: 'none', stroke: 'rgba(127,211,255,.25)', 'stroke-dasharray': '2 6' }, centro).classList.add('gira');
  const notaTxt = el('text', { x: 380, y: 155, 'text-anchor': 'middle', class: 'tit' }, centro); notaTxt.textContent = '91%';
  const tc = el('text', { x: 380, y: 210, 'text-anchor': 'middle' }, centro); tc.textContent = 'de certeza';
  destinos.forEach((d) => no(516, d.y, 184, d.t, d.s, d.c));
  const pessoa = el('g', { opacity: 0, 'data-no': '' });
  el('circle', { cx: 736, cy: 150, r: 20, fill: 'rgba(18,160,106,.18)', stroke: '#12A06A' }, pessoa);
  el('circle', { cx: 736, cy: 144, r: 5.5, fill: '#fff' }, pessoa); el('path', { d: 'M 724 162 C 726 152, 746 152, 748 162', fill: '#fff' }, pessoa);
  const tp = el('text', { x: 736, y: 192, 'text-anchor': 'middle' }, pessoa); tp.textContent = 'você aceita,';
  const tp2 = el('text', { x: 736, y: 206, 'text-anchor': 'middle' }, pessoa); tp2.textContent = 'muda ou recusa';
  // exemplos reais que se alternam: o caminho do exemplo acende no diagrama
  const EXEMPLOS = [
    { o: 0, k: 0, nota: '91%', p: ['A inteligência artificial escreve um rascunho do plano de aula do 7º ano.', 'O sistema tem muita certeza: 91%.', 'O rascunho aparece para a professora, com o aviso de que foi feito pela IA.', 'Ela muda o que quiser e aprova. Só então vai para a turma.'] },
    { o: 1, k: 1, nota: '72%', p: ['O sistema percebe que um aluno pode precisar de reforço em leitura.', 'Certeza média: 72%.', 'Antes de aparecer, o professor confere.', 'Só vale se ele confirmar.'] },
    { o: 1, k: 2, nota: '41%', p: ['O sistema estranha as faltas de um aluno, mas ainda tem poucos dados.', 'Pouca certeza: 41%.', 'Não aparece para ninguém.', 'Fica guardado só para melhorar as próximas sugestões.'] },
    { o: 2, k: 0, nota: 'conta', p: ['O sistema calcula a média do trimestre pelas regras da rede.', 'É conta, não é palpite: a regra é sempre a mesma.', 'A média aparece no diário de classe.', 'Lançar a nota sempre pede a confirmação do professor.'] },
  ];
  const lista = $('#fluxo-exemplo'), pontos = $('#fluxo-pontos');
  let atual = 0;
  if (pontos) pontos.innerHTML = EXEMPLOS.map((_, i) => `<button type="button" aria-label="Exemplo ${i + 1}" data-i="${i}"></button>`).join('');
  function mostrarExemplo(i) {
    atual = i; const ex = EXEMPLOS[i];
    notaTxt.textContent = ex.nota;
    caminhos.forEach((c, k) => {
      const ativo = k === ex.o || k === 3 + ex.k || (ex.k === 0 && k === 6) || (ex.k === 1 && k === 7);
      c.el.setAttribute('stroke-width', ativo ? 2.4 : 1.2); c.el.setAttribute('stroke-opacity', ativo ? 1 : 0.22);
    });
    nos.forEach((n, k) => { const ativo = k === ex.o || k === 3 + ex.k; n.r.setAttribute('stroke', ativo ? 'rgba(127,211,255,.85)' : 'rgba(255,255,255,.16)'); n.r.setAttribute('fill', ativo ? 'rgba(127,211,255,.1)' : 'rgba(255,255,255,.05)'); });
    if (lista) { $$('li b', lista).forEach((b, k) => { b.textContent = ex.p[k]; }); lista.classList.remove('troca'); void lista.offsetWidth; lista.classList.add('troca'); }
    if (pontos) $$('button', pontos).forEach((b, k) => b.classList.toggle('ativo', k === i));
  }
  if (pontos) pontos.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { mostrarExemplo(+b.dataset.i); proxima = performance.now() + 9000; } });
  let proxima = 0;
  const particulas = [];
  for (let i = 0; i < 34; i++) { const c = el('circle', { r: 2.6, fill: '#fff', filter: 'url(#fBrilho)', opacity: 0 }); particulas.push({ el: c, t: Math.random(), v: 0.0025 + Math.random() * 0.003, rota: null }); }
  function novaRota(p) {
    const ex = EXEMPLOS[atual]; const doExemplo = Math.random() < 0.6;
    const oi = doExemplo ? ex.o : Math.floor(Math.random() * 3); const r = Math.random();
    const k = doExemplo ? ex.k : (r < 0.62 ? 0 : r < 0.9 ? 1 : 2);
    const o = caminhos[oi]; p.rota = [o, caminhos[3 + k]]; p.k = k; p.etapa = 0; p.t = 0; p.el.setAttribute('fill', o.c);
  }
  particulas.forEach(novaRota);
  let visivel = false, desenhado = false;
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !desenhado) {
      desenhado = true; mostrarExemplo(0); proxima = performance.now() + 6500;
      if (temGsap) { gsap.to(linhas, { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, ease: 'power2.inOut', stagger: 0.08 }); gsap.to($$('[data-no]', svg), { opacity: 1, duration: 0.8, stagger: 0.1, delay: 0.3 }); }
      else { linhas.forEach((l) => l.setAttribute('stroke-dashoffset', 0)); $$('[data-no]', svg).forEach((n) => n.setAttribute('opacity', 1)); }
    }
  }, { threshold: 0.25 }).observe(svg);
  function quadro(agora) {
    requestAnimationFrame(quadro);
    if (!visivel || !desenhado) return;
    if (agora > proxima) { mostrarExemplo((atual + 1) % EXEMPLOS.length); proxima = agora + 6500; }
    if (reduzir) return;
    for (const p of particulas) {
      const c = p.rota[p.etapa]; p.t += p.v * (300 / c.len);
      if (p.t >= 1) { p.etapa++; p.t = 0; if (p.etapa >= 2) { novaRota(p); continue; } }
      const caminho = p.rota[p.etapa]; const pt = caminho.el.getPointAtLength(p.t * caminho.len);
      p.el.setAttribute('cx', pt.x); p.el.setAttribute('cy', pt.y);
      const some = p.etapa === 1 && p.k === 2 ? 1 - p.t : 1;
      p.el.setAttribute('opacity', Math.sin(Math.PI * Math.min(1, p.t + 0.05)) * 0.9 * some + 0.1 * some);
      if (p.etapa === 1) p.el.setAttribute('fill', destinos[p.k].c);
    }
  }
  requestAnimationFrame(quadro);
})();

/* KPIs e barra de domínio */
const fmt = (n, mil) => mil ? Math.round(n).toLocaleString('pt-BR') : String(Math.round(n));
$$('.kpi-num').forEach((el) => {
  const alvo = +el.dataset.contar, suf = el.dataset.sufixo || '', mil = !!el.dataset.milhar;
  const fim = () => { el.innerHTML = fmt(alvo, mil) + (suf ? `<small>${suf}</small>` : ''); };
  if (!temGsap || reduzir) { fim(); return; }
  const o = { v: 0 };
  ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: alvo, duration: 2.2, ease: 'expo.out', onUpdate: () => { el.innerHTML = fmt(o.v, mil) + (suf ? `<small>${suf}</small>` : ''); }, onComplete: fim }) });
});
const segs = $$('#barra-dominio .seg');
if (temGsap && !reduzir) ScrollTrigger.create({ trigger: '#barra-dominio', start: 'top 88%', once: true, onEnter: () => segs.forEach((s, k) => gsap.to(s, { width: s.dataset.largura + '%', duration: 1.6, delay: k * 0.18, ease: 'expo.out' })) });
else segs.forEach((s) => { s.style.width = s.dataset.largura + '%'; });

/* ---------------- recursos da escola: gráficos ---------------- */
function quandoVisivel(el, fn) { if (!el) return; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { fn(); o.disconnect(); } }, { threshold: 0.3 }).observe(el); }
(function merenda() {
  const svg = $('#g-merenda'); if (!svg) return;
  // anel limpo: dentro só o número; o título fica em cima, alinhado com os rótulos da coluna ao lado
  const R = 74, L = 2 * Math.PI * R, v = 0.47, minimo = 0.45, cx = 110, cy = 134;
  const ang = (f) => -Math.PI / 2 + f * 2 * Math.PI; const px = (f, r) => cx + Math.cos(ang(f)) * r, py = (f, r) => cy + Math.sin(ang(f)) * r;
  svg.innerHTML = `
    <defs><linearGradient id="gMer" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#12A06A"/><stop offset="1" stop-color="#7FE0A8"/></linearGradient></defs>
    <text x="${cx}" y="36" text-anchor="middle">AGRICULTURA FAMILIAR</text>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--fundo2)" stroke-width="16"/>
    <circle id="arcoMer" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#gMer)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" transform="rotate(-90 ${cx} ${cy})"/>
    <line x1="${px(minimo, R - 14)}" y1="${py(minimo, R - 14)}" x2="${px(minimo, R + 14)}" y2="${py(minimo, R + 14)}" stroke="var(--tinta)" stroke-width="1.5"/>
    <text x="${px(minimo, R + 26)}" y="${py(minimo, R + 26) + 4}" text-anchor="end">mínimo legal 45%</text>
    <text class="forte heroi" x="${cx}" y="${cy + 14}" text-anchor="middle" id="numMer">0%</text>
    <g transform="translate(260 36)">
      <text x="0" y="0">REFEIÇÕES SERVIDAS HOJE</text><text class="forte" x="0" y="38">212</text><text x="80" y="36">de 224 crianças presentes</text>
      <line x1="0" y1="60" x2="440" y2="60" stroke="var(--linha)"/>
      <text x="0" y="90">CUSTO DE GÊNEROS POR REFEIÇÃO</text><text class="forte" x="0" y="128">R$ 1,49</text><text x="148" y="126">per capita FNDE creche: R$ 1,57</text>
      <line x1="0" y1="150" x2="440" y2="150" stroke="var(--linha)"/>
      <text x="0" y="180">RECEBIMENTO CONFERIDO</text><text x="0" y="204" style="fill:var(--tinta)">validade · temperatura · foto · 7 alfaces recusadas</text>
    </g>`;
  quandoVisivel(svg, () => {
    const arco = $('#arcoMer'), num = $('#numMer'); const o = { f: 0 };
    const pintar = () => { arco.setAttribute('stroke-dashoffset', L * (1 - o.f)); num.textContent = Math.round(o.f * 100) + '%'; };
    temGsap && !reduzir ? gsap.to(o, { f: v, duration: 2, ease: 'expo.out', onUpdate: pintar }) : (o.f = v, pintar());
  });
})();
(function desperdicio() {
  // números da pesagem do mês (exemplo do relatório da Secretaria): tudo calculado aqui, nada digitado à mão
  const D = { produzido: 96.0, sobra: 6.2, resto: 9.4, refeicoes: 312, meta: 0.9 };
  const servido = D.produzido - D.sobra, consumido = servido - D.resto;
  const restoIngestao = D.resto / servido, aceit = 1 - restoIngestao;
  const indice = (D.sobra + D.resto) / D.produzido, gramas = (D.resto * 1000) / D.refeicoes;
  const br = (v, c = 1) => v.toFixed(c).replace('.', ',');
  const svg = $('#g-aceita'); if (!svg) return;
  svg.setAttribute('aria-label', `Aceitabilidade de ${br(aceit * 100)}% (meta do PNAE: 90%). Índice de desperdício de ${br(indice * 100)}%: sobra limpa de ${br(D.sobra)} kg mais resto de ${br(D.resto)} kg, em ${br(D.produzido)} kg produzidos.`);
  const cx = 112, cy = 150, R = 92;
  const pt = (f, r) => [cx + Math.cos(Math.PI + f * Math.PI) * r, cy + Math.sin(Math.PI + f * Math.PI) * r];
  let tick = ''; for (let i = 0; i <= 20; i++) { const [a, b] = pt(i / 20, R - (i % 5 ? 6 : 12)), [c, d] = pt(i / 20, R); tick += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--linha)" stroke-width="${i % 5 ? 1 : 1.6}"/>`; }
  const [mx, my] = pt(D.meta, R + 3), [mx2, my2] = pt(D.meta, R - 24);
  const W = 496, yb = 262, wC = consumido / D.produzido * W, wR = D.resto / D.produzido * W, wS = D.sobra / D.produzido * W;
  svg.innerHTML = `<defs><linearGradient id="gAce" x1="0" x2="1"><stop offset="0" stop-color="#E5484D"/><stop offset=".6" stop-color="#FDB710"/><stop offset="1" stop-color="#12A06A"/></linearGradient></defs>
    <path d="M ${pt(0, R - 18)} A ${R - 18} ${R - 18} 0 0 1 ${pt(1, R - 18)}" fill="none" stroke="url(#gAce)" stroke-width="6" stroke-linecap="round" opacity=".85"/>
    ${tick}<line x1="${mx}" y1="${my}" x2="${mx2}" y2="${my2}" stroke="var(--tinta)" stroke-width="2"/>
    <g id="agulha" transform="rotate(-90 ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R + 28}" stroke="var(--tinta)" stroke-width="2.4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="7" fill="var(--superficie)" stroke="var(--tinta)" stroke-width="2"/></g>
    <text class="forte heroi" x="${cx}" y="${cy + 46}" text-anchor="middle" id="numAce">0%</text>
    <text x="${cx}" y="${cy + 66}" text-anchor="middle">ACEITABILIDADE · META 90%</text>
    <g transform="translate(272 0)">
      <text x="0" y="36">ÍNDICE DE DESPERDÍCIO</text>
      <text class="forte heroi" x="0" y="80" style="fill:#E5484D" id="numDesp">0%</text>
      <text x="0" y="104">sobra ${br(D.sobra)} kg + resto ${br(D.resto)} kg</text>
      <text x="0" y="120">÷ ${br(D.produzido)} kg produzidos</text>
      <line x1="0" y1="138" x2="216" y2="138" stroke="var(--linha)"/>
      <text x="0" y="164">RESTO-INGESTÃO</text>
      <text class="forte" x="0" y="200">${br(restoIngestao * 100)}%</text>
      <text x="0" y="222">${br(D.resto)} kg ÷ ${br(servido)} kg servidos</text>
    </g>
    <rect x="0" y="${yb}" width="${W}" height="12" rx="6" fill="var(--fundo2)"/>
    <rect class="seg-desp" x="0" y="${yb}" width="0" height="12" rx="6" fill="#0363F6" data-w="${wC}"/>
    <rect class="seg-desp" x="${wC}" y="${yb}" width="0" height="12" fill="#E5484D" data-w="${wR}"/>
    <rect class="seg-desp" x="${wC + wR}" y="${yb}" width="0" height="12" rx="0" fill="#FDB710" data-w="${wS}"/>
    <text x="0" y="${yb - 10}">DESTINO DOS ${br(D.produzido)} KG PRODUZIDOS NO MÊS</text>
    <rect x="0" y="${yb + 24}" width="10" height="10" rx="2" fill="#0363F6"/><text x="15" y="${yb + 33}">consumido ${br(consumido)} kg</text>
    <rect x="164" y="${yb + 24}" width="10" height="10" rx="2" fill="#E5484D"/><text x="179" y="${yb + 33}">resto no prato ${br(D.resto)} kg</text>
    <rect x="364" y="${yb + 24}" width="10" height="10" rx="2" fill="#FDB710"/><text x="379" y="${yb + 33}">sobra ${br(D.sobra)} kg</text>`;
  const nota = $('#nota-desperdicio');
  if (nota) nota.textContent = `${br(gramas, 0)} g de resto por refeição (${br(D.resto)} kg em ${D.refeicoes} refeições). Aceitabilidade = 100% − resto-ingestão; abaixo da meta, o cardápio volta para a nutricionista. Pesagem por refeição e por turma, nunca por estudante.`;
  quandoVisivel(svg, () => {
    const ag = $('#agulha'), num = $('#numAce'), nd = $('#numDesp'); const o = { f: 0 };
    const pintar = () => {
      ag.setAttribute('transform', `rotate(${-90 + o.f * aceit * 180} ${cx} ${cy})`);
      num.textContent = br(o.f * aceit * 100) + '%'; nd.textContent = br(o.f * indice * 100) + '%';
      let x = 0; $$('.seg-desp', svg).forEach((r) => { const w = +r.dataset.w * Math.min(1, o.f * 1.15); r.setAttribute('x', x); r.setAttribute('width', w); x += +r.dataset.w * Math.min(1, o.f * 1.15); });
    };
    temGsap && !reduzir ? gsap.to(o, { f: 1, duration: 2.4, ease: 'expo.out', onUpdate: pintar }) : (o.f = 1, pintar());
  });
})();
(function custos() {
  const svg = $('#g-custos'); if (!svg) return;
  const dados = [['EMEF Centro', 37.9], ['EMEF Vale Verde', 52.8], ['CEI Arco-Íris', 36.4]]; const max = 60, BW = 640;
  svg.innerHTML = `<defs><linearGradient id="gCus" x1="0" x2="1"><stop offset="0" stop-color="#0363F6"/><stop offset="1" stop-color="#04A9FB"/></linearGradient></defs>` +
    dados.map(([n, v], i) => { const y = 26 + i * 66; return `<text x="0" y="${y}">${n.toUpperCase()}</text>
      <rect x="0" y="${y + 12}" width="${BW}" height="14" rx="7" fill="var(--fundo2)"/>
      <rect x="0" y="${y + 12}" width="0" height="14" rx="7" fill="url(#gCus)" data-w="${(v / max) * BW}"/>
      <text class="forte" x="${(v / max) * BW + 16}" y="${y + 32}" style="font-size:26px" data-n="${v}">R$ 0</text>`; }).join('') +
    `<text x="0" y="226">por aluno no mês · água, luz e gás pelo medidor · limpeza e vigilância rateadas por área</text>`;
  quandoVisivel(svg, () => {
    $$('[data-w]', svg).forEach((r, i) => { const n = $$('[data-n]', svg)[i]; const o = { f: 0 }; const alvo = +n.dataset.n;
      const pintar = () => { r.setAttribute('width', +r.dataset.w * o.f); n.textContent = 'R$ ' + (alvo * o.f).toFixed(2).replace('.', ','); };
      temGsap && !reduzir ? gsap.to(o, { f: 1, duration: 1.8, delay: i * 0.15, ease: 'expo.out', onUpdate: pintar }) : (o.f = 1, pintar()); });
  });
})();
quandoVisivel($('#estoque'), () => $$('#estoque i').forEach((i, k) => { if (temGsap && !reduzir) gsap.to(i, { width: i.dataset.v + '%', duration: 1.4, delay: k * 0.1, ease: 'expo.out' }); else i.style.width = i.dataset.v + '%'; }));

/* coruja da chamada final: olhos abertos; pisca quando a página rola e, de vez em quando, sozinha */
(function corujaFinal() {
  const c = $('#final-coruja'); if (!c) return;
  let visivel = false, ultima = 0, timer = null;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.2 }).observe(c);
  const mostrar = (classe, ms) => { c.classList.remove('pisca', 'fecha'); void c.offsetWidth; c.classList.add(classe); clearTimeout(timer); timer = setTimeout(() => c.classList.remove(classe), ms); };
  const aoRolar = () => { const agora = performance.now(); if (!visivel || agora - ultima < 1400) return; ultima = agora; mostrar('pisca', 650); };
  if (lenis) lenis.on('scroll', aoRolar); else addEventListener('scroll', aoRolar, { passive: true });
  (function piscarSozinha() { setTimeout(() => { if (visivel && performance.now() - ultima > 900) mostrar('fecha', 170); piscarSozinha(); }, 2800 + Math.random() * 3200); })();
})();

/* ---------------- módulos: infográficos animados ---------------- */
const NSS = 'http://www.w3.org/2000/svg';
const novo = (n, a, pai) => { const e = document.createElementNS(NSS, n); for (const k in a) e.setAttribute(k, a[k]); pai && pai.appendChild(e); return e; };

// 05 · ciclo integrado: seis etapas em órbita; um ponto de luz percorre o ciclo e acende cada etapa
(function ciclo() {
  const svg = $('#g-ciclo'); if (!svg) return;
  const etapas = [
    ['Entrega', 'a atividade chega pelo portal'], ['Nota', 'objetiva em código, discursiva pelo professor'], ['Domínio', 'a chance de já dominar cada habilidade'],
    ['Trilha', 'o percentual do estudante se atualiza'], ['Relatórios', 'turma, escola e rede, sem ranking'], ['Próxima aula', 'atividades sugeridas para quem precisa'],
  ];
  const cx = 210, cy = 210, R = 150;
  const defs = novo('defs', {}, svg);
  const gr = novo('linearGradient', { id: 'gCiclo', x1: 0, x2: 1, y1: 0, y2: 1 }, defs); novo('stop', { offset: 0, 'stop-color': '#04A9FB' }, gr); novo('stop', { offset: 1, 'stop-color': '#0363F6' }, gr);
  const fb = novo('filter', { id: 'fCiclo', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); novo('feGaussianBlur', { stdDeviation: 4 }, fb);
  novo('circle', { cx, cy, r: R, fill: 'none', stroke: 'var(--linha)', 'stroke-width': 1.2 }, svg);
  const arco = novo('circle', { cx, cy, r: R, fill: 'none', stroke: 'url(#gCiclo)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': `0 ${2 * Math.PI * R}`, transform: `rotate(-90 ${cx} ${cy})` }, svg);
  const nos = etapas.map(([t], i) => {
    const a = -Math.PI / 2 + (i / etapas.length) * Math.PI * 2; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    const g = novo('g', { class: 'no-ciclo' }, svg);
    novo('circle', { cx: x, cy: y, r: 19, fill: 'var(--superficie)', stroke: 'var(--linha)', 'stroke-width': 1.4 }, g);
    const n = novo('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 'num' }, g); n.textContent = String(i + 1);
    const fora = 36; const tx = cx + Math.cos(a) * (R + fora), ty = cy + Math.sin(a) * (R + fora) + 4;
    const lab = novo('text', { x: tx, y: ty, 'text-anchor': Math.abs(Math.cos(a)) < 0.3 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end'), class: 'lab' }, g); lab.textContent = t;
    return { g, x, y };
  });
  const brilho = novo('circle', { r: 9, fill: '#7FD3FF', filter: 'url(#fCiclo)', opacity: 0.9 }, svg);
  const ponto = novo('circle', { r: 4.5, fill: '#fff' }, svg);
  const titulo = novo('text', { x: cx, y: cy - 6, 'text-anchor': 'middle', class: 'centro-tit' }, svg);
  const sub = novo('text', { x: cx, y: cy + 16, 'text-anchor': 'middle', class: 'centro-sub' }, svg);
  const sub2 = novo('text', { x: cx, y: cy + 32, 'text-anchor': 'middle', class: 'centro-sub' }, svg);
  const quebrar = (t) => { const p = t.split(' '); const meio = Math.ceil(p.length / 2); return [p.slice(0, meio).join(' '), p.slice(meio).join(' ')]; };
  let visivel = false, t0 = performance.now(), ativo = -1;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.2 }).observe(svg);
  const VOLTA = 12000;
  (function quadro(agora) {
    requestAnimationFrame(quadro); if (!visivel) return;
    const f = reduzir ? 0 : ((agora - t0) % VOLTA) / VOLTA;
    const a = -Math.PI / 2 + f * Math.PI * 2;
    const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    ponto.setAttribute('cx', x); ponto.setAttribute('cy', y); brilho.setAttribute('cx', x); brilho.setAttribute('cy', y);
    arco.setAttribute('stroke-dasharray', `${f * 2 * Math.PI * R} ${2 * Math.PI * R}`);
    const i = Math.floor(f * etapas.length + 0.08) % etapas.length;
    if (i !== ativo) {
      ativo = i; nos.forEach((n, k) => n.g.classList.toggle('ativo', k === i));
      titulo.textContent = etapas[i][0]; const [l1, l2] = quebrar(etapas[i][1]); sub.textContent = l1; sub2.textContent = l2;
    }
  })(performance.now());
})();

// 06 · ciclo de vida da matrícula e documento com QR verificável
(function vida() {
  const svg = $('#g-vida'); if (!svg) return;
  const etapas = ['Pré-matrícula', 'Matrícula', 'Enturmação', 'Frequência', 'Resultado final', 'Histórico'];
  const x0 = 30, x1 = 530, y = 62, passo = (x1 - x0) / (etapas.length - 1);
  novo('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: 'var(--linha)', 'stroke-width': 2 }, svg);
  const barra = novo('line', { x1: x0, y1: y, x2: x0, y2: y, stroke: '#0363F6', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
  const marcas = etapas.map((t, i) => {
    const x = x0 + i * passo; const g = novo('g', {}, svg);
    novo('circle', { cx: x, cy: y, r: 8, fill: 'var(--superficie)', stroke: 'var(--linha)', 'stroke-width': 2 }, g);
    const l = novo('text', { x, y: i % 2 ? y + 34 : y - 22, 'text-anchor': 'middle' }, g); l.textContent = t;
    return g;
  });
  // QR determinístico (só ilustração): padrões de localização nos três cantos e módulos pseudoaleatórios
  const qr = $('#g-qr'); const N = 21, m = 84 / N; let semente = 7;
  const aleat = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
  const finder = (cx, cy) => (x, y) => { const dx = Math.abs(x - cx), dy = Math.abs(y - cy); const d = Math.max(dx, dy); return d <= 3 ? (d === 2 ? 0 : 1) : -1; };
  const fs = [finder(3, 3), finder(N - 4, 3), finder(3, N - 4)];
  for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
    let v = -1; for (const f of fs) { const r = f(xx, yy); if (r !== -1) v = r; }
    if (v === -1) v = aleat() < 0.48 ? 1 : 0;
    if (v) novo('rect', { x: xx * m, y: yy * m, width: m + 0.2, height: m + 0.2, fill: 'var(--tinta)' }, qr);
  }
  const varre = novo('rect', { x: 0, y: 0, width: 84, height: 3, fill: '#04A9FB', opacity: 0 }, qr);
  quandoVisivel(svg, () => {
    const o = { f: 0 };
    const pintar = () => {
      barra.setAttribute('x2', x0 + o.f * (x1 - x0));
      marcas.forEach((g, i) => g.classList.toggle('feito', o.f * (etapas.length - 1) >= i - 0.02));
    };
    if (temGsap && !reduzir) {
      gsap.to(o, { f: 1, duration: 3.2, ease: 'power2.inOut', onUpdate: pintar });
      gsap.fromTo(varre, { attr: { y: 0, opacity: 0.9 } }, { attr: { y: 81 }, duration: 1.4, delay: 3.0, ease: 'power1.inOut', onComplete: () => { varre.setAttribute('opacity', 0); $('#doc-ok').classList.add('visivel'); } });
    } else { o.f = 1; pintar(); $('#doc-ok').classList.add('visivel'); }
  });
})();

// 07 · pré-matrícula: os cinco passos no celular e a lista pública
(function vagas() {
  const passos = $$('#passos-vaga li'); if (!passos.length) return;
  const prot = $('#protocolo-vaga'); let i = 0, visivel = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.2 }).observe($('#passos-vaga'));
  setInterval(() => {
    if (!visivel) return;
    i = (i + 1) % (passos.length + 2);
    passos.forEach((p, k) => { p.classList.toggle('feito', k < i); p.classList.toggle('atual', k === i); });
    prot.classList.toggle('visivel', i >= passos.length);
  }, reduzir ? 99999 : 1300);
  const linhas = [['1º', '2027-0107', '1 a 2 anos', '04/11'], ['2º', '2027-0233', '1 a 2 anos', '05/11'], ['3º', '2027-0418', '1 a 2 anos', '07/11'], ['4º', '2027-0129', '1 a 2 anos', '07/11'], ['5º', '2027-0502', '1 a 2 anos', '10/11'], ['6º', '2027-0311', '1 a 2 anos', '12/11']];
  const corpo = $('#tabela-vagas tbody');
  corpo.innerHTML = linhas.map((l) => `<tr class="${l[1] === '2027-0418' ? 'minha' : ''}">${l.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
  quandoVisivel(corpo, () => { $$('tr', corpo).forEach((tr, k) => { if (temGsap && !reduzir) gsap.from(tr, { opacity: 0, x: 18, duration: 0.6, delay: 0.1 * k, ease: 'expo.out' }); }); });
})();

// 08 · a mesma tela com a marca de cada rede; módulos que ligam e desligam
(function rede() {
  const demo = $('#marca-demo'); if (!demo) return;
  const redes = [
    { nome: 'Rede Municipal do Litoral', tutor: 'Max', c1: '#0363F6', c2: '#04A9FB', c3: '#FDB710', fundo: '#F5F8FE' },
    { nome: 'Rede Municipal do Vale', tutor: 'Lina', c1: '#7A1E3A', c2: '#C2416B', c3: '#F2A541', fundo: '#FBF6F4' },
    { nome: 'Rede Municipal da Serra', tutor: 'Tom', c1: '#0B7A75', c2: '#19B3A6', c3: '#F4C430', fundo: '#F3FAF9' },
  ];
  const paleta = $('#md-paleta');
  let i = 0, visivel = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.2 }).observe(demo);
  const aplicar = (r) => {
    demo.style.setProperty('--c1', r.c1); demo.style.setProperty('--c2', r.c2); demo.style.setProperty('--c3', r.c3); demo.style.setProperty('--cf', r.fundo);
    $('#md-nome').textContent = r.nome; $('#md-tutor').textContent = r.tutor;
    paleta.innerHTML = [r.c1, r.c2, r.c3].map((c) => `<i style="background:${c}"></i>`).join('') + `<span>${r.nome.replace('Rede Municipal ', '')}</span>`;
  };
  aplicar(redes[0]);
  const chaves = $$('#lista-modulos .chave');
  const estados = [[1, 1, 1, 0, 1], [1, 0, 1, 1, 0], [0, 1, 1, 1, 1]];
  const ligar = (k) => chaves.forEach((c, j) => c.classList.toggle('ligada', !!estados[k][j]));
  ligar(0);
  setInterval(() => { if (!visivel || reduzir) return; i = (i + 1) % redes.length; aplicar(redes[i]); ligar(i); }, 3400);
})();

/* funcionalidades: abas por público (teclado: setas, Home e End) */
(function funcionalidades() {
  const abas = $$('.func-aba'); if (!abas.length) return;
  const ativar = (aba, foco) => {
    abas.forEach((a) => { const sel = a === aba; a.classList.toggle('ativa', sel); a.setAttribute('aria-selected', String(sel)); a.tabIndex = sel ? 0 : -1;
      const p = document.getElementById(a.getAttribute('aria-controls')); p.hidden = !sel;
      if (sel && temGsap && !reduzir) gsap.from($$('li', p), { opacity: 0, y: 10, duration: 0.5, stagger: 0.04, ease: 'expo.out' }); });
    if (foco) aba.focus();
    som.sino(0.2, 86);
  };
  abas.forEach((a, i) => {
    a.addEventListener('click', () => ativar(a));
    a.addEventListener('keydown', (e) => {
      const n = abas.length; let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % n; else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + n) % n;
      else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); ativar(abas[j], true); }
    });
  });
})();
/* destaques: contagem dos números */
$$('.kpi-num-claro').forEach((el) => {
  const alvo = +el.dataset.contar, suf = el.dataset.sufixo || '';
  if (!temGsap || reduzir) return;
  el.textContent = '0';
  const o = { v: 0 };
  ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: alvo, duration: 1.8, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } }) });
});

/* educademy: a fala vira campos e o curso se monta; base: cada documento acende e alimenta a resposta */
(function educademy() {
  // 27/11 (Manfred): começa antes (assim que o cartão aponta na tela), monta mais rápido e fica pronto por mais tempo
  const c = $('#cartao-curso'); if (!c) return;
  let visivel = false, fase = 0, pausa = 0;
  const passo = () => {
    if (!visivel || reduzir) return;
    if (fase === 3 && pausa < 3) { pausa++; return; }   // segura o curso montado por alguns segundos
    pausa = 0; fase = (fase + 1) % 4; c.dataset.fase = fase;
  };
  new IntersectionObserver(([e]) => {
    const antes = visivel; visivel = e.isIntersecting;
    if (visivel && !antes && fase === 0) passo();         // entra já mostrando o primeiro passo
  }, { threshold: 0.05, rootMargin: '0px 0px 20% 0px' }).observe(c);
  c.dataset.fase = reduzir ? 3 : 0;
  setInterval(passo, 1300);
})();
(function base() {
  const v = $('#base-visual'); if (!v) return;
  const docs = $$('.base-docs li', v), linhas = $$('.base-linhas path', v);
  let i = 0, visivel = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.25 }).observe(v);
  setInterval(() => {
    if (!visivel || reduzir) return;
    i = (i + 1) % docs.length;
    docs.forEach((d, k) => d.classList.toggle('ativo', k === i)); linhas.forEach((l, k) => l.classList.toggle('ativo', k === i));
  }, 1500);
})();

/* ícone da coruja que pisca no topo ao clicar na marca */
$('.marca').addEventListener('click', () => abertura && abertura.piscar());
