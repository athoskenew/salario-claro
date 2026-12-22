/* Figura interativa do Salário Claro — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 136') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var brl = function (n) { return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  function drawMensal(r) {
    var s = R(0, 40, 480, 56, 'fs', 14);
    if (!r || !r.bruto) {
      s += R(6, 46, 360, 44, 'f1', 10) + R(370, 46, 104, 44, 'f2', 10);
      s += X(186, 28, 'Salário líquido', '', 'middle') + X(422, 28, 'Descontos', '', 'middle');
      return fig(s, '480 136');
    }
    var W = 468;
    var pLiq = Math.max(0.08, Math.min(1, r.liquido / r.bruto));
    var wLiq = W * pLiq;
    var wDesc = Math.max(0, W - wLiq);
    s += R(6, 46, Math.max(4, wLiq - (wDesc > 2 ? 2 : 0)), 44, 'f1', 10);
    s += X(Math.max(80, 6 + wLiq / 2), 28, 'Líquido ' + brl(r.liquido), 'd', 'middle');
    if (wDesc > 4) {
      s += R(6 + wLiq, 46, wDesc, 44, 'f2', 10);
      s += X(Math.min(418, 6 + wLiq + wDesc / 2), 28, 'Desc. ' + brl(r.descontos), '', 'middle');
    }
    s += X(240, 122, 'INSS ' + brl(r.inss) + ' · IRRF ' + brl(r.irrf) + ' · Outros ' + brl(r.outros) + ' · FGTS ' + brl(r.fgts), '', 'middle');
    fig(s, '480 136');
  }

  function drawDecimo(r) {
    var s = R(0, 16, 480, 44, 'fs', 12) + R(0, 78, 480, 44, 'fs', 12);
    if (!r || !r.bruto) {
      s += R(6, 22, 240, 32, 'f1', 8) + R(6, 84, 190, 32, 'f2', 8);
      s += X(10, 12, '1ª parcela (novembro — sem descontos)', '', 'start') + X(10, 74, '2ª parcela (dezembro — com INSS e IRRF)', '', 'start');
      return fig(s, '480 136');
    }
    var maxV = Math.max(r.p1, r.p2, 1);
    var W = 468;
    var w1 = Math.max(8, (r.p1 / maxV) * W);
    var w2 = Math.max(8, (r.p2 / maxV) * W);
    s += R(6, 22, w1, 32, 'f1', 8);
    s += X(10, 12, '1ª parcela (sem descontos): ' + brl(r.p1), 'd', 'start');
    s += R(6, 84, w2, 32, 'f2', 8);
    s += X(10, 74, '2ª parcela (líquida): ' + brl(r.p2) + ' (INSS + IRRF: -' + brl(r.descontos) + ')', '', 'start');
    fig(s, '480 136');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'decimo') drawDecimo(d.r);
    else drawMensal(d.r);
  });
})();
