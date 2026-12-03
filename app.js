// Interface: leitura dos campos, resultado, cópia para a área de transferência e histórico.
// Depende das funções de core.js.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'ecosped-v1-historico';
  var last = null, lastInputs = null, toastTimer = null;

  function loadHist() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function saveHist(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }

  function toast(text) {
    var t = $('toast'); t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2200);
  }

  function copy(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      toast(ok ? okMsg : 'Não consegui copiar. Selecione o texto e copie manualmente.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else { fallback(); }
  }

  function clearInvalid() {
    ['gerado', 'contab', 'v1atual'].forEach(function (f) { $('w-' + f).classList.remove('invalid'); });
  }

  function render() {
    var g = $('gerado').value, d = $('contab').value, c = $('v1atual').value;
    var msg = $('msg'), out = $('out'), status = $('status');
    clearInvalid(); last = null;
    if (!g.trim() || !d.trim()) {
      msg.textContent = 'Informe os dois valores para calcular.'; msg.className = 'msg'; msg.hidden = false;
      out.hidden = true; status.hidden = true; return;
    }
    var r = compute(g, d, c);
    if (!r.ok) {
      msg.textContent = r.error; msg.className = 'msg error'; msg.hidden = false;
      $('w-' + r.field).classList.add('invalid');
      out.hidden = true; status.hidden = true; return;
    }
    last = r; lastInputs = { g: g, d: d, c: c, l: $('rotulo').value.trim() };
    msg.hidden = true; out.hidden = false;
    $('v1line').textContent = 'V1=' + r.v1;
    $('iniBlock').textContent = '[EMPRESA]\nV1=' + r.v1 + '\nVQ=1';
    $('ck-gen').textContent = 'R$ ' + fmtCents(r.genCents);
    $('ck-res').textContent = 'R$ ' + fmtCents(r.resultCents);
    $('ck-tgt').textContent = 'R$ ' + fmtCents(r.targetCents);
    var absDiff = r.diffCents < 0n ? -r.diffCents : r.diffCents;
    var good = absDiff <= 1n;
    var dd = $('ck-diff'); dd.textContent = 'R$ ' + fmtCents(r.diffCents);
    dd.className = good ? 'diff-ok' : 'diff-warn';
    status.hidden = false; status.className = 'pill ' + (good ? 'ok' : 'warn');
    status.textContent = good ? 'Confere' : 'Diferença';

    var note = $('note'); note.className = 'note';
    var pct = (r.ratio * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
    if (r.v1 === '1') {
      note.textContent = 'V1 igual a 1: o inventário gerado já está no valor da contabilidade.';
    } else if (r.ratio > 1) {
      note.textContent = 'Este V1 é maior que 1 e aumenta o inventário. Confira se os dois valores estão na ordem certa.';
      note.className = 'note warn';
    } else {
      note.textContent = 'Este V1 equivale a ' + pct + '% do inventário gerado com V1=1.';
    }
  }

  function renderHist() {
    var list = loadHist(), ul = $('histList');
    ul.textContent = '';
    list.forEach(function (it, i) {
      var li = document.createElement('li'); li.className = 'hist-item';
      var main = document.createElement('div'); main.className = 'hist-main';
      var st = document.createElement('strong'); st.textContent = it.l || 'Sem identificação';
      var h1 = document.createElement('span'); h1.className = 'hint';
      h1.textContent = it.date + ' · gerado ' + it.g + ' · contabilidade ' + it.d;
      var h2 = document.createElement('span'); h2.className = 'hint'; h2.textContent = 'V1=' + it.v1;
      main.append(st, h1, h2);
      var btns = document.createElement('div'); btns.className = 'hist-btns';
      var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'secondary';
      b1.dataset.act = 'load'; b1.dataset.i = i; b1.textContent = 'Carregar';
      var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'secondary';
      b2.dataset.act = 'del'; b2.dataset.i = i; b2.textContent = 'Excluir';
      btns.append(b1, b2);
      li.append(main, btns); ul.appendChild(li);
    });
    $('histEmpty').hidden = list.length > 0;
    $('clearHist').hidden = list.length === 0;
  }

  ['gerado', 'contab', 'v1atual', 'rotulo'].forEach(function (id) { $(id).addEventListener('input', render); });
  $('copyVal').addEventListener('click', function () { if (last) copy(last.v1, 'Valor de V1 copiado'); });
  $('copyBlock').addEventListener('click', function () { if (last) copy('[EMPRESA]\nV1=' + last.v1 + '\nVQ=1', 'Bloco copiado'); });
  $('saveHist').addEventListener('click', function () {
    if (!last) return;
    var list = loadHist();
    list.unshift({ l: lastInputs.l, g: lastInputs.g, d: lastInputs.d, c: lastInputs.c, v1: last.v1, date: new Date().toLocaleDateString('pt-BR') });
    saveHist(list.slice(0, 10)); renderHist(); toast('Salvo no histórico');
  });
  $('clearHist').addEventListener('click', function () { saveHist([]); renderHist(); });
  $('histList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var list = loadHist(), i = Number(b.dataset.i), it = list[i]; if (!it) return;
    if (b.dataset.act === 'del') { list.splice(i, 1); saveHist(list); renderHist(); }
    else { $('gerado').value = it.g; $('contab').value = it.d; $('v1atual').value = it.c || ''; $('rotulo').value = it.l || ''; render(); window.scrollTo({ top: 0 }); }
  });

  render(); renderHist();
})();
