/* ==========================================================================
   SmartInovaT Next-Gen Animated Infographics Engine (v4.0 — Production)
   7 Flagship Interactive 60fps Widgets:
     1. optimization-simulator (Real-Time AI & Optimization Live Solver)
     2. spectral-pipeline      (4-Stage Animated Spectral Architecture)
     3. systems-matrix         (11 Official Solution Logomarks + Bespoke)
     4. pain-diagnostic        (6 Executive Pains -> Animated Causal Routing)
     5. architecture-stack     (4-Layer Animated End-to-End Architecture)
     6. acatech-maturity       (ACATECH 6-Stage Maturity + 4 Dimensions)
     7. governance-formats     (ISO 42001 & 56002 Radar + 4 Engagement Formats)
   Features:
     - Full Bilingual PT-BR / EN (reads data-lang, listens to si:statechange + MutationObserver)
     - Sculpted Porcelain Light & Obsidian Dark Mode compatible
     - Root-prefix aware (window.SMARTINOVAT_ROOT_PREFIX for /index.html & /en/index.html)
     - Zero fetch(), 100% compatible with https://, http://, and file:///
     - Clean rAF lifecycle (zero duplicate animation loops on live language switch)
   ========================================================================== */

(function (window, document) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SITE_BASE = 'https://www.smartinovat.com/';
  var instanceCounter = 0;
  var mountedInstances = [];
  var currentLang = 'pt';
  var langSyncBound = false;

  function detectLang() {
    var root = document.documentElement;
    if (!root) return 'pt';
    var dl = (root.getAttribute('data-lang') || root.lang || 'pt').toLowerCase();
    return dl.indexOf('en') === 0 ? 'en' : 'pt';
  }

  function getRootPrefix() {
    var p = (typeof window !== 'undefined' && window.SMARTINOVAT_ROOT_PREFIX)
      ? String(window.SMARTINOVAT_ROOT_PREFIX)
      : './';
    if (p.slice(-1) !== '/') p += '/';
    return p;
  }

  function assetUrl(relPath) {
    return getRootPrefix() + String(relPath || '').replace(/^\.\//, '');
  }

  function pageUrl(relPath) {
    var clean = String(relPath || '').replace(/^\.\//, '');
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
      return SITE_BASE + clean;
    }
    return getRootPrefix() + clean;
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function formatDecimal(num, decimals, lang) {
    var str = Number(num).toFixed(decimals);
    return lang === 'en' ? str : str.replace('.', ',');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updateRangeFill(input) {
    var min = parseFloat(input.min || '0');
    var max = parseFloat(input.max || '100');
    var val = parseFloat(input.value || '0');
    var pct = clamp(((val - min) / (max - min)) * 100, 0, 100);
    var mid = (pct * 0.55).toFixed(1);
    var end = pct.toFixed(1);
    input.style.background =
      'linear-gradient(90deg, #00C8F0 0%, #EC4899 ' +
      mid +
      '%, #F59E0B ' +
      end +
      '%, var(--si-track-bg) ' +
      end +
      '%)';
  }

  function createVisibilityController(el, onStateChange) {
    var visible = true;
    if (typeof window.IntersectionObserver === 'function') {
      var io = new window.IntersectionObserver(
        function (entries) {
          if (entries && entries.length) {
            visible = entries[0].isIntersecting;
            onStateChange(visible);
          }
        },
        { rootMargin: '140px 0px' }
      );
      io.observe(el);
      return {
        isVisible: function () { return visible; },
        disconnect: function () { io.disconnect(); }
      };
    }
    return {
      isVisible: function () { return true; },
      disconnect: function () {}
    };
  }

  function buildSmoothPath(points) {
    if (!points || points.length < 2) return '';
    var d = 'M ' + points[0][0].toFixed(1) + ' ' + points[0][1].toFixed(1);
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i === 0 ? i : i - 1];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2 < points.length ? i + 2 : i + 1];

      var cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      var cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      var cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      var cp2y = p2[1] - (p3[1] - p1[1]) / 6;

      d +=
        ' C ' +
        cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' +
        cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' +
        p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  function sampleCurvePoint(points, t) {
    var clamped = clamp(t, 0, 1);
    var totalSegs = points.length - 1;
    var scaled = clamped * totalSegs;
    var idx = Math.min(Math.floor(scaled), totalSegs - 1);
    var localT = scaled - idx;
    var p1 = points[idx];
    var p2 = points[idx + 1];
    var smoothT = localT * localT * (3 - 2 * localT);
    return [lerp(p1[0], p2[0], localT), lerp(p1[1], p2[1], smoothT)];
  }

  /* Reusable silky radial glow defs for luminous comet particles (zero square clipping!) */
  function cometDefsHtml(uid) {
    return (
      '<radialGradient id="' + uid + '-aura-cyan" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98"/>' +
        '<stop offset="32%" stop-color="#00C8F0" stop-opacity="0.82"/>' +
        '<stop offset="68%" stop-color="#00C8F0" stop-opacity="0.22"/>' +
        '<stop offset="100%" stop-color="#00C8F0" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="' + uid + '-aura-magenta" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98"/>' +
        '<stop offset="32%" stop-color="#EC4899" stop-opacity="0.82"/>' +
        '<stop offset="68%" stop-color="#EC4899" stop-opacity="0.22"/>' +
        '<stop offset="100%" stop-color="#EC4899" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="' + uid + '-aura-amber" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98"/>' +
        '<stop offset="32%" stop-color="#F59E0B" stop-opacity="0.85"/>' +
        '<stop offset="68%" stop-color="#F59E0B" stop-opacity="0.24"/>' +
        '<stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>' +
      '</radialGradient>'
    );
  }

  function cometGroupHtml(uid, tone, coreColor, rAura) {
    var r = rAura || 11;
    return (
      '<g data-comet>' +
        '<circle class="si-comet-tail" r="' + (r * 0.48).toFixed(1) + '" fill="' + coreColor + '" opacity="0.28"/>' +
        '<circle class="si-comet-aura" r="' + r + '" fill="url(#' + uid + '-aura-' + tone + ')"/>' +
        '<circle class="si-comet-core" r="2.7" fill="#FFFFFF"/>' +
      '</g>'
    );
  }

  function positionComet(groupEl, x, y, tx, ty) {
    var circles = groupEl.children;
    if (circles.length >= 3) {
      circles[0].setAttribute('cx', tx.toFixed(1));
      circles[0].setAttribute('cy', ty.toFixed(1));
      circles[1].setAttribute('cx', x.toFixed(1));
      circles[1].setAttribute('cy', y.toFixed(1));
      circles[2].setAttribute('cx', x.toFixed(1));
      circles[2].setAttribute('cy', y.toFixed(1));
    }
  }

  /* ========================================================================
     BILINGUAL DATA DICTIONARY (PT-BR & EN — Executive Idiomatic Copy)
     ======================================================================== */

  var SYSTEMS_CATALOG = [
    {
      id: 'produthivia',
      indexLabel: '01 / 11',
      name: 'ProduthivIA',
      logoPath: 'assets/images/logos/produthivia.webp',
      logoBg: '#eff7fa',
      landingPath: 'produthivia-landing.html',
      demoPath: 'produthivia-demo.html',
      filters: ['todos', 'simulacao', 'destaques'],
      color: '#00C8F0',
      spark: [16, 15, 13, 14, 9, 7, 4],
      pt: {
        domain: 'Simulação & Processos',
        summary: 'Diagnóstico operacional, gêmeo digital de processos e matriz de priorização apoiados em IA com ganho comprovado em ciclos de 90 dias.',
        problem: 'Mapeia a empresa por processos (por voz, vídeo ou foto), identifica desperdícios ocultos e prioriza gargalos com validação matemática e evidência real.',
        arch: 'Gêmeo de Processo + Solver de Priorização',
        latency: '42 ms • Multi-Tenant',
        gov: 'ACATECH + Trilha ISO 42001',
        tags: ['Gêmeo Digital', 'Otimização', 'IA']
      },
      en: {
        domain: 'Simulation & Processes',
        summary: 'Operational diagnostics, process digital twin, and AI-backed prioritization matrix with evidence-based gains in 90-day cycles.',
        problem: 'Maps operations process by process (voice, video, or photo), uncovers hidden waste, and prioritizes bottlenecks with mathematical proof.',
        arch: 'Process Digital Twin + Priority Solver',
        latency: '42 ms • Multi-Tenant',
        gov: 'ACATECH + ISO 42001 Audit',
        tags: ['Digital Twin', 'Optimization', 'AI']
      }
    },
    {
      id: 'capacittai',
      indexLabel: '02 / 11',
      name: 'CapacittAI',
      logoPath: 'assets/images/logos/capacittai.webp',
      logoBg: '#ffffff',
      landingPath: 'capacittai-landing.html',
      demoPath: 'capacittai-demo/',
      filters: ['todos', 'educacao', 'ia', 'destaques'],
      color: '#F59E0B',
      spark: [18, 16, 13, 10, 9, 6, 4],
      pt: {
        domain: 'Educação & IA Corporativa',
        summary: 'Treinamento corporativo gamificado com IA gerado automaticamente a partir dos manuais, normas e procedimentos da empresa.',
        problem: 'Transforma documentação técnica em trilhas obrigatórias por cargo, tutor virtual de IA e painéis gerenciais de domínio por equipe.',
        arch: 'RAG Documental + Gamificação + Perfis',
        latency: '34 ms • SaaS Isolado',
        gov: 'Certificação Auditável',
        tags: ['RAG Privado', 'Trilhas IA', 'Gamificação']
      },
      en: {
        domain: 'Corporate AI Training',
        summary: 'Gamified corporate training generated automatically by AI directly from company manuals, standards, and operating procedures.',
        problem: 'Turns technical documentation into role-based learning tracks, virtual AI tutoring, and measurable team mastery dashboards.',
        arch: 'Private Document RAG + Gamification',
        latency: '34 ms • Isolated SaaS',
        gov: 'Auditable Certification',
        tags: ['Private RAG', 'AI Tracks', 'Gamification']
      }
    },
    {
      id: 'presenthia',
      indexLabel: '03 / 11',
      name: 'Presenthia',
      logoPath: 'assets/images/logos/presenthia.webp',
      logoBg: '#fbf8f4',
      landingPath: 'presenthia-landing.html',
      demoPath: 'presenthia-demo.html',
      filters: ['todos', 'ia', 'destaques'],
      color: '#00C8F0',
      spark: [16, 14, 11, 12, 7, 5, 3],
      pt: {
        domain: 'IA & Atendimento',
        summary: 'Atendente autônomo com IA no WhatsApp, qualificação comercial em tempo real, agenda integrada e funil CRM 24/7.',
        problem: 'Responde clientes instantaneamente com a base oficial da empresa, agenda horários e faz transbordo qualificado para a equipe humana.',
        arch: 'Agente LLM + Fila Real-Time + Kanban',
        latency: '28 ms • WhatsApp API',
        gov: 'LGPD + Dados Próprios',
        tags: ['WhatsApp IA', 'Funil CRM', 'Agenda 24/7']
      },
      en: {
        domain: 'AI Customer Service',
        summary: 'Autonomous WhatsApp AI assistant with real-time sales qualification, integrated scheduling, and 24/7 CRM funnel orchestration.',
        problem: 'Answers leads immediately using official company knowledge, books appointments, and hands off qualified opportunities to human reps.',
        arch: 'LLM Agent + Live Queue + Kanban',
        latency: '28 ms • WhatsApp API',
        gov: 'GDPR/LGPD + Owned Data',
        tags: ['WhatsApp AI', 'CRM Funnel', '24/7 Desk']
      }
    },
    {
      id: 'eckkoai',
      indexLabel: '04 / 11',
      name: 'EckkoAI',
      logoPath: 'assets/images/logos/eckkoai.webp',
      logoBg: '#f8f8f8',
      landingPath: 'eckkoai-landing.html',
      demoPath: 'eckkoai-demo.html',
      filters: ['todos', 'ia', 'criatividade'],
      color: '#EC4899',
      spark: [16, 13, 15, 10, 8, 6, 4],
      pt: {
        domain: 'IA Generativa & Vídeo',
        summary: 'Estúdio multi-tenant de vídeo com avatar digital, clonagem de voz, roteiro por IA e aprovação etapa por etapa.',
        problem: 'Escala comunicação executiva e treinamentos sem agenda de estúdio, com legendas sincronizadas e formatos prontos para cada canal.',
        arch: 'Pipeline Generativo + Editor Web',
        latency: 'Render Cloud + Browser',
        gov: 'Aprovação Editorial',
        tags: ['Avatar IA', 'Multi-Tenant', 'Vídeo']
      },
      en: {
        domain: 'Generative AI & Video',
        summary: 'Multi-tenant digital avatar video studio with voice synthesis, AI scriptwriting, scene editing, and stage-gate approval.',
        problem: 'Scales executive communication and training videos without studio bottlenecks, synced captions, and multi-channel formats.',
        arch: 'Generative Pipeline + Web Editor',
        latency: 'Cloud + Browser Render',
        gov: 'Editorial Approval Flow',
        tags: ['AI Avatar', 'Multi-Tenant', 'Video']
      }
    },
    {
      id: 'strikeflow3',
      indexLabel: '05 / 11',
      name: 'StrikeFlow3',
      logoPath: 'assets/images/logos/strikeflow3.webp',
      logoBg: '#faf8f3',
      landingPath: 'strikeflow3-landing.html',
      demoPath: 'strikeflow3-demo.html',
      filters: ['todos', 'simulacao', 'destaques'],
      color: '#F59E0B',
      spark: [18, 12, 14, 9, 10, 5, 3],
      pt: {
        domain: 'Simulação & Quant IA',
        summary: 'Engenharia quantitativa em tempo real, simulação em conta testada, robôs metódicos, travas de risco e conselho de IA.',
        problem: 'Substitui decisões impulsivas por leitura quantitativa, previsões com prova visual e gestão de risco automatizada em alta frequência.',
        arch: 'Motor Quant Real-Time + Simulador',
        latency: '19 ms • WebSocket',
        gov: 'Travas de Risco Auditáveis',
        tags: ['Simulador', 'Real-Time', 'Quant IA']
      },
      en: {
        domain: 'Simulation & Quant AI',
        summary: 'Real-time quantitative engineering, simulated account backtesting, algorithmic strategies, risk locks, and AI advisory board.',
        problem: 'Replaces impulsive decisions with quantitative signals, verifiable forecasts, and automated high-frequency risk controls.',
        arch: 'Real-Time Quant Engine + Simulator',
        latency: '19 ms • WebSocket',
        gov: 'Auditable Risk Locks',
        tags: ['Simulator', 'Real-Time', 'Quant AI']
      }
    },
    {
      id: 'edumaxia',
      indexLabel: '06 / 11',
      name: 'EduMaxia',
      logoPath: 'assets/images/logos/edumaxia.webp',
      logoBg: '#f8fafd',
      landingPath: 'edumaxia-entrar.html',
      demoPath: 'edumaxia-demo.html',
      filters: ['todos', 'educacao'],
      color: '#0284C7',
      spark: [16, 14, 14, 10, 9, 6, 5],
      pt: {
        domain: 'Educação & IA Federada',
        summary: 'Plataforma completa para redes de ensino com autenticação federada Keycloak SSO, portais por perfil e IA para docentes.',
        problem: 'Unifica secretaria, merenda, vida escolar e planejamento pedagógico com IA sob login único e governança municipal.',
        arch: 'Multi-Perfil + Keycloak SSO + IA',
        latency: '31 ms • Containers',
        gov: 'OIDC / SAML / LGPD',
        tags: ['Keycloak SSO', 'Multi-Perfil', 'EdTech IA']
      },
      en: {
        domain: 'Federated EdTech AI',
        summary: 'End-to-end school network platform with federated Keycloak SSO authentication, role portals, and AI teaching assistants.',
        problem: 'Unifies administration, nutrition logistics, student records, and AI lesson planning under single sign-on governance.',
        arch: 'Multi-Role + Keycloak SSO + AI',
        latency: '31 ms • Containers',
        gov: 'OIDC / SAML / Privacy',
        tags: ['Keycloak SSO', 'Multi-Role', 'EdTech AI']
      }
    },
    {
      id: 'bellavitia',
      indexLabel: '07 / 11',
      name: 'Bellavitia',
      logoPath: 'assets/images/logos/bellavitia.webp',
      logoBg: '#fbf8f2',
      landingPath: 'bellavitia-landing.html',
      demoPath: 'bellavitia-demo.html',
      filters: ['todos', 'educacao'],
      color: '#EC4899',
      spark: [18, 15, 13, 12, 9, 7, 5],
      pt: {
        domain: 'Saúde & Visão IA',
        summary: 'Plataforma de saúde com treino assistido pela câmera (visão computacional), prato pela foto e cofre estruturado de exames.',
        problem: 'Integra paciente, médico, nutricionista e personal no mesmo plano vivo com controle granular de privacidade e histórico clínico.',
        arch: 'Visão Computacional + Cofre Cifrado',
        latency: '35 ms • Cloud',
        gov: 'Privacidade Granular LGPD',
        tags: ['Visão IA', 'Cofre Exames', 'HealthTech']
      },
      en: {
        domain: 'Health & Vision AI',
        summary: 'Digital health platform featuring camera-guided workouts (computer vision), meal photo tracking, and encrypted exam vault.',
        problem: 'Connects patients, doctors, nutritionists, and trainers on one living plan with granular consent and structured records.',
        arch: 'Computer Vision + Encrypted Vault',
        latency: '35 ms • Cloud',
        gov: 'Granular Health Privacy',
        tags: ['Vision AI', 'Exam Vault', 'HealthTech']
      }
    },
    {
      id: 'solochordys',
      indexLabel: '08 / 11',
      name: 'Solochordys',
      logoPath: 'assets/images/logos/solochordys.webp',
      logoBg: '#fbf7f0',
      landingPath: 'solochordys-landing.html',
      demoPath: 'solochordys-demo.html',
      filters: ['todos', 'educacao', 'criatividade'],
      color: '#F59E0B',
      spark: [17, 16, 12, 11, 8, 6, 4],
      pt: {
        domain: 'Áudio IA & Estúdio',
        summary: 'Plataforma SSR em Next.js com separação de faixas por IA, cifras sincronizadas em 3 níveis e retorno interativo em tempo real.',
        problem: 'Escuta o aluno tocar ou cantar e devolve avaliação técnica precisa com estúdio multi-instrumento direto no navegador.',
        arch: 'Next.js SSR + Audio IA Engine',
        latency: '24 ms • Edge SSR',
        gov: 'White-Label Escolas',
        tags: ['Next.js SSR', 'Audio IA', 'Estúdio Web']
      },
      en: {
        domain: 'Audio AI & Studio',
        summary: 'Next.js SSR music education studio with AI stem separation, 3-tier synced chords, and real-time playing feedback.',
        problem: 'Listens to instrument and vocal practice to deliver accurate technical feedback directly in the browser.',
        arch: 'Next.js SSR + Audio AI Engine',
        latency: '24 ms • Edge SSR',
        gov: 'School White-Label',
        tags: ['Next.js SSR', 'Audio AI', 'Web Studio']
      }
    },
    {
      id: 'parthituria',
      indexLabel: '09 / 11',
      name: 'Parthituria',
      logoPath: 'assets/images/logos/parthituria.webp',
      logoBg: '#faf8f1',
      landingPath: 'parthituria-landing.html',
      demoPath: 'parthituria-demo/',
      filters: ['todos', 'criatividade'],
      color: '#EC4899',
      spark: [16, 14, 13, 9, 10, 6, 4],
      pt: {
        domain: 'Engenharia Vetorial',
        summary: 'Estúdio coral SATB que separa vozes por IA e renderiza gravura musical vetorial de alta densidade com mesa de ensaio sincronizada.',
        problem: 'Desenha milhares de traçados vetoriais nítidos em qualquer zoom sincronizados ao áudio separado por naipe no navegador.',
        arch: 'Engine Vetorial SVG + DSP Áudio',
        latency: '60 fps • Client Sync',
        gov: 'Precisão Vetorial',
        tags: ['SVG Vetorial', 'Separação IA', 'Player']
      },
      en: {
        domain: 'Vector Engineering',
        summary: 'SATB choral studio using AI voice separation and high-density vector music engraving synced to an interactive rehearsal mixer.',
        problem: 'Renders thousands of razor-sharp vector strokes at any zoom level synchronized with per-section audio playback.',
        arch: 'SVG Vector Engine + Audio DSP',
        latency: '60 fps • Client Sync',
        gov: 'Vector Precision',
        tags: ['Vector SVG', 'AI Stem Split', 'Player']
      }
    },
    {
      id: 'ohmnitouria',
      indexLabel: '10 / 11',
      name: 'Ohmnitouria',
      logoPath: 'assets/images/logos/ohmnitouria.webp',
      logoBg: '#faf8f3',
      landingPath: 'ohmnitouria-landing.html',
      demoPath: 'ohmnitouria-demo.html',
      filters: ['todos', 'criatividade'],
      color: '#00C8F0',
      spark: [17, 15, 13, 11, 8, 5, 4],
      pt: {
        domain: 'VR 360° & 4D com IA',
        summary: 'Estúdio de passeios imersivos 360° para óculos VR e salas 4D, com roteiro cena a cena por IA, áudio espacial 3D e fila GPU 8K.',
        problem: 'Viabiliza experiências imersivas 360° a partir de vídeo ou mapa 3D real com prévia interativa no navegador e render em GPU.',
        arch: 'WebXR 360° + Roteiro IA + GPU 8K',
        latency: '60 fps • VR/4D',
        gov: 'Multi-Cliente Isolado',
        tags: ['VR 360°', 'Roteiro IA', 'GPU 8K']
      },
      en: {
        domain: '360° VR & 4D with AI',
        summary: '360° immersive tour studio for VR headsets and 4D theaters featuring AI scene scripting, spatial 3D audio, and 8K GPU rendering.',
        problem: 'Makes 360° VR productions viable from real video or 3D maps with live browser preview and automated GPU render queues.',
        arch: 'WebXR 360° + AI Script + 8K GPU',
        latency: '60 fps • VR/4D',
        gov: 'Isolated Multi-Client',
        tags: ['360° VR', 'AI Scripting', '8K GPU']
      }
    },
    {
      id: 'vittoriai',
      indexLabel: '11 / 11',
      name: 'VittorAI',
      logoPath: 'assets/images/logos/vittoriai.webp',
      logoBg: '#f2f2f0',
      landingPath: 'vittoriai-landing.html',
      demoPath: null,
      filters: ['todos', 'simulacao', 'ia', 'destaques'],
      color: '#0284C7',
      spark: [17, 15, 12, 11, 8, 6, 4],
      pt: {
        domain: 'Agentes IA & Copiloto',
        summary: 'Agentes de IA para escritórios de assessoria de investimentos: carteiras, CRM, reuniões, contratos, compliance e Copiloto privado.',
        problem: 'Reúne a operação do escritório sob chave cifrada com Copiloto de IA que respeita permissões por função (gestão, assessor e compliance).',
        arch: 'Multi-Agentes LLM + Copiloto RAG',
        latency: '36 ms • API Cifrada',
        gov: 'ISO 42001 • Compliance',
        tags: ['Agentes IA', 'Copiloto', 'CRM Cifrado']
      },
      en: {
        domain: 'AI Agents & Copilot',
        summary: 'AI agents for investment advisory offices uniting portfolios, CRM, meetings, contracts, compliance, and a private AI Copilot.',
        problem: 'Centralizes advisory operations under office-encrypted keys with role-aware AI Copilot access across leadership and compliance.',
        arch: 'Multi-Agent LLM + Private Copilot',
        latency: '36 ms • Encrypted API',
        gov: 'ISO 42001 • Compliance',
        tags: ['AI Agents', 'Copilot', 'Encrypted CRM']
      }
    },
    {
      id: 'sob-medida',
      indexLabelPt: 'SOB MEDIDA',
      indexLabelEn: 'BESPOKE',
      namePt: 'Sistemas & Simuladores Sob Medida',
      nameEn: 'Bespoke Systems & Simulators',
      logoPath: 'assets/images/favicon-simbolo-192.png',
      logoSrcset: 'assets/images/favicon-simbolo-192.png 1x, assets/images/favicon-simbolo-512.png 2x',
      logoBg: 'linear-gradient(135deg, #f0f9ff 0%, #fdf2f8 52%, #fffbeb 100%)',
      isCustomLogo: true,
      landingPath: null,
      demoPath: null,
      filters: ['todos', 'simulacao', 'destaques'],
      color: '#0284C7',
      spark: [17, 14, 12, 9, 7, 5, 2],
      pt: {
        domain: 'Engenharia Enterprise',
        summary: 'Arquitetura e código próprios de plataformas web, integração IoT/ERP, agentes de IA e simuladores matemáticos para seu desafio.',
        problem: 'As 11 aplicações acima nasceram de problemas reais sem solução de prateleira. Trazemos +30 anos de engenharia para construir o seu sistema.',
        arch: 'Full-Stack + IoT/ERP + Solver MILP',
        latency: '< 40 ms • SLA 99,98%',
        gov: 'ISO 56002 & ISO 42001',
        tags: ['Sob Medida', 'IoT → ERP', '+30 Anos Eng.']
      },
      en: {
        domain: 'Enterprise Engineering',
        summary: 'Custom full-stack architecture for web platforms, IoT/ERP integration, AI agents, and mathematical simulators tailored to your challenge.',
        problem: 'All 11 production apps above started from challenges no off-the-shelf tool solved. We bring 30+ years of engineering to build yours.',
        arch: 'Full-Stack + IoT/ERP + MILP Solver',
        latency: '< 40 ms • 99.98% SLA',
        gov: 'ISO 56002 & ISO 42001',
        tags: ['Bespoke', 'IoT → ERP', '30+ Yrs Eng.']
      }
    }
  ];

  function getAppLocalized(app, lang) {
    var copy = app[lang] || app.pt;
    return {
      id: app.id,
      indexLabel: app.isCustomLogo ? (lang === 'en' ? app.indexLabelEn : app.indexLabelPt) : app.indexLabel,
      name: app.isCustomLogo ? (lang === 'en' ? app.nameEn : app.namePt) : app.name,
      logoPath: app.logoPath,
      logoSrcset: app.logoSrcset,
      logoBg: app.logoBg,
      isCustomLogo: app.isCustomLogo,
      landingPath: app.landingPath,
      demoPath: app.demoPath,
      filters: app.filters,
      color: app.color,
      spark: app.spark,
      domain: copy.domain,
      summary: copy.summary,
      problem: copy.problem,
      arch: copy.arch,
      latency: copy.latency,
      gov: copy.gov,
      tags: copy.tags
    };
  }

  function findSystemById(id, lang) {
    for (var i = 0; i < SYSTEMS_CATALOG.length; i++) {
      if (SYSTEMS_CATALOG[i].id === id) return getAppLocalized(SYSTEMS_CATALOG[i], lang);
    }
    return null;
  }

  var COPY = {
    pt: {
      sim: {
        eyebrow: 'Simulador Live • Motor de Otimização & IA',
        title: 'Simulador Interativo de IA & Otimização em Tempo Real',
        subtitle: 'Ajuste variáveis operacionais e observe a curva otimizada pela SmartInovaT convergir frente à operação convencional.',
        converged: 'Solver Convergido • 100%',
        running: 'Executando Solver...',
        runningPct: function (p) { return 'Executando Solver • ' + p + '%'; },
        convLabel: function (p) { return 'Fronteira de Pareto • Convergência ' + p + '%'; },
        diagTag: 'Diagnóstico do Cenário',
        volLabel: 'Volume & Variáveis Ativas',
        volUnit: function (v) { return v + ' variáveis'; },
        autLabel: 'Autonomia de IA & Heurísticas',
        horLabel: 'Horizonte de Simulação',
        horUnit: function (v) { return v + (v === 1 ? ' mês' : ' meses'); },
        metaEngine: 'Motor de Decisão',
        metaGov: 'Governança',
        metaInt: 'Integração',
        playBtn: 'Rodar Simulação',
        playAria: 'Rodar simulação de convergência',
        legendBase: 'Baseline',
        legendOpt: 'SmartInovaT IA',
        optimalSuffix: '% ótimo',
        kpiEff: 'Ganho de Eficiência',
        kpiCost: 'Redução Custo/Tempo',
        kpiConf: 'Confiabilidade Preditiva',
        kpiLat: 'Tempo de Resposta',
        footerLabel: 'Cenários de simulação disponíveis — clique para alternar instantaneamente:',
        svgAria: 'Gráfico interativo comparando linha de base e curva otimizada com IA',
        scenarios: [
          {
            label: 'Otimização de Processos & Gargalos',
            shortTitle: 'Sequenciamento & Fluxo Contínuo',
            diagnosis: 'Identifica gargalos invisíveis entre máquinas, filas e setups, recalculando o sequenciamento ótimo em segundos para maximizar vazão.',
            engine: 'Heurística MILP + Restrições',
            governance: 'ISO 42001 • Rastreável',
            integration: 'ERP + IoT / Chão de Fábrica'
          },
          {
            label: 'Agentes de IA & Previsão',
            shortTitle: 'Orquestração Cognitiva & Séries Preditivas',
            diagnosis: 'Agentes autônomos analisam demanda, anomalias e contratos continuamente, antecipando desvios operacionais antes que virem custo.',
            engine: 'Agentes LLM + Séries Temporais',
            governance: 'ISO 42001 • Guardrails Ativos',
            integration: 'CRM, WhatsApp, APIs & BI'
          },
          {
            label: 'Simulador Gêmeo Digital',
            shortTitle: 'Cenários What-If & Simulação Monte Carlo',
            diagnosis: 'Testa centenas de cenários de capacidade, estoque e manutenção em ambiente virtual seguro antes de investir ou alterar a operação física.',
            engine: 'Gêmeo Digital + Monte Carlo',
            governance: 'ACATECH + ISO 56002',
            integration: 'Sensores LPWAN, CNC & ERP'
          },
          {
            label: 'Arquitetura de Sistemas Críticos',
            shortTitle: 'Engenharia Web Full-Stack & Alta Concorrência',
            diagnosis: 'Substitui planilhas frágeis e sistemas desconectados por plataformas web próprias de baixa latência, identidade federada e observabilidade.',
            engine: 'Microsserviços + Telemetria',
            governance: 'Keycloak SSO + ISO 42001',
            integration: 'Cloud Isolada, Web & Mobile'
          }
        ]
      },
      pipe: {
        eyebrow: 'Arquitetura Viva • Fluxo Espectral SmartInovaT',
        title: 'Do Dado Operacional à Decisão Otimizada em Produção',
        subtitle: 'Quatro camadas integradas que conectam o mundo físico, a inteligência artificial, a simulação matemática e o software corporativo.',
        statusAuto: function (n) { return 'Fluxo Contínuo • Etapa ' + n + '/04'; },
        statusManual: function (n) { return 'Inspeção Manual • Etapa ' + n + '/04'; },
        kickerDeliverables: function (n) { return 'Etapa ' + n + ' • Entregáveis Chave'; },
        kickerStack: 'Stack & Protocolos',
        svgAria: 'Diagrama espectral animado de 4 estágios de arquitetura',
        stages: [
          {
            num: '01',
            title: 'Captura & Integração',
            shortDesc: 'IoT, ERPs, APIs e dados operacionais coletados sem atrito.',
            telemetry: 'IoT/ERP • 1,2k evt/s',
            color: '#00C8F0',
            detailTitle: 'Ponte Físico-Digital: Coleta Confiável na Origem',
            deliverables: [
              'Conectividade direta com ERPs, APIs corporativas, bancos legados e sensores industriais (IoT/M2M/LPWAN).',
              'Normalização, validação de integridade e pipelines de dados em tempo real com rastreabilidade ponta-a-ponta.',
              'Base estruturada pronta para alimentar modelos de IA sem depender de planilhas manuais.'
            ],
            stack: ['REST / Webhooks', 'MQTT & LPWAN', 'ERP Connectors', 'PostgreSQL / Time-Series', 'Retrofitting CNC'],
            impact: 'Eliminação de 100% do apontamento manual crítico'
          },
          {
            num: '02',
            title: 'Inteligência Artificial',
            shortDesc: 'Modelos preditivos, visão computacional e agentes LLM.',
            telemetry: 'IA + Visão • 98,4%',
            color: '#EC4899',
            detailTitle: 'Camada Cognitiva: Previsão, Visão e Agentes Autônomos',
            deliverables: [
              'Agentes de IA treinados sobre a base documental e regras do seu negócio com guardrails auditáveis.',
              'Modelos preditivos de demanda, qualidade e manutenção para antecipar falhas e perdas de margem.',
              'Visão computacional aplicada à inspeção óptica e automação inteligente de fluxos repetitivos.'
            ],
            stack: ['LLMs & RAG Privado', 'Visão Computacional', 'Python / PyTorch', 'Séries Temporais', 'Guardrails ISO 42001'],
            impact: 'Detecção antecipada de anomalias e ganho cognitivo 24/7'
          },
          {
            num: '03',
            title: 'Simulador & Solver',
            shortDesc: 'Gêmeos digitais, cenários what-if e otimização matemática.',
            telemetry: 'Solver • 42 cenários/s',
            color: '#F59E0B',
            detailTitle: 'Motor de Otimização: Decisão Testada Antes de Executar',
            deliverables: [
              'Gêmeos digitais de processos para simular capacidade, gargalos, filas e impactos financeiros.',
              'Motores matemáticos (MILP, heurísticas e Monte Carlo) que calculam a combinação ótima sob restrições reais.',
              'Comparação clara entre cenário atual (baseline) e cenário otimizado com projeção de ROI.'
            ],
            stack: ['Otimização MILP', 'Gêmeo Digital', 'Monte Carlo', 'Heurísticas Avançadas', 'Matriz de Priorização'],
            impact: 'Decisões de alocação validadas com risco operacional mínimo'
          },
          {
            num: '04',
            title: 'Sistema em Produção',
            shortDesc: 'Plataformas web sob medida, dashboards e governança ISO 42001.',
            telemetry: 'ISO 42001 • 99,98% SLA',
            color: '#0284C7',
            detailTitle: 'Operação Viva: Software Próprio, Seguro e Auditável',
            deliverables: [
              'Aplicações web sob medida rápidas, responsivas e integradas ao dia a dia da equipe (zero software de prateleira engessado).',
              'Autenticação federada corporativa, painéis executivos em tempo real e arquitetura em containers isolados.',
              'Governança contínua alinhada às normas internacionais ISO 56002 (Inovação) e ISO 42001 (IA Responsável).'
            ],
            stack: ['React / Next.js', 'Node / Python APIs', 'Keycloak SSO', 'Docker & Cloud', 'ISO 42001 & 56002'],
            impact: 'Sistema em produção real respaldado por 11+ apps operados'
          }
        ]
      },
      matrix: {
        eyebrow: 'Ecossistema Vivo • 11 Aplicações Próprias com Logomarcas Oficiais',
        title: 'Portfólio Real de IA, Sistemas & Simuladores em Produção',
        subtitle: 'Todas as 11 soluções próprias da SmartInovaT com suas identidades oficiais — clique em qualquer cartão para inspecionar a arquitetura ou abrir a página dedicada.',
        statusPill: '11 Apps Oficiais + Sob Medida',
        svgAria: 'Mapa neural conectando o núcleo SmartInovaT aos quatro clusters de soluções',
        hubCoreTitle: 'Núcleo SmartInovaT',
        hubCoreSub: '11 Apps • Sob Medida',
        clusters: [
          { title: 'IA & Agentes', sub: 'Presenthia • VittorAI • EckkoAI' },
          { title: 'Simulação & Solvers', sub: 'ProduthivIA • StrikeFlow3' },
          { title: 'Educação & Saúde IA', sub: 'CapacittAI • EduMaxia • Bellavitia' },
          { title: 'Criatividade & VR 4D', sub: 'Ohmnitouria • Parthituria' }
        ],
        filters: [
          { id: 'todos', label: 'Todos (11+ Soluções)', dot: '#10B981', hubIdx: -1 },
          { id: 'simulacao', label: 'Simulação & Processos', dot: '#F59E0B', hubIdx: 1 },
          { id: 'ia', label: 'IA & Agentes', dot: '#00C8F0', hubIdx: 0 },
          { id: 'educacao', label: 'Educação & Saúde IA', dot: '#EC4899', hubIdx: 2 },
          { id: 'criatividade', label: 'Criatividade & VR 4D', dot: '#0284C7', hubIdx: 3 }
        ],
        showing: function (n) { return 'Exibindo ' + n + (n === 1 ? ' solução' : ' soluções'); },
        liveBadge: 'Em Produção',
        archKey: 'Arquitetura',
        teleKey: 'Telemetria',
        govKey: 'Governança',
        btnOfficial: 'Ver Página Oficial ↗',
        btnDemo: 'Abrir Demo ↗',
        btnBookDemo: 'Solicitar Demo →',
        btnCustom: 'Solicitar Arquitetura Sob Medida →',
        cardExtPage: 'Página ↗',
        cardExtConsult: 'Consultar →',
        customBadgeLabel: 'Sob Medida',
        customCardBrand: 'SmartInovaT Custom'
      },
      pain: {
        eyebrow: 'Diagnóstico por Desafio • Orientado ao Problema Real',
        title: 'Comece pela Dor da Operação — Veja a Rota de IA, Simulador & Sistema',
        subtitle: 'Selecione um dos 6 desafios executivos abaixo para visualizar o roteamento causal completo do sintoma ao resultado mensurável.',
        routePrefix: 'Rota Ativa • ',
        svgAria: 'Diagrama causal animado conectando sintoma operacional ao motor de IA e impacto',
        svgSt1: '01 • SINTOMA OPERACIONAL',
        svgSt1Sub: 'Diagnóstico da origem real do gargalo',
        svgSt2: '02 • MOTOR IA / SIMULADOR / SISTEMA',
        svgSt2Sub: 'Engenharia própria • Código em produção',
        svgSt3: '03 • IMPACTO & KPIS ALVO',
        svgSt3Sub: 'ROI validado • Governança ISO 42001',
        col1: '01 • Sintoma Raiz',
        col2: '02 • Arquitetura Recomendada',
        col3: '03 • Impacto & Próximo Passo',
        customMini: 'Sob Medida',
        scenarios: [
          {
            code: 'DESAFIO 01',
            title: 'Paradas & Gargalos Sem Previsibilidade',
            quote: '“Minha máquina ou fila para e só descubro quando o lote já atrasou.”',
            color: '#00C8F0',
            svgSymptom: 'Cegueira de turno e parada reativa',
            svgEngine: 'IoT + IA Preditiva + Gêmeo Digital',
            svgOutcome: 'Alertas prévios e +28% uptime',
            rootDetail: 'Sem aquisição contínua de sinais operacionais, a equipe apaga incêndios em vez de antecipar desvios de ciclo, temperatura ou gargalo.',
            solutionDetail: 'Conectamos sensores/máquinas via IoT/LPWAN diretamente ao motor de IA preditiva e ao gêmeo digital para priorizar paradas antes da quebra.',
            impactDetail: 'Redução consistente de paradas não planejadas, histórico auditável de OEE e roadmap de otimização validado em piloto.',
            kpis: ['-34% paradas inesperadas', 'Visibilidade 24/7 em tempo real'],
            relatedAppId: 'produthivia'
          },
          {
            code: 'DESAFIO 02',
            title: 'ERP Desconectado & Planilhas Manuais',
            quote: '“Cada área leva uma planilha diferente e o ERP não fala com a operação.”',
            color: '#0284C7',
            svgSymptom: 'Dados soltos e retrabalho manual',
            svgEngine: 'Ponte ERP + Sistema Web Próprio',
            svgOutcome: 'Fonte única real em < 40 ms',
            rootDetail: 'Apontamentos em papel e integrações frágeis geram divergência de estoque, custo real distorcido e decisões baseadas em fotos antigas.',
            solutionDetail: 'Desenvolvemos a camada de integração direta entre ativos, APIs e ERP corporativo com painéis web sob medida e rastreabilidade ponta a ponta.',
            impactDetail: 'Eliminação de redigitação manual, conciliação fiel entre físico e financeiro e indicadores executivos instantâneos.',
            kpis: ['0 apontamento duplicado', 'SLA 99,98% em nuvem'],
            relatedAppId: 'sob-medida'
          },
          {
            code: 'DESAFIO 03',
            title: 'Decisões Sem Simulação What-If',
            quote: '“Precisamos decidir CAPEX, mix ou capacidade sem testar no escuro.”',
            color: '#F59E0B',
            svgSymptom: 'Risco alto em CAPEX e alocação',
            svgEngine: 'Simulador Monte Carlo + MILP',
            svgOutcome: 'Cenários validados pré-CAPEX',
            rootDetail: 'Alterar turnos, estoques ou investimentos sem simulação matemática expõe a operação a gargalos secundários e retorno abaixo do esperado.',
            solutionDetail: 'Construímos simuladores interativos e gêmeos digitais que executam milhares de iterações sob restrições reais de margem e capacidade.',
            impactDetail: 'Decisões estratégicas embasadas em fronteira de Pareto, com projeção confiável de ROI e sensibilidade a risco.',
            kpis: ['10.000+ cenários simulados', 'IC 95% de confiabilidade'],
            relatedAppId: 'strikeflow3'
          },
          {
            code: 'DESAFIO 04',
            title: 'Refugo Alto & Inspeção Visual Manual',
            quote: '“A qualidade oscila no fim do turno por fadiga na inspeção humana.”',
            color: '#EC4899',
            svgSymptom: 'Fadiga visual e perda por lote',
            svgEngine: 'Visão Computacional + QA IA',
            svgOutcome: 'Inspeção 24/7 com 98,4% precisão',
            rootDetail: 'Inspeção visual repetitiva sofre com fadiga e subjetividade, deixando escapar defeitos ou descartando peças conformes.',
            solutionDetail: 'Aplicamos engenharia de visão computacional treinada sobre padrões reais da peça ou processo, integrada a alertas e registro fotográfico.',
            impactDetail: 'Padronização rigorosa do critério de aceite, queda de refugo e rastreabilidade visual por ordem de produção.',
            kpis: ['98,4% precisão óptica', 'Rastreabilidade por peça/lote'],
            relatedAppId: 'bellavitia'
          },
          {
            code: 'DESAFIO 05',
            title: 'Atendimento & Rotinas Repetitivas Lentas',
            quote: '“Perdemos vendas fora do horário e a equipe trava em triagens manuais.”',
            color: '#00C8F0',
            svgSymptom: 'Fila comercial lenta e triagem',
            svgEngine: 'Agentes IA (WhatsApp + Copiloto)',
            svgOutcome: 'Resposta 24/7 e funil qualificado',
            rootDetail: 'Profissionais experientes perdem horas respondendo dúvidas recorrentes, consolidando documentos ou organizando agendas manualmente.',
            solutionDetail: 'Implantamos agentes conversacionais e copilotos privados conectados à base documental, CRM e agenda com transbordo humano inteligente.',
            impactDetail: 'Qualificação comercial instantânea a qualquer hora e equipe focada em negociações e análises de alto valor.',
            kpis: ['Resposta < 5 segundos 24/7', '+40% produtividade comercial'],
            relatedAppId: 'presenthia'
          },
          {
            code: 'DESAFIO 06',
            title: 'Uso de IA Sem Governança & Risco Oculto',
            quote: '“A equipe usa IA pública sem política e a inovação trava na rotina.”',
            color: '#F59E0B',
            svgSymptom: 'Shadow AI e inovação sem escala',
            svgEngine: 'ISO 42001 + ISO 56002 + Trilhas',
            svgOutcome: 'IA auditável e adoção real',
            rootDetail: 'Dados sensíveis colados em ferramentas abertas criam passivo jurídico, enquanto softwares novos perdem adesão por falta de capacitação.',
            solutionDetail: 'Estruturamos políticas, matriz de risco ISO 42001, funil contínuo ISO 56002 e capacitação gamificada sobre os manuais da própria empresa.',
            impactDetail: 'Escala segura de Inteligência Artificial com auditoria executiva, proteção de dados e domínio real pela equipe.',
            kpis: ['100% conformidade ISO 42001', 'Adoção mensurável por equipe'],
            relatedAppId: 'capacittai'
          }
        ]
      },
      arch: {
        eyebrow: 'Arquitetura Ponta a Ponta • Zero Elos Quebrados',
        title: 'Do Chão de Fábrica e APIs à IA, Simuladores e Software em Produção',
        subtitle: 'Todas as 4 camadas sob o mesmo teto de engenharia — clique em qualquer camada para inspecionar protocolos, entregáveis e provas em campo.',
        statusPill: 'Barramento Espectral • 4 Camadas',
        svgAria: 'Arquitetura em 4 camadas com fluxo animado de telemetria e decisão',
        busUp: 'DADOS & TELEMETRIA ▲',
        busDn: 'DECISÃO & CONTROLE ▼',
        selectedLayer: function (n) { return 'Camada ' + n + ' Selecionada'; },
        stackKicker: 'Stack & Protocolos',
        proofKicker: 'Provas em Produção & Campo',
        layers: [
          {
            num: '04',
            label: 'Camada 04 • Sistemas Web & Governança',
            shortLabel: '04. Sistemas & ISO',
            subtitle: 'Plataformas Web, Keycloak SSO & ISO 42001/56002',
            color: '#F59E0B',
            y: 20,
            summary: 'A camada onde a operação e a diretoria atuam diariamente: aplicações web rápidas, segurança federada, containers isolados e governança auditável.',
            bullets: [
              'Interfaces web modernas (React / Next.js SSR) com dashboards executivos em tempo real e zero atrito.',
              'Autenticação federada Keycloak, CSP restritiva, isolamento multi-tenant e trilha completa de auditoria.',
              'Governança contínua de IA (ISO 42001) e portfólio de inovação (ISO 56002).'
            ],
            stack: ['React / Next.js', 'Keycloak SSO', 'Docker Isolado', 'ISO 42001', 'ISO 56002'],
            proofApps: ['EduMaxia', 'VittorAI', 'CapacittAI']
          },
          {
            num: '03',
            label: 'Camada 03 • IA & Simuladores Gêmeo Digital',
            shortLabel: '03. IA & Simuladores',
            subtitle: 'Agentes LLM, Visão Computacional, Monte Carlo & Solvers MILP',
            color: '#EC4899',
            y: 78,
            summary: 'O núcleo cognitivo e matemático: transforma dados limpos em previsões confiáveis, otimização de restrições e automação inteligente supervisionada.',
            bullets: [
              'Agentes LLM com RAG privado, guardrails corporativos e copilotos conectados às regras do negócio.',
              'Simuladores gêmeo digital e solvers matemáticos (MILP / Monte Carlo) para decisões what-if antes da execução.',
              'Visão computacional e séries temporais para inspeção óptica e manutenção preditiva.'
            ],
            stack: ['LLMs & RAG', 'Solvers MILP', 'Monte Carlo', 'Visão IA', 'Séries Preditivas'],
            proofApps: ['ProduthivIA', 'StrikeFlow3', 'Presenthia']
          },
          {
            num: '02',
            label: 'Camada 02 • Conectividade IoT & Ponte ERP',
            shortLabel: '02. IoT & ERP',
            subtitle: 'Telemetria M2M/LPWAN, APIs, Webhooks & Registro em Nuvem',
            color: '#00C8F0',
            y: 136,
            summary: 'Elimina o abismo entre o físico e o corporativo: coleta dados contínuos sem papel e sincroniza máquinas, sensores e sistemas de gestão em tempo real.',
            bullets: [
              'Ponte bidirecional segura entre equipamentos, bancos operacionais e o ERP corporativo.',
              'Redes sem fio industriais LPWAN, MQTT, telemetria M2M e filas assíncronas resilientes.',
              'Pipelines de normalização e séries temporais prontos para alimentar IA sem ruído.'
            ],
            stack: ['MQTT / LPWAN', 'APIs REST / WS', 'Ponte ERP', 'Time-Series DB', 'M2M Cloud'],
            proofApps: ['StrikeFlow3', 'ProduthivIA', 'Sob Medida']
          },
          {
            num: '01',
            label: 'Camada 01 • Mundo Físico, CNC & Fontes de Dados',
            shortLabel: '01. Físico & APIs',
            subtitle: 'Chão de Fábrica, Retrofitting CNC, Sensores & Bases Legadas',
            color: '#0284C7',
            y: 194,
            summary: 'Construída sobre +30 anos de expertise real em plantas industriais, usinagem pesada e retrofitting — conectamos o parque legado sem exigir troca de maquinário.',
            bullets: [
              'Retrofitting técnico e sensores não invasivos em centros de usinagem CNC, linhas e máquinas legadas.',
              'Integração com CLPs, balanças, câmeras industriais, ERPs e bases documentais pré-existentes.',
              'Engenharia de campo que entende a física do processo antes de escrever uma linha de código.'
            ],
            stack: ['Retrofitting CNC', 'Sensores IoT', 'CLPs & IHM', 'Câmeras Industriais', 'Bases Legadas'],
            proofApps: ['+30 Anos Eng.', '100% Usinagem MB', 'Plantas 850–1.500t']
          }
        ]
      },
      aca: {
        eyebrow: 'ACATECH Maturity Index • 6 Estágios + 4 Dimensões Estruturais',
        title: 'Em Qual Degrau de Maturidade Digital & IA Sua Operação Está Hoje?',
        subtitle: 'Clique em qualquer degrau para avaliar o estágio atual, o gargalo oculto e a prontidão nas 4 dimensões estruturais da Academia Alemã ACATECH.',
        statusFmt: function (num, name) { return 'Estágio ' + num + '/06 • ' + name; },
        stagePrefix: 'ESTÁGIO ',
        svgAria: 'Escada evolutiva ACATECH em 6 estágios da computadorização à simulação autônoma',
        band1: '1–2 • DIGITALIZAÇÃO DE BASE',
        band2: '3–4 • VISIBILIDADE & CAUSA-RAIZ',
        band3: '5–6 • IA PREDITIVA & SIMULAÇÃO AUTÔNOMA',
        portraitSuffix: ' — Retrato Típico da Operação',
        bottleneckTitle: 'Gargalo Oculto',
        deliverableTitle: 'Entregável SmartInovaT por ROI',
        dimsKicker: '4 Dimensões Estruturais ACATECH',
        dimsTitle: 'Prontidão Requerida neste Estágio',
        dimNames: [
          'Recursos (Ativos, Sensores & Dados)',
          'Sistemas de Informação (ERP, IA & Simuladores)',
          'Estrutura Organizacional (Processos Ágeis)',
          'Cultura & Governança (ISO 42001 & 56002)'
        ],
        stages: [
          { num: '01', name: 'Computadorização', band: 'Digitalização de Base', color: '#64748B', barH: 38, state: 'Equipamentos CNC, CLPs e computadores operam como ilhas isoladas. Parâmetros e apontamentos ainda dependem de intervenção manual e planilhas soltas.', bottleneck: 'Digitação duplicada, erro humano e impossibilidade de enxergar a eficiência real no turno.', deliverable: 'Mapeamento de ativos críticos, inventário de protocolos e plano seletivo de retrofitting por ROI.', dims: [22, 18, 25, 20] },
          { num: '02', name: 'Conectividade', band: 'Digitalização de Base', color: '#0284C7', barH: 60, state: 'TI corporativa (ERP) e TO (máquinas/sensores) passam a conversar em rede estruturada, eliminando o isolamento físico-digital.', bottleneck: 'Protocolos heterogêneos que não integram com o ERP ou perdem eventos de microparada.', deliverable: 'Arquitetura M2M, IoT e redes LPWAN integrando sensores e ativos legados à nuvem e ao ERP.', dims: [40, 38, 36, 32] },
          { num: '03', name: 'Visibilidade', band: 'Compreensão em Tempo Real', color: '#00C8F0', barH: 82, state: 'Telemetria contínua gera uma fotografia fiel (“o que está acontecendo agora”) acessível para operação e diretoria.', bottleneck: 'Excesso de telas brutas sem hierarquia executiva ou fonte única de verdade.', deliverable: 'Painéis executivos em tempo real, indicadores auditáveis de OEE e rastreabilidade ponta a ponta.', dims: [58, 60, 52, 48] },
          { num: '04', name: 'Transparência', band: 'Compreensão em Tempo Real', color: '#EC4899', barH: 104, state: 'Cruzamento de histórico operacional com engenharia e ERP para responder “por que está acontecendo” e isolar causas-raiz.', bottleneck: 'Análises demoradas presas em poucos especialistas sem priorização financeira clara.', deliverable: 'Gêmeo digital de processos (como no ProduthivIA) correlacionando variáveis técnicas à margem.', dims: [74, 76, 68, 66] },
          { num: '05', name: 'Capacidade Preditiva IA', band: 'IA & Antecipação', color: '#F472B6', barH: 126, state: 'Com dados confiáveis, modelos de IA projetam “o que vai acontecer”, antecipando falhas, demanda, refugo e gargalos.', bottleneck: 'Implantar IA sem os degraus 2–4 gera alarmes falsos e perda de confiança técnica.', deliverable: 'Modelos preditivos, agentes cognitivos e visão computacional validados sobre dados reais.', dims: [88, 90, 82, 84] },
          { num: '06', name: 'Simulação & Autonomia', band: 'Otimização Autônoma', color: '#F59E0B', barH: 148, state: 'Simuladores e agentes otimizam filas, parâmetros e decisões continuamente sob guardrails estritos da governança ISO 42001.', bottleneck: 'Automação sem governança cria caixa-preta não auditável e risco operacional.', deliverable: 'Simuladores what-if, solvers MILP e agentes autônomos supervisionados sob ISO 42001 & 56002.', dims: [96, 98, 94, 96] }
        ]
      },
      gov: {
        eyebrow: 'Governança Executiva • ISO/IEC 42001 & ISO 56002',
        title: 'IA Auditável, Inovação Contínua e 4 Formatos Claros de Atuação',
        subtitle: 'Dupla blindagem para a alta gestão: controle de risco e rastreabilidade na Inteligência Artificial aliados a um funil permanente de retorno financeiro.',
        lensBoth: 'Visão Integrada',
        lens42: 'ISO 42001 (IA)',
        lens56: 'ISO 56002 (Inovação)',
        svgAria: 'Radar comparativo de governança ISO 42001 e ISO 56002 versus operação ad-hoc',
        legendBase: 'Sem Governança',
        legendIso: 'SmartInovaT ISO',
        axes: ['Rastreabilidade IA', 'ROI Priorizado', 'Segurança Dados', 'Adoção Equipe', 'Escala Contínua'],
        c42Badge: 'ISO/IEC 42001 • IA Responsável',
        c42Title: 'Fim do uso sombra de IA sem rastreabilidade',
        c42RiskLabel: '✕ Cenário sem governança',
        c42RiskText: 'Dados industriais, contratos ou custos colados em IAs abertas sem controle nem auditoria.',
        c42GainLabel: '✓ Com a SmartInovaT',
        c42GainText: 'Política corporativa de IA, matriz de risco por sistema, guardrails ativos, validação humana e trilha auditável.',
        c56Badge: 'ISO 56002 • Gestão da Inovação',
        c56Title: 'Fim da inovação dependente de “pessoa iluminada”',
        c56RiskLabel: '✕ Cenário sem governança',
        c56RiskText: 'Projetos nascem no improviso, sem cálculo de retorno, e morrem quando a rotina aperta.',
        c56GainLabel: '✓ Com a SmartInovaT',
        c56GainText: 'Funil permanente priorizado por ROI, papéis claros, métricas de portfólio e centro i-hub estruturado.',
        fmtLabel: '4 Formatos de Atuação Sênior — entre pelo escopo exato que sua empresa precisa:',
        fmtWhenPrefix: function (n) { return 'Formato ' + n + ' • Quando Escolher'; },
        fmtCommitKicker: 'Modelo de Compromisso',
        fmtCta: 'Solicitar este formato →',
        formats: [
          {
            num: '01',
            name: 'Diagnóstico Executivo ACATECH',
            tag: 'Porta de entrada • Escopo fechado',
            color: '#00C8F0',
            when: 'Para empresas que precisam de clareza técnica e financeira antes de comprometer orçamento em IA, conectividade ou software.',
            deliverables: [
              'Auditoria dos 6 estágios ACATECH em campo e mapeamento de gargalos físico-digitais.',
              'Roadmap priorizado por ROI e desenho de piloto de baixo risco.',
              'Escopo fechado sem amarra ou obrigação de continuidade.'
            ],
            commitment: 'Entrega fechada em 2 a 4 semanas • Foco em ROI'
          },
          {
            num: '02',
            name: 'Projeto-Piloto de Alto Impacto',
            tag: 'Baixo risco • Valor em semanas',
            color: '#EC4899',
            when: 'Para validar um agente de IA, simulador ou conexão máquina-ERP em uma célula ou processo crítico antes de escalar.',
            deliverables: [
              'Implantação focada em perímetro controlado com telemetria real.',
              'Medição objetiva do indicador antes vs. depois (custo, tempo ou eficiência).',
              'Caso de negócio comprovado internamente para aprovação de escala.'
            ],
            commitment: 'Risco circunscrito • Prova prática em operação'
          },
          {
            num: '03',
            name: 'Desenvolvimento Sob Medida',
            tag: 'Software próprio • Fim a fim',
            color: '#F59E0B',
            when: 'Quando sistemas de prateleira travam a operação e você precisa de plataforma web, IA ou simulador exclusivo em produção.',
            deliverables: [
              'Arquitetura full-stack (React/Next.js, APIs, motores de IA e simuladores) codificada pela própria SmartInovaT.',
              'Segurança nativa (Keycloak SSO, isolamento por containers e auditoria).',
              'A mesma engenharia comprovada nas 11 soluções próprias no ar.'
            ],
            commitment: 'Entregas contínuas verificáveis • Zero terceirização'
          },
          {
            num: '04',
            name: 'Mentoria & Governança Contínua',
            tag: 'Alta gestão • ISO 42001 & 56002',
            color: '#0284C7',
            when: 'Para CEOs, diretores industriais e conselhos estruturando governança de IA, troca de ERP, centro i-hub e capacitação.',
            deliverables: [
              'Política corporativa de IA responsável (ISO 42001) e funil contínuo de inovação (ISO 56002).',
              'Revisão técnica isenta de propostas de fornecedores e arquiteturas.',
              'Capacitação gamificada das equipes sobre normas e procedimentos internos.'
            ],
            commitment: 'Cadência executiva mensal • Blindagem estratégica'
          }
        ]
      }
    },

    /* ======================================================================
       ENGLISH (EN) — Idiomatic Senior Executive Translation
       ====================================================================== */
    en: {
      sim: {
        eyebrow: 'Live Simulator • AI & Mathematical Optimization Engine',
        title: 'Interactive Real-Time AI & Optimization Simulator',
        subtitle: 'Adjust operational parameters and watch SmartInovaT’s optimized Pareto trajectory converge against conventional baseline operations.',
        converged: 'Solver Converged • 100%',
        running: 'Running Solver...',
        runningPct: function (p) { return 'Running Solver • ' + p + '%'; },
        convLabel: function (p) { return 'Pareto Frontier • Convergence ' + p + '%'; },
        diagTag: 'Scenario Diagnosis',
        volLabel: 'Active Volume & Variables',
        volUnit: function (v) { return v + ' variables'; },
        autLabel: 'AI Autonomy & Heuristics',
        horLabel: 'Simulation Horizon',
        horUnit: function (v) { return v + (v === 1 ? ' month' : ' months'); },
        metaEngine: 'Decision Engine',
        metaGov: 'Governance',
        metaInt: 'Integration',
        playBtn: 'Run Simulation',
        playAria: 'Run convergence simulation',
        legendBase: 'Baseline',
        legendOpt: 'SmartInovaT AI',
        optimalSuffix: '% optimal',
        kpiEff: 'Efficiency Gain',
        kpiCost: 'Cost / Time Cut',
        kpiConf: 'Predictive Confidence',
        kpiLat: 'Response Latency',
        footerLabel: 'Available operational scenarios — click to switch live:',
        svgAria: 'Interactive chart comparing baseline operation against AI-optimized curve',
        scenarios: [
          {
            label: 'Process & Bottleneck Optimization',
            shortTitle: 'Sequencing & Continuous Flow',
            diagnosis: 'Uncovers hidden bottlenecks across machines, queues, and changeovers, recalculating optimal scheduling in seconds to maximize throughput.',
            engine: 'MILP Heuristics + Constraints',
            governance: 'ISO 42001 • Auditable',
            integration: 'ERP + IoT / Shop Floor'
          },
          {
            label: 'AI Agents & Forecasting',
            shortTitle: 'Cognitive Orchestration & Predictive Series',
            diagnosis: 'Autonomous agents continuously monitor demand, anomalies, and contracts, anticipating operational deviations before they erode margin.',
            engine: 'LLM Agents + Time-Series',
            governance: 'ISO 42001 • Active Guardrails',
            integration: 'CRM, WhatsApp, APIs & BI'
          },
          {
            label: 'Digital Twin Simulator',
            shortTitle: 'What-If Scenarios & Monte Carlo Engine',
            diagnosis: 'Stress-tests hundreds of capacity, inventory, and maintenance scenarios in a virtual twin before committing capital or altering physical lines.',
            engine: 'Digital Twin + Monte Carlo',
            governance: 'ACATECH + ISO 56002',
            integration: 'LPWAN Sensors, CNC & ERP'
          },
          {
            label: 'Critical Systems Architecture',
            shortTitle: 'Full-Stack Web Engineering & High Concurrency',
            diagnosis: 'Replaces fragile spreadsheets and siloed tools with low-latency proprietary web platforms, federated identity, and live observability.',
            engine: 'Microservices + Telemetry',
            governance: 'Keycloak SSO + ISO 42001',
            integration: 'Isolated Cloud, Web & Mobile'
          }
        ]
      },
      pipe: {
        eyebrow: 'Living Architecture • SmartInovaT Spectral Flow',
        title: 'From Operational Data to Optimized Decisions in Production',
        subtitle: 'Four integrated layers uniting the physical world, applied AI, mathematical simulation, and mission-critical corporate software.',
        statusAuto: function (n) { return 'Continuous Flow • Stage ' + n + '/04'; },
        statusManual: function (n) { return 'Manual Inspection • Stage ' + n + '/04'; },
        kickerDeliverables: function (n) { return 'Stage ' + n + ' • Key Deliverables'; },
        kickerStack: 'Stack & Protocols',
        svgAria: 'Animated 4-stage spectral architecture diagram',
        stages: [
          {
            num: '01',
            title: 'Capture & Integration',
            shortDesc: 'IoT, ERPs, APIs, and operational data streamed seamlessly.',
            telemetry: 'IoT/ERP • 1.2k evt/s',
            color: '#00C8F0',
            detailTitle: 'Physical-Digital Bridge: Reliable Capture at the Source',
            deliverables: [
              'Direct connectivity to ERPs, corporate APIs, legacy databases, and industrial sensors (IoT/M2M/LPWAN).',
              'Real-time normalization, integrity validation, and end-to-end traceable data pipelines.',
              'Structured foundation ready to feed AI models without manual spreadsheet delays.'
            ],
            stack: ['REST / Webhooks', 'MQTT & LPWAN', 'ERP Connectors', 'PostgreSQL / Time-Series', 'CNC Retrofitting'],
            impact: 'Eliminates 100% of critical manual shop-floor logging'
          },
          {
            num: '02',
            title: 'Artificial Intelligence',
            shortDesc: 'Predictive models, computer vision, and LLM agents.',
            telemetry: 'AI + Vision • 98.4%',
            color: '#EC4899',
            detailTitle: 'Cognitive Layer: Forecasting, Vision & Autonomous Agents',
            deliverables: [
              'AI agents grounded in private company documentation and business rules with auditable guardrails.',
              'Predictive demand, quality, and maintenance models anticipating failures and margin leakage.',
              'Computer vision applied to optical inspection and intelligent workflow automation.'
            ],
            stack: ['Private LLMs & RAG', 'Computer Vision', 'Python / PyTorch', 'Time-Series ML', 'ISO 42001 Guardrails'],
            impact: 'Early anomaly detection and 24/7 cognitive leverage'
          },
          {
            num: '03',
            title: 'Simulator & Solver',
            shortDesc: 'Digital twins, what-if scenarios, and mathematical optimization.',
            telemetry: 'Solver • 42 runs/s',
            color: '#F59E0B',
            detailTitle: 'Optimization Engine: Decisions Tested Before Execution',
            deliverables: [
              'Process digital twins simulating capacity, bottlenecks, queues, and financial trade-offs.',
              'Mathematical engines (MILP, heuristics, Monte Carlo) computing optimal combinations under real constraints.',
              'Clear side-by-side comparison of baseline vs. optimized ROI projections.'
            ],
            stack: ['MILP Optimization', 'Digital Twin', 'Monte Carlo', 'Advanced Heuristics', 'Priority Matrix'],
            impact: 'Allocation decisions validated with minimal operational risk'
          },
          {
            num: '04',
            title: 'Production System',
            shortDesc: 'Custom web platforms, executive dashboards & ISO 42001.',
            telemetry: 'ISO 42001 • 99.98% SLA',
            color: '#0284C7',
            detailTitle: 'Living Operations: Proprietary, Secure & Auditable Software',
            deliverables: [
              'Fast, responsive custom web platforms built around real team workflows — never rigid off-the-shelf templates.',
              'Enterprise federated authentication, live executive dashboards, and isolated container hosting.',
              'Ongoing governance aligned with ISO 56002 (Innovation) and ISO/IEC 42001 (Responsible AI).'
            ],
            stack: ['React / Next.js', 'Node / Python APIs', 'Keycloak SSO', 'Docker & Cloud', 'ISO 42001 & 56002'],
            impact: 'Live production systems backed by 11+ operated platforms'
          }
        ]
      },
      matrix: {
        eyebrow: 'Living Ecosystem • 11 Proprietary Apps with Official Brands',
        title: 'Live Production Portfolio of AI, Systems & Simulators',
        subtitle: 'All 11 proprietary SmartInovaT platforms with their official logomarks — click any card to inspect its architecture or open its dedicated page.',
        statusPill: '11 Official Apps + Bespoke',
        svgAria: 'Neural hub connecting the SmartInovaT core to four solution clusters',
        hubCoreTitle: 'SmartInovaT Core',
        hubCoreSub: '11 Apps • Bespoke',
        clusters: [
          { title: 'AI & Agents', sub: 'Presenthia • VittorAI • EckkoAI' },
          { title: 'Simulation & Solvers', sub: 'ProduthivIA • StrikeFlow3' },
          { title: 'EdTech & Health AI', sub: 'CapacittAI • EduMaxia • Bellavitia' },
          { title: 'Creative & 4D VR', sub: 'Ohmnitouria • Parthituria' }
        ],
        filters: [
          { id: 'todos', label: 'All (11+ Solutions)', dot: '#10B981', hubIdx: -1 },
          { id: 'simulacao', label: 'Simulation & Processes', dot: '#F59E0B', hubIdx: 1 },
          { id: 'ia', label: 'AI & Agents', dot: '#00C8F0', hubIdx: 0 },
          { id: 'educacao', label: 'EdTech & Health AI', dot: '#EC4899', hubIdx: 2 },
          { id: 'criatividade', label: 'Creative & 4D VR', dot: '#0284C7', hubIdx: 3 }
        ],
        showing: function (n) { return 'Showing ' + n + (n === 1 ? ' solution' : ' solutions'); },
        liveBadge: 'In Production',
        archKey: 'Architecture',
        teleKey: 'Telemetry',
        govKey: 'Governance',
        btnOfficial: 'Official Page ↗',
        btnDemo: 'Open Demo ↗',
        btnBookDemo: 'Request Demo →',
        btnCustom: 'Request Custom Architecture →',
        cardExtPage: 'Page ↗',
        cardExtConsult: 'Inquire →',
        customBadgeLabel: 'Bespoke',
        customCardBrand: 'SmartInovaT Custom'
      },
      pain: {
        eyebrow: 'Challenge Diagnostics • Problem-First Engineering',
        title: 'Start From Your Operational Pain — See the AI, Simulator & System Route',
        subtitle: 'Select one of the 6 executive challenges below to trace the complete causal route from root symptom to measurable ROI.',
        routePrefix: 'Active Route • ',
        svgAria: 'Animated causal diagram linking operational symptom to AI engine and measurable impact',
        svgSt1: '01 • OPERATIONAL SYMPTOM',
        svgSt1Sub: 'Root-cause diagnosis of the bottleneck',
        svgSt2: '02 • AI / SIMULATOR / SYSTEM ENGINE',
        svgSt2Sub: 'In-house engineering • Production code',
        svgSt3: '03 • TARGET IMPACT & KPIS',
        svgSt3Sub: 'Validated ROI • ISO 42001 governance',
        col1: '01 • Root Symptom',
        col2: '02 • Recommended Architecture',
        col3: '03 • Impact & Next Step',
        customMini: 'Bespoke',
        scenarios: [
          {
            code: 'CHALLENGE 01',
            title: 'Unpredictable Downtime & Bottlenecks',
            quote: '“Machines or queues stop and we only find out after the order is late.”',
            color: '#00C8F0',
            svgSymptom: 'Shift blindness & reactive repairs',
            svgEngine: 'IoT + Predictive AI + Digital Twin',
            svgOutcome: 'Early alerts & +28% uptime',
            rootDetail: 'Without continuous signal acquisition, teams fight fires instead of anticipating cycle drift, thermal anomalies, or line bottlenecks.',
            solutionDetail: 'We connect sensors and assets via IoT/LPWAN straight to predictive AI and a process digital twin to prevent failures before stoppage.',
            impactDetail: 'Consistent drop in unplanned downtime, auditable OEE history, and a low-risk pilot roadmap.',
            kpis: ['-34% unplanned stops', '24/7 live visibility'],
            relatedAppId: 'produthivia'
          },
          {
            code: 'CHALLENGE 02',
            title: 'Disconnected ERP & Manual Spreadsheets',
            quote: '“Every department brings a different spreadsheet and ERP is blind to operations.”',
            color: '#0284C7',
            svgSymptom: 'Fragmented data & manual rework',
            svgEngine: 'ERP Bridge + Custom Web Platform',
            svgOutcome: 'Single source of truth < 40 ms',
            rootDetail: 'Paper logs and brittle exports distort work-in-progress inventory, true unit costs, and executive decision speed.',
            solutionDetail: 'We engineer direct machine/API-to-ERP integration paired with bespoke web dashboards and end-to-end traceability.',
            impactDetail: 'Zero duplicate data entry, faithful physical-to-financial reconciliation, and instant executive KPIs.',
            kpis: ['0 duplicate entries', '99.98% cloud SLA'],
            relatedAppId: 'sob-medida'
          },
          {
            code: 'CHALLENGE 03',
            title: 'Capital Decisions Without What-If Simulation',
            quote: '“We need to decide CAPEX, mix, or capacity without guessing in the dark.”',
            color: '#F59E0B',
            svgSymptom: 'High CAPEX & allocation risk',
            svgEngine: 'Monte Carlo + MILP Solver',
            svgOutcome: 'Validated pre-CAPEX scenarios',
            rootDetail: 'Changing shifts, inventory, or equipment without mathematical simulation exposes plants to secondary bottlenecks and missed ROI.',
            solutionDetail: 'We build interactive digital twins and solvers running thousands of iterations under real margin and capacity constraints.',
            impactDetail: 'Strategic choices backed by Pareto frontiers, reliable ROI forecasts, and quantified risk sensitivity.',
            kpis: ['10,000+ simulated runs', '95% confidence interval'],
            relatedAppId: 'strikeflow3'
          },
          {
            code: 'CHALLENGE 04',
            title: 'High Scrap & Manual Visual Inspection',
            quote: '“Quality drifts late in the shift due to human visual inspection fatigue.”',
            color: '#EC4899',
            svgSymptom: 'Visual fatigue & batch losses',
            svgEngine: 'Computer Vision + AI QA',
            svgOutcome: '24/7 inspection at 98.4% accuracy',
            rootDetail: 'Repetitive manual inspection suffers from fatigue and subjective criteria, letting defects slip or scrapping good parts.',
            solutionDetail: 'We deploy computer vision trained on real production tolerances with automated alerts and visual batch traceability.',
            impactDetail: 'Objective 24/7 acceptance criteria, lower scrap rates, and full photographic traceability per work order.',
            kpis: ['98.4% optical precision', 'Per-part visual audit'],
            relatedAppId: 'bellavitia'
          },
          {
            code: 'CHALLENGE 05',
            title: 'Slow Lead Response & Repetitive Workflows',
            quote: '“We lose after-hours sales and senior staff get buried in manual triage.”',
            color: '#00C8F0',
            svgSymptom: 'Slow sales queue & manual triage',
            svgEngine: 'AI Agents (WhatsApp + Copilot)',
            svgOutcome: '24/7 response & qualified funnel',
            rootDetail: 'Skilled professionals spend hours answering recurring inquiries, consolidating documents, or manually booking schedules.',
            solutionDetail: 'We deploy conversational agents and private copilots connected to company docs, CRM, and calendars with smart human handoff.',
            impactDetail: 'Instant 24/7 lead qualification while teams focus exclusively on high-value negotiations and engineering.',
            kpis: ['< 5s response 24/7', '+40% team productivity'],
            relatedAppId: 'presenthia'
          },
          {
            code: 'CHALLENGE 06',
            title: 'Ungoverned AI Usage & Hidden Risk',
            quote: '“Staff paste data into public AI tools and innovation stalls in daily routine.”',
            color: '#F59E0B',
            svgSymptom: 'Shadow AI & stalled adoption',
            svgEngine: 'ISO 42001 + ISO 56002 + AI Tracks',
            svgOutcome: 'Auditable AI & team adoption',
            rootDetail: 'Confidential data exposed to open tools creates legal liability, while new software fails to stick without structured enablement.',
            solutionDetail: 'We establish ISO 42001 AI risk policies, continuous ISO 56002 innovation funnels, and gamified training built from your manuals.',
            impactDetail: 'Safe enterprise AI scale with executive auditability, IP protection, and measurable team adoption.',
            kpis: ['100% ISO 42001 alignment', 'Measurable team mastery'],
            relatedAppId: 'capacittai'
          }
        ]
      },
      arch: {
        eyebrow: 'End-to-End Architecture • Zero Broken Links',
        title: 'From Shop Floor & APIs to AI, Simulators & Production Software',
        subtitle: 'All 4 layers engineered under one roof — click any tier to inspect verified protocols, deliverables, and live field proofs.',
        statusPill: 'Spectral Bus • 4 Integrated Layers',
        svgAria: '4-layer architecture diagram with animated telemetry and decision buses',
        busUp: 'DATA & TELEMETRY ▲',
        busDn: 'DECISION & CONTROL ▼',
        selectedLayer: function (n) { return 'Layer ' + n + ' Selected'; },
        stackKicker: 'Stack & Protocols',
        proofKicker: 'Production & Field Proofs',
        layers: [
          {
            num: '04',
            label: 'Layer 04 • Web Systems & Governance',
            shortLabel: '04. Systems & ISO',
            subtitle: 'Custom Web Platforms, Keycloak SSO & ISO 42001/56002',
            color: '#F59E0B',
            y: 20,
            summary: 'Where leadership and operations work daily: fast custom web applications, federated security, isolated containers, and auditable governance.',
            bullets: [
              'Modern web interfaces (React / Next.js SSR) with frictionless real-time executive dashboards.',
              'Federated Keycloak SSO, strict CSP, multi-tenant isolation, and full audit trails.',
              'Continuous AI governance (ISO/IEC 42001) and structured innovation management (ISO 56002).'
            ],
            stack: ['React / Next.js', 'Keycloak SSO', 'Isolated Docker', 'ISO 42001', 'ISO 56002'],
            proofApps: ['EduMaxia', 'VittorAI', 'CapacittAI']
          },
          {
            num: '03',
            label: 'Layer 03 • AI & Digital Twin Simulators',
            shortLabel: '03. AI & Simulators',
            subtitle: 'LLM Agents, Computer Vision, Monte Carlo & MILP Solvers',
            color: '#EC4899',
            y: 78,
            summary: 'The cognitive and mathematical core: converts clean data into reliable forecasts, constraint optimization, and supervised intelligent automation.',
            bullets: [
              'Private RAG LLM agents with enterprise guardrails and copilots grounded in business rules.',
              'Digital twin simulators and mathematical solvers (MILP / Monte Carlo) for pre-execution what-if testing.',
              'Computer vision and time-series models for optical QA and predictive maintenance.'
            ],
            stack: ['Private LLMs & RAG', 'MILP Solvers', 'Monte Carlo', 'Vision AI', 'Predictive ML'],
            proofApps: ['ProduthivIA', 'StrikeFlow3', 'Presenthia']
          },
          {
            num: '02',
            label: 'Layer 02 • IoT Connectivity & ERP Bridge',
            shortLabel: '02. IoT & ERP',
            subtitle: 'M2M/LPWAN Telemetry, APIs, Webhooks & Cloud Ingestion',
            color: '#00C8F0',
            y: 136,
            summary: 'Bridges the physical-to-corporate gap: streams continuous paperless telemetry syncing equipment, sensors, and enterprise systems in real time.',
            bullets: [
              'Secure bidirectional bridge between machines, operational databases, and corporate ERPs.',
              'Industrial LPWAN wireless networks, MQTT, M2M telemetry, and resilient async queues.',
              'Clean normalization and time-series pipelines engineered for noise-free AI ingestion.'
            ],
            stack: ['MQTT / LPWAN', 'REST / WS APIs', 'ERP Bridge', 'Time-Series DB', 'M2M Cloud'],
            proofApps: ['StrikeFlow3', 'ProduthivIA', 'Bespoke']
          },
          {
            num: '01',
            label: 'Layer 01 • Physical Assets, CNC & Data Sources',
            shortLabel: '01. Physical & APIs',
            subtitle: 'Shop Floor, CNC Retrofitting, Sensors & Legacy Databases',
            color: '#0284C7',
            y: 194,
            summary: 'Backed by 30+ years of hands-on industrial plant engineering, heavy machining, and retrofitting — connecting legacy assets without replacing machinery.',
            bullets: [
              'Technical retrofitting and non-invasive sensors on CNC machining centers and legacy lines.',
              'Integration with PLCs, industrial cameras, scales, ERPs, and existing document repositories.',
              'Field engineering that understands physical process dynamics before writing a single line of code.'
            ],
            stack: ['CNC Retrofitting', 'IoT Sensors', 'PLCs & HMI', 'Industrial Vision', 'Legacy Sources'],
            proofApps: ['30+ Yrs Eng.', '100% MB Machining', '850–1,500t Plants']
          }
        ]
      },
      aca: {
        eyebrow: 'ACATECH Maturity Index • 6 Stages + 4 Structural Dimensions',
        title: 'Which Digital & AI Maturity Stage Is Your Operation At Today?',
        subtitle: 'Click any stage to inspect the typical plant profile, hidden bottleneck, and readiness across the 4 structural ACATECH dimensions.',
        statusFmt: function (num, name) { return 'Stage ' + num + '/06 • ' + name; },
        stagePrefix: 'STAGE ',
        svgAria: 'ACATECH 6-stage evolutionary maturity staircase from computerization to autonomous simulation',
        band1: '1–2 • FOUNDATIONAL DIGITIZATION',
        band2: '3–4 • VISIBILITY & ROOT CAUSE',
        band3: '5–6 • PREDICTIVE AI & AUTONOMOUS SIMULATION',
        portraitSuffix: ' — Typical Operational Profile',
        bottleneckTitle: 'Hidden Bottleneck',
        deliverableTitle: 'ROI-Prioritized SmartInovaT Deliverable',
        dimsKicker: '4 ACATECH Structural Dimensions',
        dimsTitle: 'Readiness Required at This Stage',
        dimNames: [
          'Resources (Assets, Sensors & Data)',
          'Information Systems (ERP, AI & Simulators)',
          'Organizational Structure (Agile Processes)',
          'Culture & Governance (ISO 42001 & 56002)'
        ],
        stages: [
          { num: '01', name: 'Computerization', band: 'Foundational Digitization', color: '#64748B', barH: 38, state: 'CNC equipment, PLCs, and workstations operate as isolated islands. Parameters and production logs still rely on manual transcription and disconnected spreadsheets.', bottleneck: 'Duplicate data entry, human error, and inability to measure real shift efficiency in time.', deliverable: 'Critical asset inventory, controller protocol audit, and selective ROI-backed retrofitting plan.', dims: [22, 18, 25, 20] },
          { num: '02', name: 'Connectivity', band: 'Foundational Digitization', color: '#0284C7', barH: 60, state: 'Corporate IT (ERP) and OT (machines/sensors) begin communicating over structured networks, breaking physical-digital isolation.', bottleneck: 'Heterogeneous industrial protocols failing to sync cleanly with ERP or missing micro-stops.', deliverable: 'M2M, IoT, and LPWAN architecture connecting sensors and legacy assets straight to cloud and ERP.', dims: [40, 38, 36, 32] },
          { num: '03', name: 'Visibility', band: 'Real-Time Understanding', color: '#00C8F0', barH: 82, state: 'Continuous telemetry delivers a faithful live snapshot (“what is happening right now”) accessible to supervisors and leadership.', bottleneck: 'Raw screen overload without executive hierarchy or a single source of truth.', deliverable: 'Live executive dashboards, auditable OEE metrics, and end-to-end operational traceability.', dims: [58, 60, 52, 48] },
          { num: '04', name: 'Transparency', band: 'Real-Time Understanding', color: '#EC4899', barH: 104, state: 'Operational history is correlated with engineering and ERP context to explain “why it is happening” and isolate root causes.', bottleneck: 'Slow root-cause investigations stuck with overloaded specialists without financial ranking.', deliverable: 'Process digital twin (as in ProduthivIA) linking technical variables directly to margin impact.', dims: [74, 76, 68, 66] },
          { num: '05', name: 'Predictive AI', band: 'AI & Anticipation', color: '#F472B6', barH: 126, state: 'Grounded in clean data, AI models project “what will happen next”, anticipating failures, demand shifts, scrap, and bottlenecks.', bottleneck: 'Deploying AI without stages 2–4 creates false alarms and erodes technical trust.', deliverable: 'Predictive models, cognitive agents, and computer vision validated on real operational data.', dims: [88, 90, 82, 84] },
          { num: '06', name: 'Autonomous Simulation', band: 'Autonomous Optimization', color: '#F59E0B', barH: 148, state: 'Simulators and agents continuously optimize queues, parameters, and schedules within strict ISO 42001 governance guardrails.', bottleneck: 'Ungoverned automation becomes an unauditable black box exposing the business to risk.', deliverable: 'What-if simulators, MILP solvers, and supervised autonomous agents under ISO 42001 & 56002.', dims: [96, 98, 94, 96] }
        ]
      },
      gov: {
        eyebrow: 'Executive Governance • ISO/IEC 42001 & ISO 56002',
        title: 'Auditable AI, Continuous Innovation & 4 Senior Engagement Formats',
        subtitle: 'Dual executive shield: risk control and traceability for Artificial Intelligence paired with a permanent ROI-driven innovation pipeline.',
        lensBoth: 'Integrated View',
        lens42: 'ISO 42001 (AI)',
        lens56: 'ISO 56002 (Innovation)',
        svgAria: 'Comparative radar chart of ISO 42001 and ISO 56002 governance versus ad-hoc operations',
        legendBase: 'Ungoverned',
        legendIso: 'SmartInovaT ISO',
        axes: ['AI Traceability', 'Prioritized ROI', 'Data Security', 'Team Adoption', 'Continuous Scale'],
        c42Badge: 'ISO/IEC 42001 • Responsible AI',
        c42Title: 'End Shadow AI with zero traceability',
        c42RiskLabel: '✕ Without governance',
        c42RiskText: 'Industrial data, contracts, or pricing pasted into open AI tools without policy or audit trail.',
        c42GainLabel: '✓ With SmartInovaT',
        c42GainText: 'Corporate AI policy, per-system risk matrix, active guardrails, human-in-the-loop oversight, and full audit log.',
        c56Badge: 'ISO 56002 • Innovation Management',
        c56Title: 'End innovation dependent on one hero',
        c56RiskLabel: '✕ Without governance',
        c56RiskText: 'Initiatives start ad-hoc without ROI math and stall whenever daily operational pressure spikes.',
        c56GainLabel: '✓ With SmartInovaT',
        c56GainText: 'Permanent ROI-ranked pipeline, clear ownership, portfolio metrics, and a structured corporate i-hub.',
        fmtLabel: '4 Senior Engagement Formats — enter at the exact scope your organization needs:',
        fmtWhenPrefix: function (n) { return 'Format ' + n + ' • When to Choose'; },
        fmtCommitKicker: 'Commitment Model',
        fmtCta: 'Request this format →',
        formats: [
          {
            num: '01',
            name: 'Executive ACATECH Diagnostic',
            tag: 'Entry point • Fixed scope',
            color: '#00C8F0',
            when: 'For organizations seeking technical and financial clarity before committing budget to AI, connectivity, or custom software.',
            deliverables: [
              'Field audit across all 6 ACATECH stages mapping physical-to-digital bottlenecks.',
              'ROI-prioritized roadmap and low-risk pilot specification.',
              'Fixed-scope deliverable with zero lock-in or continuation obligation.'
            ],
            commitment: 'Fixed 2–4 week delivery • ROI-focused'
          },
          {
            num: '02',
            name: 'High-Impact Pilot Project',
            tag: 'Low risk • Proof in weeks',
            color: '#EC4899',
            when: 'To validate an AI agent, digital twin simulator, or machine-to-ERP bridge on one critical line or workflow before scaling.',
            deliverables: [
              'Targeted deployment inside a controlled perimeter with real telemetry.',
              'Objective before-vs-after KPI measurement (cost, throughput, or response time).',
              'Internal business case proven in field to unlock safe scale-up.'
            ],
            commitment: 'Bounded risk • Proven operational value'
          },
          {
            num: '03',
            name: 'Bespoke System Engineering',
            tag: 'Proprietary software • End-to-end',
            color: '#F59E0B',
            when: 'When off-the-shelf software constrains your operation and you need an exclusive web platform, AI engine, or simulator in production.',
            deliverables: [
              'Full-stack architecture (React/Next.js, APIs, AI models & solvers) engineered in-house by SmartInovaT.',
              'Enterprise-grade security (Keycloak SSO, isolated containers, full audit logging).',
              'The exact engineering standard proven across our 11 live proprietary apps.'
            ],
            commitment: 'Verifiable production milestones • Zero outsourcing'
          },
          {
            num: '04',
            name: 'Executive Advisory & Governance',
            tag: 'C-Suite • ISO 42001 & 56002',
            color: '#0284C7',
            when: 'For CEOs, industrial directors, and boards structuring AI governance, ERP transitions, corporate i-hubs, and team enablement.',
            deliverables: [
              'Responsible AI policy (ISO 42001) and continuous innovation governance (ISO 56002).',
              'Independent senior technical review of vendor proposals and architectures.',
              'Gamified team enablement built directly from internal SOPs and manuals.'
            ],
            commitment: 'Monthly executive cadence • Strategic shield'
          }
        ]
      }
    }
  };

  /* Numeric profile constants for Widget 1 Simulator (language-independent) */
  var SIM_MATH = [
    { accentClass: 'si-ng-orb', pillDot: '#F59E0B', defaults: { volume: 68, autonomy: 76, horizon: 12 }, baseProfile: [0.34, 0.37, 0.35, 0.39, 0.36, 0.41, 0.38], optBoost: [0.08, 0.20, 0.32, 0.41, 0.47, 0.51, 0.54], kpiWeights: { eff: 1.08, cost: 1.0, conf: 95.8, latencyBase: 44 } },
    { accentClass: 'si-ng-orb si-ng-orb--cyan', pillDot: '#00C8F0', defaults: { volume: 74, autonomy: 84, horizon: 15 }, baseProfile: [0.30, 0.32, 0.36, 0.34, 0.38, 0.37, 0.40], optBoost: [0.12, 0.26, 0.38, 0.46, 0.50, 0.53, 0.56], kpiWeights: { eff: 1.15, cost: 1.12, conf: 97.1, latencyBase: 36 } },
    { accentClass: 'si-ng-orb si-ng-orb--magenta', pillDot: '#EC4899', defaults: { volume: 82, autonomy: 72, horizon: 18 }, baseProfile: [0.28, 0.31, 0.30, 0.33, 0.35, 0.34, 0.37], optBoost: [0.10, 0.22, 0.35, 0.45, 0.52, 0.56, 0.58], kpiWeights: { eff: 1.18, cost: 1.06, conf: 96.6, latencyBase: 48 } },
    { accentClass: 'si-ng-orb si-ng-orb--cyan', pillDot: '#0284C7', defaults: { volume: 62, autonomy: 80, horizon: 12 }, baseProfile: [0.36, 0.38, 0.37, 0.40, 0.39, 0.42, 0.41], optBoost: [0.14, 0.25, 0.36, 0.44, 0.49, 0.52, 0.54], kpiWeights: { eff: 1.04, cost: 1.08, conf: 98.4, latencyBase: 28 } }
  ];

  var RADAR_VALUES = [
    { base: 0.28, gov: 0.94, iso42: 0.98, iso56: 0.72 },
    { base: 0.36, gov: 0.92, iso42: 0.78, iso56: 0.96 },
    { base: 0.32, gov: 0.95, iso42: 0.98, iso56: 0.76 },
    { base: 0.30, gov: 0.89, iso42: 0.82, iso56: 0.93 },
    { base: 0.25, gov: 0.91, iso42: 0.80, iso56: 0.97 }
  ];

  /* ========================================================================
     WIDGET 1: optimization-simulator
     ======================================================================== */

  function mountOptimizationSimulator(container, saved) {
    var lang = currentLang;
    var t = (COPY[lang] || COPY.pt).sim;
    var uid = 'si-sim-' + (++instanceCounter);
    var initIdx = saved && typeof saved.scenarioIdx === 'number' ? saved.scenarioIdx : 0;
    var def = SIM_MATH[initIdx].defaults;

    var state = {
      scenarioIdx: initIdx,
      volume: saved && typeof saved.volume === 'number' ? saved.volume : def.volume,
      autonomy: saved && typeof saved.autonomy === 'number' ? saved.autonomy : def.autonomy,
      horizon: saved && typeof saved.horizon === 'number' ? saved.horizon : def.horizon,
      convergence: 1,
      isSimulating: false,
      simStart: 0,
      simDuration: 1550
    };

    var plot = { x0: 44, x1: 576, y0: 20, y1: 184 };
    var currentOptY = [140, 122, 102, 84, 68, 56, 46];
    var currentBaseY = [138, 134, 136, 130, 133, 126, 129];
    var currentKpis = { eff: 34.2, cost: 28.5, conf: 96.4, lat: 38 };

    function computeTargets() {
      var m = SIM_MATH[state.scenarioIdx];
      var vNorm = (state.volume - 10) / 90;
      var aNorm = (state.autonomy - 15) / 85;
      var hNorm = (state.horizon - 1) / 23;

      var basePts = [];
      var optPts = [];
      var count = m.baseProfile.length;

      for (var i = 0; i < count; i++) {
        var frac = i / (count - 1);
        var x = lerp(plot.x0, plot.x1, frac);
        var baseVal = clamp(m.baseProfile[i] - vNorm * 0.06 * frac + 0.02 * Math.sin(i * 1.4), 0.16, 0.56);
        var boost = m.optBoost[i] * (0.52 + aNorm * 0.44 + hNorm * 0.16 + vNorm * 0.08);
        var optVal = clamp(baseVal + boost, baseVal + 0.06, 0.94);

        basePts.push([x, lerp(plot.y1, plot.y0, baseVal)]);
        optPts.push([x, lerp(plot.y1, plot.y0, optVal)]);
      }

      var eff = clamp((16 + aNorm * 22 + vNorm * 9 + hNorm * 6) * m.kpiWeights.eff, 14, 58);
      var cost = clamp((12 + aNorm * 16 + hNorm * 7 + vNorm * 4) * m.kpiWeights.cost, 11, 46);
      var conf = clamp(m.kpiWeights.conf - vNorm * 1.4 + aNorm * 2.3 + hNorm * 0.5, 91.5, 99.6);
      var lat = clamp(Math.round(m.kpiWeights.latencyBase + vNorm * 16 - aNorm * 12), 18, 68);

      return { basePts: basePts, optPts: optPts, kpis: { eff: eff, cost: cost, conf: conf, lat: lat } };
    }

    var activeSc = t.scenarios[state.scenarioIdx];
    var activeMath = SIM_MATH[state.scenarioIdx];

    var pillsHtml = t.scenarios.map(function (sc, idx) {
      return (
        '<button type="button" class="si-ng-pill' + (idx === state.scenarioIdx ? ' is-active' : '') +
        '" data-sim-scenario="' + idx + '" role="tab" aria-selected="' + (idx === state.scenarioIdx ? 'true' : 'false') + '">' +
        '<span class="si-ng-pill__dot" style="background:' + SIM_MATH[idx].pillDot + '"></span>' +
        '<span>' + escapeHtml(sc.label) + '</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="si-ng-shell">' +
        '<div class="si-ng-header">' +
          '<div class="si-ng-header__left">' +
            '<span class="si-ng-eyebrow"><span class="si-ng-eyebrow__dot"></span>' + escapeHtml(t.eyebrow) + '</span>' +
            '<h3 class="si-ng-title">' + escapeHtml(t.title) + '</h3>' +
            '<p class="si-ng-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
          '</div>' +
          '<div class="si-ng-status-pill" data-sim-status>' +
            '<span class="si-ng-status-dot"></span>' +
            '<span data-sim-status-text>' + escapeHtml(t.converged) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-sim-grid">' +
          '<div class="si-ng-sim-left">' +
            '<div class="si-ng-sim-diag-head">' +
              '<span class="si-ng-sim-diag-tag">' + escapeHtml(t.diagTag) + '</span>' +
              '<span class="' + activeMath.accentClass + '" data-sim-orb aria-hidden="true"></span>' +
            '</div>' +
            '<p class="si-ng-sim-quote" data-sim-diagnosis>' + escapeHtml(activeSc.diagnosis) + '</p>' +

            '<div class="si-ng-sliders">' +
              '<div class="si-ng-slider-group">' +
                '<div class="si-ng-slider-row">' +
                  '<label class="si-ng-slider-label" for="' + uid + '-vol">' + escapeHtml(t.volLabel) + '</label>' +
                  '<span class="si-ng-slider-val" data-sim-val="volume">' + escapeHtml(t.volUnit(state.volume)) + '</span>' +
                '</div>' +
                '<input id="' + uid + '-vol" class="si-ng-range" type="range" min="10" max="100" step="1" value="' + state.volume + '" data-sim-input="volume" />' +
              '</div>' +

              '<div class="si-ng-slider-group">' +
                '<div class="si-ng-slider-row">' +
                  '<label class="si-ng-slider-label" for="' + uid + '-aut">' + escapeHtml(t.autLabel) + '</label>' +
                  '<span class="si-ng-slider-val" data-sim-val="autonomy">' + state.autonomy + '%</span>' +
                '</div>' +
                '<input id="' + uid + '-aut" class="si-ng-range" type="range" min="15" max="100" step="1" value="' + state.autonomy + '" data-sim-input="autonomy" />' +
              '</div>' +

              '<div class="si-ng-slider-group">' +
                '<div class="si-ng-slider-row">' +
                  '<label class="si-ng-slider-label" for="' + uid + '-hor">' + escapeHtml(t.horLabel) + '</label>' +
                  '<span class="si-ng-slider-val" data-sim-val="horizon">' + escapeHtml(t.horUnit(state.horizon)) + '</span>' +
                '</div>' +
                '<input id="' + uid + '-hor" class="si-ng-range" type="range" min="1" max="24" step="1" value="' + state.horizon + '" data-sim-input="horizon" />' +
              '</div>' +
            '</div>' +

            '<div class="si-ng-meta-list">' +
              '<div class="si-ng-meta-row"><span class="si-ng-meta-key">' + escapeHtml(t.metaEngine) + '</span><span class="si-ng-meta-val" data-sim-meta="engine">' + escapeHtml(activeSc.engine) + '</span></div>' +
              '<div class="si-ng-meta-row"><span class="si-ng-meta-key">' + escapeHtml(t.metaGov) + '</span><span class="si-ng-meta-val" data-sim-meta="governance">' + escapeHtml(activeSc.governance) + '</span></div>' +
              '<div class="si-ng-meta-row"><span class="si-ng-meta-key">' + escapeHtml(t.metaInt) + '</span><span class="si-ng-meta-val" data-sim-meta="integration">' + escapeHtml(activeSc.integration) + '</span></div>' +
            '</div>' +
          '</div>' +

          '<div class="si-ng-sim-right">' +
            '<div class="si-ng-studio-top">' +
              '<div class="si-ng-studio-controls">' +
                '<button type="button" class="si-ng-play-btn" data-sim-play aria-label="' + escapeHtml(t.playAria) + '">' +
                  '<span class="si-ng-play-btn__icon" aria-hidden="true">' +
                    '<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><polygon points="3,1.5 10.5,6 3,10.5"/></svg>' +
                  '</span>' +
                  '<span>' + escapeHtml(t.playBtn) + '</span>' +
                '</button>' +
                '<div class="si-ng-studio-title-wrap">' +
                  '<span class="si-ng-studio-scenario" data-sim-short-title>' + escapeHtml(activeSc.shortTitle) + '</span>' +
                  '<span class="si-ng-studio-conv" data-sim-conv-label>' + escapeHtml(t.convLabel(100)) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="si-ng-legend">' +
                '<span class="si-ng-legend-item"><span class="si-ng-legend-swatch si-ng-legend-swatch--base"></span>' + escapeHtml(t.legendBase) + '</span>' +
                '<span class="si-ng-legend-item"><span class="si-ng-legend-swatch si-ng-legend-swatch--opt"></span>' + escapeHtml(t.legendOpt) + '</span>' +
              '</div>' +
            '</div>' +

            '<div class="si-ng-canvas-box">' +
              '<svg class="si-ng-solver-svg" viewBox="0 0 600 214" role="img" aria-label="' + escapeHtml(t.svgAria) + '">' +
                '<defs>' +
                  '<linearGradient id="' + uid + '-stroke" x1="0%" y1="0%" x2="100%" y2="0%">' +
                    '<stop offset="0%" stop-color="#00C8F0"/>' +
                    '<stop offset="52%" stop-color="#EC4899"/>' +
                    '<stop offset="100%" stop-color="#F59E0B"/>' +
                  '</linearGradient>' +
                  '<linearGradient id="' + uid + '-area" x1="0%" y1="0%" x2="0%" y2="100%">' +
                    '<stop offset="0%" stop-color="#00C8F0" stop-opacity="0.22"/>' +
                    '<stop offset="55%" stop-color="#EC4899" stop-opacity="0.08"/>' +
                    '<stop offset="100%" stop-color="#F59E0B" stop-opacity="0.0"/>' +
                  '</linearGradient>' +
                  '<linearGradient id="' + uid + '-scan" x1="0%" y1="0%" x2="100%" y2="0%">' +
                    '<stop offset="0%" stop-color="#00C8F0" stop-opacity="0"/>' +
                    '<stop offset="85%" stop-color="#00C8F0" stop-opacity="0.25"/>' +
                    '<stop offset="100%" stop-color="#F59E0B" stop-opacity="0.7"/>' +
                  '</linearGradient>' +
                  '<filter id="' + uid + '-glow" x="-150%" y="-150%" width="400%" height="400%">' +
                    '<feGaussianBlur stdDeviation="3.0" result="blur"/>' +
                    '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
                  '</filter>' +
                  cometDefsHtml(uid) +
                '</defs>' +

                '<g stroke="var(--si-canvas-grid)" stroke-width="1">' +
                  '<line x1="44" y1="24" x2="576" y2="24" stroke-dasharray="3 4"/>' +
                  '<line x1="44" y1="77" x2="576" y2="77" stroke-dasharray="3 4"/>' +
                  '<line x1="44" y1="130" x2="576" y2="130" stroke-dasharray="3 4"/>' +
                  '<line x1="44" y1="184" x2="576" y2="184"/>' +
                '</g>' +

                '<text class="si-ng-axis-text" x="8" y="28">100%</text>' +
                '<text class="si-ng-axis-text" x="14" y="81">65%</text>' +
                '<text class="si-ng-axis-text" x="14" y="134">30%</text>' +
                '<text class="si-ng-axis-text" x="20" y="187">0%</text>' +

                '<text class="si-ng-axis-text" x="44" y="203">T0</text>' +
                '<text class="si-ng-axis-text" x="215" y="203" data-sim-x-mid1>T+4m</text>' +
                '<text class="si-ng-axis-text" x="392" y="203" data-sim-x-mid2>T+8m</text>' +
                '<text class="si-ng-axis-text" x="546" y="203" data-sim-x-end>T+12m</text>' +

                '<path data-sim-area fill="url(#' + uid + '-area)" d=""/>' +
                '<path data-sim-baseline fill="none" stroke="var(--si-baseline-stroke)" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round" d=""/>' +
                '<path data-sim-opt-glow fill="none" stroke="url(#' + uid + '-stroke)" stroke-width="5.5" stroke-opacity="0.22" stroke-linecap="round" d=""/>' +
                '<path data-sim-opt fill="none" stroke="url(#' + uid + '-stroke)" stroke-width="3" stroke-linecap="round" filter="url(#' + uid + '-glow)" d=""/>' +

                '<rect data-sim-scan x="44" y="20" width="28" height="164" fill="url(#' + uid + '-scan)" opacity="0"/>' +
                '<g data-sim-nodes></g>' +
                '<g data-sim-particles>' +
                  cometGroupHtml(uid, 'cyan', '#00C8F0', 11) +
                  cometGroupHtml(uid, 'magenta', '#EC4899', 10.5) +
                  cometGroupHtml(uid, 'amber', '#F59E0B', 11) +
                '</g>' +
              '</svg>' +
            '</div>' +

            '<div class="si-ng-kpi-grid">' +
              '<div class="si-ng-kpi-card">' +
                '<span class="si-ng-kpi-label">' + escapeHtml(t.kpiEff) + '</span>' +
                '<span class="si-ng-kpi-value si-ng-kpi-value--cyan" data-sim-kpi="eff">+34.2%</span>' +
              '</div>' +
              '<div class="si-ng-kpi-card">' +
                '<span class="si-ng-kpi-label">' + escapeHtml(t.kpiCost) + '</span>' +
                '<span class="si-ng-kpi-value si-ng-kpi-value--magenta" data-sim-kpi="cost">-28.5%</span>' +
              '</div>' +
              '<div class="si-ng-kpi-card">' +
                '<span class="si-ng-kpi-label">' + escapeHtml(t.kpiConf) + '</span>' +
                '<span class="si-ng-kpi-value si-ng-kpi-value--amber" data-sim-kpi="conf">96.4%</span>' +
              '</div>' +
              '<div class="si-ng-kpi-card">' +
                '<span class="si-ng-kpi-label">' + escapeHtml(t.kpiLat) + '</span>' +
                '<span class="si-ng-kpi-value" data-sim-kpi="lat">38 ms</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-sim-footer">' +
          '<span class="si-ng-pill-label">' + escapeHtml(t.footerLabel) + '</span>' +
          '<div class="si-ng-pill-strip" role="tablist">' + pillsHtml + '</div>' +
        '</div>' +
      '</div>';

    var els = {
      statusPill: container.querySelector('[data-sim-status]'),
      statusText: container.querySelector('[data-sim-status-text]'),
      orb: container.querySelector('[data-sim-orb]'),
      diagnosis: container.querySelector('[data-sim-diagnosis]'),
      shortTitle: container.querySelector('[data-sim-short-title]'),
      convLabel: container.querySelector('[data-sim-conv-label]'),
      metaEngine: container.querySelector('[data-sim-meta="engine"]'),
      metaGov: container.querySelector('[data-sim-meta="governance"]'),
      metaInt: container.querySelector('[data-sim-meta="integration"]'),
      valVol: container.querySelector('[data-sim-val="volume"]'),
      valAut: container.querySelector('[data-sim-val="autonomy"]'),
      valHor: container.querySelector('[data-sim-val="horizon"]'),
      inputVol: container.querySelector('[data-sim-input="volume"]'),
      inputAut: container.querySelector('[data-sim-input="autonomy"]'),
      inputHor: container.querySelector('[data-sim-input="horizon"]'),
      xMid1: container.querySelector('[data-sim-x-mid1]'),
      xMid2: container.querySelector('[data-sim-x-mid2]'),
      xEnd: container.querySelector('[data-sim-x-end]'),
      pathArea: container.querySelector('[data-sim-area]'),
      pathBase: container.querySelector('[data-sim-baseline]'),
      pathOpt: container.querySelector('[data-sim-opt]'),
      pathOptGlow: container.querySelector('[data-sim-opt-glow]'),
      scanRect: container.querySelector('[data-sim-scan]'),
      nodesGroup: container.querySelector('[data-sim-nodes]'),
      particles: container.querySelectorAll('[data-sim-particles] [data-comet]'),
      kpiEff: container.querySelector('[data-sim-kpi="eff"]'),
      kpiCost: container.querySelector('[data-sim-kpi="cost"]'),
      kpiConf: container.querySelector('[data-sim-kpi="conf"]'),
      kpiLat: container.querySelector('[data-sim-kpi="lat"]'),
      playBtn: container.querySelector('[data-sim-play]'),
      scenarioBtns: container.querySelectorAll('[data-sim-scenario]')
    };

    var nodeIndices = [1, 2, 3, 4, 6];
    var nodeColors = ['#00C8F0', '#38BDF8', '#EC4899', '#F472B6', '#F59E0B'];
    var nodeRings = [];
    var nodeDots = [];
    var nodeLabels = [];

    for (var n = 0; n < nodeIndices.length; n++) {
      var ring = document.createElementNS(SVG_NS, 'circle');
      ring.setAttribute('r', '9');
      ring.setAttribute('fill', nodeColors[n]);
      ring.setAttribute('opacity', '0.18');
      els.nodesGroup.appendChild(ring);

      var dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('r', n === nodeIndices.length - 1 ? '5.2' : '4');
      dot.setAttribute('fill', 'var(--si-node-bg)');
      dot.setAttribute('stroke', nodeColors[n]);
      dot.setAttribute('stroke-width', '2.5');
      els.nodesGroup.appendChild(dot);

      var lbl = document.createElementNS(SVG_NS, 'text');
      lbl.setAttribute('class', 'si-ng-node-label');
      lbl.setAttribute('text-anchor', n === nodeIndices.length - 1 ? 'end' : 'middle');
      els.nodesGroup.appendChild(lbl);

      nodeRings.push(ring);
      nodeDots.push(dot);
      nodeLabels.push(lbl);
    }

    function syncHorizonLabels() {
      var h = state.horizon;
      els.xMid1.textContent = 'T+' + Math.max(1, Math.round(h * 0.33)) + 'm';
      els.xMid2.textContent = 'T+' + Math.max(2, Math.round(h * 0.66)) + 'm';
      els.xEnd.textContent = 'T+' + h + 'm';
    }

    function syncSliderUI() {
      els.valVol.textContent = t.volUnit(state.volume);
      els.valAut.textContent = state.autonomy + '%';
      els.valHor.textContent = t.horUnit(state.horizon);
      updateRangeFill(els.inputVol);
      updateRangeFill(els.inputAut);
      updateRangeFill(els.inputHor);
      syncHorizonLabels();
    }

    function triggerSimulationRun() {
      state.isSimulating = true;
      state.convergence = 0.02;
      state.simStart = performance.now();
      els.statusPill.classList.add('is-running');
      els.statusText.textContent = t.running;
    }

    function selectScenario(idx) {
      state.scenarioIdx = idx;
      var m = SIM_MATH[idx];
      var sc = t.scenarios[idx];
      state.volume = m.defaults.volume;
      state.autonomy = m.defaults.autonomy;
      state.horizon = m.defaults.horizon;

      els.inputVol.value = state.volume;
      els.inputAut.value = state.autonomy;
      els.inputHor.value = state.horizon;
      syncSliderUI();

      els.orb.className = m.accentClass;
      els.diagnosis.textContent = sc.diagnosis;
      els.shortTitle.textContent = sc.shortTitle;
      els.metaEngine.textContent = sc.engine;
      els.metaGov.textContent = sc.governance;
      els.metaInt.textContent = sc.integration;

      for (var i = 0; i < els.scenarioBtns.length; i++) {
        var active = i === idx;
        els.scenarioBtns[i].classList.toggle('is-active', active);
        els.scenarioBtns[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }

      triggerSimulationRun();
    }

    [els.inputVol, els.inputAut, els.inputHor].forEach(function (inp) {
      inp.addEventListener('input', function () {
        var key = inp.getAttribute('data-sim-input');
        state[key] = parseInt(inp.value, 10);
        syncSliderUI();
      });
    });

    els.playBtn.addEventListener('click', triggerSimulationRun);

    for (var b = 0; b < els.scenarioBtns.length; b++) {
      (function (idx) {
        els.scenarioBtns[idx].addEventListener('click', function () { selectScenario(idx); });
      })(b);
    }

    syncSliderUI();
    var initialTargets = computeTargets();
    for (var k = 0; k < initialTargets.optPts.length; k++) {
      currentOptY[k] = initialTargets.optPts[k][1];
      currentBaseY[k] = initialTargets.basePts[k][1];
    }
    currentKpis = {
      eff: initialTargets.kpis.eff,
      cost: initialTargets.kpis.cost,
      conf: initialTargets.kpis.conf,
      lat: initialTargets.kpis.lat
    };

    var rafId = null;
    var destroyed = false;

    function renderFrame(now, snapImmediate) {
      var targets = computeTargets();

      if (state.isSimulating) {
        var elapsed = now - state.simStart;
        var prog = clamp(elapsed / state.simDuration, 0, 1);
        state.convergence = 1 - Math.pow(1 - prog, 3);
        var pct = Math.round(state.convergence * 100);
        els.statusText.textContent = pct < 100 ? t.runningPct(pct) : t.converged;
        els.convLabel.textContent = t.convLabel(pct);

        var scanX = lerp(plot.x0, plot.x1 - 24, prog);
        els.scanRect.setAttribute('x', scanX.toFixed(1));
        els.scanRect.setAttribute('opacity', prog < 0.96 ? '0.85' : '0');

        if (prog >= 1) {
          state.isSimulating = false;
          state.convergence = 1;
          els.statusPill.classList.remove('is-running');
          els.statusText.textContent = t.converged;
          els.scanRect.setAttribute('opacity', '0');
        }
      }

      var smoothFactor = snapImmediate ? 1 : 0.14;
      var basePoints = [];
      var optPoints = [];

      for (var i = 0; i < targets.basePts.length; i++) {
        var x = targets.basePts[i][0];
        var targetBy = targets.basePts[i][1];
        var liveBreath = i === 0 ? 0 : Math.sin(now * 0.0028 + i * 0.95) * 2.1;
        var targetOy = lerp(targetBy, targets.optPts[i][1] + liveBreath, state.convergence);

        currentBaseY[i] = lerp(currentBaseY[i], targetBy, smoothFactor);
        currentOptY[i] = lerp(currentOptY[i], targetOy, smoothFactor);

        basePoints.push([x, currentBaseY[i]]);
        optPoints.push([x, currentOptY[i]]);
      }

      var basePath = buildSmoothPath(basePoints);
      var optPath = buildSmoothPath(optPoints);
      var areaPath = optPath + ' L ' + plot.x1 + ' ' + plot.y1 + ' L ' + plot.x0 + ' ' + plot.y1 + ' Z';

      els.pathBase.setAttribute('d', basePath);
      els.pathOpt.setAttribute('d', optPath);
      els.pathOptGlow.setAttribute('d', optPath);
      els.pathArea.setAttribute('d', areaPath);

      for (var n = 0; n < nodeIndices.length; n++) {
        var pt = optPoints[nodeIndices[n]];
        var pulse = 1 + 0.35 * Math.sin(now * 0.004 + n * 1.15);
        nodeRings[n].setAttribute('cx', pt[0].toFixed(1));
        nodeRings[n].setAttribute('cy', pt[1].toFixed(1));
        nodeRings[n].setAttribute('r', (7.5 * pulse).toFixed(1));
        nodeRings[n].setAttribute('opacity', (0.24 - 0.1 * (pulse - 1)).toFixed(2));

        nodeDots[n].setAttribute('cx', pt[0].toFixed(1));
        nodeDots[n].setAttribute('cy', pt[1].toFixed(1));

        var pctVal = Math.round(((plot.y1 - pt[1]) / (plot.y1 - plot.y0)) * 100);
        nodeLabels[n].setAttribute('x', (n === nodeIndices.length - 1 ? pt[0] - 2 : pt[0]).toFixed(1));
        nodeLabels[n].setAttribute('y', Math.max(15, pt[1] - 11).toFixed(1));
        nodeLabels[n].textContent = n === nodeIndices.length - 1 ? pctVal + t.optimalSuffix : pctVal + '%';
      }

      for (var p = 0; p < els.particles.length; p++) {
        var tt = (now * 0.00028 + p * 0.333) % 1;
        var pos = sampleCurvePoint(optPoints, tt);
        var tailPos = sampleCurvePoint(optPoints, Math.max(0, tt - 0.025));
        positionComet(els.particles[p], pos[0], pos[1], tailPos[0], tailPos[1]);
      }

      var kScale = state.isSimulating ? (0.35 + 0.65 * state.convergence) : 1;
      currentKpis.eff = lerp(currentKpis.eff, targets.kpis.eff * kScale, smoothFactor);
      currentKpis.cost = lerp(currentKpis.cost, targets.kpis.cost * kScale, smoothFactor);
      currentKpis.conf = lerp(currentKpis.conf, targets.kpis.conf, smoothFactor);
      currentKpis.lat = lerp(currentKpis.lat, targets.kpis.lat, smoothFactor);

      els.kpiEff.textContent = '+' + formatDecimal(currentKpis.eff, 1, lang) + '%';
      els.kpiCost.textContent = '-' + formatDecimal(currentKpis.cost, 1, lang) + '%';
      els.kpiConf.textContent = formatDecimal(currentKpis.conf, 1, lang) + '%';
      els.kpiLat.textContent = Math.round(currentKpis.lat) + ' ms';
    }

    var vis = createVisibilityController(container, function (isVis) {
      if (isVis && !destroyed && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    function tick(now) {
      if (destroyed || !vis.isVisible()) {
        rafId = null;
        return;
      }
      renderFrame(now, false);
      rafId = window.requestAnimationFrame(tick);
    }

    renderFrame(performance.now(), true);
    rafId = window.requestAnimationFrame(tick);

    return {
      getState: function () {
        return { scenarioIdx: state.scenarioIdx, volume: state.volume, autonomy: state.autonomy, horizon: state.horizon };
      },
      destroy: function () {
        destroyed = true;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
        vis.disconnect();
      }
    };
  }

  /* ========================================================================
     WIDGET 2: spectral-pipeline
     ======================================================================== */

  function mountSpectralPipeline(container, saved) {
    var lang = currentLang;
    var t = (COPY[lang] || COPY.pt).pipe;
    var stages = t.stages;
    var uid = 'si-pipe-' + (++instanceCounter);
    var activeIdx = saved && typeof saved.activeIdx === 'number' ? saved.activeIdx : 0;
    var isPaused = false;
    var lastSwitch = performance.now();
    var AUTO_INTERVAL = 4800;

    var nodeX = [125, 375, 625, 875];
    var nodeY = 92;

    var nodeIcons = [
      '<circle cx="0" cy="0" r="4" fill="currentColor"/><path d="M-9 -4 A11 11 0 0 1 -9 4 M9 -4 A11 11 0 0 0 9 4 M-13 -8 A16 16 0 0 1 -13 8 M13 -8 A16 16 0 0 0 13 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      '<path d="M0 -11 L2.8 -2.8 L11 0 L2.8 2.8 L0 11 L-2.8 2.8 L-11 0 L-2.8 -2.8 Z" fill="currentColor"/><circle cx="9" cy="-9" r="2.2" fill="currentColor"/>',
      '<path d="M-11 6 C-6 6 -4 -6 0 -6 C4 -6 6 6 11 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="-6" r="2.8" fill="currentColor"/><circle cx="11" cy="2" r="2.5" fill="currentColor"/>',
      '<path d="M0 -11 L9 -7 V1 C9 6.5 5 10 0 12 C-5 10 -9 6.5 -9 1 V-7 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M-4 0.5 L-1 3.5 L4.5 -2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    ];

    var svgNodesHtml = stages.map(function (st, i) {
      var x = nodeX[i];
      var teleY = i % 2 === 0 ? 22 : 162;
      return (
        '<g class="si-ng-pipe-node-hit" data-pipe-node="' + i + '" tabindex="0" role="button" aria-label="' + st.num + ': ' + escapeHtml(st.title) + '">' +
          '<g data-pipe-tele="' + i + '">' +
            '<rect class="si-ng-pipe-tele-bg" x="' + (x - 78) + '" y="' + (teleY - 12) + '" width="156" height="24" rx="12"/>' +
            '<text class="si-ng-pipe-tele-text" x="' + x + '" y="' + (teleY + 4) + '" text-anchor="middle">' + escapeHtml(st.telemetry) + '</text>' +
          '</g>' +
          '<circle data-pipe-sonar1="' + i + '" cx="' + x + '" cy="' + nodeY + '" r="28" fill="none" stroke="' + st.color + '" stroke-width="1.8" opacity="0"/>' +
          '<circle data-pipe-sonar2="' + i + '" cx="' + x + '" cy="' + nodeY + '" r="28" fill="none" stroke="' + st.color + '" stroke-width="1.2" opacity="0"/>' +
          '<circle data-pipe-orbit="' + i + '" cx="' + x + '" cy="' + nodeY + '" r="31" fill="none" stroke="' + st.color + '" stroke-width="1.5" stroke-dasharray="5 5" opacity="' + (i === activeIdx ? '0.72' : '0') + '"/>' +
          '<circle data-pipe-halo="' + i + '" cx="' + x + '" cy="' + nodeY + '" r="34" fill="' + st.color + '" opacity="' + (i === activeIdx ? '0.16' : '0.04') + '"/>' +
          '<circle data-pipe-ring="' + i + '" cx="' + x + '" cy="' + nodeY + '" r="25" fill="var(--si-node-bg)" stroke="' + (i === activeIdx ? st.color : 'var(--si-node-stroke)') + '" stroke-width="' + (i === activeIdx ? '2.8' : '1.8') + '"/>' +
          '<g data-pipe-icon="' + i + '" transform="translate(' + x + ',' + nodeY + ')" style="color:' + st.color + '">' + nodeIcons[i] + '</g>' +
        '</g>'
      );
    }).join('');

    var stageCardsHtml = stages.map(function (st, i) {
      return (
        '<button type="button" class="si-ng-stage-card' + (i === activeIdx ? ' is-active' : '') + '" data-pipe-card="' + i + '" role="tab" aria-selected="' + (i === activeIdx ? 'true' : 'false') + '">' +
          '<span class="si-ng-stage-card__bar"></span>' +
          '<div class="si-ng-stage-card__top">' +
            '<span class="si-ng-stage-num">' + st.num + '</span>' +
            '<span class="si-ng-stage-kpi">' + escapeHtml(st.telemetry.split('•')[1] || '').trim() + '</span>' +
          '</div>' +
          '<h4 class="si-ng-stage-title">' + escapeHtml(st.title) + '</h4>' +
          '<p class="si-ng-stage-desc">' + escapeHtml(st.shortDesc) + '</p>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="si-ng-shell">' +
        '<div class="si-ng-header">' +
          '<div class="si-ng-header__left">' +
            '<span class="si-ng-eyebrow"><span class="si-ng-eyebrow__dot"></span>' + escapeHtml(t.eyebrow) + '</span>' +
            '<h3 class="si-ng-title">' + escapeHtml(t.title) + '</h3>' +
            '<p class="si-ng-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
          '</div>' +
          '<div class="si-ng-status-pill" data-pipe-status>' +
            '<span class="si-ng-status-dot"></span>' +
            '<span data-pipe-status-text>' + escapeHtml(t.statusAuto(stages[activeIdx].num)) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-pipe-visual">' +
          '<svg class="si-ng-pipe-svg" viewBox="0 0 1000 184" role="img" aria-label="' + escapeHtml(t.svgAria) + '">' +
            '<defs>' +
              '<linearGradient id="' + uid + '-rib1" x1="0%" y1="0%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#00C8F0" stop-opacity="0.2"/>' +
                '<stop offset="25%" stop-color="#00C8F0"/>' +
                '<stop offset="75%" stop-color="#38BDF8"/>' +
                '<stop offset="100%" stop-color="#0284C7" stop-opacity="0.35"/>' +
              '</linearGradient>' +
              '<linearGradient id="' + uid + '-rib2" x1="0%" y1="0%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#EC4899" stop-opacity="0.18"/>' +
                '<stop offset="45%" stop-color="#EC4899"/>' +
                '<stop offset="100%" stop-color="#F59E0B" stop-opacity="0.35"/>' +
              '</linearGradient>' +
              '<linearGradient id="' + uid + '-rib3" x1="0%" y1="0%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#F59E0B" stop-opacity="0.18"/>' +
                '<stop offset="55%" stop-color="#F59E0B"/>' +
                '<stop offset="100%" stop-color="#00C8F0" stop-opacity="0.35"/>' +
              '</linearGradient>' +
              cometDefsHtml(uid) +
            '</defs>' +

            '<path data-pipe-path="0" d="M 35 92 C 165 34, 290 150, 500 92 C 710 34, 835 150, 965 92" fill="none" stroke="url(#' + uid + '-rib1)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<path data-pipe-path="1" d="M 35 92 C 190 148, 315 36, 500 92 C 685 148, 810 36, 965 92" fill="none" stroke="url(#' + uid + '-rib2)" stroke-width="2.4" stroke-linecap="round"/>' +
            '<path data-pipe-path="2" d="M 35 92 C 215 62, 330 122, 500 92 C 670 62, 785 122, 965 92" fill="none" stroke="url(#' + uid + '-rib3)" stroke-width="2.2" stroke-linecap="round"/>' +

            '<path data-pipe-streak="0" d="M 35 92 C 165 34, 290 150, 500 92 C 710 34, 835 150, 965 92" fill="none" stroke="#00C8F0" stroke-width="3.2" stroke-opacity="0.55" stroke-dasharray="42 138" stroke-linecap="round"/>' +
            '<path data-pipe-streak="1" d="M 35 92 C 190 148, 315 36, 500 92 C 685 148, 810 36, 965 92" fill="none" stroke="#EC4899" stroke-width="3" stroke-opacity="0.5" stroke-dasharray="36 144" stroke-linecap="round"/>' +
            '<path data-pipe-streak="2" d="M 35 92 C 215 62, 330 122, 500 92 C 670 62, 785 122, 965 92" fill="none" stroke="#F59E0B" stroke-width="2.8" stroke-opacity="0.52" stroke-dasharray="32 148" stroke-linecap="round"/>' +
            '<line x1="125" y1="92" x2="875" y2="92" stroke="var(--si-canvas-grid)" stroke-width="1.2" stroke-dasharray="4 6"/>' +

            '<g data-pipe-pulses>' +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 11.5) +
              cometGroupHtml(uid, 'magenta', '#EC4899', 11) +
              cometGroupHtml(uid, 'amber', '#F59E0B', 11.2) +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 9.5) +
              cometGroupHtml(uid, 'magenta', '#EC4899', 9.5) +
              cometGroupHtml(uid, 'amber', '#F59E0B', 9.5) +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 10) +
              cometGroupHtml(uid, 'magenta', '#EC4899', 10) +
              cometGroupHtml(uid, 'amber', '#F59E0B', 10) +
            '</g>' +

            svgNodesHtml +
          '</svg>' +
        '</div>' +

        '<div class="si-ng-pipe-stages" role="tablist">' + stageCardsHtml + '</div>' +
        '<div class="si-ng-pipe-detail" data-pipe-detail aria-live="polite"></div>' +
      '</div>';

    var shellEl = container.querySelector('.si-ng-shell');
    var pathEls = [
      container.querySelector('[data-pipe-path="0"]'),
      container.querySelector('[data-pipe-path="1"]'),
      container.querySelector('[data-pipe-path="2"]')
    ];
    var streakEls = [
      container.querySelector('[data-pipe-streak="0"]'),
      container.querySelector('[data-pipe-streak="1"]'),
      container.querySelector('[data-pipe-streak="2"]')
    ];
    var pulseEls = container.querySelectorAll('[data-pipe-pulses] [data-comet]');
    var cardEls = container.querySelectorAll('[data-pipe-card]');
    var cardBarEls = container.querySelectorAll('.si-ng-stage-card__bar');
    var nodeHitEls = container.querySelectorAll('[data-pipe-node]');
    var haloEls = container.querySelectorAll('[data-pipe-halo]');
    var ringEls = container.querySelectorAll('[data-pipe-ring]');
    var orbitEls = container.querySelectorAll('[data-pipe-orbit]');
    var sonar1Els = container.querySelectorAll('[data-pipe-sonar1]');
    var sonar2Els = container.querySelectorAll('[data-pipe-sonar2]');
    var teleEls = container.querySelectorAll('[data-pipe-tele]');
    var detailEl = container.querySelector('[data-pipe-detail]');
    var statusTextEl = container.querySelector('[data-pipe-status-text]');

    function renderDetail(idx) {
      var st = stages[idx];
      var bullets = st.deliverables.map(function (d) {
        return '<li><span class="si-ng-detail-bullet" style="background:' + st.color + '"></span><span>' + escapeHtml(d) + '</span></li>';
      }).join('');
      var chips = st.stack.map(function (s) {
        return '<span class="si-ng-chip">' + escapeHtml(s) + '</span>';
      }).join('');

      detailEl.innerHTML =
        '<div>' +
          '<div class="si-ng-detail-kicker" style="color:' + st.color + '">' + escapeHtml(t.kickerDeliverables(st.num)) + '</div>' +
          '<h4 class="si-ng-detail-title">' + escapeHtml(st.detailTitle) + '</h4>' +
          '<ul class="si-ng-detail-list">' + bullets + '</ul>' +
        '</div>' +
        '<div class="si-ng-detail-right">' +
          '<div>' +
            '<div class="si-ng-detail-kicker">' + escapeHtml(t.kickerStack) + '</div>' +
            '<div class="si-ng-chips">' + chips + '</div>' +
          '</div>' +
          '<div class="si-ng-impact-box">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' +
            '<span>' + escapeHtml(st.impact) + '</span>' +
          '</div>' +
        '</div>';
    }

    function setActiveStage(idx) {
      activeIdx = idx;
      lastSwitch = performance.now();
      var st = stages[idx];
      statusTextEl.textContent = isPaused ? t.statusManual(st.num) : t.statusAuto(st.num);

      for (var i = 0; i < stages.length; i++) {
        var isAct = i === idx;
        cardEls[i].classList.toggle('is-active', isAct);
        cardEls[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
        cardBarEls[i].style.width = isAct ? (isPaused ? '100%' : '8%') : '0%';
        ringEls[i].setAttribute('stroke', isAct ? stages[i].color : 'var(--si-node-stroke)');
        ringEls[i].setAttribute('stroke-width', isAct ? '2.8' : '1.8');
        haloEls[i].setAttribute('opacity', isAct ? '0.18' : '0.04');
        orbitEls[i].setAttribute('opacity', isAct ? '0.72' : '0');
        if (!isAct) {
          sonar1Els[i].setAttribute('opacity', '0');
          sonar2Els[i].setAttribute('opacity', '0');
        }
      }
      renderDetail(idx);
    }

    for (var i = 0; i < cardEls.length; i++) {
      (function (idx) {
        cardEls[idx].addEventListener('click', function () { isPaused = true; setActiveStage(idx); });
        nodeHitEls[idx].addEventListener('click', function () { isPaused = true; setActiveStage(idx); });
        nodeHitEls[idx].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            isPaused = true;
            setActiveStage(idx);
          }
        });
      })(i);
    }

    shellEl.addEventListener('mouseenter', function () { isPaused = true; });
    shellEl.addEventListener('mouseleave', function () {
      isPaused = false;
      lastSwitch = performance.now();
      statusTextEl.textContent = t.statusAuto(stages[activeIdx].num);
    });

    setActiveStage(activeIdx);

    var pulseConfigs = [
      { pathIdx: 0, speed: 0.00024, offset: 0.00 },
      { pathIdx: 1, speed: 0.00026, offset: 0.12 },
      { pathIdx: 2, speed: 0.00022, offset: 0.24 },
      { pathIdx: 0, speed: 0.00024, offset: 0.34 },
      { pathIdx: 1, speed: 0.00026, offset: 0.46 },
      { pathIdx: 2, speed: 0.00022, offset: 0.58 },
      { pathIdx: 0, speed: 0.00024, offset: 0.68 },
      { pathIdx: 1, speed: 0.00026, offset: 0.80 },
      { pathIdx: 2, speed: 0.00022, offset: 0.91 }
    ];

    var rafId = null;
    var destroyed = false;

    function updatePulses(now) {
      var w1 = Math.sin(now * 0.0021) * 14;
      var w2 = Math.cos(now * 0.0018 + 1.1) * 13;
      var w3 = Math.sin(now * 0.0025 + 2.2) * 11;

      var d0 = 'M 35 92 C 165 ' + (34 + w1).toFixed(1) + ', 290 ' + (150 - w1).toFixed(1) + ', 500 92 C 710 ' + (34 - w1 * 0.9).toFixed(1) + ', 835 ' + (150 + w1 * 0.9).toFixed(1) + ', 965 92';
      var d1 = 'M 35 92 C 190 ' + (148 + w2).toFixed(1) + ', 315 ' + (36 - w2).toFixed(1) + ', 500 92 C 685 ' + (148 - w2 * 0.9).toFixed(1) + ', 810 ' + (36 + w2 * 0.9).toFixed(1) + ', 965 92';
      var d2 = 'M 35 92 C 215 ' + (62 + w3).toFixed(1) + ', 330 ' + (122 - w3).toFixed(1) + ', 500 92 C 670 ' + (62 - w3 * 0.9).toFixed(1) + ', 785 ' + (122 + w3 * 0.9).toFixed(1) + ', 965 92';

      pathEls[0].setAttribute('d', d0);
      pathEls[1].setAttribute('d', d1);
      pathEls[2].setAttribute('d', d2);
      streakEls[0].setAttribute('d', d0);
      streakEls[1].setAttribute('d', d1);
      streakEls[2].setAttribute('d', d2);

      streakEls[0].setAttribute('stroke-dashoffset', (-(now * 0.075) % 180).toFixed(1));
      streakEls[1].setAttribute('stroke-dashoffset', (-(now * 0.068 + 60) % 180).toFixed(1));
      streakEls[2].setAttribute('stroke-dashoffset', (-(now * 0.062 + 120) % 180).toFixed(1));

      for (var p = 0; p < pulseEls.length; p++) {
        var cfg = pulseConfigs[p];
        var prog = (now * cfg.speed + cfg.offset) % 1;
        var pathEl = pathEls[cfg.pathIdx];
        if (typeof pathEl.getPointAtLength === 'function') {
          var len = pathEl.getTotalLength();
          var pt = pathEl.getPointAtLength(prog * len);
          var ptTail = pathEl.getPointAtLength(Math.max(0, prog - 0.018) * len);
          positionComet(pulseEls[p], pt.x, pt.y, ptTail.x, ptTail.y);
        }
      }

      var ax = nodeX[activeIdx];
      var haloPulse = 31 + 4.5 * Math.sin(now * 0.0045);
      haloEls[activeIdx].setAttribute('r', haloPulse.toFixed(1));

      var deg = (now * 0.045) % 360;
      orbitEls[activeIdx].setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' ' + ax + ' ' + nodeY + ')');

      var s1 = (now * 0.00055) % 1;
      var s2 = (now * 0.00055 + 0.5) % 1;
      sonar1Els[activeIdx].setAttribute('r', (25 + s1 * 21).toFixed(1));
      sonar1Els[activeIdx].setAttribute('opacity', ((1 - s1) * 0.48).toFixed(2));
      sonar2Els[activeIdx].setAttribute('r', (25 + s2 * 21).toFixed(1));
      sonar2Els[activeIdx].setAttribute('opacity', ((1 - s2) * 0.36).toFixed(2));

      for (var k = 0; k < teleEls.length; k++) {
        var fy = Math.sin(now * 0.0024 + k * 1.4) * 2.2;
        teleEls[k].setAttribute('transform', 'translate(0,' + fy.toFixed(2) + ')');
      }

      if (!isPaused) {
        var elapsed = now - lastSwitch;
        var pct = clamp((elapsed / AUTO_INTERVAL) * 100, 4, 100);
        cardBarEls[activeIdx].style.width = pct.toFixed(1) + '%';
        if (elapsed >= AUTO_INTERVAL) {
          setActiveStage((activeIdx + 1) % stages.length);
        }
      } else {
        cardBarEls[activeIdx].style.width = '100%';
      }
    }

    var vis = createVisibilityController(container, function (isVis) {
      if (isVis && !destroyed && !rafId) {
        lastSwitch = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    });

    function tick(now) {
      if (destroyed || !vis.isVisible()) {
        rafId = null;
        return;
      }
      updatePulses(now);
      rafId = window.requestAnimationFrame(tick);
    }

    updatePulses(performance.now());
    rafId = window.requestAnimationFrame(tick);

    return {
      getState: function () { return { activeIdx: activeIdx }; },
      destroy: function () {
        destroyed = true;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
        vis.disconnect();
      }
    };
  }

  /* ========================================================================
     WIDGET 3: systems-matrix (11 Official Logomarks + Bespoke Systems)
     ======================================================================== */

  function buildSparkPath(values) {
    var pts = [];
    for (var i = 0; i < values.length; i++) {
      var x = 2 + (i / (values.length - 1)) * 58;
      pts.push([x, values[i]]);
    }
    return { path: buildSmoothPath(pts), last: pts[pts.length - 1] };
  }

  function renderLogoBadgeHtml(app, isInlineHeader, t) {
    var imgSrc = assetUrl(app.logoPath);
    if (app.isCustomLogo) {
      var srcsetAttr = app.logoSrcset
        ? ' srcset="' + escapeHtml(assetUrl('assets/images/favicon-simbolo-192.png')) + ' 1x, ' + escapeHtml(assetUrl('assets/images/favicon-simbolo-512.png')) + ' 2x"'
        : '';
      if (isInlineHeader) {
        return (
          '<div class="si-ng-preview-logo-badge" style="background:' + app.logoBg + '">' +
            '<span class="si-ng-preview-logo-custom">' +
              '<img src="' + escapeHtml(imgSrc) + '"' + srcsetAttr + ' alt="SmartInovaT" width="38" height="38" decoding="async"/>' +
              '<span>' + escapeHtml(t.customBadgeLabel) + '</span>' +
            '</span>' +
          '</div>'
        );
      }
      return (
        '<div class="si-ng-app-logo-stage" style="background:' + app.logoBg + '">' +
          '<span class="si-ng-preview-logo-custom">' +
            '<img src="' + escapeHtml(imgSrc) + '"' + srcsetAttr + ' alt="SmartInovaT Custom" width="38" height="38" decoding="async"/>' +
            '<span>' + escapeHtml(t.customCardBrand) + '</span>' +
          '</span>' +
          '<span class="si-ng-app-logo-index">' + escapeHtml(app.indexLabel) + '</span>' +
        '</div>'
      );
    }

    if (isInlineHeader) {
      return (
        '<div class="si-ng-preview-logo-badge" style="background:' + app.logoBg + '">' +
          '<img class="si-ng-preview-logo-img" src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(app.name) + '" decoding="async"/>' +
        '</div>'
      );
    }

    return (
      '<div class="si-ng-app-logo-stage" style="background:' + app.logoBg + '">' +
        '<img class="si-ng-app-logo-img" src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(app.name) + '" loading="lazy" decoding="async"/>' +
        '<span class="si-ng-app-logo-index">' + escapeHtml(app.indexLabel) + '</span>' +
      '</div>'
    );
  }

  function mountSystemsMatrix(container, saved) {
    var lang = currentLang;
    var t = (COPY[lang] || COPY.pt).matrix;
    var uid = 'si-mat-' + (++instanceCounter);
    var activeFilter = saved && saved.activeFilter ? saved.activeFilter : 'todos';
    var selectedAppId = saved && saved.selectedAppId ? saved.selectedAppId : SYSTEMS_CATALOG[0].id;

    var filtersHtml = t.filters.map(function (f) {
      var isAct = f.id === activeFilter;
      return (
        '<button type="button" class="si-ng-pill' + (isAct ? ' is-active' : '') +
        '" data-mat-filter="' + f.id + '" role="tab" aria-selected="' + (isAct ? 'true' : 'false') + '">' +
        '<span class="si-ng-pill__dot" style="background:' + f.dot + '"></span>' +
        '<span>' + escapeHtml(f.label) + '</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="si-ng-shell">' +
        '<div class="si-ng-header">' +
          '<div class="si-ng-header__left">' +
            '<span class="si-ng-eyebrow"><span class="si-ng-eyebrow__dot"></span>' + escapeHtml(t.eyebrow) + '</span>' +
            '<h3 class="si-ng-title">' + escapeHtml(t.title) + '</h3>' +
            '<p class="si-ng-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
          '</div>' +
          '<div class="si-ng-status-pill">' +
            '<span class="si-ng-status-dot"></span>' +
            '<span>' + escapeHtml(t.statusPill) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-hub-wrap">' +
          '<svg class="si-ng-hub-svg" viewBox="0 0 960 124" role="img" aria-label="' + escapeHtml(t.svgAria) + '">' +
            '<defs>' +
              '<linearGradient id="' + uid + '-core" x1="0%" y1="0%" x2="100%" y2="100%">' +
                '<stop offset="0%" stop-color="#00C8F0"/>' +
                '<stop offset="52%" stop-color="#EC4899"/>' +
                '<stop offset="100%" stop-color="#F59E0B"/>' +
              '</linearGradient>' +
              cometDefsHtml(uid) +
            '</defs>' +

            '<path data-hub-wire="0" d="M 406 54 C 340 54, 295 34, 242 34" fill="none" stroke="#00C8F0" stroke-width="2" stroke-opacity="0.72"/>' +
            '<path data-hub-wire="1" d="M 406 70 C 340 70, 295 90, 242 90" fill="none" stroke="#F59E0B" stroke-width="1.8" stroke-opacity="0.72"/>' +
            '<path data-hub-wire="2" d="M 554 54 C 620 54, 665 34, 718 34" fill="none" stroke="#EC4899" stroke-width="1.8" stroke-opacity="0.72"/>' +
            '<path data-hub-wire="3" d="M 554 70 C 620 70, 665 90, 718 90" fill="none" stroke="#0284C7" stroke-width="1.8" stroke-opacity="0.72"/>' +

            '<g data-hub-pulses>' +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 9.5) +
              cometGroupHtml(uid, 'amber', '#F59E0B', 9.5) +
              cometGroupHtml(uid, 'magenta', '#EC4899', 9.5) +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 9.5) +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 8) +
              cometGroupHtml(uid, 'amber', '#F59E0B', 8) +
              cometGroupHtml(uid, 'magenta', '#EC4899', 8) +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 8) +
            '</g>' +

            '<g class="si-ng-pipe-node-hit" data-hub-cluster="0" data-hub-filter="ia" tabindex="0" role="button">' +
              '<rect x="8" y="15" width="234" height="38" rx="19" fill="var(--si-panel-bg-elevated)" stroke="#00C8F0" stroke-width="1.5"/>' +
              '<circle cx="26" cy="34" r="5" fill="#00C8F0"/>' +
              '<text class="si-ng-hub-label" x="39" y="32">' + escapeHtml(t.clusters[0].title) + '</text>' +
              '<text class="si-ng-hub-sub" x="39" y="45">' + escapeHtml(t.clusters[0].sub) + '</text>' +
            '</g>' +
            '<g class="si-ng-pipe-node-hit" data-hub-cluster="1" data-hub-filter="simulacao" tabindex="0" role="button">' +
              '<rect x="8" y="71" width="234" height="38" rx="19" fill="var(--si-panel-bg-elevated)" stroke="#F59E0B" stroke-width="1.5"/>' +
              '<circle cx="26" cy="90" r="5" fill="#F59E0B"/>' +
              '<text class="si-ng-hub-label" x="39" y="88">' + escapeHtml(t.clusters[1].title) + '</text>' +
              '<text class="si-ng-hub-sub" x="39" y="101">' + escapeHtml(t.clusters[1].sub) + '</text>' +
            '</g>' +

            '<g class="si-ng-pipe-node-hit" data-hub-cluster="2" data-hub-filter="educacao" tabindex="0" role="button">' +
              '<rect x="718" y="15" width="234" height="38" rx="19" fill="var(--si-panel-bg-elevated)" stroke="#EC4899" stroke-width="1.5"/>' +
              '<circle cx="736" cy="34" r="5" fill="#EC4899"/>' +
              '<text class="si-ng-hub-label" x="749" y="32">' + escapeHtml(t.clusters[2].title) + '</text>' +
              '<text class="si-ng-hub-sub" x="749" y="45">' + escapeHtml(t.clusters[2].sub) + '</text>' +
            '</g>' +
            '<g class="si-ng-pipe-node-hit" data-hub-cluster="3" data-hub-filter="criatividade" tabindex="0" role="button">' +
              '<rect x="718" y="71" width="234" height="38" rx="19" fill="var(--si-panel-bg-elevated)" stroke="#0284C7" stroke-width="1.5"/>' +
              '<circle cx="736" cy="90" r="5" fill="#0284C7"/>' +
              '<text class="si-ng-hub-label" x="749" y="88">' + escapeHtml(t.clusters[3].title) + '</text>' +
              '<text class="si-ng-hub-sub" x="749" y="101">' + escapeHtml(t.clusters[3].sub) + '</text>' +
            '</g>' +

            '<g class="si-ng-pipe-node-hit" data-hub-filter="todos" tabindex="0" role="button">' +
              '<circle data-hub-halo cx="480" cy="62" r="40" fill="url(#' + uid + '-core)" opacity="0.16"/>' +
              '<rect x="406" y="34" width="148" height="56" rx="28" fill="var(--si-panel-bg-elevated)" stroke="url(#' + uid + '-core)" stroke-width="2.2"/>' +
              '<text class="si-ng-hub-label" x="480" y="58" text-anchor="middle">' + escapeHtml(t.hubCoreTitle) + '</text>' +
              '<text class="si-ng-hub-sub" x="480" y="74" text-anchor="middle">' + escapeHtml(t.hubCoreSub) + '</text>' +
            '</g>' +
          '</svg>' +
        '</div>' +

        '<div class="si-ng-matrix-controls">' +
          '<div class="si-ng-pill-strip" role="tablist">' + filtersHtml + '</div>' +
          '<span class="si-ng-matrix-count" data-mat-count></span>' +
        '</div>' +

        '<div class="si-ng-inline-preview" data-mat-preview aria-live="polite"></div>' +
        '<div class="si-ng-apps-grid" data-mat-grid></div>' +
      '</div>';

    var gridEl = container.querySelector('[data-mat-grid]');
    var previewEl = container.querySelector('[data-mat-preview]');
    var countEl = container.querySelector('[data-mat-count]');
    var filterBtns = container.querySelectorAll('[data-mat-filter]');
    var wireEls = container.querySelectorAll('[data-hub-wire]');
    var clusterRects = container.querySelectorAll('[data-hub-cluster] rect');
    var pulseEls = container.querySelectorAll('[data-hub-pulses] [data-comet]');
    var hubHalo = container.querySelector('[data-hub-halo]');
    var clusterColors = ['#00C8F0', '#F59E0B', '#EC4899', '#0284C7'];

    function getFilteredApps() {
      return SYSTEMS_CATALOG
        .filter(function (app) { return app.filters.indexOf(activeFilter) !== -1; })
        .map(function (app) { return getAppLocalized(app, lang); });
    }

    function renderPreview(app) {
      var tagsHtml = app.tags.map(function (tg) {
        return '<span class="si-ng-chip">' + escapeHtml(tg) + '</span>';
      }).join('');

      var actionsHtml = '';
      if (app.landingPath) {
        actionsHtml += '<a class="si-ng-action-link si-ng-action-link--primary" href="' + escapeHtml(pageUrl(app.landingPath)) + '" target="_blank" rel="noopener">' + escapeHtml(t.btnOfficial) + '</a>';
        if (app.demoPath) {
          actionsHtml += '<a class="si-ng-action-link" href="' + escapeHtml(pageUrl(app.demoPath)) + '" target="_blank" rel="noopener">' + escapeHtml(t.btnDemo) + '</a>';
        } else {
          actionsHtml += '<a class="si-ng-action-link" href="#contato">' + escapeHtml(t.btnBookDemo) + '</a>';
        }
      } else {
        actionsHtml = '<a class="si-ng-action-link si-ng-action-link--primary" href="#contato">' + escapeHtml(t.btnCustom) + '</a>';
      }

      previewEl.innerHTML =
        '<div>' +
          '<div class="si-ng-preview-brand-row">' +
            renderLogoBadgeHtml(app, true, t) +
            '<div class="si-ng-preview-meta-col">' +
              '<div class="si-ng-preview-head">' +
                '<h4 class="si-ng-preview-name">' + escapeHtml(app.name) + '</h4>' +
                '<span class="si-ng-live-tag"><span style="width:6px;height:6px;border-radius:50%;background:currentColor;"></span>' + escapeHtml(t.liveBadge) + '</span>' +
              '</div>' +
              '<span class="si-ng-app-cat">' + escapeHtml(app.domain) + ' • ' + escapeHtml(app.indexLabel) + '</span>' +
            '</div>' +
          '</div>' +
          '<p class="si-ng-preview-desc">' + escapeHtml(app.problem) + '</p>' +
          '<div class="si-ng-chips">' + tagsHtml + '</div>' +
          '<div class="si-ng-preview-actions">' + actionsHtml + '</div>' +
        '</div>' +
        '<div class="si-ng-preview-arch">' +
          '<div class="si-ng-preview-arch-row"><span class="si-ng-preview-arch-k">' + escapeHtml(t.archKey) + '</span><span class="si-ng-preview-arch-v">' + escapeHtml(app.arch) + '</span></div>' +
          '<div class="si-ng-preview-arch-row"><span class="si-ng-preview-arch-k">' + escapeHtml(t.teleKey) + '</span><span class="si-ng-preview-arch-v" style="color:' + app.color + '">' + escapeHtml(app.latency) + '</span></div>' +
          '<div class="si-ng-preview-arch-row"><span class="si-ng-preview-arch-k">' + escapeHtml(t.govKey) + '</span><span class="si-ng-preview-arch-v">' + escapeHtml(app.gov) + '</span></div>' +
        '</div>';
    }

    function updateHubHighlight() {
      var filterObj = t.filters.filter(function (f) { return f.id === activeFilter; })[0];
      var hubIdx = filterObj ? filterObj.hubIdx : -1;

      for (var i = 0; i < wireEls.length; i++) {
        var emphasized = hubIdx === -1 || hubIdx === i;
        wireEls[i].setAttribute('stroke-opacity', emphasized ? '0.82' : '0.22');
        wireEls[i].setAttribute('stroke-width', emphasized ? '2.3' : '1.4');
        clusterRects[i].setAttribute('stroke', emphasized ? clusterColors[i] : 'var(--si-panel-border)');
        clusterRects[i].setAttribute('stroke-width', emphasized ? '1.6' : '1.1');
      }
    }

    function renderGrid() {
      var apps = getFilteredApps();
      var foundSelected = apps.some(function (a) { return a.id === selectedAppId; });
      if (!foundSelected && apps.length) {
        selectedAppId = apps[0].id;
      }

      countEl.textContent = t.showing(apps.length);

      var cardsHtml = apps.map(function (app) {
        var isSel = app.id === selectedAppId;
        var sp = buildSparkPath(app.spark);
        var tags = app.tags.slice(0, 2).map(function (tg) {
          return '<span class="si-ng-app-tag">' + escapeHtml(tg) + '</span>';
        }).join('');

        var extHtml = app.landingPath
          ? '<a class="si-ng-card-ext" href="' + escapeHtml(pageUrl(app.landingPath)) + '" target="_blank" rel="noopener" data-stop-card>' + escapeHtml(t.cardExtPage) + '</a>'
          : '<a class="si-ng-card-ext" href="#contato" data-stop-card>' + escapeHtml(t.cardExtConsult) + '</a>';

        return (
          '<article class="si-ng-app-card' + (isSel ? ' is-selected' : '') + '" data-mat-app="' + app.id + '" tabindex="0" role="button" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
            renderLogoBadgeHtml(app, false, t) +
            '<div class="si-ng-app-top">' +
              '<span class="si-ng-app-cat">' +
                '<span class="si-ng-pill__dot" style="background:' + app.color + '"></span>' +
                escapeHtml(app.domain) +
              '</span>' +
              '<svg class="si-ng-app-spark" viewBox="0 0 62 20" aria-hidden="true">' +
                '<path d="' + sp.path + '" fill="none" stroke="' + app.color + '" stroke-width="2" stroke-linecap="round"/>' +
                '<circle class="si-ng-spark-dot" cx="' + sp.last[0].toFixed(1) + '" cy="' + sp.last[1].toFixed(1) + '" r="2.8" fill="' + app.color + '"/>' +
              '</svg>' +
            '</div>' +
            '<h4 class="si-ng-app-name">' + escapeHtml(app.name) + '</h4>' +
            '<p class="si-ng-app-summary">' + escapeHtml(app.summary) + '</p>' +
            '<div class="si-ng-app-foot">' +
              '<div class="si-ng-app-tags">' + tags + '</div>' +
              extHtml +
            '</div>' +
          '</article>'
        );
      }).join('');

      gridEl.innerHTML = cardsHtml;

      var selectedObj = findSystemById(selectedAppId, lang) || apps[0];
      if (selectedObj) renderPreview(selectedObj);

      var appCards = gridEl.querySelectorAll('[data-mat-app]');
      for (var c = 0; c < appCards.length; c++) {
        (function (card) {
          function chooseCard() {
            selectedAppId = card.getAttribute('data-mat-app');
            var allCards = gridEl.querySelectorAll('[data-mat-app]');
            for (var k = 0; k < allCards.length; k++) {
              var sel = allCards[k].getAttribute('data-mat-app') === selectedAppId;
              allCards[k].classList.toggle('is-selected', sel);
              allCards[k].setAttribute('aria-pressed', sel ? 'true' : 'false');
            }
            var chosen = findSystemById(selectedAppId, lang);
            if (chosen) renderPreview(chosen);
          }

          card.addEventListener('click', function (ev) {
            if (ev.target && ev.target.closest && ev.target.closest('[data-stop-card]')) return;
            chooseCard();
          });
          card.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              if (ev.target && ev.target.tagName === 'A') return;
              ev.preventDefault();
              chooseCard();
            }
          });
        })(appCards[c]);
      }
    }

    function applyFilter(newFilter) {
      activeFilter = newFilter;
      for (var j = 0; j < filterBtns.length; j++) {
        var act = filterBtns[j].getAttribute('data-mat-filter') === activeFilter;
        filterBtns[j].classList.toggle('is-active', act);
        filterBtns[j].setAttribute('aria-selected', act ? 'true' : 'false');
      }
      updateHubHighlight();
      renderGrid();
    }

    for (var f = 0; f < filterBtns.length; f++) {
      (function (btn) {
        btn.addEventListener('click', function () { applyFilter(btn.getAttribute('data-mat-filter')); });
      })(filterBtns[f]);
    }

    var hubClusterEls = container.querySelectorAll('[data-hub-filter]');
    for (var hc = 0; hc < hubClusterEls.length; hc++) {
      (function (node) {
        var targetFilter = node.getAttribute('data-hub-filter');
        node.addEventListener('click', function () { applyFilter(targetFilter); });
        node.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            applyFilter(targetFilter);
          }
        });
      })(hubClusterEls[hc]);
    }

    updateHubHighlight();
    renderGrid();

    var wireLengths = [];
    for (var w = 0; w < wireEls.length; w++) {
      wireLengths.push(typeof wireEls[w].getTotalLength === 'function' ? wireEls[w].getTotalLength() : 220);
    }

    var rafId = null;
    var destroyed = false;

    function updateHubPulses(now) {
      for (var i = 0; i < pulseEls.length; i++) {
        var wireIdx = i % 4;
        var phaseOffset = i >= 4 ? 0.5 : 0;
        var prog = (now * 0.00034 + wireIdx * 0.21 + phaseOffset) % 1;
        if (typeof wireEls[wireIdx].getPointAtLength === 'function') {
          var pt = wireEls[wireIdx].getPointAtLength(prog * wireLengths[wireIdx]);
          var ptTail = wireEls[wireIdx].getPointAtLength(Math.max(0, prog - 0.05) * wireLengths[wireIdx]);
          positionComet(pulseEls[i], pt.x, pt.y, ptTail.x, ptTail.y);
        }
      }
      if (hubHalo) {
        hubHalo.setAttribute('r', (38 + 5 * Math.sin(now * 0.0036)).toFixed(1));
      }
    }

    var vis = createVisibilityController(container, function (isVis) {
      if (isVis && !destroyed && !rafId) rafId = window.requestAnimationFrame(tick);
    });

    function tick(now) {
      if (destroyed || !vis.isVisible()) {
        rafId = null;
        return;
      }
      updateHubPulses(now);
      rafId = window.requestAnimationFrame(tick);
    }

    updateHubPulses(performance.now());
    rafId = window.requestAnimationFrame(tick);

    return {
      getState: function () { return { activeFilter: activeFilter, selectedAppId: selectedAppId }; },
      destroy: function () {
        destroyed = true;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
        vis.disconnect();
      }
    };
  }

  /* ========================================================================
     WIDGET 4: pain-diagnostic
     ======================================================================== */

  function mountPainDiagnostic(container, saved) {
    var lang = currentLang;
    var t = (COPY[lang] || COPY.pt).pain;
    var scenarios = t.scenarios;
    var uid = 'si-pain-' + (++instanceCounter);
    var activeIdx = saved && typeof saved.activeIdx === 'number' ? saved.activeIdx : 0;

    var selectorHtml = scenarios.map(function (p, i) {
      return (
        '<button type="button" class="si-ng-pain-btn' + (i === activeIdx ? ' is-active' : '') + '" data-pain-idx="' + i + '" role="tab" aria-selected="' + (i === activeIdx ? 'true' : 'false') + '">' +
          '<span class="si-ng-pain-code"><span class="si-ng-pill__dot" style="background:' + p.color + '"></span>' + escapeHtml(p.code) + '</span>' +
          '<span class="si-ng-pain-title">' + escapeHtml(p.title) + '</span>' +
          '<span class="si-ng-pain-quote">' + escapeHtml(p.quote) + '</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="si-ng-shell">' +
        '<div class="si-ng-header">' +
          '<div class="si-ng-header__left">' +
            '<span class="si-ng-eyebrow"><span class="si-ng-eyebrow__dot"></span>' + escapeHtml(t.eyebrow) + '</span>' +
            '<h3 class="si-ng-title">' + escapeHtml(t.title) + '</h3>' +
            '<p class="si-ng-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
          '</div>' +
          '<div class="si-ng-status-pill">' +
            '<span class="si-ng-status-dot"></span>' +
            '<span data-pain-badge></span>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-pain-selector" role="tablist">' + selectorHtml + '</div>' +

        '<div class="si-ng-pain-route-wrap">' +
          '<svg class="si-ng-pain-svg" viewBox="0 0 960 144" role="img" aria-label="' + escapeHtml(t.svgAria) + '">' +
            '<defs>' +
              '<linearGradient id="' + uid + '-g1" x1="0%" y1="0%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#00C8F0"/>' +
                '<stop offset="100%" stop-color="#EC4899"/>' +
              '</linearGradient>' +
              '<linearGradient id="' + uid + '-g2" x1="0%" y1="0%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#EC4899"/>' +
                '<stop offset="100%" stop-color="#F59E0B"/>' +
              '</linearGradient>' +
              cometDefsHtml(uid) +
            '</defs>' +

            '<path data-pain-path="0" d="M 294 72 C 310 72, 318 48, 334 72" fill="none" stroke="url(#' + uid + '-g1)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<path data-pain-dash="0" d="M 294 72 C 310 72, 318 96, 334 72" fill="none" stroke="url(#' + uid + '-g1)" stroke-width="1.8" stroke-opacity="0.58" stroke-dasharray="5 5"/>' +
            '<path data-pain-path="2" d="M 626 72 C 642 72, 650 48, 666 72" fill="none" stroke="url(#' + uid + '-g2)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<path data-pain-dash="1" d="M 626 72 C 642 72, 650 96, 666 72" fill="none" stroke="url(#' + uid + '-g2)" stroke-width="1.8" stroke-opacity="0.58" stroke-dasharray="5 5"/>' +

            '<g data-pain-pulses>' +
              cometGroupHtml(uid, 'cyan', '#00C8F0', 9.5) +
              cometGroupHtml(uid, 'amber', '#F59E0B', 9.5) +
              cometGroupHtml(uid, 'magenta', '#EC4899', 9) +
              cometGroupHtml(uid, 'amber', '#F59E0B', 9) +
            '</g>' +

            '<rect x="12" y="24" width="282" height="96" rx="18" fill="var(--si-panel-bg-elevated)" stroke="#00C8F0" stroke-width="1.6"/>' +
            '<text class="si-ng-axis-text" x="30" y="48" fill="#0284C7">' + escapeHtml(t.svgSt1) + '</text>' +
            '<text class="si-ng-hub-label" x="30" y="74" data-pain-svg-s1></text>' +
            '<text class="si-ng-hub-sub" x="30" y="98">' + escapeHtml(t.svgSt1Sub) + '</text>' +

            '<rect x="334" y="20" width="292" height="104" rx="20" fill="var(--si-panel-bg-elevated)" stroke="url(#' + uid + '-g1)" stroke-width="2.2"/>' +
            '<text class="si-ng-axis-text" x="352" y="46" fill="#EC4899">' + escapeHtml(t.svgSt2) + '</text>' +
            '<text class="si-ng-hub-label" x="352" y="74" data-pain-svg-s2></text>' +
            '<text class="si-ng-hub-sub" x="352" y="100">' + escapeHtml(t.svgSt2Sub) + '</text>' +

            '<rect x="666" y="24" width="282" height="96" rx="18" fill="var(--si-panel-bg-elevated)" stroke="#F59E0B" stroke-width="1.6"/>' +
            '<text class="si-ng-axis-text" x="684" y="48" fill="#D97706">' + escapeHtml(t.svgSt3) + '</text>' +
            '<text class="si-ng-hub-label" x="684" y="74" data-pain-svg-s3></text>' +
            '<text class="si-ng-hub-sub" x="684" y="98">' + escapeHtml(t.svgSt3Sub) + '</text>' +
          '</svg>' +
        '</div>' +

        '<div class="si-ng-pain-cols" data-pain-cols aria-live="polite"></div>' +
      '</div>';

    var btns = container.querySelectorAll('[data-pain-idx]');
    var badgeEl = container.querySelector('[data-pain-badge]');
    var svgS1 = container.querySelector('[data-pain-svg-s1]');
    var svgS2 = container.querySelector('[data-pain-svg-s2]');
    var svgS3 = container.querySelector('[data-pain-svg-s3]');
    var colsEl = container.querySelector('[data-pain-cols]');
    var pathEls = [
      container.querySelector('[data-pain-path="0"]'),
      container.querySelector('[data-pain-path="2"]')
    ];
    var dashEls = container.querySelectorAll('[data-pain-dash]');
    var pulseEls = container.querySelectorAll('[data-pain-pulses] [data-comet]');

    function selectPain(idx) {
      activeIdx = idx;
      var sc = scenarios[idx];
      badgeEl.textContent = t.routePrefix + sc.code;
      svgS1.textContent = sc.svgSymptom;
      svgS2.textContent = sc.svgEngine;
      svgS3.textContent = sc.svgOutcome;

      for (var i = 0; i < btns.length; i++) {
        var act = i === idx;
        btns[i].classList.toggle('is-active', act);
        btns[i].setAttribute('aria-selected', act ? 'true' : 'false');
      }

      var relApp = findSystemById(sc.relatedAppId, lang);
      var appProofHtml = '';
      if (relApp) {
        var relImgStyle = relApp.isCustomLogo ? ' style="width:24px;height:24px;border-radius:6px;object-fit:cover"' : '';
        appProofHtml =
          '<div class="si-ng-pain-mini-logo" style="background:' + relApp.logoBg + '">' +
            '<img src="' + escapeHtml(assetUrl(relApp.logoPath)) + '" alt="' + escapeHtml(relApp.name) + '"' + relImgStyle + ' decoding="async"/>' +
            (relApp.isCustomLogo ? '<span style="font-size:11.5px;font-weight:700;color:#0F172A">' + escapeHtml(t.customMini) + '</span>' : '') +
          '</div>';
      }

      var kpiChips = sc.kpis.map(function (k) {
        return '<span class="si-ng-chip">' + escapeHtml(k) + '</span>';
      }).join('');

      colsEl.innerHTML =
        '<div class="si-ng-pain-col">' +
          '<span class="si-ng-detail-kicker" style="color:var(--si-text-accent-cyan)">' + escapeHtml(t.col1) + '</span>' +
          '<h4>' + escapeHtml(sc.title) + '</h4>' +
          '<p>' + escapeHtml(sc.rootDetail) + '</p>' +
        '</div>' +
        '<div class="si-ng-pain-col">' +
          '<span class="si-ng-detail-kicker" style="color:var(--si-text-accent-magenta)">' + escapeHtml(t.col2) + '</span>' +
          '<h4>' + escapeHtml(sc.svgEngine) + '</h4>' +
          '<p>' + escapeHtml(sc.solutionDetail) + '</p>' +
          appProofHtml +
        '</div>' +
        '<div class="si-ng-pain-col">' +
          '<span class="si-ng-detail-kicker" style="color:var(--si-text-accent-amber)">' + escapeHtml(t.col3) + '</span>' +
          '<h4>' + escapeHtml(sc.svgOutcome) + '</h4>' +
          '<p>' + escapeHtml(sc.impactDetail) + '</p>' +
          '<div class="si-ng-chips" style="margin-top:auto">' + kpiChips + '</div>' +
        '</div>';
    }

    for (var i = 0; i < btns.length; i++) {
      (function (idx) {
        btns[idx].addEventListener('click', function () { selectPain(idx); });
      })(i);
    }

    selectPain(activeIdx);

    var lengths = pathEls.map(function (p) {
      return typeof p.getTotalLength === 'function' ? p.getTotalLength() : 90;
    });

    var rafId = null;
    var destroyed = false;

    function update(now) {
      var dashOff = (-(now * 0.032) % 20).toFixed(1);
      for (var d = 0; d < dashEls.length; d++) {
        dashEls[d].setAttribute('stroke-dashoffset', dashOff);
      }
      for (var p = 0; p < pulseEls.length; p++) {
        var pathIdx = p % 2;
        var offset = p >= 2 ? 0.5 : 0;
        var prog = (now * 0.00062 + offset) % 1;
        var pathEl = pathEls[pathIdx];
        if (typeof pathEl.getPointAtLength === 'function') {
          var pt = pathEl.getPointAtLength(prog * lengths[pathIdx]);
          var ptTail = pathEl.getPointAtLength(Math.max(0, prog - 0.1) * lengths[pathIdx]);
          positionComet(pulseEls[p], pt.x, pt.y, ptTail.x, ptTail.y);
        }
      }
    }

    var vis = createVisibilityController(container, function (isVis) {
      if (isVis && !destroyed && !rafId) rafId = window.requestAnimationFrame(tick);
    });

    function tick(now) {
      if (destroyed || !vis.isVisible()) {
        rafId = null;
        return;
      }
      update(now);
      rafId = window.requestAnimationFrame(tick);
    }

    update(performance.now());
    rafId = window.requestAnimationFrame(tick);

    return {
      getState: function () { return { activeIdx: activeIdx }; },
      destroy: function () {
        destroyed = true;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
        vis.disconnect();
      }
    };
  }

  /* ========================================================================
     WIDGET 5: architecture-stack
     ======================================================================== */

  function mountArchitectureStack(container, saved) {
    var lang = currentLang;
    var t = (COPY[lang] || COPY.pt).arch;
    var layers = t.layers;
    var uid = 'si-arch-' + (++instanceCounter);
    var activeIdx = saved && typeof saved.activeIdx === 'number' ? saved.activeIdx : 1;

    var svgLayersHtml = layers.map(function (ly, i) {
      var isAct = i === activeIdx;
      return (
        '<g class="si-ng-pipe-node-hit" data-arch-node="' + i + '" tabindex="0" role="button" aria-label="' + escapeHtml(ly.label) + '">' +
          '<rect data-arch-rect="' + i + '" x="104" y="' + ly.y + '" width="432" height="46" rx="13" fill="var(--si-panel-bg-elevated)" stroke="' + (isAct ? ly.color : 'var(--si-panel-border)') + '" stroke-width="' + (isAct ? '2.2' : '1.2') + '"/>' +
          '<circle cx="124" cy="' + (ly.y + 23) + '" r="6" fill="' + ly.color + '"/>' +
          '<text class="si-ng-hub-label" x="140" y="' + (ly.y + 20) + '">' + escapeHtml(ly.label) + '</text>' +
          '<text class="si-ng-hub-sub" x="140" y="' + (ly.y + 35) + '">' + escapeHtml(ly.subtitle) + '</text>' +
        '</g>'
      );
    }).join('');

    var tabBtnsHtml = layers.map(function (ly, i) {
      return (
        '<button type="button" class="si-ng-arch-btn' + (i === activeIdx ? ' is-active' : '') + '" data-arch-tab="' + i + '" role="tab" aria-selected="' + (i === activeIdx ? 'true' : 'false') + '">' +
          escapeHtml(ly.shortLabel) +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="si-ng-shell">' +
        '<div class="si-ng-header">' +
          '<div class="si-ng-header__left">' +
            '<span class="si-ng-eyebrow"><span class="si-ng-eyebrow__dot"></span>' + escapeHtml(t.eyebrow) + '</span>' +
            '<h3 class="si-ng-title">' + escapeHtml(t.title) + '</h3>' +
            '<p class="si-ng-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
          '</div>' +
          '<div class="si-ng-status-pill">' +
            '<span class="si-ng-status-dot"></span>' +
            '<span>' + escapeHtml(t.statusPill) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-arch-layout">' +
          '<div class="si-ng-arch-svg-box">' +
            '<svg class="si-ng-arch-svg" viewBox="0 0 640 262" role="img" aria-label="' + escapeHtml(t.svgAria) + '">' +
              '<defs>' +
                '<linearGradient id="' + uid + '-up" x1="0%" y1="100%" x2="0%" y2="0%">' +
                  '<stop offset="0%" stop-color="#0284C7"/>' +
                  '<stop offset="50%" stop-color="#00C8F0"/>' +
                  '<stop offset="100%" stop-color="#EC4899"/>' +
                '</linearGradient>' +
                '<linearGradient id="' + uid + '-dn" x1="0%" y1="0%" x2="0%" y2="100%">' +
                  '<stop offset="0%" stop-color="#F59E0B"/>' +
                  '<stop offset="50%" stop-color="#EC4899"/>' +
                  '<stop offset="100%" stop-color="#00C8F0"/>' +
                '</linearGradient>' +
                cometDefsHtml(uid) +
              '</defs>' +

              '<path data-arch-bus="up" d="M 62 232 L 62 28" fill="none" stroke="url(#' + uid + '-up)" stroke-width="3" stroke-linecap="round"/>' +
              '<text class="si-ng-axis-text" x="34" y="132" text-anchor="middle" transform="rotate(-90 34 132)">' + escapeHtml(t.busUp) + '</text>' +

              '<path data-arch-bus="dn" d="M 578 28 L 578 232" fill="none" stroke="url(#' + uid + '-dn)" stroke-width="3" stroke-linecap="round"/>' +
              '<text class="si-ng-axis-text" x="606" y="132" text-anchor="middle" transform="rotate(90 606 132)">' + escapeHtml(t.busDn) + '</text>' +

              '<g stroke="var(--si-canvas-grid)" stroke-width="1.5" stroke-dasharray="3 3">' +
                '<line x1="62" y1="43" x2="104" y2="43"/><line x1="536" y1="43" x2="578" y2="43"/>' +
                '<line x1="62" y1="101" x2="104" y2="101"/><line x1="536" y1="101" x2="578" y2="101"/>' +
                '<line x1="62" y1="159" x2="104" y2="159"/><line x1="536" y1="159" x2="578" y2="159"/>' +
                '<line x1="62" y1="217" x2="104" y2="217"/><line x1="536" y1="217" x2="578" y2="217"/>' +
              '</g>' +

              '<g data-arch-pulses>' +
                cometGroupHtml(uid, 'cyan', '#00C8F0', 10) +
                cometGroupHtml(uid, 'magenta', '#EC4899', 9.5) +
                cometGroupHtml(uid, 'amber', '#F59E0B', 10) +
                cometGroupHtml(uid, 'cyan', '#00C8F0', 9.5) +
              '</g>' +
              '<circle data-arch-tap-l r="3.8" fill="#00C8F0"/>' +
              '<circle data-arch-tap-r r="3.8" fill="#F59E0B"/>' +

              svgLayersHtml +
            '</svg>' +
          '</div>' +

          '<div class="si-ng-arch-inspector">' +
            '<div class="si-ng-arch-tabs" role="tablist">' + tabBtnsHtml + '</div>' +
            '<div data-arch-detail aria-live="polite"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var nodeEls = container.querySelectorAll('[data-arch-node]');
    var rectEls = container.querySelectorAll('[data-arch-rect]');
    var tabEls = container.querySelectorAll('[data-arch-tab]');
    var detailEl = container.querySelector('[data-arch-detail]');
    var busUp = container.querySelector('[data-arch-bus="up"]');
    var busDn = container.querySelector('[data-arch-bus="dn"]');
    var pulses = container.querySelectorAll('[data-arch-pulses] [data-comet]');
    var tapL = container.querySelector('[data-arch-tap-l]');
    var tapR = container.querySelector('[data-arch-tap-r]');

    function selectLayer(idx) {
      activeIdx = idx;
      var ly = layers[idx];

      for (var i = 0; i < layers.length; i++) {
        var act = i === idx;
        tabEls[i].classList.toggle('is-active', act);
        tabEls[i].setAttribute('aria-selected', act ? 'true' : 'false');
        rectEls[i].setAttribute('stroke', act ? layers[i].color : 'var(--si-panel-border)');
        rectEls[i].setAttribute('stroke-width', act ? '2.4' : '1.2');
      }

      var bulletsHtml = ly.bullets.map(function (b) {
        return '<li><span class="si-ng-detail-bullet" style="background:' + ly.color + '"></span><span>' + escapeHtml(b) + '</span></li>';
      }).join('');
      var stackHtml = ly.stack.map(function (s) {
        return '<span class="si-ng-chip">' + escapeHtml(s) + '</span>';
      }).join('');
      var proofHtml = ly.proofApps.map(function (p) {
        return '<span class="si-ng-chip" style="border-color:' + ly.color + '">' + escapeHtml(p) + '</span>';
      }).join('');

      detailEl.innerHTML =
        '<div class="si-ng-detail-kicker" style="color:' + ly.color + '">' + escapeHtml(t.selectedLayer(ly.num)) + '</div>' +
        '<h4 class="si-ng-detail-title">' + escapeHtml(ly.subtitle) + '</h4>' +
        '<p class="si-ng-subtitle" style="font-size:0.86rem;margin-bottom:10px">' + escapeHtml(ly.summary) + '</p>' +
        '<ul class="si-ng-detail-list" style="margin-bottom:12px">' + bulletsHtml + '</ul>' +
        '<div class="si-ng-detail-kicker">' + escapeHtml(t.stackKicker) + '</div>' +
        '<div class="si-ng-chips" style="margin-bottom:12px">' + stackHtml + '</div>' +
        '<div class="si-ng-detail-kicker">' + escapeHtml(t.proofKicker) + '</div>' +
        '<div class="si-ng-chips">' + proofHtml + '</div>';
    }

    for (var i = 0; i < layers.length; i++) {
      (function (idx) {
        tabEls[idx].addEventListener('click', function () { selectLayer(idx); });
        nodeEls[idx].addEventListener('click', function () { selectLayer(idx); });
        nodeEls[idx].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectLayer(idx);
          }
        });
      })(i);
    }

    selectLayer(activeIdx);

    var lenUp = typeof busUp.getTotalLength === 'function' ? busUp.getTotalLength() : 204;
    var lenDn = typeof busDn.getTotalLength === 'function' ? busDn.getTotalLength() : 204;
    var rafId = null;
    var destroyed = false;

    function update(now) {
      for (var p = 0; p < pulses.length; p++) {
        var isUp = p < 2;
        var offset = (p % 2) * 0.5;
        var prog = (now * 0.00044 + offset) % 1;
        var pathEl = isUp ? busUp : busDn;
        var len = isUp ? lenUp : lenDn;
        if (typeof pathEl.getPointAtLength === 'function') {
          var pt = pathEl.getPointAtLength(prog * len);
          var ptTail = pathEl.getPointAtLength(Math.max(0, prog - 0.06) * len);
          positionComet(pulses[p], pt.x, pt.y, ptTail.x, ptTail.y);
        }
      }
      var activeY = layers[activeIdx].y + 23;
      var tapT = (now * 0.00095) % 1;
      tapL.setAttribute('cx', lerp(62, 104, tapT).toFixed(1));
      tapL.setAttribute('cy', activeY);
      tapL.setAttribute('opacity', (1 - tapT * 0.5).toFixed(2));
      tapR.setAttribute('cx', lerp(536, 578, tapT).toFixed(1));
      tapR.setAttribute('cy', activeY);
      tapR.setAttribute('opacity', (1 - tapT * 0.5).toFixed(2));
    }

    var vis = createVisibilityController(container, function (isVis) {
      if (isVis && !destroyed && !rafId) rafId = window.requestAnimationFrame(tick);
    });

    function tick(now) {
      if (destroyed || !vis.isVisible()) {
        rafId = null;
        return;
      }
      update(now);
      rafId = window.requestAnimationFrame(tick);
    }

    update(performance.now());
    rafId = window.requestAnimationFrame(tick);

    return {
      getState: function () { return { activeIdx: activeIdx }; },
      destroy: function () {
        destroyed = true;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
        vis.disconnect();
      }
    };
  }

  /* ========================================================================
     WIDGET 6: acatech-maturity
     ======================================================================== */

  function mountAcatechMaturity(container, saved) {
    var lang = currentLang;
    var t = (COPY[lang] || COPY.pt).aca;
    var stages = t.stages;
    var uid = 'si-aca-' + (++instanceCounter);
    var activeIdx = saved && typeof saved.activeIdx === 'number' ? saved.activeIdx : 4;

    var barCenters = [];
    var barsHtml = stages.map(function (st, i) {
      var x = 44 + i * 150;
      var w = 122;
      var y = 178 - st.barH;
      var cx = x + w / 2;
      barCenters.push([cx, y - 10]);
      var isAct = i === activeIdx;

      return (
        '<g class="si-ng-pipe-node-hit" data-aca-bar="' + i + '" tabindex="0" role="button" aria-label="' + st.num + ': ' + escapeHtml(st.name) + '">' +
          '<rect data-aca-rect="' + i + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + st.barH + '" rx="11" fill="' + st.color + '" fill-opacity="' + (isAct ? '0.26' : '0.11') + '" stroke="' + st.color + '" stroke-width="' + (isAct ? '2.4' : '1.2') + '"/>' +
          '<text class="si-ng-axis-text" x="' + cx + '" y="196" text-anchor="middle">' + st.num + ' • ' + escapeHtml(st.name.split(' ')[0]) + '</text>' +
          '<circle data-aca-dot="' + i + '" cx="' + cx + '" cy="' + (y - 10) + '" r="' + (isAct ? '6.5' : '4.2') + '" fill="var(--si-node-bg)" stroke="' + st.color + '" stroke-width="2.6"/>' +
        '</g>'
      );
    }).join('');

    var curvePath = buildSmoothPath(barCenters);

    var pillsHtml = stages.map(function (st, i) {
      return (
        '<button type="button" class="si-ng-aca-btn' + (i === activeIdx ? ' is-active' : '') + '" data-aca-btn="' + i + '" role="tab" aria-selected="' + (i === activeIdx ? 'true' : 'false') + '">' +
          '<span class="si-ng-aca-num">' + escapeHtml(t.stagePrefix) + st.num + '</span>' +
          '<span class="si-ng-aca-name">' + escapeHtml(st.name) + '</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="si-ng-shell">' +
        '<div class="si-ng-header">' +
          '<div class="si-ng-header__left">' +
            '<span class="si-ng-eyebrow"><span class="si-ng-eyebrow__dot"></span>' + escapeHtml(t.eyebrow) + '</span>' +
            '<h3 class="si-ng-title">' + escapeHtml(t.title) + '</h3>' +
            '<p class="si-ng-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
          '</div>' +
          '<div class="si-ng-status-pill">' +
            '<span class="si-ng-status-dot"></span>' +
            '<span data-aca-status></span>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-aca-visual">' +
          '<svg class="si-ng-aca-svg" viewBox="0 0 960 208" role="img" aria-label="' + escapeHtml(t.svgAria) + '">' +
            '<defs>' +
              '<linearGradient id="' + uid + '-curve" x1="0%" y1="0%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#0284C7"/>' +
                '<stop offset="48%" stop-color="#00C8F0"/>' +
                '<stop offset="76%" stop-color="#EC4899"/>' +
                '<stop offset="100%" stop-color="#F59E0B"/>' +
              '</linearGradient>' +
              cometDefsHtml(uid) +
            '</defs>' +

            '<text class="si-ng-axis-text" x="180" y="18" text-anchor="middle">' + escapeHtml(t.band1) + '</text>' +
            '<text class="si-ng-axis-text" x="480" y="18" text-anchor="middle">' + escapeHtml(t.band2) + '</text>' +
            '<text class="si-ng-axis-text" x="780" y="18" text-anchor="middle">' + escapeHtml(t.band3) + '</text>' +
            '<line x1="330" y1="26" x2="330" y2="178" stroke="var(--si-canvas-grid)" stroke-dasharray="3 4"/>' +
            '<line x1="630" y1="26" x2="630" y2="178" stroke="var(--si-canvas-grid)" stroke-dasharray="3 4"/>' +
            '<line x1="36" y1="178" x2="928" y2="178" stroke="var(--si-canvas-grid)"/>' +

            '<path data-aca-curve d="' + curvePath + '" fill="none" stroke="url(#' + uid + '-curve)" stroke-width="3" stroke-linecap="round"/>' +
            '<circle data-aca-beacon cx="0" cy="0" r="10" fill="none" stroke="#F59E0B" stroke-width="1.8" opacity="0.5"/>' +
            '<g data-aca-orb>' + cometGroupHtml(uid, 'amber', '#F59E0B', 11.5) + '</g>' +

            barsHtml +
          '</svg>' +
        '</div>' +

        '<div class="si-ng-aca-pills" role="tablist">' + pillsHtml + '</div>' +

        '<div class="si-ng-aca-bottom">' +
          '<div class="si-ng-aca-card" data-aca-detail aria-live="polite"></div>' +
          '<div class="si-ng-aca-card">' +
            '<div class="si-ng-detail-kicker">' + escapeHtml(t.dimsKicker) + '</div>' +
            '<h4 class="si-ng-detail-title" style="margin-bottom:2px">' + escapeHtml(t.dimsTitle) + '</h4>' +
            '<div class="si-ng-dim-list" data-aca-dims></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var btnEls = container.querySelectorAll('[data-aca-btn]');
    var barEls = container.querySelectorAll('[data-aca-bar]');
    var rectEls = container.querySelectorAll('[data-aca-rect]');
    var dotEls = container.querySelectorAll('[data-aca-dot]');
    var statusEl = container.querySelector('[data-aca-status]');
    var detailEl = container.querySelector('[data-aca-detail]');
    var dimsEl = container.querySelector('[data-aca-dims]');
    var curveEl = container.querySelector('[data-aca-curve]');
    var orbEl = container.querySelector('[data-aca-orb] [data-comet]');
    var beaconEl = container.querySelector('[data-aca-beacon]');

    dimsEl.innerHTML = t.dimNames.map(function (name, i) {
      return (
        '<div class="si-ng-dim-row">' +
          '<div class="si-ng-dim-head">' +
            '<span class="si-ng-dim-name">' + escapeHtml(name) + '</span>' +
            '<span class="si-ng-dim-pct" data-aca-dim-pct="' + i + '">0%</span>' +
          '</div>' +
          '<div class="si-ng-dim-bar"><div class="si-ng-dim-fill" data-aca-dim-fill="' + i + '" style="width:0%"></div></div>' +
        '</div>'
      );
    }).join('');

    var dimPctEls = container.querySelectorAll('[data-aca-dim-pct]');
    var dimFillEls = container.querySelectorAll('[data-aca-dim-fill]');

    function selectStage(idx) {
      activeIdx = idx;
      var st = stages[idx];
      statusEl.textContent = t.statusFmt(st.num, st.name);

      for (var i = 0; i < stages.length; i++) {
        var act = i === idx;
        btnEls[i].classList.toggle('is-active', act);
        btnEls[i].setAttribute('aria-selected', act ? 'true' : 'false');
        rectEls[i].setAttribute('fill-opacity', act ? '0.28' : '0.10');
        rectEls[i].setAttribute('stroke-width', act ? '2.4' : '1.2');
        dotEls[i].setAttribute('r', act ? '6.5' : '4.2');
      }

      detailEl.innerHTML =
        '<div class="si-ng-detail-kicker" style="color:' + st.color + '">' + escapeHtml(t.stagePrefix) + st.num + ' • ' + escapeHtml(st.band) + '</div>' +
        '<h4 class="si-ng-detail-title">' + escapeHtml(st.name + t.portraitSuffix) + '</h4>' +
        '<p class="si-ng-subtitle" style="font-size:0.86rem">' + escapeHtml(st.state) + '</p>' +
        '<div class="si-ng-aca-grid-2">' +
          '<div class="si-ng-aca-subbox">' +
            '<strong style="color:var(--si-text-accent-magenta)">' + escapeHtml(t.bottleneckTitle) + '</strong>' +
            '<p>' + escapeHtml(st.bottleneck) + '</p>' +
          '</div>' +
          '<div class="si-ng-aca-subbox">' +
            '<strong style="color:var(--si-text-accent-cyan)">' + escapeHtml(t.deliverableTitle) + '</strong>' +
            '<p>' + escapeHtml(st.deliverable) + '</p>' +
          '</div>' +
        '</div>';

      for (var d = 0; d < 4; d++) {
        dimPctEls[d].textContent = st.dims[d] + '%';
        dimFillEls[d].style.width = st.dims[d] + '%';
      }
    }

    for (var i = 0; i < stages.length; i++) {
      (function (idx) {
        btnEls[idx].addEventListener('click', function () { selectStage(idx); });
        barEls[idx].addEventListener('click', function () { selectStage(idx); });
        barEls[idx].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectStage(idx);
          }
        });
      })(i);
    }

    selectStage(activeIdx);

    var curveLen = typeof curveEl.getTotalLength === 'function' ? curveEl.getTotalLength() : 780;
    var rafId = null;
    var destroyed = false;

    function update(now) {
      var prog = (now * 0.00024) % 1;
      if (typeof curveEl.getPointAtLength === 'function') {
        var pt = curveEl.getPointAtLength(prog * curveLen);
        var ptTail = curveEl.getPointAtLength(Math.max(0, prog - 0.03) * curveLen);
        positionComet(orbEl, pt.x, pt.y, ptTail.x, ptTail.y);
      }
      var bc = barCenters[activeIdx];
      var bProg = (now * 0.00075) % 1;
      beaconEl.setAttribute('cx', bc[0].toFixed(1));
      beaconEl.setAttribute('cy', bc[1].toFixed(1));
      beaconEl.setAttribute('r', (6 + bProg * 14).toFixed(1));
      beaconEl.setAttribute('stroke', stages[activeIdx].color);
      beaconEl.setAttribute('opacity', ((1 - bProg) * 0.65).toFixed(2));
    }

    var vis = createVisibilityController(container, function (isVis) {
      if (isVis && !destroyed && !rafId) rafId = window.requestAnimationFrame(tick);
    });

    function tick(now) {
      if (destroyed || !vis.isVisible()) {
        rafId = null;
        return;
      }
      update(now);
      rafId = window.requestAnimationFrame(tick);
    }

    update(performance.now());
    rafId = window.requestAnimationFrame(tick);

    return {
      getState: function () { return { activeIdx: activeIdx }; },
      destroy: function () {
        destroyed = true;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
        vis.disconnect();
      }
    };
  }

  /* ========================================================================
     WIDGET 7: governance-formats
     ======================================================================== */

  function mountGovernanceFormats(container, saved) {
    var lang = currentLang;
    var t = (COPY[lang] || COPY.pt).gov;
    var uid = 'si-gov-' + (++instanceCounter);
    var activeLens = saved && saved.activeLens ? saved.activeLens : 'both';
    var activeFmt = saved && typeof saved.activeFmt === 'number' ? saved.activeFmt : 0;

    var cx = 190;
    var cy = 118;
    var maxR = 68;

    function radarPoint(axisIdx, ratio) {
      var angle = -Math.PI / 2 + (axisIdx * 2 * Math.PI) / RADAR_VALUES.length;
      return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
    }

    function buildPolygon(key) {
      return RADAR_VALUES.map(function (ax, i) {
        var pt = radarPoint(i, ax[key]);
        return pt[0].toFixed(1) + ',' + pt[1].toFixed(1);
      }).join(' ');
    }

    var ringsSvg = [0.33, 0.66, 1].map(function (r) {
      var pts = RADAR_VALUES.map(function (_, i) {
        var pt = radarPoint(i, r);
        return pt[0].toFixed(1) + ',' + pt[1].toFixed(1);
      }).join(' ');
      return '<polygon points="' + pts + '" fill="none" stroke="var(--si-canvas-grid)" stroke-width="1"/>';
    }).join('');

    var spokesSvg = t.axes.map(function (label, i) {
      var end = radarPoint(i, 1);
      var lbl = radarPoint(i, 1.22);
      var anchor = Math.abs(lbl[0] - cx) < 12 ? 'middle' : (lbl[0] < cx ? 'end' : 'start');
      return (
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + end[0].toFixed(1) + '" y2="' + end[1].toFixed(1) + '" stroke="var(--si-canvas-grid)" stroke-width="1"/>' +
        '<text class="si-ng-axis-text" x="' + lbl[0].toFixed(1) + '" y="' + (lbl[1] + 3).toFixed(1) + '" text-anchor="' + anchor + '">' + escapeHtml(label) + '</text>'
      );
    }).join('');

    var fmtBtnsHtml = t.formats.map(function (f, i) {
      return (
        '<button type="button" class="si-ng-fmt-btn' + (i === activeFmt ? ' is-active' : '') + '" data-gov-fmt="' + i + '" role="tab" aria-selected="' + (i === activeFmt ? 'true' : 'false') + '">' +
          '<span class="si-ng-stage-num">' + f.num + '</span>' +
          '<span class="si-ng-stage-title" style="font-size:0.9rem">' + escapeHtml(f.name) + '</span>' +
          '<span class="si-ng-stage-kpi">' + escapeHtml(f.tag) + '</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="si-ng-shell">' +
        '<div class="si-ng-header">' +
          '<div class="si-ng-header__left">' +
            '<span class="si-ng-eyebrow"><span class="si-ng-eyebrow__dot"></span>' + escapeHtml(t.eyebrow) + '</span>' +
            '<h3 class="si-ng-title">' + escapeHtml(t.title) + '</h3>' +
            '<p class="si-ng-subtitle">' + escapeHtml(t.subtitle) + '</p>' +
          '</div>' +
          '<div class="si-ng-pill-strip" role="tablist">' +
            '<button type="button" class="si-ng-pill' + (activeLens === 'both' ? ' is-active' : '') + '" data-gov-lens="both" role="tab" aria-selected="' + (activeLens === 'both' ? 'true' : 'false') + '">' + escapeHtml(t.lensBoth) + '</button>' +
            '<button type="button" class="si-ng-pill' + (activeLens === 'iso42' ? ' is-active' : '') + '" data-gov-lens="iso42" role="tab" aria-selected="' + (activeLens === 'iso42' ? 'true' : 'false') + '">' + escapeHtml(t.lens42) + '</button>' +
            '<button type="button" class="si-ng-pill' + (activeLens === 'iso56' ? ' is-active' : '') + '" data-gov-lens="iso56" role="tab" aria-selected="' + (activeLens === 'iso56' ? 'true' : 'false') + '">' + escapeHtml(t.lens56) + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-gov-top">' +
          '<div class="si-ng-gov-radar-box">' +
            '<svg class="si-ng-gov-svg" viewBox="0 0 380 236" role="img" aria-label="' + escapeHtml(t.svgAria) + '">' +
              '<defs>' +
                '<linearGradient id="' + uid + '-fill" x1="0%" y1="0%" x2="100%" y2="100%">' +
                  '<stop offset="0%" stop-color="#00C8F0" stop-opacity="0.34"/>' +
                  '<stop offset="55%" stop-color="#EC4899" stop-opacity="0.22"/>' +
                  '<stop offset="100%" stop-color="#F59E0B" stop-opacity="0.32"/>' +
                '</linearGradient>' +
                '<linearGradient id="' + uid + '-stroke" x1="0%" y1="0%" x2="100%" y2="0%">' +
                  '<stop offset="0%" stop-color="#00C8F0"/>' +
                  '<stop offset="52%" stop-color="#EC4899"/>' +
                  '<stop offset="100%" stop-color="#F59E0B"/>' +
                '</linearGradient>' +
              '</defs>' +
              ringsSvg +
              spokesSvg +
              '<line data-gov-sweep x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - maxR) + '" stroke="#00C8F0" stroke-width="1.5" stroke-opacity="0.5"/>' +
              '<polygon points="' + buildPolygon('base') + '" fill="var(--si-baseline-stroke)" fill-opacity="0.12" stroke="var(--si-baseline-stroke)" stroke-width="1.6" stroke-dasharray="4 4"/>' +
              '<polygon data-gov-poly points="' + buildPolygon('gov') + '" fill="url(#' + uid + '-fill)" stroke="url(#' + uid + '-stroke)" stroke-width="2.4"/>' +
              '<g data-gov-verts></g>' +
            '</svg>' +
            '<div class="si-ng-legend">' +
              '<span class="si-ng-legend-item"><span class="si-ng-legend-swatch si-ng-legend-swatch--base"></span>' + escapeHtml(t.legendBase) + '</span>' +
              '<span class="si-ng-legend-item"><span class="si-ng-legend-swatch si-ng-legend-swatch--opt"></span>' + escapeHtml(t.legendIso) + '</span>' +
            '</div>' +
          '</div>' +

          '<div class="si-ng-gov-norms">' +
            '<div class="si-ng-norm-card" data-gov-card="iso42">' +
              '<span class="si-ng-norm-badge">' + escapeHtml(t.c42Badge) + '</span>' +
              '<h4>' + escapeHtml(t.c42Title) + '</h4>' +
              '<div class="si-ng-norm-compare">' +
                '<div class="si-ng-norm-box si-ng-norm-box--risk"><strong>' + escapeHtml(t.c42RiskLabel) + '</strong>' + escapeHtml(t.c42RiskText) + '</div>' +
                '<div class="si-ng-norm-box si-ng-norm-box--gain"><strong>' + escapeHtml(t.c42GainLabel) + '</strong>' + escapeHtml(t.c42GainText) + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="si-ng-norm-card" data-gov-card="iso56">' +
              '<span class="si-ng-norm-badge" style="color:var(--si-text-accent-amber);border-color:rgba(245,158,11,0.3);background:rgba(245,158,11,0.1)">' + escapeHtml(t.c56Badge) + '</span>' +
              '<h4>' + escapeHtml(t.c56Title) + '</h4>' +
              '<div class="si-ng-norm-compare">' +
                '<div class="si-ng-norm-box si-ng-norm-box--risk"><strong>' + escapeHtml(t.c56RiskLabel) + '</strong>' + escapeHtml(t.c56RiskText) + '</div>' +
                '<div class="si-ng-norm-box si-ng-norm-box--gain"><strong>' + escapeHtml(t.c56GainLabel) + '</strong>' + escapeHtml(t.c56GainText) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="si-ng-fmt-section">' +
          '<span class="si-ng-pill-label">' + escapeHtml(t.fmtLabel) + '</span>' +
          '<div class="si-ng-fmt-grid" role="tablist">' + fmtBtnsHtml + '</div>' +
          '<div class="si-ng-fmt-detail" data-gov-fmt-detail aria-live="polite"></div>' +
        '</div>' +
      '</div>';

    var lensBtns = container.querySelectorAll('[data-gov-lens]');
    var card42 = container.querySelector('[data-gov-card="iso42"]');
    var card56 = container.querySelector('[data-gov-card="iso56"]');
    var polyEl = container.querySelector('[data-gov-poly]');
    var vertsEl = container.querySelector('[data-gov-verts]');
    var sweepEl = container.querySelector('[data-gov-sweep]');
    var fmtBtns = container.querySelectorAll('[data-gov-fmt]');
    var fmtDetailEl = container.querySelector('[data-gov-fmt-detail]');

    var vertColors = ['#00C8F0', '#F59E0B', '#EC4899', '#38BDF8', '#F59E0B'];

    function renderRadarVerts(key) {
      vertsEl.innerHTML = RADAR_VALUES.map(function (ax, i) {
        var pt = radarPoint(i, ax[key]);
        return '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="4" fill="var(--si-node-bg)" stroke="' + vertColors[i] + '" stroke-width="2.2"/>';
      }).join('');
    }

    function setLens(lens) {
      activeLens = lens;
      for (var i = 0; i < lensBtns.length; i++) {
        var act = lensBtns[i].getAttribute('data-gov-lens') === lens;
        lensBtns[i].classList.toggle('is-active', act);
        lensBtns[i].setAttribute('aria-selected', act ? 'true' : 'false');
      }

      var key = lens === 'both' ? 'gov' : lens;
      polyEl.setAttribute('points', buildPolygon(key));
      renderRadarVerts(key);

      card42.classList.toggle('is-focused', lens === 'iso42');
      card42.classList.toggle('is-dimmed', lens === 'iso56');
      card56.classList.toggle('is-focused', lens === 'iso56');
      card56.classList.toggle('is-dimmed', lens === 'iso42');
    }

    function selectFormat(idx) {
      activeFmt = idx;
      var fmt = t.formats[idx];
      for (var i = 0; i < fmtBtns.length; i++) {
        var act = i === idx;
        fmtBtns[i].classList.toggle('is-active', act);
        fmtBtns[i].setAttribute('aria-selected', act ? 'true' : 'false');
      }

      var bullets = fmt.deliverables.map(function (d) {
        return '<li><span class="si-ng-detail-bullet" style="background:' + fmt.color + '"></span><span>' + escapeHtml(d) + '</span></li>';
      }).join('');

      fmtDetailEl.innerHTML =
        '<div>' +
          '<div class="si-ng-detail-kicker" style="color:' + fmt.color + '">' + escapeHtml(t.fmtWhenPrefix(fmt.num)) + '</div>' +
          '<h4 class="si-ng-detail-title">' + escapeHtml(fmt.name) + '</h4>' +
          '<p class="si-ng-subtitle" style="font-size:0.86rem;margin-bottom:10px">' + escapeHtml(fmt.when) + '</p>' +
          '<ul class="si-ng-detail-list">' + bullets + '</ul>' +
        '</div>' +
        '<div class="si-ng-detail-right">' +
          '<div class="si-ng-detail-kicker">' + escapeHtml(t.fmtCommitKicker) + '</div>' +
          '<div class="si-ng-impact-box">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>' +
            '<span>' + escapeHtml(fmt.commitment) + '</span>' +
          '</div>' +
          '<a class="si-ng-action-link si-ng-action-link--primary" href="#contato" style="width:fit-content">' + escapeHtml(t.fmtCta) + '</a>' +
        '</div>';
    }

    for (var l = 0; l < lensBtns.length; l++) {
      (function (btn) {
        btn.addEventListener('click', function () { setLens(btn.getAttribute('data-gov-lens')); });
      })(lensBtns[l]);
    }

    for (var f = 0; f < fmtBtns.length; f++) {
      (function (idx) {
        fmtBtns[idx].addEventListener('click', function () { selectFormat(idx); });
      })(f);
    }

    setLens(activeLens);
    selectFormat(activeFmt);

    var rafId = null;
    var destroyed = false;

    function updateSweep(now) {
      var angle = (now * 0.0014) % (Math.PI * 2);
      var x2 = cx + Math.cos(angle) * maxR;
      var y2 = cy + Math.sin(angle) * maxR;
      sweepEl.setAttribute('x2', x2.toFixed(1));
      sweepEl.setAttribute('y2', y2.toFixed(1));

      var key = activeLens === 'both' ? 'gov' : activeLens;
      var breathPts = RADAR_VALUES.map(function (ax, i) {
        var wave = 1 + 0.025 * Math.sin(now * 0.0028 + i * 1.15);
        var pt = radarPoint(i, clamp(ax[key] * wave, 0.2, 1.0));
        return pt[0].toFixed(1) + ',' + pt[1].toFixed(1);
      }).join(' ');
      polyEl.setAttribute('points', breathPts);
    }

    var vis = createVisibilityController(container, function (isVis) {
      if (isVis && !destroyed && !rafId) rafId = window.requestAnimationFrame(tick);
    });

    function tick(now) {
      if (destroyed || !vis.isVisible()) {
        rafId = null;
        return;
      }
      updateSweep(now);
      rafId = window.requestAnimationFrame(tick);
    }

    updateSweep(performance.now());
    rafId = window.requestAnimationFrame(tick);

    return {
      getState: function () { return { activeLens: activeLens, activeFmt: activeFmt }; },
      destroy: function () {
        destroyed = true;
        if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
        vis.disconnect();
      }
    };
  }

  /* ========================================================================
     Public Mount Registry, Clean State-Preserving Re-Mount & Live Language Sync
     ======================================================================== */

  var WIDGET_MOUNTERS = {
    'optimization-simulator': mountOptimizationSimulator,
    'spectral-pipeline': mountSpectralPipeline,
    'systems-matrix': mountSystemsMatrix,
    'pain-diagnostic': mountPainDiagnostic,
    'architecture-stack': mountArchitectureStack,
    'acatech-maturity': mountAcatechMaturity,
    'governance-formats': mountGovernanceFormats
  };

  function findInstanceIdx(el) {
    for (var i = 0; i < mountedInstances.length; i++) {
      if (mountedInstances[i].el === el) return i;
    }
    return -1;
  }

  function remountForLanguage(nextLang) {
    var normalized = String(nextLang || detectLang()).toLowerCase().indexOf('en') === 0 ? 'en' : 'pt';
    if (normalized === currentLang) return;
    currentLang = normalized;

    for (var i = 0; i < mountedInstances.length; i++) {
      var inst = mountedInstances[i];
      if (!inst || !inst.el || !document.contains(inst.el)) continue;
      var savedState = typeof inst.api.getState === 'function' ? inst.api.getState() : null;
      if (typeof inst.api.destroy === 'function') inst.api.destroy();
      var mounter = WIDGET_MOUNTERS[inst.type];
      if (typeof mounter === 'function') {
        inst.api = mounter(inst.el, savedState);
      }
    }
  }

  function bindGlobalSync() {
    if (langSyncBound) return;
    langSyncBound = true;

    window.addEventListener('si:statechange', function (ev) {
      var detail = ev && ev.detail ? ev.detail : {};
      var nextLang = detail.lang || detectLang();
      remountForLanguage(nextLang);
    });

    if (typeof window.MutationObserver === 'function' && document.documentElement) {
      var mo = new window.MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].attributeName === 'data-lang') {
            remountForLanguage(detectLang());
            break;
          }
        }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang', 'data-theme'] });
    }
  }

  function mountAll(root, options) {
    currentLang = detectLang();
    bindGlobalSync();

    var scope = root && typeof root.querySelectorAll === 'function' ? root : document;
    var force = Boolean(options && options.force);
    var nodes = scope.querySelectorAll('[data-si-widget]');
    var mountedCount = 0;

    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var existingIdx = findInstanceIdx(el);
      if (!force && existingIdx !== -1) continue;

      var type = el.getAttribute('data-si-widget');
      var mounter = WIDGET_MOUNTERS[type];
      if (typeof mounter === 'function') {
        var savedState = null;
        if (existingIdx !== -1) {
          savedState = typeof mountedInstances[existingIdx].api.getState === 'function'
            ? mountedInstances[existingIdx].api.getState()
            : null;
          if (typeof mountedInstances[existingIdx].api.destroy === 'function') {
            mountedInstances[existingIdx].api.destroy();
          }
        }
        if (!el.getAttribute('data-surface')) {
          el.setAttribute('data-surface', 'porcelain');
        }
        el.setAttribute('data-si-mounted', 'true');
        var api = mounter(el, savedState);
        if (existingIdx !== -1) {
          mountedInstances[existingIdx].api = api;
        } else {
          mountedInstances.push({ el: el, type: type, api: api });
        }
        mountedCount++;
      }
    }
    return mountedCount;
  }

  window.SmartInovatNextGen = {
    version: '4.0.0',
    mountAll: mountAll,
    setLanguage: remountForLanguage
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { mountAll(document); });
  } else {
    mountAll(document);
  }
})(window, document);
