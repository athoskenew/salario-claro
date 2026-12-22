/* Salário Claro 2.0.0 — Calculadora de salário líquido CLT e 13º salário. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var parse = function (el) {
    if (!el) return NaN;
    var v = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) ? n : NaN;
  };
  var brl = function (n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  var pct = function (n) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  };
  var tiles = function (arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  };

  function calcINSS(base) {
    var faixas = [
      [1518.00, 0.075],
      [2793.88, 0.09],
      [4190.83, 0.12],
      [8157.41, 0.14]
    ];
    var total = 0, prev = 0;
    for (var i = 0; i < faixas.length; i++) {
      var lim = faixas[i][0], aliq = faixas[i][1];
      if (base > prev) {
        total += (Math.min(base, lim) - prev) * aliq;
        prev = lim;
      }
    }
    return Math.round(total * 100) / 100;
  }

  function calcIRRF(baseTrib, inss, dep) {
    var dedLegal = inss + (dep * 189.59);
    var dedSimpl = 607.20;
    var usouSimpl = dedSimpl > dedLegal;
    var base = Math.max(0, baseTrib - Math.max(dedLegal, dedSimpl));
    var aliq = 0, ded = 0;
    if (base > 4664.68) { aliq = 0.275; ded = 896.00; }
    else if (base > 3751.05) { aliq = 0.225; ded = 662.77; }
    else if (base > 2826.65) { aliq = 0.15; ded = 381.44; }
    else if (base > 2259.20) { aliq = 0.075; ded = 169.44; }
    return {
      valor: Math.max(0, Math.round((base * aliq - ded) * 100) / 100),
      usouSimpl: usouSimpl
    };
  }

  var modoEl = $('modo');
  var pMen = $('panel-mensal');
  var pDec = $('panel-decimo');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var curMode = 'mensal';

  function setMode(m) {
    curMode = m === 'decimo' ? 'decimo' : 'mensal';
    pMen.hidden = curMode !== 'mensal';
    pDec.hidden = curMode !== 'decimo';
    calc();
  }

  function calcMensal() {
    var bruto = parse($('s-bruto'));
    var dep = Math.max(0, parseInt($('s-dep').value || '0', 10) || 0);
    var outros = Math.max(0, parse($('s-outros')) || 0);

    if (!(bruto > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe o salário bruto mensal para calcular o valor líquido.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'mensal', r: null });
      return;
    }

    var inss = calcINSS(bruto);
    var irObj = calcIRRF(bruto, inss, dep);
    var irrf = irObj.valor;
    var descontos = inss + irrf + outros;
    var liquido = Math.max(0, bruto - descontos);
    var fgts = Math.round(bruto * 0.08 * 100) / 100;
    var aliqEf = bruto > 0 ? ((descontos / bruto) * 100) : 0;

    resMain.textContent = brl(liquido);
    resSub.textContent = 'Desconto total de ' + brl(descontos) + ' (' + pct(aliqEf) + ' do bruto' + (irObj.usouSimpl ? ' · IRRF com desconto simplificado' : '') + ').';
    resGrid.innerHTML = tiles([
      ['INSS progressivo', '- ' + brl(inss)],
      ['IRRF estimado', irrf > 0 ? ('- ' + brl(irrf)) : 'Isento (R$ 0,00)'],
      ['Outros descontos', outros > 0 ? ('- ' + brl(outros)) : 'R$ 0,00'],
      ['FGTS (empresa, 8%)', brl(fgts) + '/mês']
    ]);
    Kit.show({
      mode: 'mensal',
      peek: brl(liquido),
      r: { bruto: bruto, liquido: liquido, descontos: descontos, inss: inss, irrf: irrf, outros: outros, fgts: fgts }
    });
  }

  function calcDecimo() {
    var sal = parse($('d-sal'));
    var meses = Math.min(12, Math.max(1, parseInt($('d-meses').value || '12', 10) || 12));
    var dep = Math.max(0, parseInt($('d-dep').value || '0', 10) || 0);

    if (!(sal > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe o salário bruto e os meses trabalhados no ano (1 a 12).';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'decimo', r: null });
      return;
    }

    var bruto = (sal / 12) * meses;
    var p1 = Math.round((bruto / 2) * 100) / 100;
    var inss = calcINSS(bruto);
    var irrf = calcIRRF(bruto, inss, dep).valor;
    var descontos = inss + irrf;
    var totalLiq = Math.max(0, bruto - descontos);
    var p2 = Math.max(0, Math.round((totalLiq - p1) * 100) / 100);

    resMain.textContent = brl(totalLiq);
    resSub.textContent = 'Total líquido do 13º (' + meses + '/12 avos) · 1ª parcela ' + brl(p1) + ' + 2ª parcela ' + brl(p2) + '.';
    resGrid.innerHTML = tiles([
      ['1ª parcela (novembro)', brl(p1) + ' (sem desc.)'],
      ['2ª parcela (dezembro)', brl(p2) + ' (líquida)'],
      ['INSS sobre o 13º', '- ' + brl(inss)],
      ['IRRF sobre o 13º', irrf > 0 ? ('- ' + brl(irrf)) : 'Isento (R$ 0,00)']
    ]);
    Kit.show({
      mode: 'decimo',
      peek: brl(totalLiq),
      r: { bruto: bruto, p1: p1, p2: p2, descontos: descontos }
    });
  }

  function calc() {
    if (curMode === 'decimo') calcDecimo();
    else calcMensal();
  }

  function loadExample() {
    if (curMode === 'mensal') {
      $('s-bruto').value = '4500';
      $('s-dep').value = '0';
      $('s-outros').value = '0';
    } else {
      $('d-sal').value = '4500';
      $('d-meses').value = '12';
      $('d-dep').value = '0';
    }
    calc();
  }

  function clearFields() {
    if (curMode === 'mensal') {
      $('s-bruto').value = '';
      $('s-dep').value = '0';
      $('s-outros').value = '';
    } else {
      $('d-sal').value = '';
      $('d-meses').value = '12';
      $('d-dep').value = '0';
    }
    calc();
  }

  if (modoEl) {
    modoEl.addEventListener('change', function (e) { setMode(e.target.value); });
    modoEl.addEventListener('ct-change', function (e) { setMode((e.detail && e.detail.value) || modoEl.value); });
  }
  ['s-bruto', 's-dep', 's-outros', 'd-sal', 'd-meses', 'd-dep'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
    el.addEventListener('ct-change', calc);
  });
  $('btn-ex').addEventListener('click', loadExample);
  $('btn-limpar').addEventListener('click', clearFields);

  setTimeout(loadExample, 0);
})();
