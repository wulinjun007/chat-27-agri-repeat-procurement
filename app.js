(function () {
  'use strict';
  var A = window.Agri, $ = function (id) { return document.getElementById(id); };
  var AMTS = [0, 50, 100, 500, 1000];
  var st = { q: '', cats: [], provs: [], repeatOnly: false, minAmt: 0 };
  var shown = RECORDS, selMonth = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wan(v) { return v >= 10000 ? (Math.round(v / 100) / 100) + ' 亿元' : (Math.round(v * 100) / 100) + ' 万元'; }
  var provs = Object.keys(RECORDS.reduce(function (o, r) { o[r.prov] = 1; return o; }, {})).sort(function (a, b) { return a.localeCompare(b, 'zh'); });

  function renderChips() {
    var base = A.filter(RECORDS, { q: st.q, provs: st.provs, repeatOnly: st.repeatOnly, minAmt: st.minAmt });
    $('cats').innerHTML = Object.keys(CAT).map(function (k) {
      var n = base.filter(function (r) { return r.cat === k; }).length, total = RECORDS.filter(function (r) { return r.cat === k; }).length;
      return '<button type="button" data-cat="' + k + '" aria-pressed="' + (st.cats.indexOf(k) > -1) + '"' + (total ? '' : ' disabled title="对话没有给出这一类的具体样本"') + '><i style="background:' + CAT[k].color + '"></i>' + esc(CAT[k].zh) + ' <span class="n">' + (total ? n : '无样本') + '</span></button>';
    }).join('');
    var pb = A.filter(RECORDS, { q: st.q, cats: st.cats, repeatOnly: st.repeatOnly, minAmt: st.minAmt });
    $('provs').innerHTML = provs.map(function (p) { var n = pb.filter(function (r) { return r.prov === p; }).length; return '<button type="button" data-prov="' + esc(p) + '" aria-pressed="' + (st.provs.indexOf(p) > -1) + '">' + esc(p) + ' <span class="n">' + n + '</span></button>'; }).join('');
  }
  function amtLine(r) {
    if (r.deal != null) return wan(r.deal) + '<small>成交</small>' + (r.budget != null ? '<small>预算 ' + wan(r.budget) + '</small>' : '');
    if (r.budget != null) return wan(r.budget) + '<small>预算</small>';
    if (r.amount != null) return wan(r.amount) + '<small title="' + esc(r.amt) + '">' + (/未说明/.test(r.amt) ? '口径未说明' : esc(r.amt)) + '</small>';
    return '<small>' + esc(r.amt) + '</small>';
  }
  function renderList() {
    shown = A.filter(RECORDS, st);
    var s = A.summary(shown), rep = shown.filter(function (r) { return A.repeatSignal(r.name); }).length;
    $('sum').innerHTML = '找到 <b>' + shown.length + '</b> 条（共 ' + RECORDS.length + '），其中 <b>' + rep + '</b> 条名称带重复信号。' + Object.keys(s).map(function (k) { return CAT[k].zh + ' ' + wan(s[k].sum) + '（' + s[k].withAmt + ' 条有金额）'; }).join('；') + (shown.length ? '。金额口径混合：有成交用成交，没有就用预算或对话里的金额。' : '');
    if (!shown.length) { $('list').innerHTML = '<li class="empty">没有同时满足这些条件的样本。减少条件，或点“清空”。</li>'; return; }
    $('list').innerHTML = shown.map(function (r) {
      var sig = A.repeatSignal(r.name), sv = A.saving(r);
      return '<li class="tile" style="--c:' + CAT[r.cat].color + '"><span class="id">' + r.id + ' · ' + esc(r.prov) + ' · ' + esc(r.buyer) + '</span><h3>' + esc(r.name) + '</h3><p class="meta">' + (r.crop && r.crop !== '—' ? esc(r.crop) + ' · ' : '') + esc(r.items) + '</p><p class="meta">交付：' + esc(r.delivery) + '</p><p class="amt">' + amtLine(r) + '</p>' +
        (sig ? '<span class="rep">' + sig.kind + ' · 第 ' + sig.n + ' 次</span>' : '') + (sv != null ? '<span class="save">比预算低 ' + sv + '%</span>' : '') + '<span class="unv">来源：用户 Grok 对话，未独立核验</span></li>';
    }).join('');
  }
  function all() { renderChips(); renderList(); }
  $('q').addEventListener('input', function () { st.q = this.value; all(); });
  function toggle(arr, v) { var i = arr.indexOf(v); if (i > -1) arr.splice(i, 1); else arr.push(v); }
  $('cats').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b || b.disabled) return; toggle(st.cats, b.dataset.cat); all(); var n = document.querySelector('[data-cat="' + b.dataset.cat + '"]'); if (n) n.focus(); });
  $('provs').addEventListener('click', function (e) { var b = e.target.closest('[data-prov]'); if (!b) return; toggle(st.provs, b.dataset.prov); all(); var n = document.querySelector('[data-prov="' + b.dataset.prov + '"]'); if (n) n.focus(); });
  $('repeatOnly').onchange = function () { st.repeatOnly = this.checked; all(); };
  $('minAmt').oninput = function () { st.minAmt = AMTS[+this.value]; $('minOut').textContent = st.minAmt ? '≥ ' + st.minAmt + ' 万元' : '不限'; all(); };
  $('reset').onclick = function () { st = { q: '', cats: [], provs: [], repeatOnly: false, minAmt: 0 }; $('q').value = ''; $('repeatOnly').checked = false; $('minAmt').value = 0; $('minOut').textContent = '不限'; all(); };
  $('csv').onclick = function () {
    var txt = A.toCSV(shown, CAT); window.__lastCSV = txt;
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/csv;charset=utf-8' })); a.download = '农业采购样本-' + shown.length + '条.csv'; document.body.appendChild(a); a.click(); a.remove();
  };

  // 农时日历
  var nowM = new Date().getMonth() + 1;
  function renderCal() {
    var h = '<div></div>' + [1,2,3,4,5,6,7,8,9,10,11,12].map(function (m) { return '<div class="h' + (m === nowM ? ' now' : '') + '">' + m + '月</div>'; }).join('');
    SCENES.forEach(function (s) {
      h += '<div class="r"><span class="sq" style="background:' + CAT[s.cat].color + ';width:10px;height:10px"></span>' + esc(CAT[s.cat].zh) + '</div>';
      for (var m = 1; m <= 12; m++) { var on = s.months.indexOf(m) > -1; h += '<button type="button" class="c' + (on ? ' on' : '') + (selMonth === m ? ' sel' : '') + '" style="--c:' + CAT[s.cat].color + '" data-m="' + m + '" aria-label="' + m + '月 ' + CAT[s.cat].zh + (on ? ' 采购窗口' : '') + '"></button>'; }
    });
    $('calGrid').innerHTML = h;
    var m = selMonth || nowM, cs = A.monthScenes(SCENES, m);
    $('calNote').textContent = (selMonth ? m + ' 月' : '现在是 ' + m + ' 月') + '：' + (cs.length ? cs.map(function (c) { var sc = SCENES.find(function (s) { return s.cat === c; }); return CAT[c].zh + '（' + sc.season + '）'; }).join('、') + ' 处在采购窗口，可以开始盯公告。' : '没有明显的农时窗口；信息化与流通类项目没有固定农时，多跟着预算下达走（推断）。') + ' 点格子换月份。';
  }
  $('calGrid').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; selMonth = +b.dataset.m; renderCal(); var n = document.querySelector('#calGrid [data-m="' + selMonth + '"]'); if (n) n.focus(); });

  // 飞防测算
  function spray() {
    var mu = +$('mu').value, t = +$('times').value, p = +$('price').value; $('priceOut').textContent = p;
    if (!(mu > 0) || !(t > 0)) { $('amtOut').textContent = '—'; $('amtNote').textContent = '面积和次数要大于 0。'; } else {
      var v = A.amountFromMu(mu, p, t); $('amtOut').textContent = wan(v);
      $('amtNote').textContent = '= ' + mu.toLocaleString('zh-CN') + ' 亩 × ' + t + ' 次 × ' + p + ' 元。按 15–25 元算在 ' + wan(A.amountFromMu(mu, 15, t)) + ' 到 ' + wan(A.amountFromMu(mu, 25, t)) + ' 之间。';
    }
    var w = +$('wan').value;
    if (!(w > 0)) { $('muOut').textContent = '—'; } else { var a = A.muFromAmount(w, 25), b = A.muFromAmount(w, 15); $('muOut').textContent = (a / 10000).toFixed(1) + '–' + (b / 10000).toFixed(1) + ' 万亩次'; }
    $('peers').innerHTML = RECORDS.filter(function (r) { return r.cat === 'drone' && r.amount != null; }).map(function (r) { return '<div><span>' + esc(r.name) + '</span><span>' + r.amount + ' 万元 ≈ ' + (A.muFromAmount(r.amount, 25) / 10000).toFixed(1) + '–' + (A.muFromAmount(r.amount, 15) / 10000).toFixed(1) + ' 万亩次</span></div>'; }).join('');
  }
  ['mu', 'times', 'price', 'wan'].forEach(function (id) { $(id).addEventListener('input', spray); });

  // 机会排序
  function rank() {
    var w = { rep: +$('wRep').value, size: +$('wSize').value, ease: +$('wEase').value }; $('wRepOut').textContent = w.rep; $('wSizeOut').textContent = w.size; $('wEaseOut').textContent = w.ease;
    var tot = w.rep + w.size + w.ease;
    if (!tot) { $('rankList').innerHTML = '<li>三个权重都是 0，没法排序。</li>'; return; }
    var r = A.rankScenes(SCENES, { rep: w.rep / tot, size: w.size / tot, ease: w.ease / tot }, RECORDS);
    $('rankList').innerHTML = r.map(function (x) { var s = SCENES.find(function (s) { return s.cat === x.cat; }); return '<li><b>' + esc(CAT[x.cat].zh) + '</b> <output>' + x.score + '</output><div class="bar"><i style="width:' + x.score + '%;background:' + CAT[x.cat].color + '"></i></div><span class="note">重复性：' + s.repeat + (x.avg ? ' · ' + RECORDS.filter(function (q) { return q.cat === x.cat && (q.deal != null || q.budget != null || q.amount != null); }).length + ' 条有金额的样本平均 ' + wan(x.avg) + '（预算、成交混在一起）' : ' · 无样本，分数只来自对话判断和我的估计') + '</span></li>'; }).join('');
  }
  $('wForm').addEventListener('input', rank);

  // 复算
  $('recheck').innerHTML = '<tr><th>项目</th><th>复算结果</th><th>算法</th></tr>' + A.recheck(MACRO).map(function (x) { return '<tr><td>' + esc(x.k) + '</td><td class="v">' + x.v + '</td><td>' + esc(x.how) + '</td></tr>'; }).join('') +
    '<tr><td>宁县植保装备（二次）比预算低</td><td class="v">' + A.saving(RECORDS.find(function (r) { return r.id === 'D01'; })) + '%</td><td>(500 − 484) ÷ 500</td></tr>' +
    '<tr><td>4 个农机成交样本合计（万元）</td><td class="v">' + (Math.round(RECORDS.filter(function (r) { return r.cat === 'mach' && r.deal != null; }).reduce(function (s, r) { return s + r.deal; }, 0) * 100) / 100) + '</td><td>80.84 + 847.59 + 186.3 + 1082</td></tr>';

  all(); renderCal(); spray(); rank();
})();
