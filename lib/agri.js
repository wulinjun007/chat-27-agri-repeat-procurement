/* 农业重复采购筛选引擎（原创，MIT）。浏览器与 Node 通用，无网络调用。金额单位万元。 */
(function (root) {
  var REP = /[（(]\s*([二三四五六七八九十])\s*次\s*[)）]|第\s*([二三四五六七八九十])\s*批/;
  var CN = { '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
  // 名称里的重复信号：（二次）（三次）= 重新招标，第二批 = 分批采购
  function repeatSignal(name) {
    var m = REP.exec(name || ''); if (!m) return null;
    return m[1] ? { kind: '重新招标', n: CN[m[1]] } : { kind: '分批采购', n: CN[m[2]] };
  }
  function money(r) { return r.deal != null ? r.deal : r.budget != null ? r.budget : r.amount != null ? r.amount : null; }
  function filter(records, f) {
    f = f || {}; var q = String(f.q || '').trim().split(/\s+/).filter(Boolean);
    return records.filter(function (r) {
      var t = [r.name, r.prov, r.buyer, r.crop, r.items, r.delivery].join(' ');
      return (!f.cats || !f.cats.length || f.cats.indexOf(r.cat) > -1) && (!f.provs || !f.provs.length || f.provs.indexOf(r.prov) > -1) && (!f.repeatOnly || !!repeatSignal(r.name)) && (!f.minAmt || (money(r) || 0) >= f.minAmt) && q.every(function (w) { return t.indexOf(w) > -1; });
    });
  }
  function summary(list) {
    var by = {}; list.forEach(function (r) { var b = by[r.cat] || (by[r.cat] = { n: 0, sum: 0, withAmt: 0, repeat: 0 }); b.n++; var m = money(r); if (m != null) { b.sum = Math.round((b.sum + m) * 100) / 100; b.withAmt++; } if (repeatSignal(r.name)) b.repeat++; });
    return by;
  }
  // 节约率 = (预算 - 成交) / 预算
  function saving(r) { return r.budget && r.deal != null ? Math.round((r.budget - r.deal) / r.budget * 1000) / 10 : null; }
  // 金额 ↔ 亩次：金额（万元）÷ 每亩单价（元）
  function muFromAmount(wan, price) { return price > 0 ? Math.round(wan * 10000 / price) : null; }
  function amountFromMu(mu, price, times) { return Math.round(mu * price * (times || 1)) / 10000; }
  // 机会打分：重复性、金额量级、进入门槛（门槛越低越好），权重由用户给；全部为推断
  function rankScenes(scenes, w, recs) {
    w = w || { rep: 0.5, size: 0.3, ease: 0.2 };
    var EASE = { mach: 1, drone: 3, info: 1, flow: 2 }; // 推断：飞防服务轻资产，平台类需资质与长期运维
    var sums = summary(recs || []);
    var maxAvg = 0; var avg = {}; scenes.forEach(function (s) { var b = sums[s.cat]; avg[s.cat] = b && b.withAmt ? b.sum / b.withAmt : 0; maxAvg = Math.max(maxAvg, avg[s.cat]); });
    return scenes.map(function (s) {
      var size = maxAvg ? avg[s.cat] / maxAvg : 0;
      var score = w.rep * s.rep / 3 + w.size * size + w.ease * EASE[s.cat] / 3;
      return { cat: s.cat, score: Math.round(score * 100), rep: s.rep, size: Math.round(size * 100) / 100, ease: EASE[s.cat], avg: Math.round(avg[s.cat] * 100) / 100 };
    }).sort(function (a, b) { return b.score - a.score; });
  }
  // 农时：某月哪些场景处于采购窗口（月份为推断）
  function monthScenes(scenes, m) { return scenes.filter(function (s) { return s.months.indexOf(m) > -1; }).map(function (s) { return s.cat; }); }
  // 复算对话里的数字
  function recheck(M) {
    return [
      { k: '无人机去年保有量（万架）', v: Math.round(M.drones / (1 + M.droneGrowth / 100) * 100) / 100, how: M.drones + ' ÷ (1 + ' + M.droneGrowth + '%)' },
      { k: '每架无人机年作业（亩）', v: Math.round(M.droneArea * 1e8 / (M.drones * 1e4)), how: M.droneArea + ' 亿亩 ÷ ' + M.drones + ' 万架' },
      { k: '农机服务每亩次收入（元）', v: Math.round(M.serviceIncome / M.serviceArea * 100) / 100, how: M.serviceIncome + ' 亿元 ÷ ' + M.serviceArea + ' 亿亩次' },
      { k: '陕州区 75 万元飞防约合（万亩次）', v: (Math.round(75 * 1e4 / M.sprayPrice[1] / 100) / 100) + '–' + (Math.round(75 * 1e4 / M.sprayPrice[0] / 100) / 100), how: '75 万元 ÷ 每亩 ' + M.sprayPrice[0] + '–' + M.sprayPrice[1] + ' 元，单价高对应亩次少（假设金额全部是飞防费，推断）' }
    ];
  }
  function toCSV(list, CAT) {
    var e = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
    return ['编号,类型,项目,地区,采购主体,作物,预算(万元),成交(万元),金额(未注明),金额说明,品目,交付方式,重复信号,来源'].concat(list.map(function (r) { var s = repeatSignal(r.name); return [r.id, CAT[r.cat].zh, r.name, r.prov, r.buyer, r.crop, r.budget, r.deal, r.amount, r.amt, r.items, r.delivery, s ? s.kind + '·第' + s.n + '次' : '', r.src].map(e).join(','); })).join('\n');
  }
  var api = { repeatSignal: repeatSignal, money: money, filter: filter, summary: summary, saving: saving, muFromAmount: muFromAmount, amountFromMu: amountFromMu, rankScenes: rankScenes, monthScenes: monthScenes, recheck: recheck, toCSV: toCSV };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Agri = api;
})(typeof self !== 'undefined' ? self : this);
