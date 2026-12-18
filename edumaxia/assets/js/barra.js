/* EduMaxia · apresentação: som da barra fixa e logomarca que acompanha o fundo. */
(function () {
  'use strict';

  // botão de som da barra fixa: usa o mesmo controle da trilha (#btn-som) e acompanha o estado dele
  var somTopo = document.getElementById('btn-som-topo');
  var somBase = document.getElementById('btn-som');
  if (somTopo && somBase) {
    var sincronizar = function () {
      var ligado = somBase.getAttribute('aria-pressed') === 'true';
      somTopo.setAttribute('aria-pressed', String(ligado));
      somTopo.setAttribute('aria-label', ligado ? 'Desligar o som' : 'Ligar o som');
      var txt = document.getElementById('som-topo-txt');
      if (txt) txt.textContent = ligado ? 'Som ligado' : 'Som desligado';
    };
    somTopo.addEventListener('click', function () { somBase.click(); });
    new MutationObserver(sincronizar).observe(somBase, { attributes: true, attributeFilter: ['aria-pressed'] });
    sincronizar();
  }

  // logomarca vazada na barra: mede o fundo da seção que passa por baixo e escolhe a versão clara ou escura
  var topo = document.querySelector('.topo'), marca = document.querySelector('.marca-topo');
  if (topo && marca) {
    var corDeFundo = function (el) {
      while (el && el !== document.documentElement) {
        var c = getComputedStyle(el).backgroundColor, m = c && c.match(/rgba?\(([^)]+)\)/);
        if (m) { var v = m[1].split(',').map(parseFloat); if (v.length < 4 || v[3] > 0.5) return v; }
        el = el.parentElement;
      }
      return null;
    };
    var medir = function () {
      var r = marca.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var pilha = document.elementsFromPoint(x, y), alvo = null;
      for (var i = 0; i < pilha.length; i++) { if (!topo.contains(pilha[i])) { alvo = pilha[i]; break; } }
      var v = corDeFundo(alvo);
      if (!v) { topo.classList.remove('sobre-escuro', 'sobre-claro'); return; }
      var lum = (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255;
      topo.classList.toggle('sobre-escuro', lum < 0.55);
      topo.classList.toggle('sobre-claro', lum >= 0.55);
    };
    var pedido = false;
    var agendarMedida = function () { if (!pedido) { pedido = true; requestAnimationFrame(function () { pedido = false; medir(); }); } };
    window.addEventListener('scroll', agendarMedida, { passive: true });
    window.addEventListener('resize', agendarMedida);
    new MutationObserver(agendarMedida).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
    setInterval(medir, 1500);   // a rolagem suave (Lenis) nem sempre dispara "scroll"
    medir();
  }

})();
