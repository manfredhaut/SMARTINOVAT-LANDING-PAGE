// Trilha original "Descoberta luminosa", gerada no navegador (Web Audio), sem arquivo de terceiros: nenhum direito autoral.
// 27/11 (Manfred) escolheu a amostra C entre três: "o início está excelente e a continuidade também", e pediu que ela
// fique "tocando em um looping bem suave", para a pessoa ler o site atraída e relaxada ao descobrir o EduMaxia.
// Lá maior, 84 bpm.
// · Abertura (~8 s, só na primeira vez que o som liga): um brilho sobe até um acorde aberto, com coro, celesta em
//   colcheias, o tema na celesta e um pulso leve; aos 7,5 s o pulso para e tudo desce para o fundo.
// · Fundo sem fim: coro macio, celesta espaçada com eco e notas soltas de piano, num ciclo de 16 acordes que alterna
//   quatro climas de ~23 s (leve → brilho → tema → respiro). A volta inteira dura ~91 s e recomeça sem emenda.
// A cópia da trilha anterior (piano solo) está em landing/ferramentas/trilhas/som-piano-ate-27-11.js.
const BPM = 84, BT = 60 / BPM, C8 = BT / 2;          // tempo e colcheia
const T0 = 1.0, TRANS = 7.5;                         // o brilho sobe por 1 s; aos 7,5 s a abertura desce para o fundo
const ABRE = 32;                                     // a abertura ocupa 32 colcheias (4 acordes); depois vem o fundo
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

const AC = {
  A:    { n: [45, 52, 57, 61, 64, 71], arp: [69, 73, 76, 81, 83, 81, 76, 73] },   // Lá (add9)
  E_Gs: { n: [44, 52, 56, 59, 64, 68], arp: [68, 71, 76, 80, 83, 80, 76, 71] },   // Mi/Sol#
  Fsm:  { n: [42, 49, 54, 57, 61, 66], arp: [66, 69, 73, 78, 81, 78, 73, 69] },   // Fá# menor
  D:    { n: [38, 45, 50, 54, 57, 64], arp: [66, 69, 74, 78, 81, 78, 74, 69] },   // Ré (add9)
  Csm:  { n: [37, 44, 49, 52, 56, 59], arp: [68, 71, 73, 76, 80, 76, 73, 71] },   // Dó# menor (7)
  A_Cs: { n: [37, 45, 52, 57, 61, 64], arp: [69, 73, 76, 81, 85, 81, 76, 73] },   // Lá/Dó#
  Bm:   { n: [35, 42, 47, 50, 54, 57], arp: [66, 69, 71, 74, 78, 74, 71, 69] },   // Si menor (7)
  Esus: { n: [40, 47, 52, 57, 59, 64], arp: [69, 71, 76, 81, 83, 81, 76, 71] },   // Mi (sus4)
  E:    { n: [40, 47, 52, 56, 59, 64], arp: [68, 71, 76, 80, 83, 80, 76, 71] },   // Mi → volta ao Lá
};
const ABERTURA = [AC.A, AC.E_Gs, AC.Fsm, AC.D];
const CICLO = [AC.A, AC.E_Gs, AC.Fsm, AC.D, AC.A, AC.E_Gs, AC.D, AC.Esus,
  AC.Fsm, AC.Csm, AC.D, AC.A_Cs, AC.Bm, AC.D, AC.Esus, AC.E];
const CLIMAS = ['leve', 'brilho', 'tema', 'respiro'];                    // 8 acordes cada
const CORO_CLIMA = { leve: 0.42, brilho: 0.5, tema: 0.46, respiro: 0.34 };
// tema da abertura (celesta): colcheia de início e nota
const TEMA = [[0, 88, 0.9], [3, 85, 0.8], [4, 83, 0.8], [6, 81, 0.85], [8, 80, 0.85], [11, 83, 0.8], [12, 88, 0.9]];
// notas de piano da passagem para o fundo (iguais à amostra aprovada)
const PIANO_PASSAGEM = [[16, 42, 0.48], [18, 61, 0.38], [24, 38, 0.48], [26, 57, 0.36], [28, 66, 0.36]];

// 27/11 (Manfred): "áudio site edumaxia.mp3 — pode ir lá buscar e trazer para o site": a música é o próprio arquivo
// (a gravação longa da "Descoberta luminosa"), tocando em volta sem fim, com 4 s de transição suave entre as voltas.
// Os sons da interface (sino e gotas) continuam gerados aqui, no mesmo tom (Lá maior).
const TRILHA = 'assets/audio/trilha-edumaxia.mp3?v=1', TRANSICAO = 4;
const VOLUME_TRILHA = 0.16;   // 27/11 (Manfred): "baixar o volume da música"

export class SomAmbiente {
  constructor() { this.ctx = null; this.ligado = false; this.alvo = 0.3; this.int = 0.3; this._relogio = null; this._abriu = false; this._ac = AC.A; this._fontes = []; this._pos = 0; this._volta = null; }

  _montar() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    const ctx = this.ctx = new Ctx();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.02; comp.release.value = 0.4;
    comp.connect(ctx.destination);
    this.mestre = ctx.createGain(); this.mestre.gain.value = 0; this.mestre.connect(comp);
    // reverb amplo (resposta ao impulso sintética)
    const dur = 4.8, n = Math.floor(ctx.sampleRate * dur), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.3); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    const revG = ctx.createGain(); revG.gain.value = 0.62; rev.connect(revG).connect(this.mestre);
    this.seco = ctx.createGain(); this.seco.gain.value = 0.6; this.seco.connect(this.mestre); this.seco.connect(rev);
    // eco da celesta, com filtro no retorno
    const eco = ctx.createDelay(2); eco.delayTime.value = 0.536;
    const fb = ctx.createGain(); fb.gain.value = 0.34; const ef = ctx.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 2600;
    eco.connect(ef).connect(fb).connect(eco); ef.connect(this.seco);
    const bus = (v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(this.seco); return g; };
    this.coroG = bus(0.42); this.celG = bus(1); this.pulsoG = bus(1); this.pianoG = bus(1);
    this.celG.connect(eco);
    // ruído para o brilho que sobe na abertura
    const nr = Math.floor(ctx.sampleRate * 1.4); this._ruido = ctx.createBuffer(1, nr, ctx.sampleRate);
    const dr = this._ruido.getChannelData(0); for (let i = 0; i < nr; i++) dr[i] = Math.random() * 2 - 1;
    return true;
  }

  // ---------- instrumentos ----------
  _piano(nota, t, v, queda = 5.5) {
    const ctx = this.ctx;
    [[1, 1], [2, 0.38], [3, 0.16], [4, 0.07], [6, 0.025]].forEach(([h, peso], k) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(nota) * h * (1 + 0.0004 * h * h);
      const g = ctx.createGain(); const a = 0.075 * v * peso;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.018);
      g.gain.exponentialRampToValueAtTime(a * 0.6, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + queda / (k * 0.5 + 1));
      o.connect(g).connect(this.pianoG); o.start(t); o.stop(t + queda / (k * 0.5 + 1) + 0.1);
    });
  }
  _coro(notas, t, dur, v = 1) {   // vozes macias: dente de serra por dois filtros de formante
    const ctx = this.ctx;
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 720; f1.Q.value = 2.2;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 2.6;
    f1.connect(this.coroG); f2.connect(this.coroG);
    notas.forEach((n) => [-6, 6].forEach((det) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = det;
      const g = ctx.createGain(), pico = 0.03 * v;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pico, t + 1.4); g.gain.setValueAtTime(pico, t + Math.max(1.4, dur)); g.gain.linearRampToValueAtTime(0, t + dur + 2.4);
      o.connect(g); g.connect(f1); g.connect(f2); o.start(t); o.stop(t + dur + 2.6);
    }));
  }
  _celesta(nota, t, v) {
    const ctx = this.ctx;
    [[1, 1, 2.2], [4.0, 0.32, 0.6], [6.8, 0.1, 0.3]].forEach(([h, peso, dec]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(nota) * h;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06 * v * peso, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(g).connect(this.celG); o.start(t); o.stop(t + dec + 0.05);
    });
  }
  _pulso(t, v) {
    const ctx = this.ctx, o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.34 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g).connect(this.pulsoG); o.start(t); o.stop(t + 0.45);
  }
  _subida(t0, t1, v) {           // brilho que sobe até o primeiro acorde
    const ctx = this.ctx, s = ctx.createBufferSource(); s.buffer = this._ruido;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(400, t0); f.frequency.exponentialRampToValueAtTime(7000, t1);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16 * v, t1 - 0.05); g.gain.linearRampToValueAtTime(0, t1 + 0.25);
    s.connect(f).connect(g).connect(this.seco); s.start(t0); s.stop(t1 + 0.3);
  }

  // ---------- sequenciador (uma chamada por colcheia) ----------
  _passo(e, t) {
    this.int += (this.alvo - this.int) * 0.04;
    if (e < ABRE) return this._passoAbertura(e, t);
    const j = e - ABRE, ic = Math.floor(j / 8), k = j % 8;
    const clima = CLIMAS[Math.floor(ic / 8) % 4], c = CICLO[ic % 16];
    const vel = 0.88 + 0.2 * this.int, sorte = Math.random();
    this._ac = c;
    if (k === 0) {
      this.coroG.gain.setTargetAtTime(CORO_CLIMA[clima], t, 3);
      this._coro(c.n.slice(1), t, 4 * BT);
      this._piano(c.n[0], t, 0.48 * vel);
      this._celesta(c.arp[sorte < 0.7 ? 0 : 1] + 12, t, 0.62 * vel);
    }
    if (k === 2 && clima !== 'respiro') this._piano(c.n[4], t, 0.36 * vel);
    if (k === 4) {
      if (clima !== 'respiro') this._celesta(c.arp[sorte < 0.6 ? 2 : 3] + 12, t, 0.58 * vel);
      if ((clima === 'brilho' || clima === 'tema') && sorte < 0.55) this._piano(c.arp[0], t, 0.3 * vel);
    }
    // brilho: pequenas faíscas da celesta entre as notas principais
    if (clima === 'brilho' && (k === 2 || k === 6) && sorte < 0.5) this._celesta(c.arp[k === 2 ? 4 : 3] + 12, t, 0.4 * vel);
    // tema: o motivo da abertura volta, mais suave, nos dois primeiros acordes do clima
    if (clima === 'tema' && ic % 8 < 2) { const m = TEMA.find(([q]) => q === (ic % 8) * 8 + k); if (m) this._celesta(m[1], t, m[2] * 0.55 * vel); }
  }
  _passoAbertura(e, t) {
    const ia = e >> 3, k = e & 7, c = ABERTURA[ia], s = t - this._S0;
    this._ac = c;
    if (k === 0) this._coro(c.n.slice(1), t, 4 * BT);
    if (s < TRANS) this._celesta(c.arp[k] + 12, t, 0.75 + 0.2 * (k % 2 === 0));
    else if (k % 4 === 0) this._celesta(c.arp[(k / 2) % 8] + 12, t, 0.62);
    if (s < TRANS - 0.1 && e % 4 === 0) this._pulso(t, 1);
    const m = TEMA.find(([q]) => q === e); if (m) this._celesta(m[1], t, m[2]);
    const p = PIANO_PASSAGEM.find(([q]) => q === e); if (p) this._piano(p[1], t, p[2]);
    if (e === 0) [45, 57, 64, 69, 73, 76].forEach((n, j) => this._piano(n, t + j * 0.03, 0.55, 5));   // acorde de chegada
  }
  // abrir = true: toca a abertura; senão retoma o fundo no começo do próximo acorde, entrando devagar
  _iniciar(abrir) {
    const ctx = this.ctx, agora = ctx.currentTime + 0.08;
    if (abrir) {
      this._S0 = agora; this._e = 0; this._proximo = agora + T0;
      this._subida(agora, agora + T0, 1);
      const g = this.coroG.gain;
      g.cancelScheduledValues(agora); g.setValueAtTime(1.15, agora); g.setValueAtTime(1.15, agora + TRANS - 0.4); g.linearRampToValueAtTime(0.42, agora + TRANS + 2);
    } else {
      const j = Math.max(0, (this._e ?? ABRE) - ABRE);
      this._e = ABRE + Math.ceil(j / 8) * 8; this._proximo = agora;
    }
  }
  _agendarAte(tFim) {
    while (this._proximo < tFim) { this._passo(this._e, this._proximo); this._e++; this._proximo += C8; }
  }

  // acorde que está soando: a nota dele mais próxima da pedida (para os sons da interface nunca saírem do tom)
  _notaDoAcorde(alvo) {
    let melhor = alvo, dist = 99;
    for (let o = -4; o <= 4; o++) this._ac.n.forEach((n) => { const c = n % 12 + 12 * (Math.floor(alvo / 12) + o); if (Math.abs(c - alvo) < dist) { dist = Math.abs(c - alvo); melhor = c; } });
    return melhor;
  }

  // ---------- efeitos de interface ----------
  sino(forca = 0.6, notaBase) {
    if (!this.ligado || !this.ctx) return;
    const ctx = this.ctx, agora = ctx.currentTime;
    const notas = [69, 71, 73, 76, 78, 81, 83, 85, 88];   // Lá maior pentatônica: sempre combina com a trilha
    const nota = this._notaDoAcorde(notaBase ?? notas[Math.floor(Math.random() * notas.length)]);
    [1, 2.01, 3.99].forEach((h, k) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(nota) * h;
      const g = ctx.createGain(); const v = 0.028 * forca / (k + 1);
      g.gain.setValueAtTime(0, agora); g.gain.linearRampToValueAtTime(v, agora + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, agora + 2.6 / (k + 1));
      o.connect(g).connect(this.seco); o.start(agora); o.stop(agora + 2.8);
    });
  }
  gota(forca = 0.5) {
    if (!this.ligado || !this.ctx) return;
    const t = performance.now(); if (this._ultGota && t - this._ultGota < 140) return; this._ultGota = t;
    const ctx = this.ctx, agora = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    const f0 = hz(this._notaDoAcorde(73 + Math.round(Math.random() * 7))); o.frequency.setValueAtTime(f0, agora); o.frequency.exponentialRampToValueAtTime(f0 * 2.3, agora + 0.09);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, agora); g.gain.linearRampToValueAtTime(0.016 * forca, agora + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, agora + 0.32);
    o.connect(g).connect(this.seco); o.start(agora); o.stop(agora + 0.35);
  }

  /** 0 a 1: pedido da página (rolagem da abertura). No fundo, deixa a celesta e o piano um pouco mais presentes. */
  intensidade(v) { this.alvo = Math.min(1, Math.max(0, v)); }

  async ligar() {
    if (!this.ctx && !this._montar()) return false;
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (this.ligado) return true;
    this.ligado = true;
    const agora = this.ctx.currentTime, abrir = !this._abriu;
    this._abriu = true;
    this.mestre.gain.cancelScheduledValues(agora); this.mestre.gain.setValueAtTime(this.mestre.gain.value, agora);
    this.mestre.gain.linearRampToValueAtTime(0.85, agora + (abrir ? 0.15 : 3));   // a abertura entra inteira; a volta entra devagar
    this._tocarArquivo();
    return true;
  }

  // ---------- a trilha em arquivo ----------
  _carregarArquivo() {
    if (!this._cargaArq) {
      this._cargaArq = fetch(TRILHA).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
        .then((a) => new Promise((ok, erro) => this.ctx.decodeAudioData(a, ok, erro)));
      this._cargaArq.catch(() => { this._cargaArq = null; });
    }
    return this._cargaArq;
  }
  _tocarArquivo() {
    this._carregarArquivo().then((buf) => {
      if (!this.ligado || this._fontes.length) return;
      this._buf = buf;
      this._agendarVolta(this.ctx.currentTime + 0.05, this._pos % buf.duration, this._pos > 0);
    }).catch(() => {});
  }
  // uma volta da trilha; a próxima começa TRANSICAO s antes do fim desta, com as duas se cruzando
  _agendarVolta(quando, inicio, entrarDevagar) {
    const ctx = this.ctx, buf = this._buf;
    if (buf.duration - inicio < TRANSICAO * 2) inicio = 0;
    const fonte = ctx.createBufferSource(); fonte.buffer = buf;
    const g = ctx.createGain(); fonte.connect(g).connect(this.mestre);
    if (entrarDevagar) { g.gain.setValueAtTime(0, quando); g.gain.linearRampToValueAtTime(VOLUME_TRILHA, quando + TRANSICAO); }
    else g.gain.setValueAtTime(VOLUME_TRILHA, quando);
    const fim = quando + (buf.duration - inicio);
    g.gain.setValueAtTime(VOLUME_TRILHA, fim - TRANSICAO); g.gain.linearRampToValueAtTime(0, fim);
    fonte.start(quando, inicio); fonte.stop(fim + 0.05);
    const item = { fonte, comeco: quando - inicio };
    this._fontes.push(item);
    fonte.onended = () => { this._fontes = this._fontes.filter((f) => f !== item); };
    clearTimeout(this._volta);
    this._volta = setTimeout(() => { if (this.ligado) this._agendarVolta(fim - TRANSICAO, 0, true); },
      Math.max(0, fim - TRANSICAO - ctx.currentTime - 1.5) * 1000);
  }

  desligar() {
    if (!this.ctx) return;
    this.ligado = false; clearInterval(this._relogio); this._relogio = null; clearTimeout(this._volta);
    const agora = this.ctx.currentTime;
    // guarda onde parou, para religar do mesmo ponto
    const ultima = this._fontes[this._fontes.length - 1];
    if (ultima && this._buf) this._pos = (agora - ultima.comeco) % this._buf.duration;
    this._fontes.forEach((f) => { try { f.fonte.stop(agora + 0.85); } catch (e) { /* já parou */ } });
    this._fontes = [];
    this.mestre.gain.cancelScheduledValues(agora); this.mestre.gain.setValueAtTime(this.mestre.gain.value, agora); this.mestre.gain.linearRampToValueAtTime(0, agora + 0.8);
  }

  // a página baixa o volume depois da abertura; aqui ele nunca cai abaixo de ~70 %, para a trilha acompanhar a leitura
  volume(v) { if (this.ctx && this.ligado) this.mestre.gain.setTargetAtTime(0.85 * (0.62 + 0.38 * v), this.ctx.currentTime, 0.6); }
}
