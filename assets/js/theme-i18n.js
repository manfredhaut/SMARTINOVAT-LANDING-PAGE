/* ==========================================================================
   SmartInovaT Production Controller — Theme (Light/Dark), Bilingual (PT/EN),
   Consent Mode v2 & Silent AJAX Executive Contact Form
   100% compatible with https://www.smartinovat.com/, http://127.0.0.1 & file:///
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_THEME = 'smartinovat_theme';
  var STORAGE_THEME_LEGACY = 'si_preview_theme';
  var STORAGE_LANG = 'smartinovat_lang';
  var STORAGE_LANG_LEGACY = 'si_preview_lang';
  var STORAGE_CONSENT = 'smartinovat_consent_v2';

  var DEFAULT_AJAX_ENDPOINT =
    window.SMARTINOVAT_CONTACT_ENDPOINT ||
    window.atob('aHR0cHM6Ly9mb3Jtc3VibWl0LmNvL2FqYXgvbWFuZnJlZEBzbWFydGlub3ZhdC5jb20=');

  window.dataLayer = window.dataLayer || [];
  function pushEvent(eventName, params) {
    var payload = Object.assign({ event: eventName }, params || {});
    window.dataLayer.push(payload);
    if (typeof window.gtag === 'function' && eventName !== 'consent_update') {
      try {
        window.gtag('event', eventName, params || {});
      } catch (_e) {}
    }
  }

  var DICT = {
    pt: {
      doc_title: 'SmartInovaT | Engenharia de IA, Sistemas Sob Medida & Simuladores de Otimização',
      skip_link: 'Ir para o conteúdo principal',
      brand_sub: 'IA · Sistemas · Simuladores',
      nav_1: '01. Pilares',
      nav_2: '02. Simulador',
      nav_3: '03. Soluções',
      nav_4: '04. Engenharia',
      nav_5: '05. Arquitetura',
      nav_6: '06. Governança',
      nav_7: '07. Contato',
      header_cta: 'Diagnóstico Executivo',
      mobile_cta: 'Agendar Diagnóstico',
      theme_to_dark: 'Escuro',
      theme_to_light: 'Claro',
      theme_aria_dark: 'Ativar modo escuro',
      theme_aria_light: 'Ativar modo claro',
      lang_aria: 'Alternar idioma entre Português e Inglês',

      hero_pill: 'ENGENHARIA SÊNIOR',
      hero_eyebrow_txt: 'POMERODE, SC · IA, SISTEMAS & SIMULAÇÃO',
      hero_title_html: 'Engenharia de IA, sistemas sob medida e simuladores que decidem <span class="si-text-spectral">no mundo real.</span>',
      hero_lead_html: 'Construída sobre <strong>+30 anos de engenharia industrial real</strong>, a SmartInovaT une as duas pontas que raramente coexistem na mesma equipe: <strong>conecta a operação que gera o dado</strong> e <strong>desenvolve os agentes de IA, simuladores matemáticos e plataformas web em produção</strong> que o transformam em margem e previsibilidade.',
      hero_cta_1: 'Testar Simulador ao Vivo',
      hero_cta_2: 'Explorar 11+ Soluções Próprias',
      hero_cta_3: 'Diagnóstico Executivo',
      kpi1_val: '+30 anos',
      kpi1_lbl: 'Engenharia Real',
      kpi2_val: '11+ apps',
      kpi2_lbl: 'Em Produção',
      kpi3_val: 'ISO 42001',
      kpi3_lbl: '& ISO 56002',
      kpi4_val: 'ACATECH',
      kpi4_lbl: 'Maturidade 4.0',
      hud_1: 'PONTA 01 • OPERAÇÃO, SENSORES, CNC & DADOS',
      hud_2: 'PONTA 02 • IA, SIMULADORES & SISTEMAS WEB',
      bridge1_html: 'Captura Física &amp; ERPs<span>IoT, CNC, M2M &amp; APIs</span>',
      bridge2_html: 'Simuladores &amp; Solvers IA<span>Gêmeo digital &amp; previsão</span>',
      bridge3_html: 'Sistemas &amp; ISO 42001<span>Software sob medida no ar</span>',
      hero_note_html: '<strong>Do mundo físico ao motor lógico:</strong> sem dado estruturado na origem, modelos de IA não entregam retorno. Projetamos a telemetria, o simulador de cenários e a aplicação final na mesma arquitetura.',

      s1_kicker: 'PILARES DE ENGENHARIA · BENTO INTERATIVO',
      s1_title: 'Quatro frentes integradas na mesma arquitetura de execução.',
      s1_lead: 'Sem fragmentação entre consultoria estratégica e entrega em código: arquitetamos o modelo cognitivo, o solver matemático e o sistema em produção sobre dados confiáveis.',
      s1_meta: 'GRID 12-COL · MICRO-INFOGRÁFICOS VIVOS',

      b1_idx: '01.A · AGENTES & IA COGNITIVA',
      b1_badge: 'ISO 42001 Governança',
      b1_title: 'IA Cognitiva & Agentes em Produção',
      b1_desc: 'Orquestração multi-agente com roteamento semântico, memória operacional e trilhas auditáveis de decisão para operações críticas.',
      b1_tab1: 'Roteamento Multi-Agente',
      b1_tab2: 'Auditoria ISO 42001',
      b1_svg_router: 'Orquestrador',
      b1_svg_rag: 'Agente RAG',
      b1_svg_rag_sub: 'Base & ERP',
      b1_svg_vis: 'Agente Visão',
      b1_svg_vis_sub: 'Inspeção & QA',
      b1_svg_guard: 'Policy Guard',
      b1_svg_dec: 'Decisão & Ação',
      b1_svg_trace: '100% rastreável',
      b1_cap_orch_html: 'Fluxo ativo: <strong>Roteamento semântico multi-agente</strong>',
      b1_cap_audit_html: 'Fluxo ativo: <strong>Validação Policy Guard &amp; log imutável</strong>',
      b1_cap_trail_html: 'Trilha: <strong>ISO/IEC 42001</strong>',

      b2_idx: '01.B · SOLVERS & MONTE CARLO',
      b2_badge: 'Pareto Ótimo',
      b2_title: 'Simuladores & Otimização Matemática',
      b2_desc: 'Simulação estocástica e solvers de restrições que testam milhares de cenários antes de comprometer capital ou turno.',
      b2_tab1: 'Throughput',
      b2_tab2: 'Custo Operacional',
      b2_svg_iter: '10.000 iterações',
      b2_svg_ci: 'IC 95%',
      b2_kpi_thr: '+28.4% GANHO',
      b2_kpi_cost: '-19.6% CUSTO',
      b2_cap_thr_html: 'Objetivo: <strong>Maximizar throughput fabril</strong>',
      b2_cap_cost_html: 'Objetivo: <strong>Reduzir custo unitário &amp; setup</strong>',
      b2_cap_conv_html: 'Convergência: <strong>σ = 0.014</strong>',

      b3_idx: '01.C · FULL-STACK & SAAS CRÍTICO',
      b3_badge: '11+ Sistemas Live',
      b3_title: 'Desenvolvimento de Sistemas Sob Medida',
      b3_desc: 'Plataformas web, APIs de alta disponibilidade e painéis executivos desenhados com arquitetura modular, segurança federada e UX sem fricção.',
      b3_cap_stack_html: 'Stack: <strong>Modular Cloud · Multi-Tenant · Keycloak</strong>',
      b3_cap_up_html: 'Uptime alvo: <strong>99.95%</strong>',

      b4_idx: '01.D · FUNDAÇÃO INDUSTRIAL REAL',
      b4_badge: 'ACATECH · IoT → ERP',
      b4_title: '+30 Anos de Engenharia & Chão de Fábrica ao Cloud',
      b4_desc: 'Da telemetria CNC, redes LPWAN e retrofitting de máquinas legadas até a camada lógica de ERP e decisão executiva.',
      b4_svg_mid: 'Dado → Lógica',
      b4_svg_right_sub: 'IA & Decisão',
      b4_stat1_val: '+30 anos',
      b4_stat1_lbl: 'Expertise fabril & retrofitting CNC',
      b4_stat2_val: '850–1.500t',
      b4_stat2_lbl: 'Plantas erguidas do alicerce ao ERP',
      b4_stat3_val: 'Vale Europeu',
      b4_stat3_lbl: 'Pomerode — SC · Atuação global',

      s2_kicker: 'SIMULADORES & OTIMIZAÇÃO MATEMÁTICA EM TEMPO REAL',
      s2_title: 'Simule gargalos, custos e autonomia de IA antes de investir em escala.',
      s2_lead: 'Combinamos modelagem estocástica, gêmeos digitais e solvers de restrições para provar o ganho financeiro de cada mudança operacional ainda na fase de cenário.',
      s2_meta: 'GÊMEO DIGITAL · SOLVER LIVE',
      s2_tag: 'MOTOR ESTOCÁSTICO · CENÁRIOS WHAT-IF',
      s2_ck: 'Otimização Baseada em Dados Reais',
      s2_ct: 'Decisões testadas em milhares de iterações antes de ir ao chão de fábrica ou ao mercado.',
      s2_cd_html: 'Em vez de depender de planilhas estáticas ou tentativa e erro dispendiosa, estruturamos <strong>simuladores digitais conectados às restrições reais</strong> de capacidade, estoque, turnos, preços e demanda — permitindo que a diretoria compare cenários com margem de confiança clara.',
      s2_b1_html: '<strong>Fronteira de Pareto em tempo real:</strong> equilíbrio simultâneo entre throughput, prazo de entrega, energia e custo unitário.',
      s2_b2_html: '<strong>Gêmeo digital conectado ao ERP e IoT:</strong> o simulador aprende continuamente com telemetria real e histórico de operação.',
      s2_b3_html: '<strong>Interface limpa para executivos e engenheiros:</strong> ajuste premissas em segundos e exporte planos prontos para execução.',
      s2_chip1: 'Monte Carlo',
      s2_chip2: 'Solvers de Restrições',
      s2_chip3: 'Previsão de Demanda',
      s2_chip4: 'Alocação de Recursos',

      s3_kicker: 'PORTFÓLIO VIVO · 11+ SOLUÇÕES PRÓPRIAS EM PRODUÇÃO',
      s3_title: 'Prova concreta em código: 11 plataformas próprias com marca e operação ativa.',
      s3_lead: 'Nenhuma solução abaixo é revenda ou adaptação de prateleira. Cada plataforma foi projetada, codificada e colocada no ar pela SmartInovaT — demonstrando domínio real em IA generativa, simulação quantitativa, agentes autônomos, educação federada e sistemas web críticos.',
      s3_meta: '11 LOGOMARCAS OFICIAIS · MULTIDOMÍNIO',

      s4_kicker: 'ENGENHARIA APLICADA · DO DADO FÍSICO AO SISTEMA EM PRODUÇÃO',
      s4_title: 'Fluxo contínuo entre captura industrial, IA cognitiva e plataformas sob medida.',
      s4_lead: 'Da câmera de inspeção na bancada ao retrofitting de centros CNC e softwares SaaS multi-tenant: cada entrega fecha o ciclo completo de valor operacional.',
      s4_meta: '4 ESTÁGIOS · PROVA DE CAMPO',

      p1_num: '01 · DADOS & CAPTURA',
      p1_t: 'Diagnóstico & Telemetria',
      p1_d: 'Mapeamento ACATECH, captura confiável em máquinas/ERPs e eliminação de pontos cegos operacionais.',
      p2_num: '02 · MODELOS DE IA',
      p2_t: 'Agentes & Visão IA',
      p2_d: 'Modelos preditivos, inspeção computacional e agentes LLM com guardrails auditáveis ISO 42001.',
      p3_num: '03 · SIMULADOR',
      p3_t: 'Otimização & Piloto',
      p3_d: 'Simulação what-if e piloto controlado com KPIs verificáveis antes de expandir investimento.',
      p4_num: '04 · SISTEMA LIVE',
      p4_t: 'Software em Produção',
      p4_d: 'Plataforma web sob medida, painéis executivos e governança contínua pela ISO 56002.',

      e1_tag: 'IA EM CAMPO · VISÃO & AGENTES',
      e1_k: 'Inteligência Artificial Aplicada',
      e1_t: 'Visão Computacional, Manutenção Preditiva & Agentes Autônomos em Campo',
      e1_d_html: 'Quando a qualidade depende apenas de conferência visual sob fadiga ou de análise manual de relatórios dispersos, a perda passa despercebida. Implantamos <strong>modelos de visão computacional na linha</strong> e <strong>agentes cognitivos sobre a base corporativa</strong> para detectar desvios em segundos e acionar a correção certa.',
      e1_b1_html: '<strong>Inspeção óptica automatizada:</strong> classificação em tempo real de peças, superfícies e desvios geométricos com rastreabilidade por lote.',
      e1_b2_html: '<strong>Antecipação de falhas e paradas:</strong> modelos preditivos sobre vibração, corrente, temperatura e histórico de ciclos CNC.',
      e1_b3_html: '<strong>Copilotos e agentes LLM/RAG corporativos:</strong> automação de triagem técnica, atendimento, documentação e apoio à decisão executiva.',

      e2_cap1: 'SISTEMAS WEB & SAAS SOB MEDIDA',
      e2_cap2: 'GÊMEO DIGITAL & SIMULAÇÃO',
      e2_k: 'Engenharia de Software Própria',
      e2_t: 'Sistemas Sob Medida, SaaS Críticos & Simuladores Gêmeo Digital',
      e2_d_html: 'Softwares genéricos de prateleira obrigam a empresa a moldar seu diferencial competitivo à ferramenta. Projetamos <strong>plataformas web sob medida</strong> que refletem a regra exata do seu negócio, integrando motores de simulação, painéis de baixa latência e segurança corporativa desde o dia um.',
      e2_b1_html: '<strong>Arquitetura modular full-stack:</strong> aplicações rápidas, responsivas e escaláveis em nuvem ou ambiente dedicado com SLA &lt; 40ms.',
      e2_b2_html: '<strong>Autenticação federada &amp; multi-tenant:</strong> controle granular de perfis (Keycloak / SSO), trilhas de auditoria e isolamento seguro de dados.',
      e2_b3_html: '<strong>Propriedade e evolução contínua:</strong> código limpo e documentado pronto para incorporar novos agentes de IA e módulos de otimização.',

      e3_tag: 'PONTE FÍSICO → CLOUD & ERP',
      e3_k: 'Base Industrial · ~11 Anos em IoT & Retrofitting',
      e3_t: 'Conectividade Chão de Fábrica, Retrofitting CNC & Integração Direta ao ERP',
      e3_d_html: 'Não é necessário substituir um parque fabril produtivo para ter dados em tempo real. Com experiência prática em <strong>retrofitting de centros de usinagem CNC, redes LPWAN e comunicação M2M</strong>, extraímos sinais de máquinas novas ou legadas e alimentamos diretamente ERPs, simuladores e painéis de IA.',
      e3_b1_html: '<strong>Sensores não invasivos &amp; telemetria wireless:</strong> captura contínua de disponibilidade, paradas, ciclos e consumo sem paralisar a linha.',
      e3_b2_html: '<strong>Eliminação do apontamento em papel:</strong> o dado nasce estruturado na máquina e sincroniza automaticamente com ordens do ERP.',
      e3_b3_html: '<strong>Combustível real para IA e otimização:</strong> séries históricas confiáveis que habilitam manutenção preditiva e gêmeos digitais de precisão.',

      s5_kicker: 'DIAGNÓSTICO POR DESAFIO & ARQUITETURA DE CAMADAS',
      s5_title: 'Comece pela dor operacional e inspecione a arquitetura completa.',
      s5_lead: 'Mapeie o sintoma atual da operação diretamente ao motor de IA, simulador ou sistema recomendado e visualize como cada camada tecnológica se integra ponta a ponta.',
      s5_meta: 'INFOGRÁFICOS INTERATIVOS · 6 CENÁRIOS',

      s6_kicker: 'MATURIDADE ACATECH & GOVERNANÇA EXECUTIVA ISO',
      s6_title: 'Roadmap alemão ACATECH + governança auditável ISO 42001 & ISO 56002.',
      s6_lead: 'Inovação e Inteligência Artificial sem método viram experimentos isolados ou risco corporativo. Estruturamos maturidade, priorização por ROI e uso responsável de IA para a alta gestão.',
      s6_meta: 'ISO 42001 · ISO 56002 · ACATECH',
      s6_tag: 'DIAGNÓSTICO DE PRONTIDÃO PARA IA',
      s6_ck: 'Método Alemão Aplicado em Campo',
      s6_ct: 'Antes de comprar licenças ou sensores: clareza exata de onde o retorno está.',
      s6_cd_html: 'Aplicamos o <strong>ACATECH Industrie 4.0 Maturity Index</strong> adaptado à era de agentes de IA e simuladores digitais — auditando dados, sistemas, cultura e processos em um escopo fechado que entrega um roadmap sequenciado por retorno financeiro.',
      s6_b1_html: '<strong>Fotografia objetiva dos 6 estágios:</strong> da computadorização básica até capacidade preditiva e simulação autônoma.',
      s6_b2_html: '<strong>Priorização orientada a ROI:</strong> identifica qual gargalo destrava caixa primeiro com piloto de baixo risco.',
      s6_b3_html: '<strong>Base pronta para governança ISO:</strong> conecta diretrizes de inovação contínua (ISO 56002) à gestão responsável de IA (ISO 42001).',

      cons_k: 'Imersão Sênior Antes do Código',
      cons_t: 'Traga o problema — não precisa trazer a solução pronta.',
      cons_d: 'Todas as nossas 11 plataformas nasceram de desafios concretos sem resposta adequada em prateleira. Antes de escrever a primeira linha de código, mergulhamos na sua operação para desenhar o simulador, o fluxo de IA ou o sistema exato que resolve o gargalo.',
      cons_cta: 'Conversar Sobre Seu Desafio →',
      cons_tag: 'ENGENHARIA SOB CONSULTA',
      emb_t: 'Engenharia de Nova Geração',
      emb_d: '+30 anos de chão de fábrica, plantas de 850–1.500 t/mês e projetos alemães agora traduzidos em IA aplicada, simuladores e sistemas próprios em produção.',

      s7_kicker: 'DIAGNÓSTICO EXECUTIVO DIRETO',
      s7_title: 'Converse diretamente com quem arquiteta e coloca em produção.',
      s7_lead: 'Compartilhe o gargalo operacional que deseja simular, a aplicação de IA que precisa sair do papel ou o sistema sob medida que sua empresa demanda. Retornamos com clareza técnica e primeiro passo objetivo.',
      hq1_k: 'Sede de Engenharia',
      hq1_v: 'Pomerode — SC · Vale Europeu',
      hq2_k: 'WhatsApp Executivo',
      hq3_k: 'Endereço',
      hq3_v: 'R. Pres. Costa e Silva, 203 — Testo Rega',
      hq4_k: 'Alcance de Atuação',
      hq4_v: 'Brasil · América Latina · EUA & Europa',

      form_lbl_topic: 'Frente Prioritária',
      topic_1: 'IA & Agentes',
      topic_2: 'Simulador & Otimização',
      topic_3: 'Sistema Sob Medida',
      topic_4: 'Diagnóstico ACATECH',
      topic_5: 'IoT / CNC → ERP',
      form_lbl_name: 'Nome & Cargo',
      form_ph_name: 'Ex.: Diretor Industrial / CTO',
      form_lbl_org: 'Empresa',
      form_ph_org: 'Organização ou planta',
      form_lbl_email: 'E-mail ou WhatsApp de Retorno',
      form_ph_email: 'nome@empresa.com.br ou (DDD) 9XXXX-XXXX',
      form_lbl_brief: 'Contexto do Desafio',
      form_ph_brief: 'Conte brevemente o processo, gargalo ou sistema que deseja otimizar, simular ou desenvolver...',
      form_submit: 'Solicitar Diagnóstico Executivo',
      form_sending: 'Enviando à engenharia...',
      form_wa_btn: 'WhatsApp Direto',
      form_val_err: 'Informe seu nome e um e-mail ou WhatsApp de retorno para prosseguir.',
      form_success: 'Solicitação recebida com sucesso! A liderança técnica da SmartInovaT retornará em breve.',
      form_net_err: 'Não foi possível enviar pelo formulário agora. Utilize o botão WhatsApp Direto (+55 85 98787 5886).',
      form_local_ok: 'Modo local (file://): em www.smartinovat.com esta solicitação de "{topic}" é encaminhada diretamente à engenharia SmartInovaT.',

      consent_title: 'Privacidade & Métricas (LGPD / GDPR)',
      consent_text: 'Utilizamos cookies essenciais e, mediante sua autorização, métricas analíticas (Google Consent Mode v2) para aprimorar a experiência executiva.',
      consent_accept: 'Aceitar Todos',
      consent_essential: 'Apenas Essenciais',
      wa_float_lbl: 'WhatsApp',

      ft_sub: 'Soluções Empresariais',
      ft_desc: 'Engenharia de IA Aplicada, Desenvolvimento de Sistemas Sob Medida e Simuladores de Otimização apoiados em +30 anos de expertise industrial real.',
      ft_c1: 'Engenharia & IA',
      ft_l1: '01. Pilares Bento',
      ft_l2: '02. Simulador ao Vivo',
      ft_l3: '03. 11+ Soluções Próprias',
      ft_l4: '04. Visão, Sistemas & IoT',
      ft_c2: 'Arquitetura & Normas',
      ft_l5: '05. Diagnóstico & Stack',
      ft_l6: '06. ACATECH Maturity Index',
      ft_l7: 'ISO / IEC 42001 (IA)',
      ft_l8: 'ISO 56002 (Inovação)',
      ft_c3: 'Sede & Contato',
      ft_l9: '07. Diagnóstico Executivo',
      ft_l10: 'WhatsApp +55 85 98787 5886 ↗',
      ft_l11: 'R. Pres. Costa e Silva, 203 — Testo Rega',
      ft_l12: 'Pomerode — SC, Brasil',
      ft_privacy: 'Preferências de Privacidade',
      ft_copy: '© 2026 SmartInovaT Soluções Empresariais · www.smartinovat.com · Pomerode — SC, Brasil.'
    },
    en: {
      doc_title: 'SmartInovaT | Applied AI Engineering, Bespoke Systems & Optimization Simulators',
      skip_link: 'Skip to main content',
      brand_sub: 'AI · Systems · Simulators',
      nav_1: '01. Pillars',
      nav_2: '02. Simulator',
      nav_3: '03. Solutions',
      nav_4: '04. Engineering',
      nav_5: '05. Architecture',
      nav_6: '06. Governance',
      nav_7: '07. Contact',
      header_cta: 'Executive Briefing',
      mobile_cta: 'Book Executive Briefing',
      theme_to_dark: 'Dark',
      theme_to_light: 'Light',
      theme_aria_dark: 'Switch to dark mode',
      theme_aria_light: 'Switch to light mode',
      lang_aria: 'Switch language between Portuguese and English',

      hero_pill: 'SENIOR ENGINEERING',
      hero_eyebrow_txt: 'POMERODE, SC · AI, SYSTEMS & SIMULATION',
      hero_title_html: 'AI engineering, bespoke systems, and simulators that decide <span class="si-text-spectral">in the real world.</span>',
      hero_lead_html: 'Built on <strong>30+ years of real industrial engineering</strong>, SmartInovaT unites both ends that rarely coexist under one roof: we <strong>connect the operations generating the data</strong> and <strong>engineer the production AI agents, mathematical simulators, and web platforms</strong> that convert it into margin and predictability.',
      hero_cta_1: 'Launch Live Simulator',
      hero_cta_2: 'Explore 11+ Live Solutions',
      hero_cta_3: 'Executive Briefing',
      kpi1_val: '30+ yrs',
      kpi1_lbl: 'Real Engineering',
      kpi2_val: '11+ apps',
      kpi2_lbl: 'In Production',
      kpi3_val: 'ISO 42001',
      kpi3_lbl: '& ISO 56002',
      kpi4_val: 'ACATECH',
      kpi4_lbl: '4.0 Maturity',
      hud_1: 'END 01 • OPERATIONS, SENSORS, CNC & DATA',
      hud_2: 'END 02 • AI, SIMULATORS & WEB SYSTEMS',
      bridge1_html: 'Physical Capture &amp; ERPs<span>IoT, CNC, M2M &amp; APIs</span>',
      bridge2_html: 'AI Solvers &amp; Simulators<span>Digital twin &amp; forecast</span>',
      bridge3_html: 'Systems &amp; ISO 42001<span>Custom software live</span>',
      hero_note_html: '<strong>From physical floor to logical engine:</strong> without structured source data, AI models never scale ROI. We architect telemetry, scenario simulation, and production software as one unified stack.',

      s1_kicker: 'ENGINEERING PILLARS · INTERACTIVE BENTO',
      s1_title: 'Four core disciplines unified in a single execution architecture.',
      s1_lead: 'Zero handoff friction between strategy advisory and production code: we engineer the cognitive layer, mathematical solver, and live software on verified operational data.',
      s1_meta: '12-COL GRID · LIVE MICRO-INFOGRAPHICS',

      b1_idx: '01.A · AGENTS & COGNITIVE AI',
      b1_badge: 'ISO 42001 Governance',
      b1_title: 'Cognitive AI & Production Agents',
      b1_desc: 'Multi-agent orchestration with semantic routing, operational memory, and auditable decision trails for mission-critical workflows.',
      b1_tab1: 'Multi-Agent Routing',
      b1_tab2: 'ISO 42001 Audit',
      b1_svg_router: 'Orchestrator',
      b1_svg_rag: 'RAG Agent',
      b1_svg_rag_sub: 'Docs & ERP',
      b1_svg_vis: 'Vision Agent',
      b1_svg_vis_sub: 'QA & Vision',
      b1_svg_guard: 'Policy Guard',
      b1_svg_dec: 'Decision & Action',
      b1_svg_trace: '100% auditable',
      b1_cap_orch_html: 'Active flow: <strong>Semantic multi-agent routing</strong>',
      b1_cap_audit_html: 'Active flow: <strong>Policy Guard validation &amp; immutable log</strong>',
      b1_cap_trail_html: 'Trail: <strong>ISO/IEC 42001</strong>',

      b2_idx: '01.B · SOLVERS & MONTE CARLO',
      b2_badge: 'Pareto Optimal',
      b2_title: 'Simulators & Mathematical Optimization',
      b2_desc: 'Stochastic simulation and constraint solvers that stress-test thousands of scenarios before committing capital or shifts.',
      b2_tab1: 'Throughput',
      b2_tab2: 'Operating Cost',
      b2_svg_iter: '10,000 iterations',
      b2_svg_ci: '95% CI',
      b2_kpi_thr: '+28.4% GAIN',
      b2_kpi_cost: '-19.6% COST',
      b2_cap_thr_html: 'Objective: <strong>Maximize plant throughput</strong>',
      b2_cap_cost_html: 'Objective: <strong>Minimize unit &amp; setup cost</strong>',
      b2_cap_conv_html: 'Convergence: <strong>σ = 0.014</strong>',

      b3_idx: '01.C · FULL-STACK & CRITICAL SAAS',
      b3_badge: '11+ Systems Live',
      b3_title: 'Bespoke Systems Development',
      b3_desc: 'Web platforms, high-availability APIs, and executive dashboards engineered with modular cloud architecture, federated auth, and frictionless UX.',
      b3_cap_stack_html: 'Stack: <strong>Modular Cloud · Multi-Tenant · Keycloak</strong>',
      b3_cap_up_html: 'Target uptime: <strong>99.95%</strong>',

      b4_idx: '01.D · REAL INDUSTRIAL FOUNDATION',
      b4_badge: 'ACATECH · IoT → ERP',
      b4_title: '30+ Years of Engineering from Shop Floor to Cloud',
      b4_desc: 'From CNC telemetry, LPWAN networks, and legacy machine retrofitting directly into the ERP logic and executive decision layer.',
      b4_svg_mid: 'Data → Logic',
      b4_svg_right_sub: 'AI & Decision',
      b4_stat1_val: '30+ years',
      b4_stat1_lbl: 'Plant engineering & CNC retrofitting',
      b4_stat2_val: '850–1,500t',
      b4_stat2_lbl: 'Plants built from ground to ERP',
      b4_stat3_val: 'European Valley',
      b4_stat3_lbl: 'Pomerode, Brazil · Global delivery',

      s2_kicker: 'REAL-TIME SIMULATORS & MATHEMATICAL OPTIMIZATION',
      s2_title: 'Simulate bottlenecks, costs, and AI autonomy before scaling investment.',
      s2_lead: 'We combine stochastic modeling, digital twins, and constraint solvers to quantify the financial return of every operational change while still in scenario testing.',
      s2_meta: 'DIGITAL TWIN · LIVE SOLVER',
      s2_tag: 'STOCHASTIC ENGINE · WHAT-IF SCENARIOS',
      s2_ck: 'Real-Data Mathematical Optimization',
      s2_ct: 'Decisions stress-tested across thousands of iterations before hitting the floor or market.',
      s2_cd_html: 'Rather than relying on static spreadsheets or costly trial-and-error, we build <strong>digital simulators bound to real constraints</strong> — capacity, inventory, shifts, pricing, and demand — giving leadership clear confidence bands across scenarios.',
      s2_b1_html: '<strong>Live Pareto frontier:</strong> simultaneous balance across throughput, lead time, energy, and unit cost.',
      s2_b2_html: '<strong>Digital twin synced to ERP &amp; IoT:</strong> continuously calibrated against real telemetry and operational history.',
      s2_b3_html: '<strong>Clean interface for executives and engineers:</strong> adjust assumptions in seconds and export execution-ready plans.',
      s2_chip1: 'Monte Carlo',
      s2_chip2: 'Constraint Solvers',
      s2_chip3: 'Demand Forecasting',
      s2_chip4: 'Resource Allocation',

      s3_kicker: 'LIVE PORTFOLIO · 11+ PROPRIETARY PLATFORMS IN PRODUCTION',
      s3_title: 'Proven in production code: 11 proprietary platforms with active brands.',
      s3_lead: 'None of the platforms below are resold templates. Every system was architected, coded, and deployed by SmartInovaT — proving end-to-end mastery across generative AI, quantitative simulation, autonomous agents, federated education, and mission-critical web software.',
      s3_meta: '11 OFFICIAL BRANDS · MULTI-DOMAIN',

      s4_kicker: 'APPLIED ENGINEERING · FROM PHYSICAL DATA TO PRODUCTION SOFTWARE',
      s4_title: 'Continuous pipeline across industrial capture, cognitive AI, and custom platforms.',
      s4_lead: 'From optical inspection cameras on the bench to CNC retrofitting and multi-tenant SaaS platforms: every delivery closes the full operational value loop.',
      s4_meta: '4 STAGES · FIELD-PROVEN',

      p1_num: '01 · DATA & CAPTURE',
      p1_t: 'Diagnostics & Telemetry',
      p1_d: 'ACATECH assessment, reliable machine/ERP data capture, and elimination of operational blind spots.',
      p2_num: '02 · AI MODELS',
      p2_t: 'Agents & Vision AI',
      p2_d: 'Predictive models, computer vision inspection, and LLM agents with auditable ISO 42001 guardrails.',
      p3_num: '03 · SIMULATOR',
      p3_t: 'Optimization & Pilot',
      p3_d: 'What-if mathematical simulation and controlled live pilot with verifiable KPIs before scaling capex.',
      p4_num: '04 · LIVE SYSTEM',
      p4_t: 'Production Software',
      p4_d: 'Bespoke web platform, executive dashboards, and continuous innovation governance under ISO 56002.',

      e1_tag: 'FIELD AI · VISION & AGENTS',
      e1_k: 'Applied Artificial Intelligence',
      e1_t: 'Computer Vision, Predictive Maintenance & Autonomous Field Agents',
      e1_d_html: 'When quality relies solely on human visual checks under fatigue or scattered manual reports, losses go unnoticed. We deploy <strong>line-level computer vision models</strong> and <strong>cognitive agents grounded in enterprise data</strong> to catch deviations in seconds and trigger the right action.',
      e1_b1_html: '<strong>Automated optical inspection:</strong> real-time classification of machined parts, surfaces, and geometric tolerances with lot traceability.',
      e1_b2_html: '<strong>Failure &amp; downtime anticipation:</strong> predictive models over vibration, current, temperature, and CNC cycle histories.',
      e1_b3_html: '<strong>Enterprise LLM/RAG copilots:</strong> automated technical triage, customer workflows, documentation, and executive decision support.',

      e2_cap1: 'BESPOKE WEB & SAAS PLATFORMS',
      e2_cap2: 'DIGITAL TWIN & SIMULATION',
      e2_k: 'In-House Software Engineering',
      e2_t: 'Bespoke Systems, Critical SaaS & Digital Twin Simulators',
      e2_d_html: 'Off-the-shelf software forces companies to bend their competitive edge to rigid templates. We engineer <strong>custom web platforms</strong> matching your exact business rules — integrating simulation engines, sub-40ms dashboards, and enterprise security from day one.',
      e2_b1_html: '<strong>Modular full-stack architecture:</strong> fast, responsive cloud or dedicated deployments engineered for &lt; 40ms p95 API latency.',
      e2_b2_html: '<strong>Federated auth &amp; multi-tenancy:</strong> granular role control (Keycloak / SSO), audit trails, and strict tenant isolation.',
      e2_b3_html: '<strong>Clear ownership &amp; evolution:</strong> clean, documented codebases built to plug in new AI agents and optimization modules seamlessly.',

      e3_tag: 'PHYSICAL → CLOUD & ERP BRIDGE',
      e3_k: 'Industrial Heritage · ~11 Years in IoT & Retrofitting',
      e3_t: 'Shop-Floor Connectivity, CNC Retrofitting & Direct ERP Integration',
      e3_d_html: 'You do not need to replace a productive machine fleet to unlock real-time telemetry. Drawing on hands-on <strong>CNC machining retrofitting, LPWAN networks, and M2M telemetry</strong>, we extract signals from modern or legacy assets directly into ERPs, simulators, and AI dashboards.',
      e3_b1_html: '<strong>Non-invasive sensors &amp; wireless telemetry:</strong> continuous availability, downtime, cycle, and energy capture with zero line disruption.',
      e3_b2_html: '<strong>Eliminating paper floor logs:</strong> structured data born at the machine and synced automatically to ERP work orders.',
      e3_b3_html: '<strong>Real fuel for AI &amp; optimization:</strong> trustworthy historical time-series enabling predictive maintenance and accurate digital twins.',

      s5_kicker: 'CHALLENGE DIAGNOSTICS & LAYERED ARCHITECTURE',
      s5_title: 'Start from your operational bottleneck and inspect the full stack.',
      s5_lead: 'Map your current operational symptom directly to the recommended AI engine, simulator, or custom system and inspect how every layer integrates end to end.',
      s5_meta: 'INTERACTIVE INFOGRAPHICS · 6 SCENARIOS',

      s6_kicker: 'ACATECH MATURITY & EXECUTIVE ISO GOVERNANCE',
      s6_title: 'German ACATECH roadmap + auditable ISO 42001 & ISO 56002 governance.',
      s6_lead: 'Innovation and AI without governance become isolated experiments or corporate exposure. We establish maturity baselines, ROI-first prioritization, and accountable AI operations for leadership.',
      s6_meta: 'ISO 42001 · ISO 56002 · ACATECH',
      s6_tag: 'AI READINESS DIAGNOSTIC',
      s6_ck: 'German Framework Proven in the Field',
      s6_ct: 'Before buying licenses or sensors: exact clarity on where ROI lives.',
      s6_cd_html: 'We apply the <strong>ACATECH Industrie 4.0 Maturity Index</strong> adapted for modern AI agents and digital simulators — auditing data, systems, culture, and workflows in a fixed-scope engagement delivering an ROI-sequenced roadmap.',
      s6_b1_html: '<strong>Objective 6-stage baseline:</strong> from basic computerization to predictive intelligence and autonomous simulation.',
      s6_b2_html: '<strong>ROI-driven sequencing:</strong> pinpoints which bottleneck unlocks cash flow first through a low-risk pilot.',
      s6_b3_html: '<strong>Built-in ISO governance foundation:</strong> links continuous innovation systems (ISO 56002) with accountable AI management (ISO 42001).',

      cons_k: 'Senior Immersion Before Code',
      cons_t: 'Bring the problem — you do not need to bring the finished spec.',
      cons_d: 'All 11 of our live platforms were born from real operational challenges with no adequate off-the-shelf answer. Before writing the first line of code, we immerse in your workflow to architect the exact simulator, AI pipeline, or system required.',
      cons_cta: 'Discuss Your Challenge →',
      cons_tag: 'BESPOKE ENGINEERING',
      emb_t: 'Next-Generation Engineering',
      emb_d: '30+ years on the shop floor, 850–1,500 t/month plants, and German industrial deployments now distilled into applied AI, simulators, and live proprietary software.',

      s7_kicker: 'DIRECT EXECUTIVE BRIEFING',
      s7_title: 'Speak directly with the engineers who architect and ship to production.',
      s7_lead: 'Share the operational bottleneck you want to simulate, the AI workflow you need live, or the custom platform your organization requires. We reply with engineering clarity and an actionable first step.',
      hq1_k: 'Engineering HQ',
      hq1_v: 'Pomerode, SC · European Valley, Brazil',
      hq2_k: 'Executive WhatsApp',
      hq3_k: 'Address',
      hq3_v: 'R. Pres. Costa e Silva, 203 — Testo Rega',
      hq4_k: 'Global Reach',
      hq4_v: 'Brazil · Latin America · USA & Europe',

      form_lbl_topic: 'Primary Track',
      topic_1: 'AI & Agents',
      topic_2: 'Simulator & Optimization',
      topic_3: 'Bespoke System',
      topic_4: 'ACATECH Diagnostic',
      topic_5: 'IoT / CNC → ERP',
      form_lbl_name: 'Name & Role',
      form_ph_name: 'e.g. Plant Director / CTO',
      form_lbl_org: 'Company',
      form_ph_org: 'Organization or facility',
      form_lbl_email: 'Corporate Email or WhatsApp',
      form_ph_email: 'name@company.com or +1 / +55 ...',
      form_lbl_brief: 'Challenge Context',
      form_ph_brief: 'Briefly describe the workflow, bottleneck, or software platform you want to optimize, simulate, or build...',
      form_submit: 'Request Executive Briefing',
      form_sending: 'Sending to engineering...',
      form_wa_btn: 'Direct WhatsApp',
      form_val_err: 'Please provide your name and a corporate email or WhatsApp number to proceed.',
      form_success: 'Request received! SmartInovaT engineering leadership will reply shortly.',
      form_net_err: 'Could not submit via the form right now. Please use Direct WhatsApp (+55 85 98787 5886).',
      form_local_ok: 'Local file mode (file://): on www.smartinovat.com this "{topic}" request routes directly to SmartInovaT engineering.',

      consent_title: 'Privacy & Analytics (LGPD / GDPR)',
      consent_text: 'We use essential cookies and, with your permission, analytics metrics (Google Consent Mode v2) to improve your executive experience.',
      consent_accept: 'Accept All',
      consent_essential: 'Essential Only',
      wa_float_lbl: 'WhatsApp',

      ft_sub: 'Enterprise Solutions',
      ft_desc: 'Applied AI Engineering, Bespoke Systems Development, and Optimization Simulators backed by 30+ years of real industrial expertise.',
      ft_c1: 'Engineering & AI',
      ft_l1: '01. Bento Pillars',
      ft_l2: '02. Live Simulator',
      ft_l3: '03. 11+ Live Solutions',
      ft_l4: '04. Vision, Systems & IoT',
      ft_c2: 'Architecture & Standards',
      ft_l5: '05. Diagnostics & Stack',
      ft_l6: '06. ACATECH Maturity Index',
      ft_l7: 'ISO / IEC 42001 (AI)',
      ft_l8: 'ISO 56002 (Innovation)',
      ft_c3: 'HQ & Contact',
      ft_l9: '07. Executive Briefing',
      ft_l10: 'WhatsApp +55 85 98787 5886 ↗',
      ft_l11: 'R. Pres. Costa e Silva, 203 — Testo Rega',
      ft_l12: 'Pomerode, SC — Brazil',
      ft_privacy: 'Privacy Preferences',
      ft_copy: '© 2026 SmartInovaT Soluções Empresariais · www.smartinovat.com · Pomerode, SC — Brazil.'
    }
  };

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_e) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (_e) {}
  }

  var isEnRoute = (window.SMARTINOVAT_ROOT_PREFIX || './') === '../';
  var initialTheme =
    document.documentElement.dataset.theme === 'dark' ||
    safeGet(STORAGE_THEME) === 'dark' ||
    safeGet(STORAGE_THEME_LEGACY) === 'dark'
      ? 'dark'
      : 'light';

  var savedLang = safeGet(STORAGE_LANG) || safeGet(STORAGE_LANG_LEGACY);
  var initialLang = isEnRoute
    ? 'en'
    : (document.documentElement.dataset.lang === 'en' || savedLang === 'en' ? 'en' : 'pt');

  var state = {
    theme: initialTheme,
    lang: initialLang,
    agentMode: 'orchestrate',
    solverMode: 'throughput',
    activeTopicKey: 'topic_1',
    lastFormStatusKey: null,
    lastFormIsError: false
  };

  function t(key) {
    var pack = DICT[state.lang] || DICT.pt;
    return pack[key] !== undefined ? pack[key] : (DICT.pt[key] || '');
  }

  function renderThemeButton() {
    var btn = document.getElementById('si-theme-toggle');
    if (!btn) return;
    var isDark = state.theme === 'dark';
    var sunIcon = btn.querySelector('.si-icon-sun');
    var moonIcon = btn.querySelector('.si-icon-moon');
    var labelEl = btn.querySelector('.si-theme-toggle__label');
    if (sunIcon) sunIcon.style.display = isDark ? 'inline-block' : 'none';
    if (moonIcon) moonIcon.style.display = isDark ? 'none' : 'inline-block';
    if (labelEl) labelEl.textContent = isDark ? t('theme_to_light') : t('theme_to_dark');
    btn.setAttribute('aria-label', isDark ? t('theme_aria_light') : t('theme_aria_dark'));
    btn.setAttribute('aria-pressed', String(isDark));
  }

  function renderLangButton() {
    var btn = document.getElementById('si-lang-toggle');
    if (!btn) return;
    var ptSpan = btn.querySelector('[data-lang-code="pt"]');
    var enSpan = btn.querySelector('[data-lang-code="en"]');
    if (ptSpan) ptSpan.classList.toggle('is-current', state.lang === 'pt');
    if (enSpan) enSpan.classList.toggle('is-current', state.lang === 'en');
    btn.setAttribute('aria-label', t('lang_aria'));
    btn.setAttribute('aria-pressed', String(state.lang === 'en'));
  }

  function renderDynamicBentoAndForm() {
    var agentLabel = document.getElementById('agent-mode-label');
    if (agentLabel) {
      agentLabel.innerHTML = state.agentMode === 'audit' ? t('b1_cap_audit_html') : t('b1_cap_orch_html');
    }
    var solverLabel = document.getElementById('solver-mode-label');
    if (solverLabel) {
      solverLabel.innerHTML = state.solverMode === 'cost' ? t('b2_cap_cost_html') : t('b2_cap_thr_html');
    }
    var solverKpi = document.getElementById('solver-svg-kpi');
    if (solverKpi) {
      solverKpi.textContent = state.solverMode === 'cost' ? t('b2_kpi_cost') : t('b2_kpi_thr');
    }
    if (state.lastFormStatusKey) {
      var statusEl = document.getElementById('si-form-status');
      if (statusEl) {
        statusEl.textContent = t(state.lastFormStatusKey).replace('{topic}', t(state.activeTopicKey));
        statusEl.classList.toggle('is-error', Boolean(state.lastFormIsError));
      }
    }
  }

  function applyTranslations() {
    document.title = t('doc_title');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-ph');
      if (key) el.setAttribute('placeholder', t(key));
    });
    renderThemeButton();
    renderLangButton();
    renderDynamicBentoAndForm();
  }

  function syncRootAndEmit(shouldEmit, persist) {
    var root = document.documentElement;
    root.dataset.theme = state.theme;
    root.dataset.lang = state.lang;
    root.lang = state.lang === 'en' ? 'en' : 'pt-BR';
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#070B13' : '#E8EEF7');
    }
    if (persist) {
      safeSet(STORAGE_THEME, state.theme);
      safeSet(STORAGE_THEME_LEGACY, state.theme);
      safeSet(STORAGE_LANG, state.lang);
      safeSet(STORAGE_LANG_LEGACY, state.lang);
    }
    applyTranslations();
    if (shouldEmit) {
      window.dispatchEvent(new CustomEvent('si:statechange', {
        detail: { theme: state.theme, lang: state.lang }
      }));
    }
  }

  function initConsent() {
    var banner = document.getElementById('si-consent-banner');
    var acceptBtn = document.getElementById('si-consent-accept');
    var essentialBtn = document.getElementById('si-consent-essential');
    var reopenBtn = document.getElementById('si-open-privacy');
    if (!banner) return;

    function updateConsent(choice) {
      var granted = choice === 'granted';
      safeSet(STORAGE_CONSENT, choice);
      if (typeof window.gtag === 'function') {
        try {
          window.gtag('consent', 'update', {
            ad_storage: granted ? 'granted' : 'denied',
            ad_user_data: granted ? 'granted' : 'denied',
            ad_personalization: granted ? 'granted' : 'denied',
            analytics_storage: granted ? 'granted' : 'denied'
          });
        } catch (_e) {}
      }
      banner.classList.remove('is-visible');
    }

    var saved = safeGet(STORAGE_CONSENT);
    if (!saved) {
      banner.classList.add('is-visible');
    }

    if (acceptBtn) acceptBtn.addEventListener('click', function () { updateConsent('granted'); });
    if (essentialBtn) essentialBtn.addEventListener('click', function () { updateConsent('denied'); });
    if (reopenBtn) {
      reopenBtn.addEventListener('click', function () {
        banner.classList.add('is-visible');
      });
    }
  }

  function init() {
    syncRootAndEmit(true, false);

    // Theme toggle
    var themeBtn = document.getElementById('si-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        syncRootAndEmit(true, true);
      });
    }

    // Language toggle
    var langBtn = document.getElementById('si-lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        state.lang = state.lang === 'en' ? 'pt' : 'en';
        syncRootAndEmit(true, true);
      });
    }

    // Mobile Navigation Drawer
    var toggleBtn = document.getElementById('si-mobile-toggle');
    var navEl = document.getElementById('si-nav');
    if (toggleBtn && navEl) {
      toggleBtn.addEventListener('click', function () {
        var isOpen = navEl.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
      navEl.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          navEl.classList.remove('is-open');
          toggleBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Bento Cell 01.A Interactive Mode
    var agentsCard = document.getElementById('bento-agents-card');
    if (agentsCard) {
      agentsCard.querySelectorAll('[data-set-agent-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.agentMode = btn.getAttribute('data-set-agent-mode') || 'orchestrate';
          agentsCard.setAttribute('data-agent-mode', state.agentMode);
          agentsCard.querySelectorAll('[data-set-agent-mode]').forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', String(active));
          });
          renderDynamicBentoAndForm();
        });
      });
    }

    // Bento Cell 01.B Interactive Mode
    var solverCard = document.getElementById('bento-solver-card');
    if (solverCard) {
      solverCard.querySelectorAll('[data-set-solver-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.solverMode = btn.getAttribute('data-set-solver-mode') || 'throughput';
          solverCard.querySelectorAll('[data-set-solver-mode]').forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', String(active));
          });
          renderDynamicBentoAndForm();
        });
      });
    }

    // Executive Diagnostic Form Topic Chips & Real AJAX Submission
    document.querySelectorAll('.si-topic-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.activeTopicKey = chip.getAttribute('data-i18n') || 'topic_1';
        document.querySelectorAll('.si-topic-chip').forEach(function (c) {
          c.classList.toggle('is-active', c === chip);
        });
        renderDynamicBentoAndForm();
      });
    });

    var form = document.getElementById('si-diagnostic-form');
    var statusEl = document.getElementById('si-form-status');
    var submitBtn = document.getElementById('si-submit-btn');
    var submitLabel = document.getElementById('si-submit-label');
    var honeyEl = document.getElementById('si-honey');

    function showFormStatus(key, isError) {
      state.lastFormStatusKey = key;
      state.lastFormIsError = Boolean(isError);
      if (!statusEl) return;
      statusEl.textContent = t(key).replace('{topic}', t(state.activeTopicKey));
      statusEl.classList.toggle('is-error', Boolean(isError));
      statusEl.classList.add('is-visible');
    }

    if (form && statusEl) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (honeyEl && honeyEl.value) return;

        var nameVal = ((document.getElementById('si-name') || {}).value || '').trim();
        var orgVal = ((document.getElementById('si-org') || {}).value || '').trim();
        var contactVal = ((document.getElementById('si-email') || {}).value || '').trim();
        var briefVal = ((document.getElementById('si-brief') || {}).value || '').trim();

        if (!nameVal || !contactVal) {
          showFormStatus('form_val_err', true);
          return;
        }

        if (window.location.protocol === 'file:') {
          showFormStatus('form_local_ok', false);
          return;
        }

        var topicText = t(state.activeTopicKey);
        var fullNameOrg = orgVal ? (nameVal + ' — ' + orgVal) : nameVal;

        if (submitBtn) submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = t('form_sending');

        var requestBody = {
          _subject: '[SmartInovaT | ' + state.lang.toUpperCase() + '] ' + topicText + ' — ' + fullNameOrg,
          _template: 'table',
          _captcha: 'false',
          Nome_e_Empresa: fullNameOrg,
          Contato_de_Retorno: contactVal,
          Desafio_Principal: topicText,
          Idioma: state.lang.toUpperCase(),
          Mensagem: briefVal || ('Interesse em: ' + topicText),
          Origem: window.location.href
        };

        fetch(DEFAULT_AJAX_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(requestBody)
        })
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          })
          .then(function () {
            showFormStatus('form_success', false);
            pushEvent('generate_lead', { lead_topic: topicText, language: state.lang });
            var briefEl = document.getElementById('si-brief');
            if (briefEl) briefEl.value = '';
          })
          .catch(function () {
            showFormStatus('form_net_err', true);
          })
          .finally(function () {
            if (submitBtn) submitBtn.disabled = false;
            if (submitLabel) submitLabel.textContent = t('form_submit');
          });
      });
    }

    initConsent();
  }

  window.SmartInovatUI = {
    getState: function () { return { theme: state.theme, lang: state.lang }; },
    setTheme: function (theme) {
      state.theme = theme === 'dark' ? 'dark' : 'light';
      syncRootAndEmit(true, true);
    },
    setLang: function (lang) {
      state.lang = lang === 'en' ? 'en' : 'pt';
      syncRootAndEmit(true, true);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
