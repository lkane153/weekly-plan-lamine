/* Healthspan v1: single-page app, all data stays in localStorage on the device. */
(function () {
  'use strict';
  var KEY = 'healthspanplus.v1';
  var PUSH_URL = 'https://ocrtarxyvghbdvzvpsxh.supabase.co/functions/v1/healthspan-push';
  var VAPID = 'BGkGhh0SK8oCl5rYUgBBNiQz8nrS1zlIwzu8L_CKqLvy9mn9RaPA5RQg5lIcT1Z1TVw8AKsJ8H7_SbG98Qmj4IQ';
  var W = window;

  // ---------- state ----------
  function blank() {
    var fr = (navigator.language || '').toLowerCase().indexOf('fr') === 0;
    return { v: 1, lang: fr ? 'fr' : 'en', setup: null, days: {}, checks: [], heart: { on: false, stage: 0, stageStart: null }, hs: {} };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) {}
    return blank();
  }
  var S = load();
  if (S.setup && !S.wlog) { S.wlog = [{ date: today0(), weight: +S.setup.weight || null, waist: +S.setup.waist || null }]; }
  function today0() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var UI = { tab: 'today', sub: null, introStep: 0, draft: null, sheet: null, fd: null, fdEdit: false, why: 2, bc: null, log: null, timer: null, toast: '' };

  // ---------- helpers ----------
  function L() { return S.lang; }
  function t(k, vars) {
    var s = (W.T[L()] && W.T[L()][k]); if (s == null) s = W.T.en[k]; if (s == null) return k; if (typeof s !== 'string') return s;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ds(d); }
  function today() { return ds(new Date()); }
  function monday(s) { var d = parse(s); var wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return ds(d); }
  function weekday(s) { return (parse(s).getDay() + 6) % 7; }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function fmtDate(s) { var d = parse(s); return d.toLocaleDateString(L() === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short' }); }
  function longDate(s) { var d = parse(s); return d.toLocaleDateString(L() === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function ex(id) { for (var i = 0; i < W.EX.length; i++) if (W.EX[i].id === id) return W.EX[i]; return W.EX[0]; }
  function exL(id) { return ex(id)[L()]; }
  function diet() { return (S.setup && S.setup.diet) || {}; }
  function allowed(item) {
    var d = diet();
    if (item.excl && item.excl.some(function (x) { return d[x]; })) return false;
    if (item.only && !item.only.some(function (x) { return d[x]; })) return false;
    return true;
  }
  function su() { return S.setup || {}; }
  function wlog() { if (!S.wlog) S.wlog = []; return S.wlog; }
  function logBody(weight, waist, bf) {
    var d = today(), L2 = wlog(), last = L2[L2.length - 1];
    var e = { date: d, weight: +weight || null, waist: +waist || null, bf: +bf || null };
    if (!e.weight && !e.waist && !e.bf) return;
    if (last && last.date === d) L2[L2.length - 1] = { date: d, weight: e.weight || last.weight, waist: e.waist || last.waist, bf: e.bf || last.bf || null };
    else if (!last || last.weight !== e.weight || last.waist !== e.waist || e.bf) L2.push(e);
  }
  function latestLog(key) { var L2 = wlog(); for (var i = L2.length - 1; i >= 0; i--) if (L2[i][key]) return L2[i][key]; return null; }
  function curWeight() { return latestLog('weight') || +su().weight || 70; }
  function curWaist() { return latestLog('waist') || (+su().waist || null); }
  function bmiThr(lower) { return lower ? [18.5, 23, 27.5] : [18.5, 25, 30]; }
  function calcNums(height, weight, waist, lower) {
    var h = +height ? height / 100 : null, w = +weight || null, r = {};
    if (h && w) { r.bmi = w / (h * h); var th = bmiThr(lower); r.bmiBand = r.bmi < th[0] ? 'bmiUnder' : r.bmi < th[1] ? 'bmiHealthy' : r.bmi < th[2] ? 'bmiOver' : 'bmiObese'; r.lo = Math.round(18.5 * h * h); r.hi = Math.round((th[1] - 0.1) * h * h); r.loB = 18.5; r.hiB = (th[1] - 0.1).toFixed(1); r.cap = 30 * h * h; }
    if (h && +waist) { r.whtr = waist / height; r.whtrBand = r.whtr < 0.4 ? 'whtrLow' : r.whtr < 0.5 ? 'whtrHealthy' : r.whtr < 0.6 ? 'whtrInc' : 'whtrHigh'; }
    r.basis = w ? (r.cap && w > r.cap ? Math.round(r.cap) : Math.round(w)) : 70; r.capped = !!(r.cap && w > r.cap);
    r.doc = !!((r.whtr && r.whtr >= 0.6) || (r.bmi && (r.bmi >= bmiThr(lower)[2] || r.bmi < 18.5)));
    return r;
  }
  function nums() { return calcNums(su().height, curWeight(), curWaist(), su().lowerBmi); }
  function focus() { var n = nums(), g = su().goal; if (g === 'gain' || (n.bmi && n.bmi < 18.5)) return 'gain'; if (g === 'lose' || (n.whtr && n.whtr >= 0.5) || (n.bmi && n.bmi >= bmiThr(su().lowerBmi)[1])) return 'lose'; return null; }
  function grainsTarget() { return su().sex === 'f' ? '75 g' : su().sex === 'm' ? '90 g' : '75–90 g'; }
  function chairBelow(n) { var a = +su().age, s = su().sex; if (!a || a < 60 || !s) return null; var row = null; W.CHAIR_NORMS.forEach(function (x) { if (a >= x[0]) row = x; }); if (!row) return null; var thr = s === 'm' ? row[1] : row[2]; return { below: n < thr, thr: thr - 1 }; }
  function isStandalone() { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  function dec(s) { return L() === 'fr' ? String(s).replace('.', ',') : String(s); }
  function numbersCard(n) {
    var h = '<div class="numbers"><div class="lab">' + esc(t('numbersTitle')) + '</div>';
    if (n.bmi) h += '<div class="small"><strong>' + esc(t('bmiLine', { v: dec(n.bmi.toFixed(1)), band: t(n.bmiBand) })) + '</strong></div>';
    h += n.whtr ? '<div class="small"><strong>' + esc(t('whtrLine', { v: dec(n.whtr.toFixed(2)), band: t(n.whtrBand) })) + '</strong></div>' : '<div class="small muted">' + esc(t('noWaist')) + '</div>';
    if (n.lo) h += '<div class="small">' + esc(t('healthyRange', { a: n.lo, b: n.hi, lo: n.loB, hi: n.hiB })) + '</div>';
    var sx0 = UI.draft && (UI.sub === 'editSetup' || !S.setup) ? UI.draft : null, TG0 = targets(sx0); if (TG0) h += '<div class="small accent strong">' + esc(t('energyLine', { k: TG0.k, g: t('goal_' + TG0.goal) })) + '</div>';
    h += '<div class="small accent strong">' + esc(t('proteinTarget', { g: TG0 ? TG0.p : Math.round(n.basis * 1.2) }).replace('1.2', dec(TG0 ? TG0.pf : 1.2)).replace('1,2', dec(TG0 ? TG0.pf : 1.2))) + '</div><div class="tiny muted">' + esc(t('protBasis', { w: n.basis, cap: n.capped ? t('protCap') : '' })) + '</div>';
    return h + '<div class="tiny muted">' + esc(t('numbersSrc')) + ' ' + esc(t('energyLineSrc')) + '</div></div>';
  }
  function focusCard() {
    var f = focus(); if (!f) return '';
    var items = t(f === 'lose' ? 'focusLoseItems' : 'focusGainItems');
    return '<section class="card focus"><div class="strong">' + esc(t(f === 'lose' ? 'focusLose' : 'focusGain')) + '</div><ul class="small">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      (nums().doc ? '<p class="small warn strong">' + esc(t('focusDoc')) + '</p>' : '') + (f === 'lose' ? '<p class="tiny muted">' + esc(t('focusNote')) + '</p>' : '') + '</section>';
  }
  function installCard() {
    if (isStandalone() || S.installDismissed) return '';
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    return '<section class="card install"><div class="row"><div class="strong">' + esc(t('installTitle2')) + '</div><button class="link small" data-a="dismissInstall">' + esc(t('later')) + '</button></div>' +
      '<p class="small">' + esc(t('installWhy')) + '</p>' +
      (UI.installEvt ? '<button class="primary" data-a="install">' + esc(t('installBtn')) + '</button>' : '<p class="small strong">' + esc(ios ? t('installIos') : t('installAndroid')) + '</p>') + '</section>';
  }
  function day(s) { if (!S.days[s]) S.days[s] = { b: [null, null, null], food: null }; return S.days[s]; }
  function peekDay(s) { return S.days[s] || null; }

  // ---------- food score (approximation of AHEI-2010's 11 components, scaled to 100) ----------
  function foodScore(f) { return foodParts(f).reduce(function (s, x) { return s + x[1]; }, 0); }
  function foodParts(f) { return f.c ? catParts(f) : f.items ? newParts(f) : legacyParts(f); }
  function legacyParts(f) {
    var p = f.prot || {}, b = f.bad || {}, meat = p.meat || 0;
    return [
      ['fv', [0, 6, 12, 20][f.fv == null ? 0 : f.fv], 20],
      ['grains', [0, 5, 10][f.grains == null ? 0 : f.grains], 10],
      ['legumes', ((p.beans || 0) + (p.nuts || 0)) > 0 ? 10 : 0, 10],
      ['omega3', ((p.fish || 0) > 0 || f.o3) ? 10 : 0, 10],
      ['fat', [10, 3, 0][f.fat == null ? 1 : f.fat], 10],
      ['drinks', b.sugar ? 0 : 10, 10],
      ['meat', b.proc ? 0 : (meat >= 2 ? 0 : meat === 1 ? 5 : 10), 10],
      ['upf', (b.upf || b.proc) ? 0 : 10, 10],
      ['alc', b.alc ? 5 : 10, 10]
    ];
  }
  function viewBreakdown(f) {
    var parts = foodParts(f), miss = parts.filter(function (x) { return x[1] < x[2]; }), P = W.SCORE_PARTS[L()];
    var h = '<div class="breakdown"><p class="small">' + esc(t('scoreExplain')) + '</p>';
    h += parts.map(function (x) { return '<div class="trow small"><span>' + esc(P[x[0]][0]) + '</span><span class="strong ' + (x[1] < x[2] ? 'warn' : 'accent') + '">' + x[1] + ' / ' + x[2] + '</span></div>'; }).join('');
    h += miss.length ? '<div class="strong small">' + esc(t('scoreMissing')) + '</div><ul class="small">' + miss.map(function (x) { return '<li>' + esc(P[x[0]][1]) + '</li>'; }).join('') + '</ul>' : '<p class="small accent strong">' + esc(t('scoreAllMet')) + '</p>';
    return h + '</div>';
  }
  function protTotal(f) { if (f.c) return Math.round(sumCats(f).p); if (f.items) return Math.round(sumItems(f).p); var p = f.prot || {}; return W.PROT.reduce(function (s, x) { return s + (p[x.id] || 0) * x.g; }, 0); }

  // ---------- heart program ----------
  function stageObj() { return W.STAGES[S.heart.stage || 0]; }
  function weekPlan(stage) { return W.STAGES[stage].week; }
  function weekTarget(stage) { return weekPlan(stage).reduce(function (s, d) { return s + d.reduce(function (a, x) { return a + x[1]; }, 0); }, 0); }
  function sessionsFor(dateStr) { return weekPlan(S.heart.stage || 0)[weekday(dateStr)]; }
  function hsDay(s) { if (!S.hs[s]) S.hs[s] = {}; return S.hs[s]; }
  function weekStats(mon, stage) {
    var planned = 0, done = 0, minDone = 0;
    for (var i = 0; i < 7; i++) {
      var dstr = addDays(mon, i), plan = weekPlan(stage)[i], logged = S.hs[dstr] || {};
      plan.forEach(function (x, j) { planned++; var r = logged[x[0] + j]; if (r) { done++; minDone += (+r.min || x[1]); } });
    }
    return { planned: planned, done: done, min: minDone, ratio: planned ? done / planned : 1 };
  }
  function maybeAdvance() {
    if (!S.heart.on || !S.heart.stageStart) return;
    var st = S.heart.stage || 0; if (st >= 3) return;
    var thisMon = monday(today());
    var weeks = Math.floor(daysBetween(S.heart.stageStart, thisMon) / 7);
    if (weeks < W.STAGES[st].minWeeks) return;
    var w1 = weekStats(addDays(thisMon, -7), st), w2 = weekStats(addDays(thisMon, -14), st);
    if (w1.ratio >= 0.8 && w2.ratio >= 0.8) { S.heart.stage = st + 1; S.heart.stageStart = thisMon; save(); }
  }

  // ---------- small view helpers ----------
  function opt(label, on, rec, action, data) {
    var cls = 'opt' + (on ? ' on' : '') + (rec && !on ? ' rec' : '');
    return '<button class="' + cls + '" aria-pressed="' + on + '" data-a="' + action + '" ' + data + '>' + esc(label) + '</button>';
  }
  function backLink(to, label) {
    return '<button class="back" data-a="go" data-to="' + to + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + esc(label) + '</button>';
  }
  function nav() {
    var tabs = [['today', t('tabToday')], ['food', t('tabFood')], ['why', t('tabWhy')], ['progress', t('tabProgress')], ['me', t('tabMe')]];
    return '<nav class="tabs" aria-label="Main">' + tabs.map(function (x) {
      var on = !UI.sub && UI.tab === x[0];
      return '<button class="tab' + (on ? ' on' : '') + '" data-a="tab" data-to="' + x[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(x[1]) + '</button>';
    }).join('') + '</nav>';
  }
  function lineChart(pts, target, bandLo, bandHi, fitBand) {
    if (!pts.length) return '<div class="muted small">' + esc(t('noData')) + '</div>';
    var vals = pts.map(function (p) { return p[1]; }).concat(target ? [target] : []).concat(fitBand ? [bandLo, bandHi] : []);
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), pad = (mx - mn) * 0.15 || mx * 0.03 || 1; mn -= pad; mx += pad;
    var Wd = 320, Ht = 110, X = function (i) { return pts.length === 1 ? Wd / 2 : 16 + i * (Wd - 32) / (pts.length - 1); }, Y = function (v) { return 10 + (Ht - 30) * (1 - (v - mn) / (mx - mn)); };
    var s = '<svg class="chart" viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img" aria-label="chart">';
    if (bandLo != null && bandHi != null) { var y1 = Y(Math.min(Math.max(bandHi, mn), mx)), y2 = Y(Math.max(Math.min(bandLo, mx), mn)); if (y2 > y1) s += '<rect x="0" y="' + y1 + '" width="' + Wd + '" height="' + (y2 - y1) + '" fill="#E3EFE9"/>'; }
    if (target) s += '<line x1="0" x2="' + Wd + '" y1="' + Y(target) + '" y2="' + Y(target) + '" stroke="#A44E12" stroke-dasharray="5 4" stroke-width="1.5"/><text x="' + (Wd - 4) + '" y="' + (Y(target) - 4) + '" text-anchor="end" font-size="10" fill="#A44E12">' + target + '</text>';
    s += '<polyline fill="none" stroke="#1F6B4F" stroke-width="2.5" points="' + pts.map(function (p, i) { return X(i) + ',' + Y(p[1]); }).join(' ') + '"/>';
    pts.forEach(function (p, i) { s += '<circle cx="' + X(i) + '" cy="' + Y(p[1]) + '" r="4" fill="#1F6B4F"/><text x="' + X(i) + '" y="' + (Y(p[1]) - 8) + '" text-anchor="middle" font-size="10" fill="#16181D">' + p[1] + '</text><text x="' + X(i) + '" y="' + (Ht - 4) + '" text-anchor="middle" font-size="9" fill="#5B5F66">' + esc(p[0]) + '</text>'; });
    return s + '</svg>';
  }
  function bars(vals, max, goodAt, labels) {
    if (!vals.some(function (v) { return v != null; })) return '<div class="muted small">' + esc(t('noData')) + '</div>';
    return '<div class="bars">' + vals.map(function (v, i) {
      var h = v == null ? 0 : Math.max(3, Math.round(64 * Math.min(v, max) / max));
      var c = i === vals.length - 1 ? 'cur' : (v != null && v >= goodAt ? 'good' : 'low');
      return '<div class="barcol"><div class="bv">' + (v == null ? '' : Math.round(v)) + '</div><div class="bar ' + c + '" style="height:' + h + 'px"></div><div class="bl">' + esc(labels[i]) + '</div></div>';
    }).join('') + '</div>';
  }
  function stepper(action, key, value, label) {
    return '<div class="stepper"><button class="round" aria-label="−" data-a="' + action + '" data-k="' + key + '" data-d="-1">−</button>' +
      '<div class="sv"><input class="bignum" type="number" inputmode="numeric" min="0" value="' + (value == null ? '' : esc(value)) + '" placeholder="–" data-in="num" data-ctx="' + action + '" data-k="' + key + '" aria-label="' + esc(label || key) + '">' + (label ? '<div class="small muted">' + esc(label) + '</div>' : '') + '</div>' +
      '<button class="round" aria-label="+" data-a="' + action + '" data-k="' + key + '" data-d="1">+</button></div>';
  }

  // ---------- intro + setup ----------
  function defaultDraft() {
    var s = S.setup;
    return s ? JSON.parse(JSON.stringify(s)) : { times: ['08:30', '12:45', '17:30'], ex: ['stairs', 'squats', 'uphill'], weight: 70, diet: {}, heart: false, track: 'plan', batTime: '08:00', sex: null, age: '', height: '', waist: '', lowerBmi: false, goal: 'keep', target: '' };
  }
  function NI() { return W.INTRO[L()].length; }
  function viewIntro() {
    var c = W.INTRO[L()][UI.introStep];
    return '<main class="screen">' + langSwitch() +
      '<div class="introcard"><div class="kicker">' + (UI.introStep + 1) + ' / ' + NI() + '</div><h1>' + esc(c[0]) + '</h1><p>' + esc(c[1]) + '</p>' +
      '<div class="dots">' + W.INTRO[L()].map(function (x, i) { return '<span class="' + (i === UI.introStep ? 'on' : '') + '"></span>'; }).join('') + '</div>' +
      '<button class="primary light" data-a="introNext">' + esc(t('introBtnNext')) + '</button></div>' +
      '<p class="muted small center">' + esc(t('disclaimer')) + '</p></main>';
  }
  function langSwitch() {
    return '<div class="lang" role="group" aria-label="' + esc(t('setLang')) + '">' +
      ['en', 'fr'].map(function (l) { return '<button class="' + (L() === l ? 'on' : '') + '" aria-pressed="' + (L() === l) + '" data-a="lang" data-l="' + l + '">' + l.toUpperCase() + '</button>'; }).join('') + '</div>';
  }
  function viewAboutYou(d) {
    var n = calcNums(d.height, d.weight, d.waist, d.lowerBmi);
    var num = function (k, label, unit, step) { return '<label class="row">' + esc(label) + '<span><input class="short" type="number" inputmode="decimal" step="' + (step || 1) + '" min="0" value="' + esc(d[k] == null ? '' : d[k]) + '" data-in="dnum" data-k="' + k + '"> ' + unit + '</span></label>'; };
    return '<section class="card"><h2>' + esc(t('youTitle')) + '</h2>' +
      '<div class="row"><span>' + esc(t('sex')) + '</span><span class="opts narrow">' + opt(t('female'), d.sex === 'f', false, 'dset', 'data-k="sex" data-v="f"') + opt(t('male'), d.sex === 'm', false, 'dset', 'data-k="sex" data-v="m"') + '</span></div>' +
      '<div class="strong">' + esc(t('yourDay')) + '</div><div class="chips">' + ['desk', 'mixed', 'feet', 'physical'].map(function (k) { return opt(t('act_' + k), (d.activity || 'desk') === k, false, 'dset', 'data-k="activity" data-v="' + k + '"'); }).join('') + '</div>' +
      num('age', t('age'), '', 1) + num('height', t('height'), 'cm', 1) + num('weight', t('weight'), 'kg', 0.1) + num('waist', t('waist'), 'cm', 0.5) +
      '<details class="small"><summary class="accent">' + esc(t('waistHowTitle')) + '</summary><p>' + esc(t('waistHow')) + '</p></details>' +
      '<div class="row"><span class="small">' + esc(t('lowerBmi')) + '</span><button class="toggle' + (d.lowerBmi ? ' on' : '') + '" aria-pressed="' + !!d.lowerBmi + '" data-a="dset" data-k="lowerBmi" data-v="' + (d.lowerBmi ? '' : '1') + '">' + esc(d.lowerBmi ? t('on') : t('off')) + '</button></div>' +
      '<p class="tiny muted">' + esc(t('lowerBmiHint')) + '</p>' +
      '<div class="strong">' + esc(t('goal')) + '</div><div class="opts">' + [['keep', 'goalKeep'], ['lose', 'goalLose'], ['gain', 'goalGain']].map(function (g) { return opt(t(g[1]), d.goal === g[0], false, 'dset', 'data-k="goal" data-v="' + g[0] + '"'); }).join('') + '</div>' +
      (d.goal && d.goal !== 'keep' ? num('target', t('targetW'), 'kg', 0.5) + (n.lo && +d.target && +d.target < n.lo ? '<p class="small warn strong">' + esc(t('targetLow')) + '</p>' : '') : '') +
      numbersCard(n) + '</section>';
  }
  function viewSetup(isSettings) {
    var d = UI.draft;
    var exOpts = function (sel) {
      var g = function (imp, lab) {
        return '<optgroup label="' + esc(lab) + '">' + W.EX.filter(function (e) { return e.impact === imp; }).map(function (e) {
          return '<option value="' + e.id + '"' + (e.id === sel ? ' selected' : '') + '>' + esc(e[L()][0]) + '</option>';
        }).join('') + '</optgroup>';
      };
      return g('low', t('lowImpact')) + g('high', t('highImpact'));
    };
    var html = '<main class="screen">' + (isSettings ? backLink('me', t('tabMe')) : langSwitch()) +
      '<h1>' + esc(t('setupTitle')) + '</h1><p class="muted">' + esc(t('setupSub')) + '</p>' +
      '<button class="link" data-a="' + (isSettings ? 'tab" data-to="why' : 'introWhy') + '">' + esc(t('whyLink')) + '</button>' +
      '<section class="card"><h2>' + esc(t('burstsTitle')) + '</h2><div class="note">' + t('vigorousBox') + '</div>' +
      [0, 1, 2].map(function (i) {
        return '<div class="slot"><label>' + esc(t('burst')) + ' ' + (i + 1) + '<input type="time" value="' + esc(d.times[i]) + '" data-in="time" data-i="' + i + '"></label>' +
          '<label>' + esc(t('exercise')) + '<select data-in="ex" data-i="' + i + '">' + exOpts(d.ex[i]) + '</select></label>' +
          '<div class="small muted how">' + esc(exL(d.ex[i])[1]) + '</div></div>';
      }).join('') + '<div class="small muted">' + esc(t('jointHint')) + '</div></section>' +
      viewAboutYou(d) +
      '<section class="card"><h2>' + esc(t('foodSetupTitle')) + '</h2>' +
      '<div class="strong">' + esc(t('dietQ')) + '</div><div class="chips">' +
      W.DIETS.map(function (x) { return opt(x[L()], !!d.diet[x.id], false, 'diet', 'data-k="' + x.id + '"'); }).join('') +
      '</div><div class="small muted">' + esc(t('dietHint')) + '</div></section>' +
      '<section class="card"><h2>' + esc(t('trackTitle')) + '</h2><p class="small muted">' + esc(t('trackHint')) + '</p><div class="opts">' +
        [['plan', 'trackPlan'], ['heart', 'trackHeart'], ['none', 'trackNone']].map(function (x) { return opt(t(x[1]), (d.track || (d.heart ? 'heart' : 'none')) === x[0], false, 'dset', 'data-k="track" data-v="' + x[0] + '"'); }).join('') + '</div>' +
        ((d.track || '') === 'plan' ? '<label class="row">' + esc(t('batTime')) + '<input type="time" value="' + esc(d.batTime || '08:00') + '" data-in="dnum" data-k="batTime" class="short wide"></label><p class="small muted">' + esc(t('planHint')) + '</p>' : '') +
        ((d.track || '') === 'heart' ? '<p class="small muted">' + esc(t('heartOptBody')) + '</p>' : '') + '</section>' +
      '<button class="primary" data-a="saveSetup">' + esc(isSettings ? t('saveChanges') : t('startPlan')) + '</button></main>';
    return html;
  }

  // ---------- today ----------
  function lastResult(exId, beforeDate) {
    var keys = Object.keys(S.days).filter(function (k) { return k <= beforeDate; }).sort().reverse();
    for (var i = 0; i < keys.length; i++) {
      var b = S.days[keys[i]].b || [];
      for (var j = 0; j < b.length; j++) if (b[j] && b[j].ex === exId && b[j].n != null && !(keys[i] === today() && UI.sheet && UI.sheet.i === j)) return b[j].n;
    }
    return null;
  }
  function viewToday() {
    var td = today(), dd = peekDay(td) || { b: [] }, sp = S.setup;
    var doneN = [0, 1, 2].filter(function (i) { return dd.b && dd.b[i]; }).length;
    var h = '<main class="screen"><div class="row top"><div><div class="muted small">' + esc(longDate(td)) + '</div><h1>' + esc(t('tabToday')) + '</h1></div></div>';
    if (UI.toast) h += '<div class="toast" role="status">' + esc(UI.toast) + '</div>';
    h += installCard();
    h += pushCard();
    if (!su().height || !su().sex) h += '<section class="card"><p class="small">' + esc(t('completeProfile')) + '</p><button class="secondary" data-a="go" data-to="editSetup">' + esc(t('completeBtn')) + '</button></section>';
    h += weighInCard();
    h += focusCard();
    if (nextCheck() === 0) h += '<section class="card dark"><div class="strong">' + esc(t('bcPromptTitle')) + '</div><p class="small soft">' + esc(S.checks.length ? t('bcPromptBody') : t('bcPromptFirst')) + '</p><button class="primary light" data-a="startBC">' + esc(t('bodyStart')) + '</button></section>';
    h += '<div class="row"><h2>' + esc(t('burstsToday')) + '</h2><span class="muted small nowrap">' + esc(t('ofBursts', { n: doneN })) + '</span></div><p class="muted small">' + esc(t('todayVigorous')) + '</p>';
    [0, 1, 2].forEach(function (i) {
      var e = exL(sp.ex[i]), rec = dd.b && dd.b[i];
      h += '<section class="card burst' + (rec ? ' isdone' : '') + '"><div class="row"><div class="time">' + esc(sp.times[i]) + '</div><div class="grow"><div class="strong">' + esc(e[0]) + '</div><div class="small muted">' + esc(ex(sp.ex[i]).impact === 'low' ? t('lowImpact') : t('highImpact')) + '</div></div>' +
        (rec ? '<span class="accent strong small">✓ ' + esc(rec.via === 'walk' ? t('coveredWalk') : t('done')) + (rec.n != null && e[3] ? ' · ' + esc(rec.n + ' ' + e[3]) : '') + '</span><button class="link small" data-a="openBurst" data-i="' + i + '">' + esc(t('edit')) + '</button>'
          : '<button class="pill" data-a="startBurst" data-i="' + i + '">▶ ' + esc(t('start')) + '</button>') +
        '</div><p class="small">' + esc(e[1]) + '</p>' + 
        '<button class="link small" data-a="whyCard" data-i="2">' + esc(t('whyWorks')) + '</button></section>';
    });
    if (planOn()) h += planTodayCard(); else if (S.heart.on) h += viewHeartToday();
    h += viewFoodCheck();
    h += '<div class="tip">' + esc(t('sweetTip')) + '</div></main>';
    return h;
  }
  function viewHeartToday() {
    var td = today(), plan = sessionsFor(td), logged = S.hs[td] || {};
    var h = '<section class="card"><div class="row"><h2>' + esc(t('heartToday')) + '</h2><button class="link small" data-a="go" data-to="heart">' + esc(t('phase', { n: (S.heart.stage || 0) + 1 })) + ' →</button></div>';
    if (!plan.length) return h + '<p class="small muted">' + esc(t('heartRest')) + '</p></section>';
    plan.forEach(function (x, j) {
      var r = logged[x[0] + j];
      h += '<div class="sess"><div class="grow"><div class="strong">' + esc(t('sess')[x[0]]) + ' · ' + x[1] + ' min</div><div class="small muted">' + esc(t('sessHow')[x[0]]) + '</div></div>' +
        (r ? '<span class="accent strong small">✓</span>' : '<button class="pill" data-a="openLog" data-d="' + td + '" data-k="' + x[0] + '" data-j="' + j + '">' + esc(t('sessionLog')) + '</button>') + '</div>';
      if (x[0] === 'int' && !r) h += '<button class="secondary" data-a="go" data-to="timer">' + esc(t('openTimer')) + '</button>';
    });
    return h + '</section>';
  }

  // ---------- yesterday's food ----------
  // ---------- nutrition targets ----------
  // Energy: Mifflin-St Jeor resting energy x FAO/WHO/UNU activity level, then goal: lose -500 kcal (about 0.5 kg a week),
  // gain +250 kcal (cautious: the research gives no exact surplus), never below resting energy; nudged by the weight trend.
  // Protein: 1.6 g/kg when losing, gaining or strength training (Leidy 2015; Morton 2018), else 1.2 g/kg.
  // Fat at most 30% of energy, saturated fat under 10% (WHO 2023). Carbs fill the rest. Fibre at least 25 g (WHO).
  var PAL = { desk: 1.45, mixed: 1.6, feet: 1.8, physical: 2.1 };
  function goalOf(sx) { var g = (sx || su()).goal; return g === 'lose' || g === 'gain' ? g : 'keep'; }
  function targets(sx) {
    var s = sx || su(), w = sx ? (+sx.weight || 70) : curWeight(), h = +s.height, a = +s.age;
    if (!h || !a || !s.sex) return null;
    var bmr = 10 * w + 6.25 * h - 5 * a + (s.sex === 'm' ? 5 : -161), tdee = bmr * (PAL[s.activity] || PAL.desk);
    var g = goalOf(sx), adj = g === 'lose' ? -500 : g === 'gain' ? 250 : 0;
    var kcal = Math.max(Math.round(bmr / 10) * 10, Math.round((tdee + adj + (S.kcalAdj || 0)) / 10) * 10);
    var pf = (g !== 'keep' || s.track === 'plan') ? 1.6 : 1.2, p = Math.round((sx ? calcNums(sx.height, sx.weight, sx.waist, sx.lowerBmi) : nums()).basis * pf);
    var fat = Math.round(kcal * 0.3 / 9), sf = Math.round(kcal * 0.1 / 9);
    return { k: kcal, p: p, c: Math.max(0, Math.round((kcal - p * 4 - fat * 9) / 4)), f: fat, sf: sf, fb: 25, bmr: Math.round(bmr), tdee: Math.round(tdee), goal: g, pf: pf, adj: S.kcalAdj || 0 };
  }
  function protTarget() { var T = targets(); return T ? T.p : Math.round(nums().basis * 1.2); }
  // after each body check: compare weight now with about 4 weeks ago and nudge the energy target by 100 kcal
  function slopeWk(L2, key) {
    var P = L2.filter(function (x) { return x[key]; }); if (P.length < 3 || daysBetween(P[0].date, P[P.length - 1].date) < 21) return null;
    var xs = P.map(function (x) { return daysBetween(P[0].date, x.date) / 7; }), ys = P.map(function (x) { return +x[key]; });
    var mx = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length, my = ys.reduce(function (a, b) { return a + b; }, 0) / ys.length, nu = 0, de = 0;
    xs.forEach(function (x, i) { nu += (x - mx) * (ys[i] - my); de += (x - mx) * (x - mx); });
    return de ? nu / de : 0;
  }
  // healthy body-fat ranges by sex and age (Gallagher et al., Am J Clin Nutr 2000, linked to WHO/NIH BMI guidelines)
  function bfRange() {
    var x = su(), age = +x.age || 40, f = x.sex === 'f';
    if (age < 40) return f ? [21, 32.9] : [8, 19.9];
    if (age < 60) return f ? [23, 33.9] : [11, 21.9];
    return f ? [24, 35.9] : [13, 24.9];
  }
  function trendAdjust() {
    // weekly weigh-ins; at most one change every 4 weeks, from the slope of all weights in the last 5 weeks (needs 3+ spanning 3+ weeks)
    var td = today(); if (S.kcalAdjAt && daysBetween(S.kcalAdjAt, td) < 28) return;
    var L2 = wlog().filter(function (x) { return x.weight && daysBetween(x.date, td) <= 35; });
    if (L2.length < 3 || daysBetween(L2[0].date, L2[L2.length - 1].date) < 21) return;
    var xs = L2.map(function (x) { return daysBetween(L2[0].date, x.date) / 7; }), ys = L2.map(function (x) { return +x.weight; });
    var mx = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length, my = ys.reduce(function (a, b) { return a + b; }, 0) / ys.length, nu = 0, de = 0;
    xs.forEach(function (x, i) { nu += (x - mx) * (ys[i] - my); de += (x - mx) * (x - mx); });
    var perWk = de ? nu / de : 0, g = goalOf(), a0 = S.kcalAdj || 0, a = a0;
    if (g === 'lose') { if (perWk > -0.25) a -= 150; else if (perWk < -1) a += 150; }
    else if (g === 'gain') { if (perWk < 0.1) a += 150; else if (perWk > 0.5) a -= 150; }
    else { if (perWk > 0.25) a -= 150; else if (perWk < -0.25) a += 150; }
    a = Math.max(-450, Math.min(450, a));
    var bfWk = slopeWk(L2, 'bf');
    S.kcalAdjAt = td; S.kcalAdjLast = { date: td, perWk: Math.round(perWk * 100) / 100, step: a - a0, bfFlat: g === 'lose' && perWk < -0.25 && bfWk != null && bfWk >= 0 };
    S.kcalAdj = a;
  }
  function weighInCard() {
    if (goalOf() === 'keep') return '';
    var last = wlog().filter(function (x) { return x.weight; }).slice(-1)[0], adj = S.kcalAdjLast, h = '';
    if (adj && daysBetween(adj.date, today()) <= 7) h += '<section class="card"><p class="small">' + esc(t(adj.step < 0 ? 'adjDown' : adj.step > 0 ? 'adjUp' : 'adjSame', { r: dec(Math.abs(adj.perWk)), dir: t(adj.perWk <= 0 ? 'adjLost' : 'adjGained'), k: Math.abs(adj.step) })) + (adj.bfFlat ? ' ' + esc(t('adjBf')) : '') + '</p></section>';
    if (last && daysBetween(last.date, today()) < 7) return h;
    return h + '<section class="card"><div class="strong">' + esc(t('wiTitle')) + '</div><p class="small muted">' + esc(t('wiHow')) + '</p>' + weightEntry() + '</section>';
  }


  // ---------- food log ----------
  function food(id) { if (!W._fm) { W._fm = {}; W.FOODS.forEach(function (x) { W._fm[x.id] = x; }); } return W._fm[id]; }
  function foodOk(x) { var d = diet(); return !(x.x || []).some(function (k) { return d[k]; }); }
  function fname(x) { return L() === 'fr' ? x.fr : x.en; }
  function sumItems(f) {
    var T = { k: 0, p: 0, c: 0, f: 0, sf: 0, fb: 0, fv: 0, wg: 0, leg: 0, fish: 0, red: 0, proc: 0, upf: 0, sug: 0, alc: 0, n: 0 };
    (f.items || []).forEach(function (it) {
      var x = food(it.id); if (!x) return; var q = +it.q || 0; T.n += q;
      ['k', 'p', 'c', 'f', 'sf', 'fb'].forEach(function (k) { T[k] += x[k] * q; });
      ['fv', 'wg', 'leg', 'fish', 'red', 'proc', 'upf', 'sug', 'alc'].forEach(function (k) { T[k] += (x.t[k] || 0) * q; });
    });
    return T;
  }
  function newParts(f) {
    var T = sumItems(f), gt = su().sex === 'm' ? 90 : 75, sat = T.k ? T.sf * 9 / T.k : 0;
    return [
      ['fv', T.fv >= 400 ? 20 : T.fv >= 250 ? 12 : T.fv >= 100 ? 6 : 0, 20],
      ['grains', T.wg >= gt ? 10 : T.wg > 0 ? 5 : 0, 10],
      ['legumes', T.leg > 0 ? 10 : 0, 10],
      ['omega3', (T.fish > 0 || f.o3) ? 10 : 0, 10],
      ['fat', sat < 0.10 ? 10 : sat < 0.13 ? 3 : 0, 10],
      ['drinks', T.sug > 0 ? 0 : 10, 10],
      ['meat', T.proc > 0 ? 0 : (T.red >= 2 ? 0 : T.red >= 1 ? 5 : 10), 10],
      ['upf', (T.upf > 0 || T.proc > 0) ? 0 : 10, 10],
      ['alc', T.alc > 0 ? 5 : 10, 10]
    ];
  }
  function blankLog() { return { items: [], custom: [], mv: false, o3: false }; }
  function copyLog(f) { var c = JSON.parse(JSON.stringify(f)); c.items = c.items || []; c.custom = c.custom || []; return c; }
  function planOf(d) { var dd = day(d); if (!dd.plan) dd.plan = blankLog(); return dd.plan; }
  function listOf(k) { return k === 'pl' ? planOf(today()) : UI.fd; }
  function fmt1(v) { return dec(Math.round(v * 10) / 10); }

  function macroBars(T, TG, mode) {
    if (!TG) return '<div class="note small">' + esc(t('targetsMissing')) + ' <button class="link small" data-a="go" data-to="editSetup">' + esc(t('completeBtn')) + '</button></div>';
    var kc = T.k || 0, pp = kc ? Math.round(T.p * 400 / kc) : 0, cp = kc ? Math.round(T.c * 400 / kc) : 0, fp = kc ? Math.max(0, 100 - pp - cp) : 0;
    var tp = Math.round(TG.p * 400 / TG.k), tf = 30;
    var h = '<div class="mac">';
    if (kc) h += '<div class="small muted">' + esc(t('energySplit')) + '</div><div class="split"><span style="width:' + pp + '%;background:#1D9E75"></span><span style="width:' + cp + '%;background:#85B7EB"></span><span style="width:' + fp + '%;background:#F0997B"></span></div>' +
      '<div class="splitmk"><i style="left:' + tp + '%"></i><i style="left:' + (100 - tf) + '%"></i></div>' +
      '<div class="splitlab small"><span>' + esc(t('mP')) + ' ' + pp + '% · ' + tp + '%</span><span>' + esc(t('mC')) + ' ' + cp + '% · ' + (100 - tp - tf) + '%</span><span class="' + (fp > tf ? 'warn strong' : '') + '">' + esc(t('mF')) + ' ' + fp + '% · ≤' + tf + '%</span></div>';
    [['k', t('mK'), 'kcal', 0, '#888780'], ['p', t('mP'), 'g', 0, '#1D9E75'], ['c', t('mC'), 'g', 0, '#378ADD'], ['f', t('mF'), 'g', 1, '#D85A30'], ['sf', t('mSF'), 'g', 1, '#D85A30'], ['fb', t('mFB'), 'g', 0, '#639922']].forEach(function (r) {
      var v = T[r[0]] || 0, tg = TG[r[0]], over = r[3] && v > tg, w = Math.min(100, Math.round(100 * v / (tg || 1)));
      var lab = mode === 'plan' && !r[3] ? t('leftOf', { v: Math.max(0, Math.round(tg - v)), u: r[2] }) : Math.round(v) + ' / ' + (r[3] ? t('max') + ' ' : '') + tg + ' ' + r[2];
      h += '<div class="mrow"><div class="row small"><span>' + esc(r[1]) + '</span><span class="' + (over ? 'warn strong' : 'muted') + '">' + esc(lab) + '</span></div><div class="mbar"><div style="width:' + w + '%;background:' + (over ? '#E24B4A' : r[4]) + '"></div></div></div>';
    });
    return h + '<p class="tiny muted">' + esc(t('targetBasis', { k: TG.k, g: t('goal_' + TG.goal), pf: dec(TG.pf) })) + '</p></div>';
  }
  // ---------- food by category (portions), targets from the goal ----------
  var CATROWS = ['veg', 'avo', 'wg', 'starch', 'lean', 'ofish', 'red', 'plant', 'nuts', 'dairy', 'pp', 'poil', 'sfat', 'fsug'], LIMITS = ['proc', 'sug', 'upf', 'alc'];
  function cat(id) { if (!W._cm) { W._cm = {}; W.CATS.forEach(function (x) { W._cm[x.id] = x; }); } return W._cm[id]; }
  function blankFood() { return { c: {}, bad: {}, mv: false, o3: false, draft: true }; }
  function isSaved(f) { return !!(f && f.score != null && !f.draft); }
  function sumCats(f) {
    var T = { k: 0, p: 0, c: 0, f: 0, sf: 0, fb: 0, fv: 0, wg: 0, leg: 0, fish: 0, red: 0, proc: 0, upf: 0, sug: 0, alc: 0, fsug: 0 };
    var add = function (x, q) { if (!x || !q) return; ['k', 'p', 'c', 'f', 'sf', 'fb'].forEach(function (k) { T[k] += x[k] * q; }); Object.keys(x.t).forEach(function (k) { T[k] += x.t[k] * q; }); };
    CATROWS.forEach(function (k) { add(cat(k), (f.c || {})[k] || 0); });
    myFoods().forEach(function (m) { add(mfCat(m), (f.c || {})[m.id] || 0); });
    dress().forEach(function (x) { add(dressCat(x), (f.c || {})[x.id] || 0); });
    LIMITS.forEach(function (k) { if ((f.bad || {})[k]) add(cat(k), 1); });
    return T;
  }
  function catParts(f) {
    var T = sumCats(f), gt = su().sex === 'm' ? 90 : 75, sat = T.k ? T.sf * 9 / T.k : 0;
    return [
      ['fv', T.fv >= 400 ? 20 : T.fv >= 250 ? 12 : T.fv >= 100 ? 6 : 0, 20],
      ['grains', T.wg >= gt ? 10 : T.wg > 0 ? 5 : 0, 10],
      ['legumes', T.leg > 0 ? 10 : 0, 10],
      ['omega3', (T.fish > 0 || f.o3) ? 10 : 0, 10],
      ['fat', sat < 0.10 ? 10 : sat < 0.13 ? 3 : 0, 10],
      ['drinks', fsugPct(T) < 5 ? 10 : fsugPct(T) < 10 ? 5 : 0, 10],
      ['meat', T.proc > 0 ? 0 : (T.red >= 2 ? 0 : T.red >= 1 ? 5 : 10), 10],
      ['upf', (T.upf > 0 || T.proc > 0) ? 0 : 10, 10],
      ['alc', T.alc > 0 ? 5 : 10, 10]
    ];
  }
  // free sugars as % of energy (WHO: under 10%, ideally under 5%); uses the energy target so a half-logged day isn't inflated
  function energyRef() { var TG = targets(); return TG && TG.k ? TG.k : 2000; }
  function fsugPct(T) { return T.fsug * 4 * 100 / Math.max(energyRef(), T.k || 0); }
  function fsugTsp() { return Math.max(1, Math.floor(energyRef() * 0.05 / 4 / 5)); }
  // portion aims: fixed healthy-pattern amounts, then protein, starch and oil sized to the gram targets
  function catAims() {
    var TG = targets(), gt = su().sex === 'm' ? 90 : 75, a = { veg: 5, wg: Math.ceil(gt / 50), plant: 1, nuts: 1, dairy: 1 };
    var fix = function (k) { var s = 0; Object.keys(a).forEach(function (x) { s += cat(x)[k] * a[x]; }); return s; };
    if (!TG) { a.starch = 2; a.lean = 3; a.poil = 2; }
    else {
      a.starch = Math.max(0, Math.round((TG.c - fix('c')) / cat('starch').c));
      a.lean = Math.max(1, Math.round((TG.p - fix('p') - a.starch * cat('starch').p) / cat('lean').p));
      a.poil = Math.max(1, Math.round((TG.f - fix('f') - a.lean * cat('lean').f) / cat('poil').f));
    }
    return a;
  }
  function aimLabel(k, a) {
    if (k === 'veg') return a.veg + '+'; if (k === 'ofish') return t('aimOfish'); if (k === 'red') return '≤1'; if (k === 'sfat') return '≤1'; if (k === 'pp') return t('aimPp'); if (k === 'avo') return t('aimOpt'); if (k === 'fsug') return t('aimTsp', { n: fsugTsp() });
    return String(a[k]);
  }
  // ---------- my foods: each person's own items, macros from the label ----------
  var MF_TAGS = ['fv', 'wg', 'leg', 'fish', 'fsug'];
  function myFoods() { return S.myFoods || []; }
  function mfCat(m) {
    var t0 = {}, g = m.tags || {};
    if (g.fv) t0.fv = 80; if (g.wg) t0.wg = 50; if (g.leg) t0.leg = 1; if (g.fish) t0.fish = 1; if (g.fsug) t0.fsug = +m.sg || 5;
    return { k: +m.k || 0, p: +m.p || 0, c: +m.c || 0, f: +m.f || 0, sf: +m.sf || 0, fb: +m.fb || 0, t: t0 };
  }
  // ---------- dressings: built-in recipes, 1 serving each, USDA SR28 (tools/dress.py) ----------
  function dress() { return W.DRESS || []; }
  function dressById(id) { return dress().filter(function (x) { return x.id === id; })[0]; }
  function dressCat(x) { return { k: x.k, p: x.p, c: x.c, f: x.f, sf: x.sf, fb: x.fb, t: x.fsug ? { fsug: x.fsug } : {} }; }
  function dressName(x) { return x.n[L() === 'fr' ? 1 : 0]; }
  function dressSub(x) { return x.cu[L() === 'fr' ? 1 : 0] + ' · ' + x.k + ' kcal · ' + dec(x.f) + ' g ' + t('dFat'); }
  function dressRows(f, dkey) {
    var on = dress().filter(function (x) { return (f.c || {})[x.id]; }), open = UI.dressOpen, list = open ? dress() : on;
    var h = '<div class="row lab"><span>' + esc(t('dLab')) + '</span><span class="accent nt">' + esc(t('aim', { v: t('aimOpt') })) + '</span></div>';
    h += list.map(function (x) {
      var c = (f.c || {})[x.id] || 0, nm = dressName(x);
      return '<div class="prow"><div class="grow"><div class="strong small">' + esc(nm) + '</div><div class="tiny muted">' + esc(dressSub(x)) + ' · <button class="link tiny" data-a="dressOpen" data-k="' + x.id + '">' + esc(t('dRecipe')) + '</button></div></div>' +
        '<button class="round sm" aria-label="− ' + esc(nm) + '" data-a="fcat" data-d="' + dkey + '" data-k="' + x.id + '" data-v="-1">−</button><span class="cnt">' + c + '</span>' +
        '<button class="round sm solid" aria-label="+ ' + esc(nm) + '" data-a="fcat" data-d="' + dkey + '" data-k="' + x.id + '" data-v="1">+</button></div>';
    }).join('');
    return h + '<button class="link small" data-a="dressList">' + esc(open ? t('dHide') : t('dShow', { n: dress().length })) + '</button><p class="tiny muted">' + esc(t('dRowNote')) + '</p>';
  }
  function viewDressSheet() {
    var x = dressById(UI.dress); if (!x) return '';
    var fr = L() === 'fr', mi = (W.MICRO || {})[x.id] || {}, R = dri();
    var top = ['vk', 'vc', 'ca', 'va', 'fol', 'mg'].map(function (k) { return [k, R[k] ? (mi[k] || 0) / R[k][0] : 0]; }).filter(function (p) { return p[1] >= 0.05; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2);
    var m = [['kcal', x.k], [t('mfF'), dec(x.f)], [t('mfSf'), dec(x.sf)], [t('mfC'), dec(x.c)], [t('mfP'), dec(x.p)], [t('dFsug'), dec(x.fsug)], [t('dNa'), x.na]];
    return '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(dressName(x)) + '"><div class="row"><h2 class="h2big">' + esc(dressName(x)) + '</h2><button class="round" aria-label="' + esc(t('close')) + '" data-a="dressClose">×</button></div>' +
      '<p class="small muted">' + esc(x.cu[fr ? 1 : 0]) + ' · ' + esc(t('dMakes')) + '</p>' +
      '<div class="lab">' + esc(t('dIng')) + '</div><ul class="small">' + x.ing.map(function (i) { return '<li>' + esc(i[fr ? 1 : 0]) + '</li>'; }).join('') + '</ul>' +
      '<div class="lab">' + esc(t('dHow')) + '</div><ol class="small">' + (fr ? x.stf : x.st).map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol>' +
      '<div class="lab">' + esc(t('dUse')) + '</div><p class="small">' + esc(x.use[fr ? 1 : 0]) + '</p>' +
      '<div class="lab">' + esc(t('dPer', { g: x.g })) + '</div>' + m.map(function (r) { return '<div class="trow small"><span>' + esc(r[0]) + '</span><span class="strong">' + esc(String(r[1])) + '</span></div>'; }).join('') +
      (top.length ? '<p class="small">' + esc(t('dGood')) + ' ' + esc(top.map(function (p) { return t('nut_' + p[0])[0] + ' ' + Math.round(p[1] * 100) + '%'; }).join(', ')) + '</p>' : '') +
      '<p class="tiny muted">' + esc(t('dSrc')) + '</p></div></div>';
  }
  function dressCard() {
    return '<section class="card"><div class="lab accent">' + esc(t('dCardTitle')) + '</div><p class="small">' + esc(t('dCardIntro')) + '</p>' +
      dress().map(function (x) { return '<div class="trow small"><button class="link small" data-a="dressOpen" data-k="' + x.id + '">' + esc(dressName(x)) + '</button><span class="muted">' + esc(x.cu[L() === 'fr' ? 1 : 0]) + ' · ' + x.k + ' kcal</span></div>'; }).join('') +
      '<p class="tiny muted">' + esc(t('dCardTips')) + '</p></section>';
  }
  function mfRows(f, dkey) {
    return myFoods().map(function (m) {
      var c = (f.c || {})[m.id] || 0, sub = [m.por, (+m.k || 0) + ' kcal', dec(+m.p || 0) + ' g ' + t('protShort')].filter(Boolean).join(' · ');
      return '<div class="prow"><div class="grow"><div class="strong small">' + esc(m.n) + ' <span class="tiny accent">' + esc(t('mfMine')) + '</span></div><div class="tiny muted">' + esc(sub) + '</div></div>' +
        '<button class="round sm" aria-label="− ' + esc(m.n) + '" data-a="fcat" data-d="' + dkey + '" data-k="' + m.id + '" data-v="-1">−</button><span class="cnt">' + c + '</span>' +
        '<button class="round sm solid" aria-label="+ ' + esc(m.n) + '" data-a="fcat" data-d="' + dkey + '" data-k="' + m.id + '" data-v="1">+</button></div>';
    }).join('') + '<button class="link small" data-a="mfNew">+ ' + esc(t('mfAdd')) + '</button>';
  }
  function viewMfSheet() {
    var m = UI.mf, num = function (k, lab, req) { return '<label class="small">' + esc(lab) + (req ? '' : ' <span class="muted">(' + esc(t('optional')) + ')</span>') + '<input type="number" inputmode="decimal" step="0.1" min="0" value="' + (m[k] == null || m[k] === '' ? '' : esc(m[k])) + '" data-in="mf" data-k="' + k + '"></label>'; };
    return '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(t('mfTitle')) + '"><div class="row"><h2 class="h2big">' + esc(m.id ? t('mfEditTitle') : t('mfTitle')) + '</h2><button class="round" aria-label="' + esc(t('close')) + '" data-a="mfCancel">×</button></div>' +
      '<p class="small muted">' + esc(t('mfIntro')) + '</p>' +
      '<label class="small">' + esc(t('mfName')) + '<input type="text" value="' + esc(m.n || '') + '" placeholder="' + esc(t('mfNamePh')) + '" data-in="mf" data-k="n"></label>' +
      '<label class="small">' + esc(t('mfPor')) + '<input type="text" value="' + esc(m.por || '') + '" placeholder="' + esc(t('mfPorPh')) + '" data-in="mf" data-k="por"></label>' +
      '<div class="lab">' + esc(t('mfPer')) + '</div><div class="grid2">' + num('k', 'kcal', 1) + num('p', t('mfP'), 1) + num('c', t('mfC'), 1) + num('f', t('mfF'), 1) + num('sf', t('mfSf')) + num('fb', t('mfFb')) + num('sg', t('mfSg')) + '</div>' +
      '<div class="lab">' + esc(t('mfCounts')) + '</div><div class="chips">' + MF_TAGS.map(function (k) { return opt(t('mfTag_' + k), !!(m.tags || {})[k], false, 'mfTag', 'data-k="' + k + '"'); }).join('') + '</div>' +
      '<p class="tiny muted">' + esc(t('mfScoreNote')) + '</p>' + (UI.mfErr ? '<p class="small" style="color:var(--warn)">' + esc(t('mfErr')) + '</p>' : '') +
      '<button class="primary" data-a="mfSave">' + esc(t('save')) + '</button>' + (m.id ? '<button class="danger" data-a="mfDel" data-k="' + m.id + '">' + esc(t('mfDelete')) + '</button>' : '') + '</div></div>';
  }
  function mfSettings() {
    var L2 = myFoods();
    return '<section class="card"><h2>' + esc(t('mfListTitle')) + '</h2>' + (L2.length ? L2.map(function (m) { return '<div class="trow small"><span>' + esc(m.n) + (m.por ? ' <span class="muted">· ' + esc(m.por) + '</span>' : '') + '</span><button class="link small" data-a="mfEdit" data-k="' + m.id + '">' + esc(t('edit')) + '</button></div>'; }).join('') : '<p class="small muted">' + esc(t('mfNone')) + '</p>') +
      '<button class="secondary" data-a="mfNew">+ ' + esc(t('mfAdd')) + '</button></section>';
  }
  // ---------- nutrients from food + supplements vs Dietary Reference Intakes ----------
  var SUPS = ['vd', 'o3', 'mv', 'mgS', 'chol'], SUPL = { vd: 'supVd', o3: 'o3', mv: 'mv', mgS: 'supMg', chol: 'supChol' };
  var NUTS = ['vd', 'b12', 'fol', 'ca', 'mg', 'kk', 'fe', 'zn', 'vc', 'va', 'vk', 'o3', 'chol'];
  var NUT_U = { vd: 'µg', b12: 'µg', fol: 'µg', ca: 'mg', mg: 'mg', kk: 'mg', fe: 'mg', zn: 'mg', vc: 'mg', va: 'µg', vk: 'µg', o3: 'mg', chol: 'mg' };
  function suppDose() { var d = S.supp || {}; return { vd: +d.vd || 2000, o3: +d.o3 || 500, mg: +d.mg || 300, chol: +d.chol || 250, mvD: d.mvD == null || d.mvD === '' ? 600 : +d.mvD, mvZn: d.mvZn == null || d.mvZn === '' ? 11 : +d.mvZn, mvMg: d.mvMg == null || d.mvMg === '' ? 50 : +d.mvMg }; }
  // US National Academies DRIs (RDA or AI) and tolerable upper limits; omega-3 = 250 mg EPA+DHA
  function dri() {
    var x = su(), m = x.sex !== 'f', age = +x.age || 40, old = age >= 51, vold = age >= 71;
    return {
      vd: [50, 100], /* 2,000 IU: low end of the 2,000-4,000 IU advice; official RDA 15-20 µg */ b12: [2.4, 0], fol: [400, 0], ca: [(!m && old) || vold ? 1200 : 1000, old ? 2000 : 2500],
      mg: [m ? (age < 31 ? 400 : 420) : (age < 31 ? 310 : 320), 350], kk: [m ? 3400 : 2600, 0], fe: [m || old ? 8 : 18, 45],
      zn: [m ? 11 : 8, 40], vc: [m ? 90 : 75, 2000], va: [m ? 900 : 700, 0], vk: [m ? 120 : 90, 0], o3: [250, 0], chol: [m ? 550 : 425, 3500]
    };
  }
  function dayNut(f) {
    var n = {}, M = W.MICRO || {}, d = suppDose(), m = su().sex !== 'f';
    NUTS.forEach(function (k) { n[k] = 0; });
    Object.keys(f.c || {}).forEach(function (c) { var v = M[c]; if (!v) return; NUTS.forEach(function (k) { n[k] += (v[k] || 0) * (f.c[c] || 0); }); });
    var supMg = 0;
    if (f.vd) n.vd += d.vd / 40;
    if (f.o3) n.o3 += d.o3;
    if (f.mgS) { n.mg += d.mg; supMg += d.mg; }
    if (f.chol) n.chol += d.chol;
    if (f.mv) { n.vd += d.mvD / 40; n.zn += d.mvZn; n.mg += d.mvMg; supMg += d.mvMg; n.b12 += 6; n.fol += 400; n.ca += 120; n.vc += 90; n.va += m ? 900 : 700; n.vk += 25; n.fe += m ? 0 : 8; }
    n._supMg = supMg; return n;
  }
  function nutBlock(f, key, partial) {
    var n = dayNut(f), R = dri(), low = [], over = [], met = [];
    NUTS.forEach(function (k) {
      var v = n[k], r = R[k], ul = r[1], chk = k === 'mg' ? n._supMg : v;
      if (ul && chk > ul) over.push(k); else if (v < r[0]) low.push(k); else met.push(k);
    });
    var open = (UI.nut || {})[key], name = function (k) { return t('nut_' + k)[0]; };
    var h = '<div class="nutbox"><button class="nuthead" data-a="nutTog" data-k="' + key + '" aria-expanded="' + !!open + '"><span class="grow"><span class="strong small">' + esc(t(partial ? 'nutTitleSoFar' : 'nutTitle', { m: met.length, n: NUTS.length })) + '</span>' +
      (over.length ? '<br><span class="tiny" style="color:var(--warn)">' + esc(t('nutOver')) + ': ' + esc(over.map(name).join(', ')) + '</span>' : '') +
      (low.length ? '<br><span class="tiny accent2">' + esc(t('nutLow')) + ': ' + esc(low.map(name).join(', ')) + '</span>' : '') + '</span><span aria-hidden="true">' + (open ? '▴' : '▾') + '</span></button>';
    if (!open) return h + '</div>';
    var bar = function (k, cls) {
      var r = R[k], v = n[k], chk = k === 'mg' ? n._supMg : v, isOver = cls === 'over', pct = Math.min(100, Math.round(100 * (isOver ? 1 : v / r[0])));
      return '<div class="nutrow"><div class="row small"><span>' + esc(name(k)) + '</span><span class="strong ' + (isOver ? 'warn' : 'accent2') + '">' + (isOver ? dec(Math.round(chk)) + ' ' + NUT_U[k] + ' · ' + esc(t('nutLimit')) + ' ' + r[1] : dec(Math.round(v)) + ' / ' + r[0] + ' ' + NUT_U[k]) + '</span></div>' +
        '<div class="nbar"><i class="' + cls + '" style="width:' + pct + '%"></i></div><div class="tiny muted">' + esc(isOver ? t(k === 'mg' ? 'nutOverMg' : 'nutOverHint') : t('nut_' + k)[1]) + '</div></div>';
    };
    h += over.map(function (k) { return bar(k, 'over'); }).join('') + low.map(function (k) { return bar(k, 'low'); }).join('');
    if (met.length) h += (UI.nutAll ? met.map(function (k) { return bar(k, 'ok'); }).join('') : '<button class="link small" data-a="nutAll">' + esc(t('nutMet', { n: met.length, l: met.slice(0, 4).map(name).join(', ') })) + '</button>');
    return h + '<p class="tiny muted">' + esc(t('nutNote')) + '</p></div>';
  }
  var SUPH = ['vd', 'o3', 'mv', 'mgS', 'chol'];
  function suppHow(k) { var h = (S.supph || {})[k]; return h ? h : t('sh_' + k); }
  function suppRoutine() {
    return '<div class="suprt"><div class="tiny strong">' + esc(t('shTitle')) + '</div>' + SUPH.map(function (k) { return '<div class="tiny"><span class="strong">' + esc(t(SUPL[k])) + ':</span> ' + esc(suppHow(k)) + '</div>'; }).join('') + '</div>';
  }
  function suppSettings() {
    var d = suppDose(), f = function (k, lab, v) { return '<label class="small">' + esc(t(lab)) + '<input type="number" inputmode="numeric" min="0" step="1" value="' + v + '" data-in="supp" data-k="' + k + '"></label>'; };
    return '<section class="card"><h2>' + esc(t('suppDoseTitle')) + '</h2><p class="small muted">' + esc(t('suppDoseIntro')) + '</p><div class="grid2">' +
      f('vd', 'sdVd', d.vd) + f('o3', 'sdO3', d.o3) + f('mg', 'sdMg', d.mg) + f('chol', 'sdChol', d.chol) + f('mvD', 'sdMvD', d.mvD) + f('mvZn', 'sdMvZn', d.mvZn) + f('mvMg', 'sdMvMg', d.mvMg) + '</div><h2>' + esc(t('shTitle')) + '</h2><p class="small muted">' + esc(t('shIntro')) + '</p>' + SUPH.map(function (k) { return '<label class="small">' + esc(t(SUPL[k])) + '<input type="text" value="' + esc(suppHow(k)) + '" data-in="supph" data-k="' + k + '"></label>'; }).join('') + '</section>';
  }
  function catEditor(f, dkey) {
    var a = catAims(), noMeat = diet().vegetarian || diet().vegan, noFish = noMeat || diet().fishallergy;
    var rows = CATROWS.filter(function (k) {
      if (k === 'lean' && diet().vegan) return false;
      if (k === 'red' && (noMeat || diet().pescatarian)) return false;
      if (k === 'ofish' && noFish) return false;
      if (k === 'nuts' && diet().nutallergy) return false;
      return true;
    });
    var h = rows.map(function (k) {
      var c = (f.c || {})[k] || 0, lab = t('cat_' + k);
      return '<div class="prow"><div class="grow"><div class="strong small">' + esc(lab[0]) + '</div><div class="tiny muted">' + esc(lab[1]) + ' · ' + esc(t('aim', { v: aimLabel(k, a) })) + '</div></div>' +
        '<button class="round sm" aria-label="− ' + esc(lab[0]) + '" data-a="fcat" data-d="' + dkey + '" data-k="' + k + '" data-v="-1">−</button><span class="cnt">' + c + '</span>' +
        '<button class="round sm solid" aria-label="+ ' + esc(lab[0]) + '" data-a="fcat" data-d="' + dkey + '" data-k="' + k + '" data-v="1">+</button></div>' +
        (k === 'veg' ? '<div class="prow"><div class="grow"></div>' + opt(t('lgTick'), !!f.lg, true, 'fsup2', 'data-d="' + dkey + '" data-k="lg"') + '</div>' : '');
    }).join('') + mfRows(f, dkey) + dressRows(f, dkey);
    var fo = f.fast || 'none';
    h += '<div class="lab">' + esc(t('fastLab')) + '</div><div class="chips">' + [['none', t('fastNone')], ['16:8', '16:8'], ['18:6', '18:6'], ['omad', t('fastOmad')], ['other', t('otherOpt')]].map(function (x) { return opt(x[1], fo === x[0], false, 'ffast', 'data-d="' + dkey + '" data-v="' + x[0] + '"'); }).join('') + '</div>' +
      (fo === 'other' ? '<input type="text" value="' + esc(f.fastOther || '') + '" placeholder="' + esc(t('fastOtherPh')) + '" data-in="ffastother" data-d="' + dkey + '">' : '');
    h += '<div class="row lab"><span>' + esc(t('limitQ')) + '</span><span class="accent nt">' + esc(t('aim', { v: t('aimNone') })) + '</span></div><div class="grid2">' +
      LIMITS.filter(function (k) { return !(k === 'proc' && (noMeat || diet().pescatarian)); }).map(function (k) {
        var on = !!(f.bad || {})[k]; return '<button class="opt' + (on ? ' bad' : '') + '" aria-pressed="' + on + '" data-a="fbad2" data-d="' + dkey + '" data-k="' + k + '">' + esc(t(k === 'sug' ? 'bad_sugar' : 'bad_' + k)) + '</button>';
      }).join('') + '</div>';
    h += '<div class="row lab"><span>' + esc(t('supps')) + '</span><span class="accent nt">' + esc(t('aim', { v: t('aimDaily') })) + '</span></div><div class="grid2">' +
      SUPS.map(function (k) { return opt(t(SUPL[k]), !!f[k], true, 'fsup2', 'data-d="' + dkey + '" data-k="' + k + '"'); }).join('') + '</div>' + '<p class="tiny muted">' + esc(t('supMgHint')) + '</p>' + suppRoutine();
    return h;
  }
  function foodOf(d) { var dd = day(d); if (!dd.food || (!dd.food.c && !isSaved(dd.food))) { dd.food = blankFood(); var lf = S.lastFast || (S.answers && S.answers.fast); if (lf) { dd.food.fast = lf; if (lf === 'other') dd.food.fastOther = S.lastFastOther || (S.answers && S.answers.fastOther) || ''; } } return dd.food; }
  // ---------- plan vs actual ----------
  function planOfDay(f) { return f && f.plan && f.plan.c ? f.plan : null; }
  function planAsFood(f) { var p = planOfDay(f); return p ? { c: p.c, bad: p.bad || {}, mv: f.mv, o3: f.o3, lg: f.lg } : null; }
  function rowName(k) { if (CATROWS.indexOf(k) >= 0) return t('cat_' + k)[0]; var m = myFoods().filter(function (x) { return x.id === k; })[0]; if (m) return m.n; var dx = dressById(k); return dx ? dressName(dx) : null; }
  function planDiffs(f) {
    var p = planOfDay(f); if (!p) return [];
    var keys = {}; Object.keys(p.c || {}).concat(Object.keys(f.c || {})).forEach(function (k) { keys[k] = 1; });
    var out = Object.keys(keys).filter(function (k) { return ((p.c || {})[k] || 0) !== ((f.c || {})[k] || 0) && rowName(k); })
      .map(function (k) { return { k: k, n: rowName(k), pl: (p.c || {})[k] || 0, had: (f.c || {})[k] || 0 }; });
    LIMITS.forEach(function (k) { var a0 = !!(p.bad || {})[k], b0 = !!(f.bad || {})[k]; if (a0 !== b0) out.push({ k: k, n: t(k === 'sug' ? 'bad_sugar' : 'bad_' + k), pl: a0 ? 1 : 0, had: b0 ? 1 : 0, lim: 1 }); });
    return out.sort(function (x, y) { return Math.abs(y.had - y.pl) - Math.abs(x.had - x.pl); });
  }
  function onPlan(f) { return !!planOfDay(f) && planDiffs(f).every(function (d) { return d.lim ? d.had <= d.pl : Math.abs(d.had - d.pl) <= 1; }); }
  function viewDeviation(f) {
    var p = planAsFood(f); if (!p) return '';
    var ds = planDiffs(f), A0 = sumCats(f), P0 = sumCats(p), sp = foodScore(p);
    if (!ds.length) return '<div class="savedline">' + esc(t('pvOnPlan')) + '</div>';
    var sg = function (v) { v = Math.round(v); return (v > 0 ? '+' : '') + v; };
    return '<div class="todo small"><div class="lab accent">' + esc(t('pvTitle')) + '</div>' +
      ds.map(function (d) { return '<div class="trow"><span>' + esc(d.n) + '</span><span class="strong">' + esc(d.lim ? (d.had ? t('pvHadLim') : t('pvSkipLim')) : t('pvRow', { p: d.pl, h: d.had })) + '</span></div>'; }).join('') +
      '<div class="trow"><span>' + esc(t('pvProt')) + '</span><span class="strong">' + sg(A0.p - P0.p) + ' g</span></div>' +
      '<div class="trow"><span>' + esc(t('pvEnergy')) + '</span><span class="strong">' + sg(A0.k - P0.k) + ' kcal</span></div>' +
      '<div class="trow"><span>' + esc(t('foodScore')) + '</span><span class="strong">' + esc(t('pvScore', { p: sp, a: f.score != null ? f.score : foodScore(f) })) + '</span></div></div>';
  }
  function viewFoodCheck() {
    var y = addDays(today(), -1), ys = peekDay(y) && peekDay(y).food, h = '', TG = targets();
    var morning = new Date().getHours() < 15;
    if (!isSaved(ys) && planOfDay(ys) && !UI.yEdit) {
      h += '<section class="card"><div class="row"><h2>' + esc(t('yFoodTitle')) + '</h2></div><p class="strong">' + esc(t('pvAsk')) + '</p>' +
        '<div class="grid2"><button class="primary" data-a="pvYes">' + esc(t('pvYes')) + '</button><button class="secondary" data-a="pvChange">' + esc(t('pvChange')) + '</button></div></section>';
    } else if (!isSaved(ys) && (morning || UI.yEdit || (ys && ys.c && Object.keys(ys.c).length))) {
      var fy = foodOf(y);
      h += '<section class="card"><div class="row"><h2>' + esc(t('yFoodTitle')) + '</h2><button class="link small" data-a="tab" data-to="food">' + esc(t('foodGuideLink')) + '</button></div><p class="small muted">' + esc(t(planOfDay(fy) ? 'pvEditIntro' : 'yFoodIntro')) + '</p>' +
        catEditor(fy, 'y') + macroBars(sumCats(fy), TG) + nutBlock(fy, 'y') + '<button class="primary" data-a="saveDay" data-d="y">' + esc(t('saveYesterday')) + '</button></section>';
    } else if (isSaved(ys)) {
      h += '<section class="card"><div class="row"><h2>' + esc(t('yFoodTitle')) + '</h2><span class="savedline">' + esc(t('foodSaved', { s: ys.score + ' / 100', p: ys.protein })) + '</span></div>' + viewDeviation(ys) + nutBlock(ys, 'ys') +
        '<button class="link small" data-a="toggleBreak">' + esc(UI.showBreak ? t('hideBreakdown') : t('showBreakdown')) + '</button>' + (UI.showBreak ? viewBreakdown(ys) : '') +
        '<button class="link small" data-a="editDay" data-d="y">' + esc(t('editYesterday')) + '</button></section>';
    }
    var ft = foodOf(today()), saved = isSaved(ft), hasPlan = !!planOfDay(ft);
    h += '<section class="card"><div class="row"><h2>' + esc(t('tFoodTitle')) + '</h2>' + (saved ? '<span class="savedline">' + esc(t('foodSavedShort', { s: ft.score })) + '</span>' : hasPlan ? '<span class="savedline">' + esc(t('pvPlanned')) + '</span>' : '') + '</div>';
    if (saved && !UI.editT) return h + viewDeviation(ft) + '<button class="link small" data-a="editDay" data-d="t">' + esc(t('editYesterday')) + '</button></section>';
    var miss = isSaved(ys) ? foodParts(ys).filter(function (x) { return x[1] < x[2]; }).slice(0, 2) : [];
    var dev = isSaved(ys) ? planDiffs(ys).slice(0, 2) : [];
    h += '<p class="small muted">' + esc(t(hasPlan ? 'pvLogIntro' : 'pvPlanIntro')) + '</p>';
    if (miss.length || dev.length) h += '<div class="todo small"><div class="lab accent">' + esc(t('planFix')) + '</div>' +
      dev.map(function (d) { return esc(t('pvYest', { n: d.n, v: d.lim ? (d.had ? t('pvHadLim') : t('pvSkipLim')) : t('pvRow', { p: d.pl, h: d.had }) })); }).concat(miss.map(function (x) { return esc(W.SCORE_PARTS[L()][x[0]][1]); })).join('<br>') + '</div>';
    var empty = !Object.keys(ft.c || {}).some(function (k) { return ft.c[k]; }), src = ys && (planOfDay(ys) || (ys.c && ys));
    if (empty && !hasPlan && src && Object.keys(src.c || {}).length) h += '<button class="link small" data-a="pvCopy">' + esc(t('pvCopy')) + '</button>';
    h += catEditor(ft, 't') + macroBars(sumCats(ft), TG, 'plan') + nutBlock(ft, 't', true);
    return h + (hasPlan ? '<button class="primary" data-a="saveDay" data-d="t">' + esc(t('pvSaveAte')) + '</button><button class="link small" data-a="pvPlan">' + esc(t('pvReplan')) + '</button>'
      : '<button class="primary" data-a="pvPlan">' + esc(t('pvSavePlan')) + '</button><button class="link small" data-a="saveDay" data-d="t">' + esc(t('saveToday')) + '</button>') + '</section>';
  }
  // ---------- burst sheet ----------
  // ---------- burst results over time + weight logging ----------
  function burstHist() {
    var by = {};
    Object.keys(S.days || {}).sort().forEach(function (d) {
      var b = (S.days[d] || {}).b || [];
      b.forEach(function (r) { if (!r || r.n == null || r.n === '' || isNaN(+r.n)) return; var x = by[r.ex] = by[r.ex] || {}; (x[d] = x[d] || []).push(+r.n); });
    });
    return by;
  }
  function burstResults() {
    var by = burstHist(), ids = Object.keys(by).filter(function (id) { return exL(id)[3]; });
    var h = '<div class="lab">' + esc(t('burstResTitle')) + '</div><section class="card">';
    if (!ids.length) return h + '<p class="small muted">' + esc(t('burstResEmpty')) + '</p></section>';
    ids.forEach(function (id) {
      var e = exL(id), days = Object.keys(by[id]).sort(), best = days.map(function (d) { return Math.max.apply(null, by[id][d]); });
      var last = best[best.length - 1], prev = best.length > 1 ? best[best.length - 2] : null, diff = prev == null ? null : last - prev;
      h += '<details class="exh"><summary><span class="strong small">' + esc(e[0]) + '</span><span class="small accent strong nowrap">' + (best.length > 1 && best[0] !== last ? best[0] + ' → ' : '') + last + ' ' + esc(e[3]) + '</span></summary>' +
        (diff != null ? '<div class="tiny ' + (diff >= 0 ? 'accent' : 'muted') + '">' + esc(t('burstVsLast', { d: (diff > 0 ? '+' : '') + diff, u: e[3] })) + '</div>' : '') +
        (best.length > 1 ? '<div class="tiny muted">' + esc(t('burstBest', { u: e[3] })) + '</div>' + lineChart(days.slice(-10).map(function (d, i) { return [fmtDate(d), best.slice(-10)[i]]; })) : '') +
        days.slice(-6).reverse().map(function (d) { return '<div class="trow small"><span class="muted">' + esc(fmtDate(d)) + '</span><span>' + by[id][d].join(' / ') + ' ' + esc(e[3]) + '</span></div>'; }).join('') + '</details>';
    });
    return h + '</section>';
  }
  function weightEntry() {
    var w = UI.wl || {}, lastW = wlog().filter(function (x) { return x.weight; }).slice(-1)[0];
    return '<div class="wlform"><div class="strong small">' + esc(t('wlTitle')) + '</div>' + (lastW ? '<div class="tiny muted">' + esc(t('wlLast', { w: dec(lastW.weight), d: fmtDate(lastW.date) })) + '</div>' : '') +
      '<div class="grid2"><label class="small">' + esc(t('wlWeight')) + '<input type="number" inputmode="decimal" step="0.1" min="20" max="400" value="' + (w.weight || '') + '" data-in="wl" data-k="weight"></label>' +
      '<label class="small">' + esc(t('wlWaist')) + '<input type="number" inputmode="decimal" step="0.5" min="30" max="250" value="' + (w.waist || '') + '" data-in="wl" data-k="waist"></label>' +
      '<label class="small">' + esc(t('wlBf')) + '<input type="number" inputmode="decimal" step="0.1" min="3" max="70" value="' + (w.bf || '') + '" data-in="wl" data-k="bf"></label></div>' +
      (UI.wlErr ? '<p class="small" style="color:var(--warn)">' + esc(t('wlErr')) + '</p>' : '') + '<button class="secondary" data-a="wlSave">' + esc(t('save')) + '</button></div>';
  }
  function viewBurstSheet() {
    var s = UI.sheet, e = exL(S.setup.ex[s.i]), last = lastResult(S.setup.ex[s.i], today());
    var notes = [t('talkNote0'), t('talkNote1'), t('talkNote2')];
    return '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(e[0]) + '">' +
      '<div class="row"><div><div class="muted small">' + esc(t('burst')) + ' ' + (s.i + 1) + ' / 3</div><h2 class="h2big">' + esc(e[0]) + '</h2></div><button class="round" aria-label="' + esc(t('close')) + '" data-a="closeSheet">×</button></div>' +
      '<section class="card"><div class="strong">' + esc(t('sheetTalkQ')) + '</div>' +
      [t('talk0'), t('talk1'), t('talk2')].map(function (x, i) { return '<button class="opt wide' + (s.talk === i ? ' on' : '') + '" aria-pressed="' + (s.talk === i) + '" data-a="talk" data-v="' + i + '">' + esc(x) + '</button>'; }).join('') +
      (s.talk != null ? '<p class="small muted">' + esc(notes[s.talk]) + '</p>' : '') + '</section>' +
      (e[2] ? '<section class="card"><div class="strong">' + esc(e[2]) + '</div>' + stepper('rep', 'n', s.n, '') +
        '<p class="small muted">' + (last != null ? esc(t('lastTime', { v: last + ' ' + e[3] })) + ' ' : '') + esc(t('optionalCount')) + '</p></section>' : '') +
      '<button class="primary" data-a="saveBurst">' + esc(t('saveBack')) + '</button></div></div>';
  }

  // ---------- 3-minute burst timer ----------

  // ---------- tap counter: big + button, a buzz on every tap, a longer buzz every 5, voice at the target ----------
  function cntDigits(n) { var d = String(n); while (d.length < 3) d = '0' + d; return d.split('').map(function (x) { return '<span>' + x + '</span>'; }).join(''); }
  function cntBox(key, target) {
    if (!UI.cnt || UI.cnt.key !== key) UI.cnt = { key: key, n: 0 };
    UI.cnt.target = target || 0;
    return '<div class="tapc"><div class="small muted center">' + esc(t('cntTitle')) + (target ? ' · ' + esc(t('cntTarget', { n: target })) : '') + '</div>' +
      '<div class="cntnum" id="cntnum" role="status" aria-live="polite">' + cntDigits(UI.cnt.n) + '</div>' +
      '<div class="cntbtns"><button class="cntb rs" data-cnt="0" aria-label="' + esc(t('cntReset')) + '">↺</button><button class="cntb" data-cnt="-1" aria-label="−1">−</button><button class="cntb plus" data-cnt="1" aria-label="+1">+</button></div>' +
      '<p class="tiny muted center">' + esc(t('cntHint')) + '</p></div>';
  }
  function cntTap(d) {
    var c = UI.cnt; if (!c) return;
    c.n = d === 0 ? 0 : Math.max(0, c.n + d);
    var buzz = d === 0 ? [60, 60, 60] : d < 0 ? 15 : (c.target && c.n === c.target) ? [300, 120, 300, 120, 300] : c.n % 5 === 0 ? 180 : 35;
    try { if (navigator.vibrate) navigator.vibrate(buzz); } catch (e) {}
    if (d > 0 && c.target && c.n === c.target) say(t('cntSayDone', { n: c.n }));
    var el = document.getElementById('cntnum'); if (el) el.innerHTML = cntDigits(c.n);
    var sv = document.getElementById('cntsave'); if (sv) sv.textContent = t('cntSave', { n: c.n, k: UI.csheet ? UI.csheet.lab : '' });
  }
  function viewCntSheet() {
    var c = UI.csheet, tg = parseInt(c.tg, 10) || 0;
    return '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(c.ex) + '"><div class="row"><div><div class="muted small">' + esc(t('cntSetLab', { k: c.lab })) + '</div><h2>' + esc(c.ex) + '</h2></div><button class="round" aria-label="' + esc(t('close')) + '" data-a="cntClose">×</button></div>' +
      cntBox('set:' + c.ex + ':' + c.k, tg) + '<button class="primary" id="cntsave" data-a="cntLog">' + esc(t('cntSave', { n: UI.cnt.n, k: c.lab })) + '</button></div></div>';
  }
  function viewBurstTimer() {
    var b = UI.btimer, e = exL(S.setup.ex[b.i]), m = Math.floor(b.left / 60), s = b.left % 60;
    var cue = b.left === 0 ? t('btDone') : b.left <= 10 ? t('btLast') : b.left <= 90 ? t('btHalf') : t('btGo');
    var pct = Math.round(100 * (180 - b.left) / 180);
    return '<div class="scrim"><div class="sheet timersheet" role="dialog" aria-modal="true" aria-label="' + esc(e[0]) + '">' +
      '<div class="row"><div><div class="muted small">' + esc(t('burst')) + ' ' + (b.i + 1) + ' / 3</div><h2 class="h2big">' + esc(e[0]) + '</h2></div><button class="round" aria-label="' + esc(t('close')) + '" data-a="btClose">×</button></div>' +
      '<div class="tclock" role="timer" aria-live="off">' + m + ':' + pad(s) + '</div><div class="meter big"><div style="width:' + pct + '%"></div></div>' +
      '<p class="center strong" aria-live="polite">' + esc(cue) + '</p>' + (e[2] ? cntBox('burst' + b.i, 0) : '') + '<p class="small muted center">' + esc(t('todayVigorous')) + '</p><p class="small">' + esc(e[1]) + '</p>' +
      (b.left > 0 ? '<button class="primary" data-a="btToggle">' + esc(b.running ? t('pause') : (b.left < 180 ? t('resume') : t('start'))) + '</button>' : '') +
      '<button class="' + (b.left > 0 ? 'secondary' : 'primary') + '" data-a="btFinish">' + esc(t('btFinishBtn')) + '</button></div></div>';
  }
  var wakeLock = null;
  function keepAwake(on) {
    try {
      if (on && navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then(function (w) { wakeLock = w; }).catch(function () {});
      if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) {}
  }
  function btTick() {
    var b = UI.btimer; if (!b) return stopTicker();
    b.left--;
    if (b.left === 90) beep(1);
    if (b.left <= 3 && b.left > 0) beep(1);
    if (b.left <= 0) { b.left = 0; b.running = false; stopTicker(); keepAwake(false); beep(3); }
    rerender();
  }

  // ---------- food guide ----------
  function viewFood() {
    var d = diet(), names = W.DIETS.filter(function (x) { return d[x.id]; }).map(function (x) { return x[L()]; });
    var noFish = d.vegetarian || d.vegan || d.fishallergy;
    var h = '<main class="screen">' + backLink('today', t('tabToday')) + '<h1>' + esc(t('foodTitle')) + '</h1><p class="muted small">' + esc(t('foodIntro')) + ' ' + esc(t('showingFor', { d: names.length ? names.join(', ') : t('noRestrictions') })) + '</p>';
    h += focusCard();
    h += '<section class="card hero"><div class="lab light">' + esc(t('targets')) + '</div><div class="grid2">' +
      W.TARGETS[L()].map(function (x) {
        var a = x[0].replace('{p}', protTarget()).replace('75–90 g', grainsTarget()).replace('{fish}', noFish ? '1.6–2 g' : '200–300 g');
        var b = x[1].replace('{w}', nums().basis).replace(' (women–men)', '').replace(' (femmes–hommes)', '').replace('{fishLabel}', noFish ? (L() === 'fr' ? 'EPA+DHA par jour (huile d\'algue)' : 'EPA+DHA a day (algae oil)') : (L() === 'fr' ? 'poisson gras par semaine' : 'fatty fish a week'));
        if (x[1].indexOf('processed') >= 0 || x[1].indexOf('charcuterie') >= 0) { if (d.vegetarian || d.vegan || d.pescatarian) b = L() === 'fr' ? 'boissons sucrées' : 'sugary drinks'; }
        return '<div class="target"><div class="tv">' + esc(a) + '</div><div class="small">' + esc(b) + '</div></div>';
      }).join('') + '</div></section>';
    h += '<section class="card rec"><div class="lab accent">' + esc(t('eatMore')) + '</div>' + W.MORE.filter(allowed).map(function (m) {
      var x = m[L()], exTxt = (d.glutenfree && m.gf) ? m.gf[L()] : x[2];
      return '<div class="item"><div class="row"><span class="strong">' + esc(x[0]) + '</span><span class="tag">' + esc(x[1]) + '</span></div><div class="small muted">' + esc(exTxt) + '</div><div class="small">' + esc(x[3]) + '</div></div>';
    }).join('') + '</section>';
    h += dressCard();
    h += '<section class="card"><div class="lab accent">' + esc(t('protTable')) + '</div><p class="small">' + esc(t('protTableIntro', { t: protTarget() })) + '</p>' +
      W.PROT_TABLE.filter(allowed).map(function (p) { return '<div class="trow"><span>' + esc(p[L()]) + '</span><span class="strong">' + esc(L() === 'fr' ? p.g.replace('.', ',') : p.g) + '</span></div>'; }).join('') +
      '<p class="tiny muted">' + esc(t('protSource')) + '</p></section>';
    h += '<section class="card"><div class="lab warn">' + esc(t('limitTitle')) + '</div>' + W.LESS.filter(allowed).map(function (m) {
      var x = m[L()]; return '<div class="item"><div class="row"><span class="strong small">' + esc(x[0]) + '</span><span class="warn small strong right">' + esc(x[1]) + '</span></div><div class="small">' + esc(x[2]) + '</div></div>';
    }).join('') + '</section>';
    h += '<section class="card dark"><div class="lab mint">' + esc(t('gapsTitle')) + '</div>' + W.GAPS[L()].map(function (g) { return '<p><strong>' + esc(g[0]) + '</strong> <span class="soft">' + esc(g[1]) + '</span></p>'; }).join('') + '</section>';
    h += '<section class="card"><div class="lab accent">' + esc(t('scoreTitle')) + '</div><p class="small">' + esc(t('scoreExplain')) + '</p>' +
      Object.keys(W.SCORE_PARTS[L()]).map(function (k) { return '<div class="trow small"><span>' + esc(W.SCORE_PARTS[L()][k][0]) + '</span><span class="strong">' + (k === 'fv' ? 20 : 10) + '</span></div>'; }).join('') + '</section>';
    h += '<section class="card"><div class="lab">' + esc(t('plateTitle')) + '</div><p class="small">' + esc(t('plateIntro')) + '</p>' +
      [[t('carb'), 45, 65], [t('fat'), 20, 35], [t('prot'), 10, 35]].map(function (m) {
        return '<div class="macro"><div class="row small"><span class="strong">' + esc(m[0]) + '</span><span class="strong">' + m[1] + '–' + m[2] + ' %</span></div><div class="range"><div style="left:' + m[1] + '%;width:' + (m[2] - m[1]) + '%"></div></div></div>';
      }).join('') + '<p class="small">' + esc(t('plateFats')) + '</p><p class="small muted">' + esc(t('plateYou')) + '</p><p class="tiny muted">' + esc(t('plateSrc')) + '</p></section>';
    h += '<p class="tiny muted">' + esc(t('disclaimer')) + '</p></main>';
    return h;
  }

  // ---------- why ----------
  function viewWhy(onboard) {
    var ic = W.INTRO[L()][UI.whyIntro || 0], wi = UI.whyIntro || 0;
    var slides = onboard ? '' : '<section class="introcard compact"><div class="kicker">' + esc(t('whyProgram')) + ' · ' + (wi + 1) + ' / ' + NI() + '</div><h2>' + esc(ic[0]) + '</h2><p>' + esc(ic[1]) + '</p><div class="row"><div class="dots">' +
      W.INTRO[L()].map(function (x, i) { return '<span class="' + (i === wi ? 'on' : '') + '"></span>'; }).join('') + '</div><div class="row gap"><button class="round dk" aria-label="' + esc(t('back')) + '" data-a="slide" data-d="-1">‹</button><button class="round dk" aria-label="' + esc(t('next')) + '" data-a="slide" data-d="1">›</button></div></div></section>';
    var h = '<main class="screen">' + (onboard ? '<button class="back" data-a="introBack"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + esc(t('back')) + '</button>' : backLink('today', t('tabToday'))) + '<h1>' + esc(t('whyTitle')) + '</h1>' + slides + '<p class="muted small">' + esc(t('whySub')) + '</p>';
    W.WHY[L()].forEach(function (c, i) {
      var open = UI.why === i;
      h += '<section class="card acc' + (open ? ' open' : '') + '" id="why' + i + '"><button class="acch" aria-expanded="' + open + '" data-a="why" data-i="' + i + '"><span class="num">' + (i + 1) + '</span><span class="grow strong">' + esc(c[0]) + '</span><span aria-hidden="true">' + (open ? '−' : '+') + '</span></button>';
      if (open) h += '<div class="accb"><div class="lab">' + esc(t('sci')) + '</div><p class="small">' + esc(c[1]) + '</p><div class="lab">' + esc(t('means')) + '</div><p>' + esc(c[2]) + '</p><div class="todo"><div class="lab accent">' + esc(t('todo')) + '</div><p class="strong">' + esc(c[3]) + '</p></div></div>';
      h += '</section>';
    });
    if (onboard) h += '<button class="primary" data-a="introNext">' + esc(t('continueSetup')) + '</button>';
    else if (UI.whyFrom === 'today') h += '<button class="returnbar" data-a="go" data-to="today">‹ ' + esc(t('backToToday')) + '</button>';
    return h + '<p class="tiny muted">' + esc(t('disclaimer')) + '</p></main>';
  }

  // ---------- progress ----------
  function weekData(mon) {
    var b = 0, vig = 0, fs = [], pr = [], mv = 0, lg = 0, pd = 0, op = 0;
    for (var i = 0; i < 7; i++) {
      var d = S.days[addDays(mon, i)]; if (!d) continue;
      (d.b || []).forEach(function (x) { if (x) { b++; if (x.talk >= 1) vig++; } });
      if (isSaved(d.food)) { fs.push(d.food.score); pr.push(d.food.protein); if (d.food.mv) mv++; if (d.food.lg) lg++; if (planOfDay(d.food)) { pd++; if (onPlan(d.food)) op++; } }
    }
    var avg = function (a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; };
    return { b: b, vig: vig, vigPct: b ? Math.round(100 * vig / b) : null, food: avg(fs), prot: avg(pr), mv: mv, lg: lg, pd: pd, op: op, any: b || fs.length };
  }
  function nextCheck() {
    if (!S.checks.length) return 0;
    var last = S.checks[S.checks.length - 1].date; return Math.max(0, 28 - daysBetween(last, today()));
  }
  function viewProgress() {
    var mon = monday(today()), weeks = [];
    for (var i = 7; i >= 0; i--) weeks.push(addDays(mon, -7 * i));
    var wd = weeks.map(weekData), labels = weeks.map(function (w, i) { return i === weeks.length - 1 ? t('wkThis') : fmtDate(w); }), cur = wd[wd.length - 1], last7 = weekData(addDays(today(), -6));
    var h = '<main class="screen"><h1>' + esc(t('progTitle')) + '</h1>';
    h += '<section class="card dark"><div class="lab mint">' + esc(t('weekAuto')) + '</div><p>' + esc(t('weekSummary', { b: last7.b, v: last7.vig, f: last7.food == null ? '–' : Math.round(last7.food), p: last7.prot == null ? '–' : Math.round(last7.prot), m: last7.mv })) + '</p>' + (last7.pd ? '<p>' + esc(t('pvSummary', { o: last7.op, n: last7.pd })) + '</p>' : '') + (planOn() ? (function () { var p7 = { s: 0, b: 0 }; for (var j = 0; j < 7; j++) { var dd = addDays(today(), -j), l = (S.plan || {})[dd], bb = (S.bat || {})[dd]; if (l && l.done) p7.s++; if ((l && l.bat) || (bb && (bb.am || bb.pm))) p7.b++; } return '<p>' + esc(t('planSummary', p7)) + '</p>'; })() : '') + '</section>';
    var due = nextCheck();
    h += due === 0 ? '<button class="cta" data-a="startBC"><span>' + esc(t('bodyDue')) + '</span><span class="mint">' + esc(t('bodyStart')) + ' →</span></button>'
      : '<div class="cta light muted"><span>' + esc(t('bcNextOn', { date: fmtDate(addDays(today(), due)) })) + '</span><span class="small">' + esc(t('bodyDueIn', { d: due })) + '</span></div>';
    h += '<p class="tiny muted">' + esc(t('weeksNote')) + '</p>';
    if (planOn()) {
      var pw = weeks.map(planWeekStats);
      h += '<div class="lab">' + esc(t('myPlanProg')) + '</div><section class="card"><div class="row"><span class="strong">' + esc(t('planSessions')) + '</span><span class="accent strong">' + pw[pw.length - 1].s + ' / 7</span></div>' + bars(pw.map(function (x) { return x.s; }), 7, 6, labels) +
        '<div class="row"><span class="strong">' + esc(t('batDays')) + '</span><span class="accent strong">' + pw[pw.length - 1].b + ' / 7</span></div>' + bars(pw.map(function (x) { return x.b; }), 7, 6, labels) + '</section>' + trainingLog(weeks, labels) + batProgress();
    }
    h += '<div class="lab">' + esc(t('effortTitle')) + '</div>';
    var tgt = protTarget();
    [[t('burstsDone'), wd.map(function (w) { return w.any ? w.b : null; }), 21, 15, t('burstsNote'), cur.b + ' / 21'],
     [t('vigShare'), wd.map(function (w) { return w.vigPct; }), 100, 70, t('vigNote'), cur.vigPct == null ? '–' : cur.vigPct + '%'],
     [t('foodScore'), wd.map(function (w) { return w.food; }), 100, 65, t('foodNote'), cur.food == null ? '–' : Math.round(cur.food) + ' / 100'],
     [t('proteinAvg'), wd.map(function (w) { return w.prot; }), Math.max(tgt, 1), tgt * 0.9, t('protNote', { t: tgt }), cur.prot == null ? '–' : Math.round(cur.prot) + ' g'],
     [t('suppDays'), wd.map(function (w) { return w.any ? w.mv : null; }), 7, 6, t('suppNote'), cur.mv + ' / 7']
    ].forEach(function (g) {
      h += '<section class="card"><div class="row"><span class="strong">' + esc(g[0]) + '</span><span class="accent strong">' + esc(g[5]) + '</span></div>' + bars(g[1], g[2], g[3], labels) + '<p class="small muted">' + esc(g[4]) + '</p></section>';
    });
    var n = nums(), lg = wlog().slice(-8), tw = +su().target && su().goal !== 'keep' ? +su().target : null;
    h += burstResults();
    h += '<div class="lab">' + esc(t('weightTitle')) + '</div><section class="card">' + weightEntry() + numbersCard(n);
    h += '<div class="strong small">' + esc(t('colWeight')) + '</div>' + lineChart(lg.filter(function (x) { return x.weight; }).map(function (x) { return [fmtDate(x.date), x.weight]; }), tw, n.lo, n.hi);
    var wr = lg.filter(function (x) { return x.waist && su().height; }).map(function (x) { return [fmtDate(x.date), Math.round(x.waist / su().height * 100) / 100]; });
    if (wr.length) h += '<div class="strong small">' + esc(t('colWhtr')) + '</div>' + lineChart(wr, 0.5, 0.4, 0.49);
    var bfp = lg.filter(function (x) { return x.bf; }).map(function (x) { return [fmtDate(x.date), x.bf]; }), bfr = bfRange();
    if (bfp.length) h += '<div class="strong small">' + esc(t('colBf')) + '</div>' + lineChart(bfp, null, bfr[0], bfr[1], true) + '<p class="tiny muted">' + esc(t('bfNote', { lo: bfr[0], hi: bfr[1] })) + '</p>';
    if (+su().target && su().goal !== 'keep') { var diff = Math.round((curWeight() - su().target) * 10) / 10; var reached = su().goal === 'lose' ? diff <= 0 : diff >= 0; h += '<div class="savedline">' + esc(reached ? t('reached') : t('toGo', { k: Math.abs(diff) })) + ' · ' + esc(curWeight()) + ' → ' + esc(su().target) + ' kg</div>'; }
    h += '</section>';
    var last7 = weekData(addDays(today(), -6));
    h += '<div class="lab">' + esc(t('targetsVs')) + '</div><section class="card">' + [
      [t('prot'), protTarget() + ' g / ' + t('perDay'), last7.prot == null ? '–' : Math.round(last7.prot) + ' g', last7.prot != null && last7.prot >= protTarget() * 0.9],
      [t('grains'), grainsTarget() + ' / ' + t('perDay'), '', null],
      [t('fv'), '400 g / ' + t('perDay'), '', null],
      [t('lgRow'), '7 / ' + t('perWeek'), last7.lg, last7.lg >= 6],
      [t('foodScore'), '100', last7.food == null ? '–' : Math.round(last7.food), last7.food != null && last7.food >= 80],
      [t('burstsDone'), '21 / ' + t('perWeek'), last7.b, last7.b >= 21]
    ].map(function (r) { return '<div class="trow small"><span>' + esc(r[0]) + '</span><span class="right"><span class="muted">' + esc(t('targetWord')) + ' ' + esc(r[1]) + '</span>' + (r[2] !== '' ? ' · <strong class="' + (r[3] ? 'accent' : '') + '">' + esc(r[2]) + '</strong>' : '') + '</span></div>'; }).join('') +
      '<p class="tiny muted">' + esc(t('targetsNote')) + '</p></section>';
    h += '<div class="lab">' + esc(t('resultsTitle')) + '</div><section class="card">';
    if (!S.checks.length) h += '<p class="small muted">' + esc(t('noData')) + '</p>';
    else {
      var cs = S.checks.slice(-4);
      h += '<div class="tbl"><div class="tr th"><span></span>' + cs.map(function (c) { return '<span>' + esc(fmtDate(c.date)) + '</span>'; }).join('') + '</div>';
      [['colWeight', 'weight'], ['colWhtr', 'whtr'], ['colBreath', 'breath'], ['colChair', 'chair'], ['colPulse', 'bpm'], ['colWalk', 'walk'], ['colO3', 'o3']].forEach(function (r) {
        if (!cs.some(function (c) { return c[r[1]] != null; })) return;
        h += '<div class="tr"><span>' + esc(t(r[0])) + '</span>' + cs.map(function (c) { var v = c[r[1]]; if (v != null && r[1] === 'walk') v = Math.floor(v / 60) + ':' + pad(v % 60); if (v != null && r[1] === 'o3') v = v + '%'; return '<span class="strong">' + (v == null ? '–' : esc(v)) + '</span>'; }).join('') + '</div>';
      });
      h += '</div>';
    }
    h += '</section>';
    h += '<button class="cta light" data-a="go" data-to="heart"><span>' + esc(t('heartTitle')) + '</span><span class="accent">' + esc(S.heart.on ? t('phase', { n: (S.heart.stage || 0) + 1 }) : t('off')) + ' →</span></button>';
    return h + '</main>';
  }

  // ---------- body check ----------
  function viewBodyCheck() {
    var b = UI.bc, key = ['pulse', 'stairs', 'chair', 'body', 'walk'][b.step], prev = b.step === 5 ? (S.checks.length > 1 ? S.checks[S.checks.length - 2] : null) : (S.checks.length ? S.checks[S.checks.length - 1] : null);
    var h = '<main class="screen">' + backLink('progress', t('tabProgress')) + '<h1>' + esc(t('bcTitle')) + '</h1><p class="muted small">' + esc(t('bcSub')) + '</p>' +
      '<div class="steps">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<span class="' + (i <= b.step ? 'on' : '') + '"></span>'; }).join('') + '</div>';
    if (key === 'stairs') {
      h += '<section class="card"><div class="lab accent">2 / 5 · ' + esc(t('bc1')) + '</div><p>' + esc(t('bc1Body')) + '</p><p class="small muted">' + esc(t('bc1Scale')) + '</p><div class="grid5">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return opt(String(n), b.breath === n, false, 'bcBreath', 'data-v="' + n + '"'); }).join('') + '</div>' +
        '<p class="small muted">' + (prev && prev.breath != null ? esc(t('lastTime', { v: prev.breath })) + ' ' : '') + esc(t('bc1Lower')) + '</p></section>';
    } else if (key === 'chair') {
      h += '<section class="card"><div class="lab accent">3 / 5 · ' + esc(t('bc2')) + '</div><p>' + esc(t('bc2Body')) + '</p>' +
        '<div class="countdown">' + (UI.timer && UI.timer.kind === 'chair' ? '0:' + pad(UI.timer.left) : '0:30') + '</div>' +
        '<button class="secondary" data-a="chairTimer">' + esc(t('startTimer')) + '</button>' + stepper('bcStep', 'chair', b.chair, t('stands')) +
        '<p class="small muted">' + (prev && prev.chair != null ? esc(t('lastTime', { v: prev.chair })) + ' ' : '') + esc(t('bc2Higher')) + '</p></section>';
    } else if (key === 'pulse') {
      var site = S.pulseSite || 'wrist';
      h += '<section class="card"><div class="lab accent">1 / 5 · ' + esc(t('bc3')) + '</div><p>' + esc(t('bc3Body')) + '</p>' +
        '<div class="opts">' + opt(t('pulseWristBtn'), site === 'wrist', false, 'pulseSite', 'data-v="wrist"') + opt(t('pulseNeckBtn'), site === 'neck', false, 'pulseSite', 'data-v="neck"') + '</div><p class="small">' + esc(t(site === 'neck' ? 'pulseNeck' : 'pulseWrist')) + '</p>' +
        '<div class="countdown">' + (UI.timer && UI.timer.kind === 'pulse' ? '0:' + pad(UI.timer.left) : '0:30') + '</div><button class="secondary" data-a="pulseTimer">' + esc(t('startTimer')) + '</button>' +
        stepper('bcStep', 'beats', b.beats, t('beatsIn30', { b: b.beats * 2 })) +
        '<p class="small muted">' + (prev && prev.bpm != null ? esc(t('lastTime', { v: prev.bpm })) + ' ' : '') + esc(t('bc3Lower')) + '</p></section>';
    } else if (key === 'body') {
      h += '<section class="card"><div class="lab accent">4 / 5 · ' + esc(t('bcBody')) + '</div><p class="small">' + esc(t('bcBodyIntro')) + '</p>' +
        '<label class="row">' + esc(t('weightKg')) + '<input class="short" type="number" inputmode="decimal" step="0.1" value="' + esc(b.weight) + '" data-in="bcw"></label>' +
        '<label class="row">' + esc(t('waistCm')) + '<input class="short" type="number" inputmode="decimal" step="0.5" value="' + esc(b.waist) + '" data-in="bcwaist"></label>' +
        '<details class="small"><summary class="accent">' + esc(t('waistHowTitle')) + '</summary><p>' + esc(t('waistHow')) + '</p></details></section>';
    } else if (key === 'walk') {
      h += '<section class="card"><div class="lab accent">5 / 5 · ' + esc(t('bc5')) + '</div><div class="strong">' + esc(t('walkTest')) + '</div><p class="small">' + esc(t('walkBody')) + '</p>' +
        '<div class="row"><span class="small muted">' + esc(t('minSec')) + '</span><span><input class="short" type="number" inputmode="numeric" min="0" max="59" value="' + esc(b.wm) + '" data-in="wm" aria-label="min"> : <input class="short" type="number" inputmode="numeric" min="0" max="59" value="' + esc(b.ws) + '" data-in="ws" aria-label="sec"></span></div>' +
        '<label class="row">' + esc(t('o3Lab')) + '<span><input class="short" type="number" inputmode="decimal" step="0.1" value="' + esc(b.o3) + '" data-in="o3"> %</span></label></section>';
    } else {
      var cur = S.checks[S.checks.length - 1];
      var rows = [['colBreath', prev && prev.breath, b.breath, -1], ['colChair', prev && prev.chair, b.chair, 1], ['colPulse', prev && prev.bpm, b.beats * 2, -1]];
      if (cur.weight != null) rows.push(['colWeight', prev && prev.weight, cur.weight, su().goal === 'gain' ? 1 : su().goal === 'lose' ? -1 : 0]);
      if (cur.whtr != null) rows.push(['colWhtr', prev && prev.whtr, cur.whtr, -1]);
      var cb = chairBelow(b.chair);
      h += '<section class="card hero"><div class="lab light">' + esc(t('bcResults')) + '</div>' + rows.map(function (r) {
        var better = r[1] != null && (r[2] - r[1]) * r[3] > 0;
        return '<div class="trow light"><span>' + esc(t(r[0])) + '</span><span class="strong">' + (r[1] != null ? esc(r[1]) + ' → ' : '') + esc(r[2]) + (better ? ' · ' + esc(t('better')) : '') + '</span></div>';
      }).join('') + (prev ? '' : '<p>' + esc(t('firstCheck')) + '</p>') + (cb ? '<p class="small">' + esc(cb.below ? t('chairNorm', { n: cb.thr }) : t('chairNormOk')) + '</p>' : '') + '</section><p class="tiny muted">' + esc(t('bcSrc')) + '</p>';
      return h + '<button class="primary" data-a="tab" data-to="progress">' + esc(t('seeProgress')) + '</button></main>';
    }
    return h + '<div class="row gap">' + (b.step === 4 ? '<button class="secondary" data-a="bcNext" data-skip="1">' + esc(t('skip')) + '</button>' : '') + '<button class="primary grow" data-a="bcNext">' + esc(t('next')) + '</button></div></main>';
  }

  // ---------- heart program ----------
  function viewHeart() {
    var h = '<main class="screen">' + backLink('progress', t('tabProgress')) + '<h1>' + esc(t('heartTitle')) + '</h1><p class="small muted">' + esc(t('heartIntro')) + '</p>';
    if (!S.heart.on) return h + '<section class="card"><p>' + esc(t('heartOffBody')) + '</p><button class="secondary" data-a="go" data-to="editSetup">' + esc(t('editProfile')) + '</button></section></main>';
    var st = S.heart.stage || 0, mon = monday(today()), ws = weekStats(mon, st);
    h += '<section class="card"><div class="lab">' + esc(t('buildUp')) + '</div>' + W.STAGES.map(function (s, i) {
      return '<div class="stage' + (i === st ? ' cur' : '') + (i < st ? ' past' : '') + '"><span class="dot"></span><div><div class="strong small">' + esc(s[L()][0]) + '</div><div class="small muted">' + esc(s[L()][1]) + '</div></div></div>';
    }).join('') + '<p class="tiny muted">' + esc(t('unlockRule')) + '</p></section>';
    h += '<section class="card"><div class="row"><div class="lab">' + esc(t('thisWeek')) + '</div><span class="small strong">' + esc(t('minWeek', { d: ws.min, t: weekTarget(st) })) + '</span></div>';
    for (var i = 0; i < 7; i++) {
      var dstr = addDays(mon, i), plan = weekPlan(st)[i], logged = S.hs[dstr] || {};
      if (!plan.length) { h += '<div class="wrow"><span class="wd">' + esc(t('days')[i]) + '</span><span class="muted small grow">–</span></div>'; continue; }
      plan.forEach(function (x, j) {
        var r = logged[x[0] + j];
        h += '<div class="wrow' + (dstr === today() ? ' today' : '') + '"><span class="wd">' + (j ? '' : esc(t('days')[i])) + '</span><span class="grow small">' + esc(t('sess')[x[0]]) + ' · ' + x[1] + ' min</span>' +
          (r ? '<span class="accent small strong">✓ ' + esc(r.min) + ' min · ' + esc(r.effort) + '/10</span>' : (dstr <= today() ? '<button class="pill sm" data-a="openLog" data-d="' + dstr + '" data-k="' + x[0] + '" data-j="' + j + '">' + esc(t('sessionLog')) + '</button>' : '')) + '</div>';
      });
    }
    h += '<button class="secondary" data-a="go" data-to="timer">' + esc(t('openTimer')) + '</button></section>';
    var weeks = []; for (var k = 7; k >= 0; k--) weeks.push(addDays(mon, -7 * k));
    var mins = weeks.map(function (w) { var s = weekStats(w, st); return (S.heart.stageStart && w < monday(S.heart.stageStart) && s.min === 0) ? null : s.min; });
    h += '<section class="card"><div class="strong">' + esc(t('weekBars')) + '</div>' + bars(mins, Math.max(weekTarget(st), 1), weekTarget(st) * 0.8, weeks.map(fmtDate)) +
      '<p class="small muted">' + esc(t('minWeek', { d: ws.min, t: weekTarget(st) })) + '</p></section>';
    return h + '<p class="tiny muted">' + esc(t('disclaimer')) + '</p></main>';
  }
  function viewLogSheet() {
    var l = UI.log, unit = l.k === 'int' ? t('rounds') : l.k === 'str' ? t('circuits') : t('km');
    return '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(t('logTitle')) + '"><div class="row"><div><div class="muted small">' + esc(fmtDate(l.d)) + '</div><h2 class="h2big">' + esc(t('sess')[l.k]) + '</h2></div><button class="round" aria-label="' + esc(t('close')) + '" data-a="closeLog">×</button></div>' +
      '<section class="card"><div class="strong">' + esc(t('minutes')) + '</div>' + stepper('logStep', 'min', l.min, '') + '</section>' +
      '<section class="card"><div class="strong">' + esc(t('effort')) + '</div><div class="grid5">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return opt(String(n), l.effort === n, false, 'logEffort', 'data-v="' + n + '"'); }).join('') + '</div></section>' +
      (l.k === 'int' || l.k === 'str' ? '<section class="card"><div class="strong">' + esc(unit) + '</div>' + stepper('logStep', 'num', l.num, unit) + '</section>' :
        l.k === 'rec' ? '' : '<section class="card"><label class="row"><span class="strong">' + esc(t('kmOpt')) + '</span><input class="short" type="number" inputmode="decimal" step="0.1" min="0" placeholder="–" value="' + (l.num == null ? '' : esc(l.num)) + '" data-in="km"></label><p class="small muted">' + esc(t('noGear')) + '</p></section>') +
      '<button class="primary" data-a="saveLog">' + esc(t('save')) + '</button></div></div>';
  }
  var PHASES = [['warm', 300]].concat([1, 2, 3, 4].reduce(function (a, r) { return a.concat([['hard', 240, r], ['easy', 180, r]]); }, [])).concat([['cool', 300]]);
  var JPHASES = [['warm', 300]].concat([1, 2, 3, 4, 5].reduce(function (a, r) { return a.concat([['fast', 180, r], ['slow', 180, r]]); }, [])).concat([['cool', 300]]);
  function progPhases() { return UI.timerProg === 'jw' ? JPHASES : PHASES; }
  function viewTimer() {
    var PH = progPhases(), tm = UI.timer && UI.timer.kind === 'int' ? UI.timer : { kind: 'int', idx: 0, left: PH[0][1], running: false };
    var p = PH[tm.idx] || PH[PH.length - 1];
    var label = { warm: t('warm'), hard: t('hard'), easy: t('easy'), cool: t('cool'), fast: t('fastLbl'), slow: t('slowLbl') }[p[0]];
    return '<main class="screen timer ' + p[0] + '">' + backLink(UI.timerBack || 'heart', t('back')) + '<h1>' + esc(UI.timerProg === 'jw' ? t('jwTitle') : t('timerTitle')) + '</h1>' + '<p class="small muted">' + esc(UI.timerProg === 'jw' ? t('jwWhat') : t('intWhat')) + '</p>' +
      '<div class="tphase">' + esc(label) + '</div>' + '<p class="tdo">' + esc(t('do_' + p[0])) + '</p>' + (p[2] ? '<div class="tround">' + esc(UI.timerProg === 'jw' ? t('roundOf5', { r: p[2] }) : t('round', { r: p[2] })) + '</div>' : '') +
      '<div class="tclock">' + Math.floor(tm.left / 60) + ':' + pad(tm.left % 60) + '</div>' +
      (function () { var PH = intPH(), nx = PH[tm.idx + 1], tot = tm.left; for (var q = tm.idx + 1; q < PH.length; q++) tot += PH[q][1]; var lb = { warm: t('warm'), hard: t('hard'), easy: t('easy'), cool: t('cool'), fast: t('fastLbl'), slow: t('slowLbl') }; return '<div class="tnext">' + (nx ? esc(t('nextUp', { x: lb[nx[0]] })) + ' · ' : '') + esc(t('totalLeft', { v: Math.floor(tot / 60) + ':' + pad(tot % 60) })) + '</div>'; })() +
      '<button class="primary" data-a="intToggle">' + esc(tm.running ? t('pause') : (tm.idx || tm.left !== PH[0][1] ? t('resume') : t('start'))) + '</button>' +
      '<button class="secondary" data-a="intFinish">' + esc(t('finish')) + '</button><button class="opt wide' + (S.voiceOff ? '' : ' on') + '" aria-pressed="' + !S.voiceOff + '" data-a="voiceTog">' + esc(t(S.voiceOff ? 'voiceOff' : 'voiceOn')) + '</button><p class="small muted">' + esc(UI.timerProg === 'jw' ? t('jwHint') : t('timerHint')) + '</p></main>';
  }

  // ---------- settings ----------
  function viewSettings() {
    var s0 = su(), dn = W.DIETS.filter(function (x) { return s0.diet && s0.diet[x.id]; }).map(function (x) { return x[L()]; });
    var facts = [[t('sex'), s0.sex === 'f' ? t('female') : s0.sex === 'm' ? t('male') : '–'], [t('age'), s0.age || '–'], [t('height'), s0.height ? s0.height + ' cm' : '–'],
      [t('weight'), curWeight() + ' kg'], [t('waistCm'), curWaist() ? curWaist() + ' cm' : '–'],
      [t('goal'), t(s0.goal === 'lose' ? 'goalLose' : s0.goal === 'gain' ? 'goalGain' : 'goalKeep') + (s0.target && s0.goal !== 'keep' ? ' · ' + s0.target + ' kg' : '')],
      [t('dietQ'), dn.length ? dn.join(', ') : t('noRestrictions')], [t('heartTitle'), S.heart.on ? t('phase', { n: (S.heart.stage || 0) + 1 }) : t('off')]];
    return '<main class="screen"><h1>' + esc(t('tabMe')) + '</h1>' +
      '<section class="card"><h2>' + esc(t('youTitle')) + '</h2>' + facts.map(function (f) { return '<div class="trow small"><span>' + esc(f[0]) + '</span><span class="strong right">' + esc(f[1]) + '</span></div>'; }).join('') +
      numbersCard(nums()) + '<button class="primary" data-a="go" data-to="editSetup">' + esc(t('editProfile')) + '</button></section>' +
      '<section class="card"><div class="row"><h2>' + esc(t('setLang')) + '</h2>' + langSwitch() + '</div></section>' +
      '<section class="card"><h2>' + esc(t('burstsTitle')) + '</h2><p class="small muted">' + esc(S.setup.times.map(function (x, i) { return x + ' ' + exL(S.setup.ex[i])[0]; }).join(' · ')) + '</p><button class="secondary" data-a="go" data-to="editSetup">' + esc(t('edit')) + '</button></section>' +
      '<section class="card"><h2>' + esc(t('calTitle')) + '</h2>' +
        (S.push && S.push.on ? '<div class="savedline">' + esc(t('pushStatusOn')) + '</div><div class="grid2"><button class="secondary" data-a="pushTest">' + esc(t('pushTestBtn')) + '</button><button class="secondary" data-a="pushOff">' + esc(t('pushOffBtn')) + '</button></div>'
          : (!pushSupported() ? '<p class="small muted">' + esc(t('pushUnsupported')) + '</p>' : pushBlockedByIos() ? '<p class="small">' + esc(t('pushIosInstall')) + '</p>' : '<p class="small">' + esc(t('pushBody')) + '</p><button class="primary" data-a="pushOn">' + esc(t('pushBtn')) + '</button>')) +
        '<div class="lab">' + esc(t('eveTitle')) + '</div><p class="small muted">' + esc(t('eveBody')) + '</p><div class="row"><div class="opts narrow">' + opt(t('eveOff'), !S.setup.eveOn, false, 'eveSet', 'data-v="0"') + opt(t('eveOn'), !!S.setup.eveOn, false, 'eveSet', 'data-v="1"') + '</div></div>' + (S.setup.eveOn ? '<label class="row">' + esc(t('eveTime')) + '<input type="time" class="short wide" value="' + esc(S.setup.eveTime || '21:00') + '" data-in="evetime"></label>' : '') +
        '<p class="small muted">' + esc(t('pushPrivacy')) + '</p><p class="small">' + esc(t('calBody')) + '</p><button class="secondary" data-a="ics">' + esc(t('calBtn')) + '</button></section>' +
      '<section class="card"><h2>' + esc(t('installTitle')) + '</h2><p class="small">' + esc(t('installBody')) + '</p></section>' +
      remSettings() + mfSettings() + suppSettings() +
      '<section class="card"><h2>' + esc(t('dataTitle')) + '</h2><p class="small">' + esc(t('dataBody')) + '</p><button class="secondary" data-a="export">' + esc(t('exportBtn')) + '</button>' +
      '<label class="secondary filebtn">' + esc(t('importBtn')) + '<input type="file" accept="application/json,.json" data-in="import" hidden></label><button class="danger" data-a="reset">' + esc(t('resetBtn')) + '</button></section>' +
      '<p class="tiny muted">' + esc(t('disclaimer')) + '</p></main>';
  }

  // ---------- my plan (weekly plan merged in) ----------
  var DAYN = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  function planOn() { return S.setup && S.setup.track === 'plan' && W.WP; }
  function dayName(dstr) { return DAYN[parse(dstr).getDay()]; }
  function planDay(dstr) { return W.WP.WO_PLAN[dayName(dstr)]; }
  function plog(dstr) { if (!S.plan) S.plan = {}; if (!S.plan[dstr]) S.plan[dstr] = {}; return S.plan[dstr]; }
  function figOf(k) { return W.WP.FIGS[k] || ''; }
  function plainOf(k) { return W.WP.PLAIN[k] ? '<p class="small muted">' + W.WP.PLAIN[k] + '</p>' : ''; }
  function ladderStep(ld) { if (!S.ladders) S.ladders = {}; return S.ladders[ld.key] != null ? S.ladders[ld.key] : ld.start; }
  function sessionTitle(wo) { return wo.type === 'strength' ? W.WP.WORKOUTS[wo.session].name : wo.label; }
  // ---------- BAT course (body alignment training) ----------
  // Each drill starts on a course day and runs until a later drill is added.
  var BAT_START = '2026-11-30';
  function batFig() {
    var body = function (x) {
      return '<circle cx="' + x + '" cy="20" r="10" fill="none" stroke="#888780" stroke-width="3"/>' +
        '<path d="M' + (x - 24) + ' 40 L' + (x + 24) + ' 40 M' + (x - 24) + ' 40 L' + (x - 18) + ' 104 L' + (x + 18) + ' 104 L' + (x + 24) + ' 40 M' + x + ' 30 L' + x + ' 40" fill="none" stroke="#888780" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="M' + (x - 26) + ' 42 L' + (x - 34) + ' 98 M' + (x + 26) + ' 42 L' + (x + 34) + ' 98" fill="none" stroke="#B4B2A9" stroke-width="3" stroke-linecap="round"/>';
    };
    var dot = function (x, y, n) { return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="#FBEFE5" stroke="#D85A30" stroke-width="2"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#A44E12">' + n + '</text>'; };
    return '<svg viewBox="0 0 340 128" width="100%" style="max-width:420px;display:block;margin:6px auto" role="img" aria-label="hand positions">' +
      body(90) + dot(80, 52, 1) + dot(100, 52, 1) + dot(68, 72, 2) + dot(112, 72, 2) +
      body(250) + dot(240, 54, 3) + dot(260, 54, 3) +
      '<text x="90" y="124" text-anchor="middle" font-size="10" fill="#888780">' + esc(t('batFront')) + '</text><text x="250" y="124" text-anchor="middle" font-size="10" fill="#888780">' + esc(t('batBack')) + '</text></svg>';
  }
  var BAT_DRILLS = [
    { day: 1, id: 'bodybreath', name: { en: 'Body Breathing', fr: 'Respiration corporelle' },
      why: { en: 'Calms the nervous system, softens the rib cage and reopens the spaces between the ribs.', fr: 'Apaise le système nerveux, assouplit la cage thoracique et rouvre les espaces entre les côtes.' },
      cue: { en: 'Let the lungs fill first. Don’t pull the air in hard through the nose. Feel where the ribs widen under your hands.', fr: 'Laissez d’abord les poumons se remplir. Ne tirez pas l’air fort par le nez. Sentez où les côtes s’ouvrent sous vos mains.' },
      pos: [
        { id: 'chest', sides: 1, setup: [['Set up: sit or stand tall, shoulders relaxed. Place a hand on the second rib from the top, on one side', 'Mise en place : assis ou debout, bien droit, épaules relâchées. Posez une main sur la deuxième côte en partant du haut, d’un côté', 15]], en: ['1 · Upper chest', 'A hand on the second rib from the top, left and right.'], fr: ['1 · Haut de la poitrine', 'Une main sur la deuxième côte en partant du haut, à gauche et à droite.'] },
        { id: 'side', sides: 1, setup: [['Move both hands to the side ribs, just under the armpits', 'Placez les deux mains sur les côtes latérales, juste sous les aisselles', 10]], en: ['2 · Under the armpits', 'Hands on the side ribs, both sides.'], fr: ['2 · Sous les aisselles', 'Mains sur les côtes latérales, des deux côtés.'] },
        { id: 'back', sides: 1, setup: [['Stand with your back lightly against a wall, feet a little away from it', 'Dos légèrement appuyé contre un mur, pieds un peu écartés du mur', 10]], en: ['3 · Upper back', 'Lean lightly against a wall and feel the upper back press into it, both sides.'], fr: ['3 · Haut du dos', 'Appuyez-vous légèrement contre un mur et sentez le haut du dos s’y presser, des deux côtés.'] },
        { id: 'free', sides: 0, setup: [['Hands down by your sides, stand or sit tall', 'Mains le long du corps, debout ou assis bien droit', 5]], en: ['4 · Free breathing', 'Hands down. Keep the widening everywhere at once.'], fr: ['4 · Respiration libre', 'Mains le long du corps. Gardez l’ouverture partout à la fois.'] }
      ] },
    { day: 2, id: 'downreg', pm: false, mins: [6, 9], name: { en: 'Down-Regulation Flow', fr: 'Flux de détente' },
      why: { en: 'Calms the nervous system, releases leftover tension along the spine and restores rib–lower back coordination through breath-led rotations on the floor.', fr: 'Apaise le système nerveux, relâche les tensions restantes le long de la colonne et rétablit la coordination côtes–bas du dos par des rotations guidées par la respiration, au sol.' },
      cue: { en: 'All three on your back on the floor. Pillow under the head if your neck or upper back is stiff, a folded towel under the buttocks if your lower back is stiff. Keep glutes and the front of the hips relaxed and never hold your breath.', fr: 'Les trois sur le dos, au sol. Un oreiller sous la tête si la nuque ou le haut du dos sont raides, une serviette pliée sous les fesses si le bas du dos est raide. Gardez fessiers et avant des hanches relâchés et ne bloquez jamais la respiration.' },
      pos: [
        { id: 'supine', fig: 'bat:supine', sides: 1, setup: [['Set up: lie on your back, calves and feet resting on a chair seat, hips, knees and ankles at 90 degrees. Squeeze a cushion lightly between the knees and rest your hands on the sides of your rib cage', 'Mise en place : allongé sur le dos, mollets et pieds posés sur l’assise d’une chaise, hanches, genoux et chevilles à 90 degrés. Serrez légèrement un coussin entre les genoux et posez les mains sur les côtés de la cage thoracique', 30]], en: ['1 · Supine breathing, about 20 breaths', 'Calves and feet resting on a chair seat, hips, knees and ankles at 90°, a cushion lightly squeezed between the knees. Hands on the sides of the rib cage. Exhale without using any muscle until the lower ribs close like two doors. With no air left, fingertips on the highest side rib you can reach; inhale and let the ribs push the fingertips away, staying relaxed.'], fr: ['1 · Respiration sur le dos, environ 20 respirations', 'Mollets et pieds posés sur l’assise d’une chaise, hanches, genoux et chevilles à 90°, un coussin légèrement serré entre les genoux. Mains sur les côtés de la cage thoracique. Expirez sans contracter de muscle jusqu’à ce que les côtes basses se ferment comme deux portes. Sans air, le bout des doigts sur la côte latérale la plus haute ; inspirez et laissez les côtes repousser les doigts, en restant relâché.'] },
        { id: 'kneerot', fig: 'bat:kneerot', sides: 1, setup: [['Move the chair away. Lie flat, lift both knees to the height that feels easiest, arms up as if holding a big watermelon', 'Écartez la chaise. Allongé, montez les deux genoux à la hauteur la plus facile, bras levés comme pour tenir une grosse pastèque', 20]], en: ['2 · Knee lift, arm raise, full-body rotation, 15–20 per side', 'No chair from here. Arms up as if holding a huge watermelon, knees lifted to the height that feels easiest. One arm leads across the body at about 45° and the whole body follows as one piece, chest and pelvis staying together. Let the breath drive it. Skip this one if your lower back tightens when the hips bend.'], fr: ['2 · Genoux levés, bras levés, rotation du corps, 15–20 par côté', 'Sans chaise à partir d’ici. Bras levés comme si vous teniez une grosse pastèque, genoux levés à la hauteur la plus confortable. Un bras guide en travers du corps à environ 45° et tout le corps suit d’un bloc, poitrine et bassin ensemble. Laissez la respiration guider. Passez cet exercice si le bas du dos se crispe quand les hanches se plient.'] },
        { id: 'legrot', fig: 'bat:legrot', sides: 1, setup: [['Lie flat, arms up. Place one heel just above the other kneecap to make a triangle', 'Allongé, bras levés. Posez un talon juste au-dessus de l’autre rotule pour former un triangle', 15]], en: ['3 · Single-leg flexion rotation, 10 per side', 'No chair. Same arms. Put one heel just above the other kneecap to make a triangle, build a little tension in the lower back on that side, then relax completely and roll over as one unit, letting skin and tissue glide. You can press the bent foot lightly into the floor to help. Come back with some effort, then switch sides.'], fr: ['3 · Rotation jambe fléchie, 10 par côté', 'Sans chaise. Mêmes bras. Posez un talon juste au-dessus de l’autre rotule pour former un triangle, créez un peu de tension dans le bas du dos de ce côté, puis relâchez tout et roulez d’un bloc, en laissant la peau et les tissus glisser. Vous pouvez appuyer légèrement le pied fléchi au sol pour aider. Revenez avec un peu d’effort, puis changez de côté.'] }
      ] },
    { day: 3, id: 'chestpelvis', pm: false, mins: [8, 10], name: { en: 'Chest-Pelvis Alignment', fr: 'Alignement poitrine-bassin' },
      why: { en: 'Most lower back tension comes from the chest and pelvis no longer working together. These two breathing drills restore the link between the diaphragm and the pelvic floor, so the lower back stops over-working and the spine can rest.', fr: 'La plupart des tensions du bas du dos viennent d’une poitrine et d’un bassin qui ne travaillent plus ensemble. Ces deux exercices de respiration rétablissent le lien entre le diaphragme et le plancher pelvien, pour que le bas du dos cesse de compenser et que la colonne se repose.' },
      cue: { en: 'Set-up for both: on your back, feet flat on a wall with hips and knees at 90°, second toes pointing up. A pillow or ball lightly squeezed between the knees to keep toes, knees and hips in line. Folded towel under the hips if your lower back lifts off the floor or the pelvis feels tight; small pillow under the neck if it is uncomfortable. Don’t change the movements: just feel the upper and lower body connect. The spine relaxes by itself in this position.', fr: 'Position pour les deux : sur le dos, pieds à plat contre un mur, hanches et genoux à 90°, deuxièmes orteils vers le plafond. Un coussin ou un ballon légèrement serré entre les genoux pour aligner orteils, genoux et hanches. Une serviette pliée sous les hanches si le bas du dos se décolle ou si le bassin est raide ; un petit coussin sous la nuque si elle est inconfortable. Ne modifiez pas les mouvements : sentez seulement le haut et le bas du corps se relier. La colonne se relâche d’elle-même dans cette position.' },
      pos: [
        { id: 'pelvlift', fig: 'bat:pelvlift', sides: 0, setup: [['Set up: lie on your back facing a wall, feet flat on it with hips and knees at 90 degrees. Small towel under the hips, a ball lightly between the knees, fingertips on the lower belly. Eyes closed, mouth soft', 'Mise en place : allongé sur le dos face au mur, pieds à plat dessus, hanches et genoux à 90 degrés. Petite serviette sous les hanches, un ballon légèrement serré entre les genoux, bout des doigts sur le bas du ventre. Yeux fermés, bouche détendue', 30]], en: ['1 · Integrated pelvic lift breathing, 20 reps', 'Fingertips on the lower belly, gently drawing the skin up a little. Eyes closed, mouth soft and relaxed. Exhale slowly and gently, a little longer each time, and feel the pelvic floor lift and the belly flatten slightly. Then relax and let the air come in by itself: only the exhale matters.'], fr: ['1 · Respiration avec remontée du bassin, 20 répétitions', 'Bout des doigts sur le bas du ventre, en remontant légèrement la peau. Yeux fermés, bouche souple et relâchée. Expirez lentement et doucement, un peu plus longtemps à chaque fois, et sentez le plancher pelvien remonter et le ventre s’aplatir légèrement. Puis relâchez et laissez l’air entrer seul : seule l’expiration compte.'] },
        { id: 'recoil', fig: 'bat:recoil', sides: 0, setup: [['Same position on the wall. Breathe out gently until no air is left, then pinch your nose', 'Même position au mur. Expirez doucement jusqu’à ne plus avoir d’air, puis pincez le nez', 10]], en: ['2 · Diaphragm–pelvic elastic recoil, 20 reps', 'Exhale gently until no air is left. Pinch your nose, keep the mouth closed and try to breathe in against the seal: the belly and pelvic floor draw up. Hold 3 seconds, no longer, then let go and let the air flow in naturally. Keep every exhale as soft as possible.'], fr: ['2 · Rebond élastique diaphragme–bassin, 20 répétitions', 'Expirez doucement jusqu’à ne plus avoir d’air. Pincez le nez, gardez la bouche fermée et essayez d’inspirer contre cette fermeture : le ventre et le plancher pelvien remontent. Tenez 3 secondes, pas plus, puis relâchez et laissez l’air entrer naturellement. Gardez chaque expiration aussi douce que possible.'] }
      ] },
    { day: 4, id: 'lowerfascia', pm: false, mins: [12], name: { en: 'Lower-Body Fascia Sliding', fr: 'Glissement fascial du bas du corps' },
      why: { en: 'Tension is organised through long lines across the whole body, so stretching only the tight spot gives short-lived change. Change happens more easily from the boundaries: like pulling two corners of a sheet, precise tension between the toes and the hips lets the whole lower body adjust together, superficial and deep layers at once.', fr: 'Les tensions s’organisent le long de grandes lignes à travers tout le corps : étirer seulement la zone raide ne change les choses que peu de temps. Le changement passe plus facilement par les extrémités : comme en tirant deux coins d’un drap, une tension précise entre les orteils et les hanches permet à tout le bas du corps de s’ajuster ensemble, couches superficielles et profondes à la fois.' },
      cue: { en: 'Set-up for all four: on your back, lower back fully resting on the floor and belly soft. If the lower back lifts, put a folded towel under the hips (not the lower back); if it still arches, rest your calves on a bench or chair with hips and knees at 90°. Raise the working leg to 90° at hip, knee and ankle. Crumple a tissue into a small ball under the second toe and grip it as hard as you can: cramping in the foot is normal at first, so relax a moment and grip again. Don’t focus on the movement itself, focus on what you feel sliding under the skin from the calf up to the thigh, groin and belly. Tired legs: rest the calves on the bench or chair.', fr: 'Position pour les quatre : sur le dos, bas du dos bien posé au sol, ventre souple. Si le bas du dos se décolle, placez une serviette pliée sous les hanches (pas sous le bas du dos) ; s’il se cambre encore, posez les mollets sur un banc ou une chaise, hanches et genoux à 90°. Montez la jambe de travail à 90° à la hanche, au genou et à la cheville. Froissez un mouchoir en petite boule sous le deuxième orteil et serrez-le aussi fort que possible : une crampe au pied est normale au début, relâchez un instant puis serrez à nouveau. Ne vous concentrez pas sur le mouvement mais sur ce qui glisse sous la peau, du mollet jusqu’à la cuisse, l’aine et le ventre. Jambes fatiguées : posez les mollets sur le banc ou la chaise.' },
      pos: [
        { id: 'ankleflex', fig: 'bat:ankleflex', sides: 1, seg: [['Set up: lie on your back, one knee bent with the foot on the floor. Lift the left leg so hip and knee are at 90 degrees and grip a tissue ball with the toes. Belly and lower back relaxed', 'Mise en place : allongé sur le dos, un genou plié, pied au sol. Montez la jambe gauche, hanche et genou à 90 degrés, et serrez une boule de mouchoir avec les orteils. Ventre et bas du dos relâchés', 30], ['Left leg, set 1. Toes back, then point, slowly', 'Jambe gauche, série 1. Orteils vers vous, puis pointez, lentement', 60], ['Switch: right leg, set 1', 'Changez : jambe droite, série 1', 60], ['Left leg, set 2', 'Jambe gauche, série 2', 60], ['Switch: right leg, set 2', 'Changez : jambe droite, série 2', 60]], en: ['1 · Ankle flexion and extension, 1 min per side, 2 sets', 'Grip the tissue, then slowly pull the toes back and point them, keeping the grip. It is a sliding exercise, not an ankle exercise: belly, lower back and hips stay relaxed while you feel the calf and thigh glide.'], fr: ['1 · Flexion et extension de la cheville, 1 min par côté, 2 séries', 'Serrez le mouchoir, puis ramenez lentement les orteils vers vous et pointez-les, sans lâcher la prise. C’est un exercice de glissement, pas de cheville : ventre, bas du dos et hanches restent relâchés pendant que vous sentez le mollet et la cuisse glisser.'] },
        { id: 'anklecirc', fig: 'bat:anklecirc', sides: 0, seg: [['Leg up at 90 degrees, tissue gripped. Circle from the ankle only, knee and hip still', 'Jambe levée à 90 degrés, mouchoir serré. Tournez seulement la cheville, genou et hanche immobiles', 10], ['Round 1, outward, 10 circles', 'Tour 1, vers l’extérieur, 10 cercles', 30], ['Now inward, 10 circles', 'Maintenant vers l’intérieur, 10 cercles', 30], ['Round 2, outward, 10 circles', 'Tour 2, vers l’extérieur, 10 cercles', 30], ['Now inward, 10 circles', 'Maintenant vers l’intérieur, 10 cercles', 30]], en: ['2 · Small ankle circles, 10 each direction, 2 rounds', 'Same position. Draw slow, apple-size circles with the foot, reaching into every direction: up, down, in and out. Aim for a full round circle, not a triangle. 10 outward, 10 inward, then repeat. Feel the movement inside the calf, up to the hip, groin and belly.'], fr: ['2 · Petits cercles de cheville, 10 dans chaque sens, 2 tours', 'Même position. Dessinez lentement avec le pied des cercles de la taille d’une pomme, en allant dans toutes les directions : haut, bas, dedans, dehors. Visez un vrai cercle, pas un triangle. 10 vers l’extérieur, 10 vers l’intérieur, puis recommencez. Sentez le mouvement dans le mollet, jusqu’à la hanche, l’aine et le ventre.'] },
        { id: 'cycle1', fig: 'bat:cycle1', sides: 0, seg: [['Same position, left leg up at 90 degrees, tissue gripped. Ankle, knee and hip bend and extend together', 'Même position, jambe gauche levée à 90 degrés, mouchoir serré. Cheville, genou et hanche se plient et se tendent ensemble', 10], ['Left leg, set 1', 'Jambe gauche, série 1', 60], ['Switch: right leg, set 1', 'Changez : jambe droite, série 1', 60], ['Left leg, set 2', 'Jambe gauche, série 2', 60], ['Switch: right leg, set 2', 'Changez : jambe droite, série 2', 60]], en: ['3 · Single-leg cycling, 1 min, 2 sets', 'Bend ankle, knee and hip at the same time, then extend all three at the same time, smooth and gentle. Common mistake: the ankle stays bent when the leg extends. Once the timing is there, turn it into small cycling circles and slowly make them bigger without tensing the belly. Optional: loop a resistance band around the back of the thigh and hold it with your hands to take some of the leg’s weight.'], fr: ['3 · Pédalage d’une jambe, 1 min, 2 séries', 'Pliez cheville, genou et hanche en même temps, puis tendez les trois en même temps, en douceur. Erreur fréquente : la cheville reste pliée quand la jambe se tend. Une fois la coordination trouvée, faites-en de petits cercles de pédalage et agrandissez-les peu à peu sans contracter le ventre. Option : passez un élastique derrière la cuisse et tenez-le avec les mains pour alléger le poids de la jambe.'] },
        { id: 'cycle2', fig: 'bat:cycle2', sides: 0, seg: [['Put a second tissue under the other foot and lift both legs, grip both tissues', 'Placez un second mouchoir sous l’autre pied et levez les deux jambes, serrez les deux mouchoirs', 15], ['Set 1: one leg bends as the other extends', 'Série 1 : une jambe se plie pendant que l’autre se tend', 60], ['Set 2', 'Série 2', 60]], en: ['4 · Alternating cycling, 1 min, 2 sets', 'Put a second tissue ball under the other foot and grip both. Cycle both legs, one bending while the other extends. The bigger the circle, the harder it gets. Lower back and belly stay relaxed. Optional: the band behind the thighs, as in 3.'], fr: ['4 · Pédalage alterné, 1 min, 2 séries', 'Placez une deuxième boule de mouchoir sous l’autre pied et serrez les deux. Pédalez des deux jambes, l’une se plie pendant que l’autre se tend. Plus le cercle est grand, plus c’est difficile. Bas du dos et ventre restent relâchés. Option : l’élastique derrière les cuisses, comme en 3.'] }
      ] },
    { day: 5, id: 'unwind', pm: false, mins: [8], name: { en: 'Lower-Body Unwind Lift', fr: 'Déroulé du bas du corps' },
      why: { en: 'Tightness is often the result, not the problem: when the body loses its three-dimensional structure it rotates, and rotation creates compression on one side and over-tension on the other. Today is about space, not flexibility or alignment. With the floor supporting you, the nervous system can let go, and even pressure through both feet guides the lower back out of rotation so the lower body can decompress.', fr: 'La raideur est souvent le résultat, pas le problème : quand le corps perd sa structure en trois dimensions, il tourne, et la rotation crée de la compression d’un côté et de la sur-tension de l’autre. Aujourd’hui, on cherche l’espace, pas la souplesse ni l’alignement. Soutenu par le sol, le système nerveux peut relâcher, et une pression égale dans les deux pieds guide le bas du dos hors de la rotation pour que le bas du corps se décompresse.' },
      cue: { en: 'Lie on your back close to the wall. If your lower back doesn’t touch the floor or your hips feel tight, put a folded towel under the pelvis; if your neck is tense, a folded towel or pillow under the head until it is level, no higher. Feet together on the wall. Each foot is a tripod (heel, base of the big toe, base of the little toe): press all six points evenly at the same time. Slide the feet up until the big toes almost leave the wall but still touch it. Knees together. Groin relaxed: check with your fingertips that there is no tension there, don’t use the hip flexors. Move slowly, don’t grip for stability, don’t chase the height of your feet. It looks static, but keep adjusting the pressure under your feet the whole time.', fr: 'Allongez-vous sur le dos, près du mur. Si le bas du dos ne touche pas le sol ou si les hanches sont raides, placez une serviette pliée sous le bassin ; si la nuque est tendue, une serviette pliée ou un coussin sous la tête jusqu’à ce qu’elle soit à niveau, pas plus haut. Pieds joints contre le mur. Chaque pied est un trépied (talon, base du gros orteil, base du petit orteil) : appuyez les six points de façon égale, en même temps. Glissez les pieds vers le haut jusqu’à ce que les gros orteils quittent presque le mur, sans le quitter. Genoux serrés. Aine relâchée : vérifiez du bout des doigts qu’il n’y a aucune tension, n’utilisez pas les fléchisseurs de hanche. Bougez lentement, ne vous crispez pas pour vous stabiliser, ne cherchez pas la hauteur des pieds. Ça paraît statique, mais ajustez sans cesse la pression sous vos pieds.' },
      pos: [
        { id: 'unwind', fig: 'bat:unwind', sides: 1, seg: [['Set up: lie on your back with your hips close to the wall, towel under the hips. Feet together, both flat on the wall, big toe, little toe and heel pressing evenly. Knees together, groin soft', 'Mise en place : allongé sur le dos, hanches près du mur, serviette sous les hanches. Pieds joints, à plat contre le mur, gros orteil, petit orteil et talon appuyés de façon égale. Genoux serrés, aine relâchée', 120], ['Check: big toes grounded, knees together, groin soft', 'Vérifiez : gros orteils ancrés, genoux serrés, aine relâchée', 120], ['If it feels easy, slide your feet a little higher, groin still relaxed', 'Si c’est facile, glissez les pieds un peu plus haut, aine toujours relâchée', 120], ['Keep adjusting the pressure: all six points even', 'Continuez d’ajuster la pression : les six points égaux', 120]], en: ['Unwind lift, 8 min', 'Hold the position for 8 minutes. Stay focused on the pressure under your feet rather than relaxing passively. Each time it feels comfortable, slide the feet a little higher, keeping the groin relaxed and both tripods from tilting.'], fr: ['Déroulé, 8 min', 'Tenez la position 8 minutes. Restez concentré sur la pression sous vos pieds plutôt que de vous relâcher passivement. Chaque fois que c’est confortable, glissez les pieds un peu plus haut, en gardant l’aine relâchée et les deux trépieds bien à plat.'] }
      ] },
    { day: 6, id: 'pelvaxis', pm: false, mins: [6], name: { en: 'Pelvic Axis Isolation', fr: 'Isolation de l’axe du bassin' },
      why: { en: 'Most people rotate through the knees or the lower back instead of the hips. The hips are ball-and-socket joints built for rotation, the feet are built for stability, and the knees sit in between as connectors. When the hips stop rotating and the feet stop stabilising, the knees absorb the shear force, which is why so many people get knee pain walking, squatting or changing direction. This drill restores the order: hips lead, feet stabilise, knees follow, with the big-toe ball as the anchor so the pelvis learns to rotate cleanly from the centre.', fr: 'La plupart des gens tournent par les genoux ou le bas du dos au lieu des hanches. Les hanches sont des articulations sphériques faites pour la rotation, les pieds sont faits pour la stabilité, et les genoux sont entre les deux, comme des relais. Quand les hanches ne tournent plus et que les pieds ne stabilisent plus, les genoux absorbent les forces de cisaillement : d’où tant de douleurs au genou en marchant, en s’accroupissant ou en changeant de direction. Cet exercice rétablit l’ordre : les hanches mènent, les pieds stabilisent, les genoux suivent, avec la boule du gros orteil comme ancrage pour que le bassin apprenne à tourner proprement depuis le centre.' },
      cue: { en: 'On your back, the whole spine resting on the floor. If the lower back arches or the pelvis feels tucked, a folded towel under the pelvis; a towel under the head if needed to keep it in line. Feet on the wall at 90°, a little wider than hip width. Move your hips close enough to the wall that the tailbone rests on the floor. Adjust the knees in or out until the inner and outer thigh feel evenly relaxed (touch them to check). Lift the toes and the heels: only the balls of the big toes touch the wall. Then roll the leg gently in and out, driven from the pelvis: for outward rotation feel the outer glute, for inward rotation the inner thigh and glute. Quads stay relaxed, the lower back never lifts, and the big-toe ball stays anchored, never sliding on the wall. If you feel it start from the knee, it’s wrong. Close your eyes, keep the range small and let it grow slowly.', fr: 'Sur le dos, toute la colonne posée au sol. Si le bas du dos se cambre ou si le bassin est rentré, une serviette pliée sous le bassin ; une serviette sous la tête si besoin pour la garder dans l’axe. Pieds au mur à 90°, un peu plus écartés que la largeur des hanches. Rapprochez les hanches du mur pour que le coccyx repose au sol. Ajustez les genoux vers l’intérieur ou l’extérieur jusqu’à ce que l’intérieur et l’extérieur des cuisses soient relâchés de façon égale (touchez pour vérifier). Décollez les orteils et les talons : seules les boules des gros orteils touchent le mur. Puis faites rouler doucement la jambe vers l’intérieur et l’extérieur, en partant du bassin : en rotation externe, sentez le côté du fessier ; en rotation interne, l’intérieur de la cuisse et le fessier. Les quadriceps restent relâchés, le bas du dos ne se décolle jamais, et la boule du gros orteil reste ancrée, sans glisser sur le mur. Si le mouvement part du genou, c’est faux. Fermez les yeux, gardez une petite amplitude et laissez-la grandir peu à peu.' },
      pos: [
        { id: 'pelvaxis', fig: 'bat:pelvaxis', sides: 1, seg: [['Set up: lie on your back, feet on the wall with hips and knees at 90 degrees. Lift the toes and heels so only the balls of the big toes touch. Hand on the hip crease to feel the rotation', 'Mise en place : allongé sur le dos, pieds au mur, hanches et genoux à 90 degrés. Décollez orteils et talons pour que seules les boules des gros orteils touchent. Main sur le pli de la hanche pour sentir la rotation', 60], ['Left leg: 20 slow reps, rolling in and out from the hip', 'Jambe gauche : 20 répétitions lentes, rotation vers l’intérieur et l’extérieur depuis la hanche', 90], ['Switch: right leg, 20 slow reps', 'Changez : jambe droite, 20 répétitions lentes', 90], ['Both legs together: 20 slow reps', 'Les deux jambes ensemble : 20 répétitions lentes', 90]], en: ['Pelvic axis isolation, 20 reps each side, then 20 both legs', 'One leg at a time, then both legs together, which is harder. Small, slow rotations from the hip, the big-toe ball anchored and the knee simply following.'], fr: ['Isolation de l’axe du bassin, 20 répétitions par côté, puis 20 les deux jambes', 'Une jambe à la fois, puis les deux jambes ensemble, ce qui est plus difficile. Petites rotations lentes depuis la hanche, la boule du gros orteil ancrée et le genou qui suit simplement.'] }
      ] },
    { day: 8, id: 'lowerbody', pm: false, mins: [7], name: { en: 'Lower-Body Alignment Training', fr: 'Alignement du bas du corps' },
      why: { en: 'Week 2 starts restacking the vertical axis, your anti-gravity system, from the feet up. When the stack is unstable, muscles hold extra tension just to keep you upright, which is why many people feel tight or uneven even when they stretch. This drill teaches the ankles, knees and hips to fold and extend together at the same rate, so force travels vertically through the structure instead of through compensations. The roll back releases the old pattern so a new one can build.', fr: 'La semaine 2 commence à réempiler l’axe vertical, votre système anti-gravité, depuis les pieds. Quand l’empilement est instable, les muscles gardent une tension inutile juste pour vous tenir debout : d’où la sensation de raideur ou de déséquilibre même chez ceux qui s’étirent souvent. Cet exercice apprend aux chevilles, genoux et hanches à se plier et se tendre ensemble, au même rythme, pour que la force passe verticalement dans la structure plutôt que par des compensations. La roulade arrière libère l’ancien schéma pour en construire un nouveau.' },
      cue: { en: 'Setup: feet together, turn the toes out wide (about 90°), heels parallel and touching. Slightly wider is fine if it wobbles. Rise onto the balls of the feet with straight legs, weight even on the base of the big toe and little toe. Lower the heels without shifting back: unlock knees and hips (poke the front of the hips and back of the knees with your fingertips, they should feel soft). Fully relax the glutes and hip flexors; squeezing the glutes flattens the lower back. Then curl the spine down: neck, upper back, lower back, one smooth curve. Go slow, never force range. Don’t lean forward too much; if the lower back strains, straighten your back first.', fr: 'Mise en place : pieds joints, pointes ouvertes en grand (environ 90°), talons parallèles qui se touchent. Un peu plus large si ça vacille. Montez sur la plante des pieds, jambes tendues, poids réparti entre la base du gros orteil et celle du petit orteil. Redescendez les talons sans reculer : déverrouillez genoux et hanches (touchez du bout des doigts l’avant des hanches et l’arrière des genoux, ils doivent être souples). Relâchez complètement les fessiers et les fléchisseurs de hanche ; serrer les fesses aplatit le bas du dos. Puis enroulez la colonne : nuque, haut du dos, bas du dos, en une seule courbe. Lentement, sans forcer l’amplitude. Ne vous penchez pas trop en avant ; si le bas du dos tire, redressez d’abord le dos.' },
      pos: [
        { id: 'tflex', fig: 'bat:tflex', sides: 0, seg: [['Set up: heels together, toes out wide. Up on the balls of the feet, then heels down, knees and hips soft', 'Mise en place : talons joints, pointes ouvertes. Montez sur la plante, puis talons au sol, genoux et hanches souples', 30], ['Triple flexion: curl the spine, fold ankles, knees and hips together until one joint stops, hold the shins and roll back. 4 to 8 slow reps', 'Triple flexion : enroulez la colonne, pliez chevilles, genoux et hanches ensemble jusqu’à ce qu’une articulation s’arrête, tenez les tibias et roulez en arrière. 4 à 8 répétitions lentes', 180]], en: ['1 · Triple flexion phase, 4–8 reps', 'From the setup, curl the spine down, then fold ankles, knees and hips at the same rate, knees in line with the toes. Stop the moment one pair of joints stops moving: depth doesn’t matter. Close the knees, hold the shins and roll back on a round spine. The roll back is optional; skip it if it doesn’t feel safe.'], fr: ['1 · Phase de triple flexion, 4 à 8 répétitions', 'Depuis la mise en place, enroulez la colonne, puis pliez chevilles, genoux et hanches au même rythme, genoux dans l’axe des orteils. Arrêtez-vous dès qu’une articulation ne bouge plus : la profondeur ne compte pas. Serrez les genoux, tenez les tibias et roulez en arrière, dos bien rond. La roulade est facultative ; passez-la si elle ne vous paraît pas sûre.'] },
        { id: 'tflexext', fig: 'bat:tflexext', sides: 0, seg: [['Triple flexion and extension: fold down to your real bottom, then push the floor away and rise, spine unrolls last. 4 to 8 slow reps', 'Triple flexion et extension : descendez jusqu’à votre vrai point bas, puis poussez le sol et remontez, la colonne se déroule en dernier. 4 à 8 répétitions lentes', 180]], en: ['2 · Triple flexion and extension, 4–8 reps', 'Same setup and same fold, but no roll back and no squatting lower than your real bottom. Then push the floor away through the balls of the feet and let it raise you: ankles, knees and hips extend together at the same rate while the spine stays still. Knees stay soft, never locked. Last, unroll the spine from the sacrum up to the neck and look forward.'], fr: ['2 · Triple flexion et extension, 4 à 8 répétitions', 'Même mise en place et même flexion, mais sans roulade et sans descendre plus bas que votre vrai point bas. Puis poussez le sol avec la plante des pieds et laissez-le vous relever : chevilles, genoux et hanches se tendent ensemble, au même rythme, pendant que la colonne reste immobile. Genoux souples, jamais verrouillés. Enfin, déroulez la colonne du sacrum jusqu’à la nuque et regardez devant vous.'] }
      ] },
    { day: 15, id: 'armrelease', pm: false, mins: [5], name: { en: 'Arm and Shoulder Tension Release', fr: 'Relâchement des bras et des épaules' },
      why: { en: 'Week 3 moves to the horizontal axis: hands, wrists, elbows and shoulders. Shoulder tension often builds along the whole arm chain, especially at the ends we use all day for gripping, typing and reaching. Releasing it from the fingertips inwards (distal to proximal) lowers arm and shoulder tone; many people feel the shoulders drop right after.', fr: 'La semaine 3 passe à l’axe horizontal : mains, poignets, coudes et épaules. La tension des épaules s’accumule souvent le long de toute la chaîne du bras, surtout aux extrémités qu’on sollicite toute la journée pour saisir, taper et attraper. La relâcher du bout des doigts vers le centre fait baisser le tonus des bras et des épaules ; beaucoup sentent les épaules descendre juste après.' },
      cue: { en: 'Stand relaxed. Fingers stay long and spread, never soft or bending back. Your weaker fingers (often the pinky side) can get a few extra reps. Clicks in the wrist are common on the tighter side. Shake the hands out between drills.', fr: 'Debout, détendu. Les doigts restent longs et écartés, jamais mous ni pliés vers l’arrière. Les doigts plus faibles (souvent côté auriculaire) peuvent avoir quelques répétitions de plus. Des craquements au poignet sont fréquents du côté le plus raide. Secouez les mains entre les exercices.' },
      pos: [
        { id: 'fflick', fig: 'bat:fflick', sides: 0, seg: [['Set up: stand relaxed, feet hip-width apart, both arms forward at shoulder height, elbows soft, fingers long', 'Mise en place : debout, détendu, pieds à largeur de hanches, les deux bras devant à hauteur d’épaules, coudes souples, doigts longs', 10], ['Finger flicks, both hands together: curl each fingertip under the thumb and flick it out, 8 per finger', 'Pichenettes, les deux mains ensemble : repliez chaque bout de doigt sous le pouce et projetez-le, 8 par doigt', 60], ['Keep going, both hands. Extra flicks on the weaker fingers', 'Continuez, les deux mains. Quelques-unes de plus sur les doigts plus faibles', 30]], en: ['1 · Finger flicks, 8 per fingertip', 'Hold the fingertip under the thumb and flick it out, like flicking something off the table. 8 flicks per fingertip, both hands at the same time; the course list says all 10 fingers, the video says the thumb is optional. Do 8 to 20 on the fingers that feel weaker (often the pinky). It trains the finger extensors while releasing grip tension.'], fr: ['1 · Pichenettes, 8 par bout de doigt', 'Maintenez le bout du doigt sous le pouce et projetez-le, comme pour chasser une miette de la table. 8 pichenettes par doigt, les deux mains en même temps ; la liste du cours dit les 10 doigts, la vidéo dit que le pouce est facultatif. Faites 8 à 20 sur les doigts qui semblent plus faibles (souvent l’auriculaire). Cela renforce les extenseurs des doigts tout en relâchant la tension de la prise.'] },
        { id: 'wristrot', fig: 'bat:wristrot', sides: 0, seg: [['Both wrists together: fingers long and spread, turn the wrists through their full range. 12 reps each direction', 'Les deux poignets ensemble : doigts longs et écartés, tournez les poignets sur toute leur amplitude. 12 répétitions dans chaque sens', 75], ['Shake both hands out', 'Secouez les deux mains', 10]], en: ['2 · Full wrist pronation–supination, both wrists together, 12 reps each direction', 'Stretch the fingers forward and spread them, as if poking a wall with long fingers. Turn the wrist inwards then outwards through the full range, letting the elbow and shoulder move with it. Both hands at the same time, 12 each direction.'], fr: ['2 · Pronation–supination complète, les deux poignets ensemble, 12 répétitions par sens', 'Allongez les doigts vers l’avant et écartez-les, comme pour toucher un mur avec des doigts longs. Tournez le poignet vers l’intérieur puis vers l’extérieur sur toute l’amplitude, en laissant le coude et l’épaule suivre. Les deux mains en même temps, 12 dans chaque sens.'] },
        { id: 'fixelbow', fig: 'bat:fixelbow', sides: 0, seg: [['Fixed elbow, both sides: elbows against your sides at 90 degrees, hands slightly lower. Curl in with an inward turn, open finger by finger with an outward turn. 10 reps', 'Coude fixe, les deux côtés : coudes contre les flancs à 90 degrés, mains un peu plus basses. Repliez avec une rotation interne, ouvrez doigt par doigt avec une rotation externe. 10 répétitions', 120]], en: ['3 · Fixed-elbow wrist rotation, 10 reps, both sides together', 'Elbow tucked against your side at 90°, hand slightly lower than the elbow, elbow stays still. Curl the fingers in one by one into a grip while you flex the wrist and turn it inwards. Then open and extend the wrist while turning it outwards, shooting the fingers out from the pinky to the index, like a finger flick. Flexion always with inward rotation, extension always with outward rotation. A stretch or cramp in the back of the hand is normal. Both hands together, as in the video; if the pattern is hard to control, learn it on one hand first, then do both.'], fr: ['3 · Rotation du poignet coude fixe, 10 répétitions, les deux côtés ensemble', 'Coude collé au flanc à 90°, main un peu plus basse que le coude, le coude ne bouge pas. Repliez les doigts un à un en une prise tout en fléchissant le poignet et en le tournant vers l’intérieur. Puis ouvrez et tendez le poignet en le tournant vers l’extérieur, en projetant les doigts de l’auriculaire à l’index, comme une pichenette. Flexion toujours avec rotation interne, extension toujours avec rotation externe. Un étirement ou une crampe au dos de la main est normal. Les deux mains ensemble, comme dans la vidéo ; si le mouvement est difficile à contrôler, apprenez-le d’abord sur une main, puis faites les deux.'] }
      ] },
    { day: 16, id: 'ribopen', pm: false, mins: [11], name: { en: 'Rib Re-Opening: 3 Ways', fr: 'Réouverture des côtes : 3 façons' },
      why: { en: 'The shoulder blade does not float in the air: it rests on the rib cage. When the ribs flatten, compress or tilt, the arms lose their foundation. These three drills expand the ribs with light, relaxed breathing and active lengthening, so the shoulders get space instead of squeezing together.', fr: 'L’omoplate ne flotte pas dans l’air : elle repose sur la cage thoracique. Quand les côtes s’aplatissent, se compriment ou basculent, les bras perdent leur base. Ces trois exercices ouvrent les côtes par une respiration légère et détendue et un allongement actif, pour que les épaules gagnent de l’espace au lieu de se serrer.' },
      cue: { en: 'Two things throughout: light, relaxed breathing, and active lengthening. Never shrug, never let the joints squeeze together. Feeling better means change is happening, not that the work is finished.', fr: 'Deux choses tout du long : une respiration légère et détendue, et un allongement actif. Ne haussez jamais les épaules, ne laissez pas les articulations se tasser. Se sentir mieux veut dire que le changement est en cours, pas que le travail est fini.' },
      pos: [
        { id: 'side9090', fig: 'bat:side9090', sides: 0, seg: [['Set up: lie on your left side, pillow under the head, pillow between the knees, hips, knees and ankles at 90 degrees', 'Mise en place : allongé sur le côté gauche, coussin sous la tête, coussin entre les genoux, hanches, genoux et chevilles à 90 degrés', 30], ['Left side down: exhale into the lower ribs toward the pelvis, inhale into the top armpit. About 20 slow breaths', 'Côté gauche au sol : expirez vers les côtes basses, en direction du bassin, inspirez dans l’aisselle du dessus. Environ 20 respirations lentes', 120], ['Roll onto your right side, same set-up', 'Roulez sur le côté droit, même mise en place', 20], ['Right side down: exhale low ribs, inhale into the armpit. About 20 slow breaths', 'Côté droit au sol : expirez vers les côtes basses, inspirez dans l’aisselle. Environ 20 respirations lentes', 120]], en: ['1 · 90/90 side-lying breathing, 2 min per side', 'Lie on your side with a pillow under the head so it lines up with the spine, and a pillow between the knees. Hips, knees and ankles at 90°, body stacked (not leaning forward or back), chin level. Bottom arm: shoulder and elbow at 90°, web of the hand facing you; rest the top arm on it, just above the elbow. Shoulders down, never shrugging. Exhale through the lower ribs so they feel heavy and sink toward the pelvis, then inhale into the top armpit and feel the upper chest expand front and back. As you relax, slowly reach the top elbow forward, still at 90°, to lengthen the upper back. Keep the back flat, no arching.'], fr: ['1 · Respiration sur le côté en 90/90, 2 min par côté', 'Allongé sur le côté, un coussin sous la tête pour l’aligner avec la colonne, un coussin entre les genoux. Hanches, genoux et chevilles à 90°, corps bien empilé (ni penché en avant ni en arrière), menton neutre. Bras du dessous : épaule et coude à 90°, la commissure pouce-index tournée vers vous ; posez le bras du dessus dessus, juste au-dessus du coude. Épaules basses, jamais haussées. Expirez par les côtes basses pour qu’elles deviennent lourdes et descendent vers le bassin, puis inspirez dans l’aisselle du dessus et sentez le haut du thorax s’ouvrir devant et derrière. En vous détendant, avancez lentement le coude du dessus, toujours à 90°, pour allonger le haut du dos. Dos plat, sans cambrer.'] },
        { id: 'ribcross', fig: 'bat:ribcross', sides: 0, seg: [['Stand side-on, close to the wall, feet together. Wall-side arm at 90 degrees, elbow bent 90, forearm and back of the hand on the wall', 'Debout de profil, près du mur, pieds joints. Bras côté mur à 90 degrés, coude plié à 90, avant-bras et dos de la main contre le mur', 20], ['Left side to the wall: press the elbow in, push yourself away, lift the wall-side knee to 90 and hold. Set 1', 'Côté gauche au mur : appuyez le coude, repoussez le mur, montez le genou côté mur à 90 et tenez. Série 1', 45], ['Switch: right side to the wall. Set 1', 'Changez : côté droit au mur. Série 1', 45], ['Left side, set 2. Shoulder down, keep pushing away', 'Côté gauche, série 2. Épaule basse, continuez de repousser', 45], ['Right side, set 2', 'Côté droit, série 2', 45]], en: ['2 · Wall-supported rib expansion cross, 30–60 s per side, 2 sets', 'Stand side-on and close to the wall (closer is easier), feet together. Wall-side arm out at 90° with the elbow bent to 90°, forearm and back of the hand firmly on the wall. Press the elbow into the wall and actively push yourself away: shoulder down and long, never shrugging or collapsing into it. Lift the heels slightly, then lift the wall-side knee to 90°, hip and knee in line, free arm reaching out to the side. Inhale and keep pushing away. Hold 30–60 s; a mirror in front helps.'], fr: ['2 · Croix d’ouverture des côtes au mur, 30 à 60 s par côté, 2 séries', 'Debout de profil, près du mur (plus vous êtes près, plus c’est facile), pieds joints. Bras côté mur à 90° et coude plié à 90°, avant-bras et dos de la main bien contre le mur. Appuyez le coude dans le mur et repoussez-vous activement : épaule basse et longue, sans hausser ni s’affaisser. Montez légèrement les talons, puis montez le genou côté mur à 90°, hanche et genou alignés, l’autre bras tendu sur le côté. Inspirez et continuez de repousser. Tenez 30 à 60 s ; un miroir en face aide.'] },
        { id: 'diamondplank', fig: 'bat:diamondplank', sides: 0, seg: [['Face the wall, feet together. Hands in a diamond, elbows about 120 degrees', 'Face au mur, pieds joints. Mains en losange, coudes à environ 120 degrés', 20], ['Lean in on the forearms, shoulders, hips and ankles in one line. Push the wall away. Exhale low ribs down, inhale into the upper chest. Set 1', 'Penchez-vous sur les avant-bras, épaules, hanches et chevilles alignées. Repoussez le mur. Expirez côtes basses vers le bas, inspirez dans le haut de la poitrine. Série 1', 60], ['Step off and rest', 'Reculez et reposez-vous', 20], ['Set 2: lean in, push the wall away, head off the wall, spine long', 'Série 2 : penchez-vous, repoussez le mur, tête loin du mur, colonne longue', 60]], en: ['3 · Diamond-elbow wall plank, 1 min, 2 sets', 'Face the wall, feet together, hands in a diamond shape with the elbows at about 120°. Lean onto the forearms (step back for more challenge), shoulders, hips and ankles in one line, no tilting of the hips. Push yourself away from the wall through the palms and forearms, with the effort around the upper back, not the hips. Exhale to bring the lower ribs toward the pelvis, then inhale into the upper chest. If you tire, don’t rest your head on the wall: lengthen the spine instead. 1 minute, 2 sets.'], fr: ['3 · Planche au mur coudes en losange, 1 min, 2 séries', 'Face au mur, pieds joints, mains en losange, coudes à environ 120°. Penchez-vous sur les avant-bras (reculez pour plus de difficulté), épaules, hanches et chevilles alignées, sans basculer le bassin. Repoussez le mur avec les paumes et les avant-bras, l’effort autour du haut du dos, pas des hanches. Expirez pour rapprocher les côtes basses du bassin, puis inspirez dans le haut de la poitrine. Si vous fatiguez, ne posez pas la tête contre le mur : allongez plutôt la colonne. 1 minute, 2 séries.'] }
      ] },
    { day: 18, id: 'shoulderarm', pm: false, mins: [7], name: { en: 'Shoulder and Arm Alignment', fr: 'Alignement des épaules et des bras' },
      why: { en: 'The rib cage sits on the pelvis and the pelvis on the feet, so the arms can only move well when the foundation underneath is organised. Today aligns the shoulders on the horizontal axis while the wall keeps the chest and pelvis stacked. We count time, not reps: the goal is upper-body expansion, not speed.', fr: 'La cage thoracique repose sur le bassin et le bassin sur les pieds : les bras ne bougent bien que si la base est organisée. Aujourd’hui on aligne les épaules sur l’axe horizontal pendant que le mur garde la poitrine et le bassin empilés. On compte le temps, pas les répétitions : le but est d’ouvrir le haut du corps, pas d’aller vite.' },
      cue: { en: 'Same set-up for all three: back to the wall, feet together (slightly wider if your legs are big), heels one foot out (further if your pelvis tips forward), pelvis level, low back on the wall with no gap. Weight in the middle, never shifting to one side. Elbows soft, never locked: you want the soft tissues to lengthen, not the bones to lock. Shoulders down. Drop the arms whenever they tire.', fr: 'Même mise en place pour les trois : dos au mur, pieds joints (un peu plus écartés si vos jambes sont fortes), talons à 30 cm du mur (plus loin si le bassin bascule en avant), bassin neutre, bas du dos au mur sans espace. Poids au centre, sans jamais basculer d’un côté. Coudes souples, jamais verrouillés : ce sont les tissus mous qui doivent s’allonger, pas les os qui se bloquent. Épaules basses. Baissez les bras dès qu’ils fatiguent.' },
      pos: [
        { id: 'earline', fig: 'bat:earline', sides: 0, seg: [['Set up: back to a wall, feet together, heels about one foot from the wall. Pelvis level, do not tuck or arch. Keep your body in one straight line and lean back until your back, from the low back up to the shoulders, rests on the wall with no gap. Weight centred between both feet', 'Mise en place : dos au mur, pieds joints, talons à environ 30 centimètres du mur. Bassin neutre, ni rentré ni cambré. Gardez le corps bien droit et penchez-vous en arrière jusqu’à ce que le dos, du bas du dos aux épaules, repose sur le mur, sans espace. Poids centré entre les deux pieds', 30], ['Bring both arms forward to shoulder height, palms and inner elbows facing each other. Now open them wide, about 20 to 30 degrees in front of the wall. Inhale and reach the fingertips away, elbows soft. Exhale and relax. Drop the arms when they tire, then go again', 'Amenez les deux bras devant à hauteur d’épaules, paumes et plis des coudes face à face. Ouvrez-les grand, environ 20 à 30 degrés devant le mur. Inspirez et allongez le bout des doigts, coudes souples. Expirez et relâchez. Baissez les bras quand ils fatiguent, puis recommencez', 60], ['Keep going. Weight in the middle, low back on the wall, shoulders down', 'Continuez. Poids au centre, bas du dos au mur, épaules basses', 60]], en: ['1 · Wall-back parallel arm reach (ear line), 2 min', 'From the set-up, bring the arms forward until parallel to the floor, palms and the inner elbows facing each other, thumbs around ear height. Open the arms wide, keeping the inner elbow and palm facing forward, until they are about 20–30° in front of the wall (the shoulder blades sit at an angle, not flat). Inhale and lengthen the fingertips away with the elbows slightly unlocked; exhale and relax. When the arms tire, lower them gently and start again. No rep count: set the timer for 2 minutes.'], fr: ['1 · Allongement des bras dos au mur (ligne des oreilles), 2 min', 'Depuis la mise en place, amenez les bras devant jusqu’à l’horizontale, paumes et plis des coudes face à face, pouces vers la hauteur des oreilles. Ouvrez les bras en gardant pli du coude et paume vers l’avant, jusqu’à environ 20–30° devant le mur (les omoplates sont inclinées, pas à plat). Inspirez et allongez le bout des doigts, coudes légèrement déverrouillés ; expirez et relâchez. Quand les bras fatiguent, baissez-les doucement et recommencez. Pas de répétitions : réglez le minuteur sur 2 minutes.'] },
        { id: 'armrot', fig: 'bat:armrot', sides: 0, seg: [['Same set-up: low back on the wall, weight in the middle. Arms forward, then open wide until you feel the line from fingertips to shoulder. Shoulders down', 'Même mise en place : bas du dos au mur, poids au centre. Bras devant, puis ouvrez-les grand jusqu’à sentir la ligne du bout des doigts à l’épaule. Épaules basses', 20], ['Turn one arm out and the other in at the same time, from hand, elbow and shoulder together, then swap. Inhale reach, exhale relax. Drop the arms when they tire', 'Tournez un bras vers l’extérieur et l’autre vers l’intérieur en même temps, main, coude et épaule ensemble, puis inversez. Inspirez en allongeant, expirez en relâchant. Baissez les bras quand ils fatiguent', 50], ['Keep turning slowly. Follow the turning palm with your eyes to relax the side of the neck. Chest stays facing forward', 'Continuez lentement. Suivez des yeux la paume qui tourne pour relâcher le côté du cou. La poitrine reste face à l’avant', 50]], en: ['2 · Parallel arm reach, rotation focus, 2 min', 'Same set-up and same open arms, fingertips reaching until you feel the connection to the shoulder; shoulder down, shoulder blade resting on the ribs. Turn from the hand, elbow and shoulder at the same time: one arm rotates out while the other rotates in, so both arms move as one structure in the same direction, then swap. Don’t turn the upper body; keep the weight centred. Inhale reach, exhale relax. You can follow the turning palm with your eyes to relax the side of the neck. Lower the arms whenever they tire. 2 minutes, no rep count.'], fr: ['2 · Allongement des bras, focus rotation, 2 min', 'Même mise en place, mêmes bras ouverts, le bout des doigts allongé jusqu’à sentir le lien avec l’épaule ; épaule basse, omoplate posée sur les côtes. Tournez main, coude et épaule en même temps : un bras tourne vers l’extérieur pendant que l’autre tourne vers l’intérieur, les deux bras forment une seule structure qui tourne dans le même sens, puis inversez. Ne tournez pas le haut du corps ; poids au centre. Inspirez en allongeant, expirez en relâchant. Vous pouvez suivre des yeux la paume qui tourne pour relâcher le côté du cou. Baissez les bras dès qu’ils fatiguent. 2 minutes, sans compter.'] },
        { id: 'drawbow', fig: 'bat:drawbow', sides: 0, seg: [['Same set-up: low back stays on the wall the whole time. Only the chest turns, never the lower back', 'Même mise en place : le bas du dos reste au mur tout le temps. Seule la poitrine tourne, jamais le bas du dos', 15], ['Draw the bow, left: turn the chest left and cross both forearms in front of the chest. Left arm pushes out to the side, palm up like a stop sign. Right elbow draws out sideways at shoulder height, not back. Then open both hands wide and sweep the arms down to the middle', 'Tir à l’arc, gauche : tournez la poitrine à gauche et croisez les avant-bras devant la poitrine. Le bras gauche pousse sur le côté, paume dressée comme un stop. Le coude droit tire sur le côté à hauteur d’épaule, pas vers l’arrière. Puis ouvrez grand les deux mains et ramenez les bras vers le bas au centre', 35], ['Now the right side. Chest turns right, cross the forearms, push the right arm out, draw the left elbow sideways, open both hands, sweep down', 'Maintenant à droite. La poitrine tourne à droite, croisez les avant-bras, poussez le bras droit, tirez le coude gauche sur le côté, ouvrez les mains, ramenez vers le bas', 35], ['Keep alternating sides, slow and gentle. Push first, then draw. No shrugging', 'Continuez en alternant, lentement et doucement. Poussez d’abord, puis tirez. Pas d’épaules haussées', 35]], en: ['3 · Wall-back draw the bow (Baduanjin #2), 2 min', 'Same set-up. Turn the upper back to one side; only the chest rotates, the lower back stays firmly on the wall (rotation always comes from the thoracic spine, never the lumbar). Cross both forearms in front of the chest, then the leading arm pushes out to the side at shoulder height with the palm up like a stop sign, lengthening that side, while the other elbow draws sideways like drawing a bow, not backward, no shrugging. Push one arm first, then draw: moving both at once doesn’t expand. At the end, open both hands wide into palms, arms spread, and feel the stretch, then sweep the arms down to the middle. Alternate sides, slow and gentle, as many reps as fit in 2 minutes.'], fr: ['3 · Tir à l’arc dos au mur (Baduanjin n°2), 2 min', 'Même mise en place. Tournez le haut du dos d’un côté ; seule la poitrine tourne, le bas du dos reste bien au mur (la rotation vient toujours du dos thoracique, jamais des lombaires). Croisez les avant-bras devant la poitrine, puis le bras de tête pousse sur le côté à hauteur d’épaule, paume dressée comme un stop, en allongeant ce côté, pendant que l’autre coude tire sur le côté comme pour bander un arc, pas vers l’arrière, sans hausser les épaules. Poussez d’abord un bras, puis tirez : bouger les deux en même temps n’ouvre pas. À la fin, ouvrez les deux mains et sentez l’étirement, puis ramenez les mains au centre et baissez-les. Alternez les côtés, lentement, autant de répétitions que possible en 2 minutes.'] }
      ] },
    { day: 0, extra: true, id: 'ankarch', pm: false, mins: [10], name: { en: 'Ankle and Arch Strength', fr: 'Force des chevilles et des arches' },
      why: { en: 'Not part of the BAT course: an extra you can add when you want. The posterior tibialis runs from the calf under the inner ankle into the arch and keeps the arch from collapsing inward when you walk, run, jump or change direction. These three banded drills strengthen it and the muscles under the arch and around the inner ankle, with the big toe pressing down to anchor the arch.', fr: 'Ne fait pas partie du cours BAT : un complément à ajouter quand vous voulez. Le tibial postérieur part du mollet, passe sous la cheville intérieure et rejoint l’arche ; il empêche l’arche de s’affaisser vers l’intérieur quand vous marchez, courez, sautez ou changez de direction. Ces trois exercices avec élastique le renforcent, ainsi que les muscles sous l’arche et autour de la cheville intérieure, avec le gros orteil qui appuie pour ancrer l’arche.' },
      cue: { en: 'You need a long resistance band for drill 1 and a fabric mini band for drills 2 and 3. In drill 2 you stay up on your toes for each hold; in drill 3 you go up and down for each rep. Move slowly and under control. In every drill, press the big toe firmly into the ground (or into the band) and feel the work along the inner calf and under the arch. Stop if it causes sharp pain.', fr: 'Il vous faut un long élastique pour l’exercice 1 et une mini-bande en tissu pour les exercices 2 et 3. À l’exercice 2, vous restez sur la pointe des pieds pendant chaque maintien ; à l’exercice 3, vous montez et descendez à chaque répétition. Bougez lentement et avec contrôle. Dans chaque exercice, appuyez fermement le gros orteil au sol (ou dans l’élastique) et sentez le travail le long de l’intérieur du mollet et sous l’arche. Arrêtez en cas de douleur vive.' },
      pos: [
        { id: 'tibpost', fig: 'ext:tibpost', sides: 1, seg: [['Left foot, set 1: 10 to 20 slow reps', 'Pied gauche, série 1 : 10 à 20 répétitions lentes', 45], ['Switch: right foot, set 1', 'Changez : pied droit, série 1', 45], ['Left foot, set 2: 10 to 20 slow reps', 'Pied gauche, série 2 : 10 à 20 répétitions lentes', 45], ['Switch: right foot, set 2', 'Changez : pied droit, série 2', 45], ['Left foot, set 3: 10 to 20 slow reps', 'Pied gauche, série 3 : 10 à 20 répétitions lentes', 45], ['Switch: right foot, set 3', 'Changez : pied droit, série 3', 45]], en: ['1 · Banded posterior tibialis raise, 3 × 10–20 reps each side', 'Sit, rest the working ankle on the other knee, loop the band round the forefoot and anchor it under the other foot. Raise the foot up and in against the band, then lower slowly. Feel it through the inner calf.'], fr: ['1 · Relevé du tibial postérieur à l’élastique, 3 × 10–20 répétitions par côté', 'Assis, croisez la cheville de travail sur l’autre genou, passez l’élastique autour de l’avant-pied et bloquez-le sous l’autre pied. Montez le pied vers le haut et l’intérieur contre l’élastique, puis redescendez lentement. Sentez-le le long de l’intérieur du mollet.'] },
        { id: 'calfiso', fig: 'ext:calfiso', sides: 0, seg: [['Hold 1: up on your toes and stay up, big toes pinning the band', 'Maintien 1 : sur la pointe et restez en haut, gros orteils sur la bande', 30], ['Rest', 'Repos', 20], ['Hold 2', 'Maintien 2', 30], ['Rest', 'Repos', 20], ['Hold 3', 'Maintien 3', 30]], en: ['2 · Calf isometric with big-toe pressure, 3 × 30 s', 'Lay the mini band on the floor, stretch it and pin it down under your big toes so it is taut. Rise onto your toes and stay up for the whole hold: keep pressing the big toes down so the band never loses its tension, and squeeze the calves. Hold 30–40 seconds, then lower.'], fr: ['2 · Isométrique des mollets avec pression du gros orteil, 3 × 30 s', 'Posez la mini-bande au sol, tendez-la et bloquez-la sous vos gros orteils pour qu’elle soit tendue. Montez sur la pointe des pieds et restez en haut pendant tout le maintien : continuez d’appuyer les gros orteils pour que la bande ne perde jamais sa tension, et serrez les mollets. Tenez 30 à 40 secondes, puis redescendez.'] },
        { id: 'bkcalf', fig: 'ext:bkcalf', sides: 0, seg: [['Set 1: up and down, 10 to 20 controlled reps', 'Série 1 : montée et descente, 10 à 20 répétitions contrôlées', 45], ['Rest', 'Repos', 20], ['Set 2', 'Série 2', 45], ['Rest', 'Repos', 20], ['Set 3', 'Série 3', 45]], en: ['3 · Bent-knee calf raise with resisted ankle eversion, 3 × 10–20 reps', 'Hands on a wall or a box for balance. Mini band around both feet, just below the ankles, knees bent and staying bent throughout. Rise onto the toes, then lower slowly. The band pulls the ankles inward: resist it to switch on the inner ankle muscles. Drive up, squeeze the calves, big-toe pressure, then lower all the way with the knee travelling over the toe for a deep stretch.'], fr: ['3 · Relevé des mollets genoux fléchis, éversion contre résistance, 3 × 10–20 répétitions', 'Mains sur un mur ou une caisse pour l’équilibre. Mini-bande autour des deux pieds, juste sous les chevilles, genoux fléchis pendant tout l’exercice. Montez sur la pointe des pieds, puis redescendez lentement. La bande tire les chevilles vers l’intérieur : résistez pour activer les muscles de la cheville intérieure. Montez, serrez les mollets, pression du gros orteil, puis redescendez complètement, le genou passant au-dessus des orteils pour un étirement profond.'] }
      ] }
  ];
  function batDay(d) { d = d || today(); return Math.max(1, daysBetween(BAT_START, d) + 1); }
  // Day 9 combines earlier drills with the course's own doses
  (function () {
    function src(id, pid) { var d = BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; return d.pos.filter(function (x) { return x.id === pid; })[0]; }
    function mod(id, pid, o) { var b = src(id, pid), r = {}; Object.keys(b).forEach(function (k) { r[k] = b[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
    BAT_DRILLS.splice(BAT_DRILLS.map(function (x) { return x.id; }).indexOf('lowerbody') + 1, 0, {
      day: 9, id: 'combo9', pm: false, mins: [16], name: { en: 'Lower-Body Sequence: Days 4, 5 and 8', fr: 'Séquence bas du corps : jours 4, 5 et 8' },
      why: { en: 'Rebuilds the foot–pelvis–rib line by running three earlier drills in order: fascia sliding frees the tissue, the unwind lift resets the pressure under the feet, then triple flexion and extension loads the new vertical line. It teaches the nervous system that the lower chain works as one continuous column.', fr: 'Reconstruit la ligne pied–bassin–côtes en enchaînant trois exercices déjà vus : le glissement fascial libère les tissus, le déroulé recale la pression sous les pieds, puis la triple flexion et extension met en charge la nouvelle ligne verticale. Le système nerveux apprend que la chaîne inférieure fonctionne comme une seule colonne.' },
      cue: { en: 'Same cues as on Days 4, 5 and 8: tissue balls gripped, belly and lower back relaxed, tripods even on the wall, joints folding and extending together. Slow is the method.', fr: 'Mêmes consignes qu’aux jours 4, 5 et 8 : boules de mouchoir serrées, ventre et bas du dos relâchés, trépieds égaux contre le mur, articulations qui se plient et se tendent ensemble. La lenteur est la méthode.' },
      pos: [
        src('lowerfascia', 'ankleflex'),
        src('lowerfascia', 'anklecirc'),
        mod('lowerfascia', 'cycle1', { seg: [['Left leg', 'Jambe gauche', 60], ['Switch: right leg', 'Changez : jambe droite', 60]], en: ['3 · Single-leg cycling, 1 min each side', src('lowerfascia', 'cycle1').en[1]], fr: ['3 · Pédalage d’une jambe, 1 min par côté', src('lowerfascia', 'cycle1').fr[1]] }),
        mod('lowerfascia', 'cycle2', { en: ['4 · Alternating cycling, 1 min, 2 sets', src('lowerfascia', 'cycle2').en[1]], fr: ['4 · Pédalage alterné, 1 min, 2 séries', src('lowerfascia', 'cycle2').fr[1]] }),
        mod('unwind', 'unwind', { seg: [['Unwind lift: feet together, both tripods flat on the wall', 'Déroulé : pieds joints, les deux trépieds à plat contre le mur', 60], ['Check: big toes grounded, knees together, groin soft', 'Vérifiez : gros orteils ancrés, genoux serrés, aine relâchée', 60]], en: ['5 · Unwind lift, 2 min', 'Same wall position as Day 5, held for 2 minutes. Stay focused on the pressure under the feet: all six points even, groin relaxed.'], fr: ['5 · Déroulé, 2 min', 'Même position au mur qu’au jour 5, tenue 2 minutes. Restez concentré sur la pression sous les pieds : les six points égaux, aine relâchée.'] }),
        mod('lowerbody', 'tflexext', { seg: [['Stand up. Heels together, toes out wide, knees and hips soft', 'Levez-vous. Talons joints, pointes ouvertes, genoux et hanches souples', 30], ['Triple flexion and extension: 8 slow reps. Fold together, push the floor away, spine unrolls last', 'Triple flexion et extension : 8 répétitions lentes. Pliez ensemble, poussez le sol, la colonne se déroule en dernier', 180]], en: ['6 · Triple flexion and extension, 8 reps', src('lowerbody', 'tflexext').en[1]], fr: ['6 · Triple flexion et extension, 8 répétitions', src('lowerbody', 'tflexext').fr[1]] })
      ] });
    BAT_DRILLS.splice(BAT_DRILLS.map(function (x) { return x.id; }).indexOf('combo9') + 1, 0, {
      day: 10, id: 'combo10', pm: false, mins: [13], name: { en: 'Lower-Body Sequence: Days 5, 6 and 8', fr: 'Séquence bas du corps : jours 5, 6 et 8' },
      why: { en: 'Reinforces the vertical map through repetition. More time under the same patterns teaches the lower body to stay soft, organised and connected for longer: the unwind lift resets the feet, pelvic axis isolation puts rotation back in the hips, then triple flexion and extension loads the whole column.', fr: 'Ancre la carte verticale par la répétition. Plus de temps dans les mêmes schémas apprend au bas du corps à rester souple, organisé et connecté plus longtemps : le déroulé recale les pieds, l’isolation de l’axe du bassin remet la rotation dans les hanches, puis la triple flexion et extension met toute la colonne en charge.' },
      cue: { en: 'Same cues as on Days 5, 6 and 8: tripods even on the wall, groin soft, rotation driven from the pelvis with only the big-toe balls on the wall, joints folding and extending together. Slow is the method.', fr: 'Mêmes consignes qu’aux jours 5, 6 et 8 : trépieds égaux contre le mur, aine relâchée, rotation menée par le bassin avec seules les boules des gros orteils au mur, articulations qui se plient et se tendent ensemble. La lenteur est la méthode.' },
      pos: [
        mod('unwind', 'unwind', { seg: [['Unwind lift: feet together, both tripods flat on the wall', 'Déroulé : pieds joints, les deux trépieds à plat contre le mur', 60], ['Check: big toes grounded, knees together, groin soft', 'Vérifiez : gros orteils ancrés, genoux serrés, aine relâchée', 60], ['If it feels easy, slide your feet a little higher, groin still relaxed', 'Si c’est facile, glissez les pieds un peu plus haut, aine toujours relâchée', 60], ['Keep adjusting the pressure: all six points even', 'Continuez d’ajuster la pression : les six points égaux', 60]], en: ['1 · Unwind lift, 4 min', 'Same wall position as Day 5, held for 4 minutes. Stay focused on the pressure under the feet: all six points even, groin relaxed. Slide the feet higher when it feels easy.'], fr: ['1 · Déroulé, 4 min', 'Même position au mur qu’au jour 5, tenue 4 minutes. Restez concentré sur la pression sous les pieds : les six points égaux, aine relâchée. Montez les pieds quand c’est facile.'] }),
        mod('pelvaxis', 'pelvaxis', { en: ['2 · Pelvic axis isolation, 20 reps each side, then 20 both legs', src('pelvaxis', 'pelvaxis').en[1]], fr: ['2 · Isolation de l’axe du bassin, 20 répétitions par côté, puis 20 des deux jambes', src('pelvaxis', 'pelvaxis').fr[1]] }),
        mod('lowerbody', 'tflexext', { seg: [['Stand up. Heels together, toes out wide, knees and hips soft', 'Levez-vous. Talons joints, pointes ouvertes, genoux et hanches souples', 30], ['Triple flexion and extension: 8 slow reps. Fold together, push the floor away, spine unrolls last', 'Triple flexion et extension : 8 répétitions lentes. Pliez ensemble, poussez le sol, la colonne se déroule en dernier', 180]], en: ['3 · Triple flexion and extension, 8 reps', src('lowerbody', 'tflexext').en[1]], fr: ['3 · Triple flexion et extension, 8 répétitions', src('lowerbody', 'tflexext').fr[1]] })
      ] });
    BAT_DRILLS.splice(BAT_DRILLS.map(function (x) { return x.id; }).indexOf('combo10') + 1, 0, {
      day: 11, id: 'combo11', pm: false, mins: [16], name: { en: 'Rib–Pelvis Sequence: Days 3, 5 and 8', fr: 'Séquence côtes–bassin : jours 3, 5 et 8' },
      why: { en: 'Introduces rib–pelvis synchronisation: the vertical axis is not lower body only. The breathing drills reconnect the rib cage to the pelvis without tension, the unwind lift resets the feet, then triple flexion and extension loads the whole line from feet to ribs.', fr: 'Introduit la synchronisation côtes–bassin : l’axe vertical ne concerne pas que le bas du corps. Les exercices de respiration reconnectent la cage thoracique au bassin sans tension, le déroulé recale les pieds, puis la triple flexion et extension met en charge toute la ligne des pieds aux côtes.' },
      cue: { en: 'Same cues as on Days 3, 5 and 8: on your back with feet on the wall and a pillow between the knees for the breathing, soft and slow exhales; tripods even on the wall for the unwind; joints folding and extending together standing. Slow is the method.', fr: 'Mêmes consignes qu’aux jours 3, 5 et 8 : sur le dos, pieds au mur et coussin entre les genoux pour la respiration, expirations douces et lentes ; trépieds égaux contre le mur pour le déroulé ; articulations qui se plient et se tendent ensemble debout. La lenteur est la méthode.' },
      pos: [
        mod('chestpelvis', 'pelvlift', { seg: [['Set up: on your back, feet on the wall, hips and knees at 90°, pillow lightly squeezed between the knees', 'Mise en place : sur le dos, pieds au mur, hanches et genoux à 90°, coussin légèrement serré entre les genoux', 30], ['Integrated pelvic lift breathing: 20 reps. Long soft exhale, pelvic floor lifts, then let the air in', 'Respiration avec remontée du bassin : 20 répétitions. Longue expiration douce, le plancher pelvien remonte, puis laissez l’air entrer', 300]] }),
        mod('chestpelvis', 'recoil', { seg: [['Diaphragm–pelvic elastic recoil: 20 reps. Exhale fully, pinch the nose, pull in against the seal, hold 3 seconds, let go', 'Rebond élastique diaphragme–bassin : 20 répétitions. Expirez tout, pincez le nez, inspirez contre la fermeture, tenez 3 secondes, relâchez', 300]] }),
        mod('unwind', 'unwind', { seg: [['Unwind lift: feet together, both tripods flat on the wall', 'Déroulé : pieds joints, les deux trépieds à plat contre le mur', 60], ['Check: big toes grounded, knees together, groin soft', 'Vérifiez : gros orteils ancrés, genoux serrés, aine relâchée', 60], ['If it feels easy, slide your feet a little higher, groin still relaxed', 'Si c’est facile, glissez les pieds un peu plus haut, aine toujours relâchée', 60]], en: ['3 · Unwind lift, 3 min', 'Same wall position as Day 5, held for 3 minutes. Stay focused on the pressure under the feet: all six points even, groin relaxed.'], fr: ['3 · Déroulé, 3 min', 'Même position au mur qu’au jour 5, tenue 3 minutes. Restez concentré sur la pression sous les pieds : les six points égaux, aine relâchée.'] }),
        mod('lowerbody', 'tflexext', { seg: [['Stand up. Heels together, toes out wide, knees and hips soft', 'Levez-vous. Talons joints, pointes ouvertes, genoux et hanches souples', 30], ['Triple flexion and extension: 8 slow reps. Fold together, push the floor away, spine unrolls last', 'Triple flexion et extension : 8 répétitions lentes. Pliez ensemble, poussez le sol, la colonne se déroule en dernier', 180]], en: ['4 · Triple flexion and extension, 8 reps', src('lowerbody', 'tflexext').en[1]], fr: ['4 · Triple flexion et extension, 8 répétitions', src('lowerbody', 'tflexext').fr[1]] })
      ] });
    (function () { var b = BAT_DRILLS.filter(function (x) { return x.id === 'combo11'; })[0];
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(b) + 1, 0, { day: 12, id: 'combo12', pm: false, mins: b.mins, pos: b.pos, cue: b.cue,
        name: { en: 'Full Vertical Chain: Days 3, 5 and 8', fr: 'Chaîne verticale complète : jours 3, 5 et 8' },
        why: { en: 'Combines lower-body alignment with rib–pelvis linkage to build the first full vertical-axis chain: foot to pelvis to rib. Same drills and doses as Day 11; the aim now is to feel them as one connected line.', fr: 'Associe l’alignement du bas du corps au lien côtes–bassin pour construire la première chaîne complète de l’axe vertical : pied, bassin, côtes. Mêmes exercices et mêmes doses qu’au jour 11 ; le but est maintenant de les sentir comme une seule ligne.' } }); })();
    (function () {
      var b = BAT_DRILLS.filter(function (x) { return x.id === 'combo11'; })[0], af = src('lowerfascia', 'ankleflex'), ac = src('lowerfascia', 'anklecirc'), c2 = src('lowerfascia', 'cycle2');
      function num(t, n) { return [String(n) + t[0].slice(1), t[1]]; }
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(BAT_DRILLS.filter(function (x) { return x.id === 'combo12'; })[0]) + 1, 0, {
        day: 13, id: 'combo13', pm: false, mins: [19], name: { en: 'Axis Under Mild Tension: Days 3 and 4', fr: 'L’axe sous légère tension : jours 3 et 4' },
        why: { en: 'Integrates the whole axis under mild tension: the breathing drills stabilise the rib–pelvis line, then fascia sliding makes the tissues glide and decompress while that line stays stable.', fr: 'Intègre tout l’axe sous légère tension : les exercices de respiration stabilisent la ligne côtes–bassin, puis le glissement fascial fait glisser et décompresser les tissus pendant que cette ligne reste stable.' },
        cue: { en: 'Same cues as on Days 3 and 4: soft, slow exhales with the feet on the wall and a pillow between the knees; then tissue balls gripped, belly and lower back relaxed while the legs move.', fr: 'Mêmes consignes qu’aux jours 3 et 4 : expirations douces et lentes, pieds au mur et coussin entre les genoux ; puis boules de mouchoir serrées, ventre et bas du dos relâchés pendant que les jambes bougent.' },
        pos: [b.pos[0], b.pos[1],
          mod('lowerfascia', 'ankleflex', { seg: af.seg, en: num(af.en, 3), fr: num(af.fr, 3) }),
          mod('lowerfascia', 'anklecirc', { en: num(ac.en, 4), fr: num(ac.fr, 4) }),
          mod('lowerfascia', 'cycle2', { en: num(c2.en, 5), fr: num(c2.fr, 5) })
        ] });
    })();
    (function () {
      var ar = BAT_DRILLS.filter(function (x) { return x.id === 'armrelease'; })[0], rb = BAT_DRILLS.filter(function (x) { return x.id === 'ribopen'; })[0];
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function M(b, o) { var r = {}; Object.keys(b).forEach(function (k) { r[k] = b[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(rb) + 1, 0, {
        day: 17, id: 'combo17', pm: false, mins: [12], name: { en: 'Horizontal Axis Complex 1: Days 15 and 16', fr: 'Complexe de l’axe horizontal 1 : jours 15 et 16' },
        why: { en: 'Understanding the realignment journey: the arm chain is released from the fingertips inwards (Day 15), then the ribs that carry the shoulder blades are reopened (Day 16), time-capped at about 13–15 minutes.', fr: 'Comprendre le parcours de réalignement : la chaîne du bras est relâchée du bout des doigts vers le centre (jour 15), puis les côtes qui portent les omoplates sont rouvertes (jour 16), le tout limité à environ 13 à 15 minutes.' },
        cue: { en: 'Same cues as Days 15 and 16: fingers long and spread, both hands together; light relaxed breathing, active lengthening, never shrug.', fr: 'Mêmes consignes qu’aux jours 15 et 16 : doigts longs et écartés, les deux mains ensemble ; respiration légère et détendue, allongement actif, jamais d’épaules haussées.' },
        pos: [
          M(P(ar, 'fflick'), { seg: [['Finger flicks, both hands together: 6 flicks per fingertip', 'Pichenettes, les deux mains ensemble : 6 par bout de doigt', 105]], en: ['1 · Finger flicks, 6 per fingertip', P(ar, 'fflick').en[1]], fr: ['1 · Pichenettes, 6 par bout de doigt', P(ar, 'fflick').fr[1]] }),
          M(P(ar, 'wristrot'), { seg: [['Both wrists together: full rotation, 8 reps each direction', 'Les deux poignets ensemble : rotation complète, 8 répétitions dans chaque sens', 110], ['Shake both hands out', 'Secouez les deux mains', 10]], en: ['2 · Wrist pronation–supination, 8 reps each direction', P(ar, 'wristrot').en[1]], fr: ['2 · Pronation–supination du poignet, 8 répétitions par sens', P(ar, 'wristrot').fr[1]] }),
          M(P(ar, 'fixelbow'), { seg: [['Fixed elbow, both sides together: 8 reps. Curl in with an inward turn, open finger by finger with an outward turn', 'Coude fixe, les deux côtés ensemble : 8 répétitions. Repliez avec une rotation interne, ouvrez doigt par doigt avec une rotation externe', 105]], en: ['3 · Fixed-elbow wrist rotation, 8 reps', P(ar, 'fixelbow').en[1]], fr: ['3 · Rotation du poignet coude fixe, 8 répétitions', P(ar, 'fixelbow').fr[1]] }),
          M(P(rb, 'side9090'), { seg: [['Lie on your left side, pillows under the head and between the knees, everything at 90 degrees', 'Allongé sur le côté gauche, coussins sous la tête et entre les genoux, tout à 90 degrés', 20], ['Left side down: exhale low ribs, inhale into the top armpit. About 10 slow breaths', 'Côté gauche au sol : expirez côtes basses, inspirez dans l’aisselle du dessus. Environ 10 respirations lentes', 60], ['Roll onto your right side', 'Roulez sur le côté droit', 15], ['Right side down: about 10 slow breaths', 'Côté droit au sol : environ 10 respirations lentes', 60]], en: ['4 · 90/90 side-lying breathing, 1 min per side', P(rb, 'side9090').en[1]], fr: ['4 · Respiration sur le côté en 90/90, 1 min par côté', P(rb, 'side9090').fr[1]] }),
          M(P(rb, 'ribcross'), { seg: [['Stand side-on to the wall, forearm and back of the hand on the wall', 'Debout de profil au mur, avant-bras et dos de la main contre le mur', 15], ['Left side to the wall: push away, wall-side knee up. Set 1', 'Côté gauche au mur : repoussez, genou côté mur levé. Série 1', 30], ['Right side. Set 1', 'Côté droit. Série 1', 30], ['Left side, set 2', 'Côté gauche, série 2', 30], ['Right side, set 2', 'Côté droit, série 2', 30]], en: ['5 · Wall-supported rib expansion cross, 30 s per side, 2 sets', P(rb, 'ribcross').en[1]], fr: ['5 · Croix d’ouverture des côtes au mur, 30 s par côté, 2 séries', P(rb, 'ribcross').fr[1]] }),
          M(P(rb, 'diamondplank'), { seg: [['Face the wall, hands in a diamond, elbows about 120 degrees', 'Face au mur, mains en losange, coudes à environ 120 degrés', 15], ['Lean in, push the wall away. Set 1', 'Penchez-vous, repoussez le mur. Série 1', 45], ['Step off and rest', 'Reculez et reposez-vous', 15], ['Set 2: push the wall away', 'Série 2 : repoussez le mur', 45]], en: ['6 · Diamond-elbow wall plank, 45 s, 2 sets', P(rb, 'diamondplank').en[1]], fr: ['6 · Planche au mur coudes en losange, 45 s, 2 séries', P(rb, 'diamondplank').fr[1]] })
        ] });
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function M(b, o) { var r = {}; Object.keys(b).forEach(function (k) { r[k] = b[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
      var ar = D('armrelease'), rb = D('ribopen'), sa = D('shoulderarm');
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(D('combo17')) + 1, 0, {
        day: 19, id: 'combo19', pm: false, mins: [14], name: { en: 'Horizontal Axis Complex 2: Days 15, 16 and 18', fr: 'Complexe de l’axe horizontal 2 : jours 15, 16 et 18' },
        why: { en: 'All three horizontal-axis days in one compressed flow: release the arm chain from the fingertips (Day 15), reopen the ribs the shoulder blades rest on (Day 16), then align the shoulders and arms with the back on the wall (Day 18). About 14–15 minutes.', fr: 'Les trois jours de l’axe horizontal en un seul enchaînement condensé : relâcher la chaîne du bras depuis le bout des doigts (jour 15), rouvrir les côtes sur lesquelles reposent les omoplates (jour 16), puis aligner épaules et bras dos au mur (jour 18). Environ 14 à 15 minutes.' },
        cue: { en: 'Same cues as Days 15, 16 and 18: fingers long, both hands together; light relaxed breathing, never shrug; low back on the wall, weight centred, elbows soft.', fr: 'Mêmes consignes qu’aux jours 15, 16 et 18 : doigts longs, les deux mains ensemble ; respiration légère et détendue, jamais d’épaules haussées ; bas du dos au mur, poids centré, coudes souples.' },
        pos: [
          M(P(ar, 'fflick'), { seg: [['Stand relaxed, arms in front. Finger flicks, both hands together: 4 flicks per fingertip', 'Debout, détendu, bras devant. Pichenettes, les deux mains ensemble : 4 par bout de doigt', 60]], en: ['1 · Finger flicks, 4 per fingertip', P(ar, 'fflick').en[1]], fr: ['1 · Pichenettes, 4 par bout de doigt', P(ar, 'fflick').fr[1]] }),
          M(P(ar, 'wristrot'), { seg: [['Both wrists together: fingers long and spread, full rotation, 6 reps each direction', 'Les deux poignets ensemble : doigts longs et écartés, rotation complète, 6 répétitions dans chaque sens', 90], ['Shake both hands out', 'Secouez les deux mains', 10]], en: ['2 · Wrist pronation–supination, 6 reps each direction', P(ar, 'wristrot').en[1]], fr: ['2 · Pronation–supination du poignet, 6 répétitions par sens', P(ar, 'wristrot').fr[1]] }),
          M(P(ar, 'fixelbow'), { seg: [['Elbows against your sides at 90 degrees, hands slightly lower. Both sides together: 6 reps. Curl in with an inward turn, open finger by finger with an outward turn', 'Coudes contre les flancs à 90 degrés, mains un peu plus basses. Les deux côtés ensemble : 6 répétitions. Repliez avec une rotation interne, ouvrez doigt par doigt avec une rotation externe', 60]], en: ['3 · Fixed-elbow wrist rotation, 6 reps', P(ar, 'fixelbow').en[1]], fr: ['3 · Rotation du poignet coude fixe, 6 répétitions', P(ar, 'fixelbow').fr[1]] }),
          M(P(rb, 'side9090'), { seg: [['Lie on your left side, pillow under the head and between the knees, hips, knees and ankles at 90 degrees, bottom arm at 90 degrees', 'Allongé sur le côté gauche, coussin sous la tête et entre les genoux, hanches, genoux et chevilles à 90 degrés, bras du dessous à 90 degrés', 20], ['Left side down: exhale into the low ribs, inhale into the top armpit', 'Côté gauche au sol : expirez vers les côtes basses, inspirez dans l’aisselle du dessus', 45], ['Roll onto your right side, same set-up', 'Roulez sur le côté droit, même mise en place', 15], ['Right side down: same breathing', 'Côté droit au sol : même respiration', 45]], en: ['4 · 90/90 side-lying breathing, 45 s per side', P(rb, 'side9090').en[1]], fr: ['4 · Respiration sur le côté en 90/90, 45 s par côté', P(rb, 'side9090').fr[1]] }),
          M(P(rb, 'ribcross'), { seg: [['Stand side-on, close to the wall, feet together. Wall-side forearm and back of the hand on the wall, elbow at 90', 'Debout de profil, près du mur, pieds joints. Avant-bras et dos de la main côté mur contre le mur, coude à 90', 15], ['Left side to the wall: push away, wall-side knee up to 90', 'Côté gauche au mur : repoussez, genou côté mur à 90', 30], ['Right side to the wall', 'Côté droit au mur', 30]], en: ['5 · Wall-supported rib expansion cross, 30 s per side', P(rb, 'ribcross').en[1]], fr: ['5 · Croix d’ouverture des côtes au mur, 30 s par côté', P(rb, 'ribcross').fr[1]] }),
          M(P(rb, 'diamondplank'), { seg: [['Face the wall, feet together, hands in a diamond, elbows about 120 degrees', 'Face au mur, pieds joints, mains en losange, coudes à environ 120 degrés', 15], ['Lean in, body in one line, push the wall away. Set 1', 'Penchez-vous, corps aligné, repoussez le mur. Série 1', 45], ['Step off and rest', 'Reculez et reposez-vous', 15], ['Set 2', 'Série 2', 45]], en: ['6 · Diamond-elbow wall plank, 45 s, 2 sets', P(rb, 'diamondplank').en[1]], fr: ['6 · Planche au mur coudes en losange, 45 s, 2 séries', P(rb, 'diamondplank').fr[1]] }),
          M(P(sa, 'earline'), { seg: [[P(sa, 'earline').seg[0][0], P(sa, 'earline').seg[0][1], 25], ['Arms forward to shoulder height, then open wide, palms forward. Inhale and reach the fingertips away, exhale and relax', 'Bras devant à hauteur d’épaules, puis ouvrez-les grand, paumes vers l’avant. Inspirez en allongeant le bout des doigts, expirez en relâchant', 60]], en: ['7 · Wall-back parallel arm reach (ear line), 1 min', P(sa, 'earline').en[1]], fr: ['7 · Allongement des bras dos au mur (ligne des oreilles), 1 min', P(sa, 'earline').fr[1]] }),
          M(P(sa, 'armrot'), { seg: [['Same position. Arms open, one arm turns out while the other turns in, then swap', 'Même position. Bras ouverts, un bras tourne vers l’extérieur pendant que l’autre tourne vers l’intérieur, puis inversez', 60]], en: ['8 · Arm reach, rotation focus, 1 min', P(sa, 'armrot').en[1]], fr: ['8 · Allongement des bras, focus rotation, 1 min', P(sa, 'armrot').fr[1]] }),
          M(P(sa, 'drawbow'), { seg: [['Draw the bow: cross the forearms at the chest, push one arm out with the palm up, draw the other elbow sideways, open both hands, sweep down. Alternate sides', 'Tir à l’arc : croisez les avant-bras devant la poitrine, poussez un bras paume dressée, tirez l’autre coude sur le côté, ouvrez les mains, ramenez vers le bas. Alternez les côtés', 45], ['Other side. Low back stays on the wall, only the chest turns', 'Autre côté. Le bas du dos reste au mur, seule la poitrine tourne', 45]], en: ['9 · Wall-back draw the bow, 1 min 30', P(sa, 'drawbow').en[1]], fr: ['9 · Tir à l’arc dos au mur, 1 min 30', P(sa, 'drawbow').fr[1]] })
        ] });
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function M(b, o) { var r = {}; Object.keys(b).forEach(function (k) { r[k] = b[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
      function N(p, n, en, fr) { return { en: [n + ' · ' + en, p.en[1]], fr: [n + ' · ' + fr, p.fr[1]] }; }
      var lb = D('lowerbody'), cp = D('chestpelvis'), sa = D('shoulderarm');
      function X(d, id, n, en, fr, seg) { var p = P(d, id), o = N(p, n, en, fr); if (seg) o.seg = seg; return M(p, o); }
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(D('combo19')) + 1, 0, {
        day: 20, id: 'combo20', pm: false, mins: [20], name: { en: 'Three Axes, One Body: Days 3, 8 and 18', fr: 'Trois axes, un seul corps : jours 3, 8 et 18' },
        why: { en: 'The full axis alignment complex: the vertical axis from the feet up (Day 8), the rib–pelvis link that holds it (Day 3), then the horizontal axis of the shoulders and arms on the wall (Day 18). Three axes trained as one body.', fr: 'Le complexe complet d’alignement des axes : l’axe vertical depuis les pieds (jour 8), le lien côtes–bassin qui le tient (jour 3), puis l’axe horizontal des épaules et des bras au mur (jour 18). Trois axes travaillés comme un seul corps.' },
        cue: { en: 'Same cues as Days 3, 8 and 18: joints fold and extend together, slow is the point; on your back with feet on the wall, soft exhales; back on the wall with no gap, weight centred, elbows soft, shoulders down.', fr: 'Mêmes consignes qu’aux jours 3, 8 et 18 : les articulations plient et se tendent ensemble, la lenteur compte ; sur le dos, pieds au mur, expirations douces ; dos au mur sans espace, poids centré, coudes souples, épaules basses.' },
        pos: [
          X(lb, 'tflex', 1, 'Triple flexion phase, 8 reps', 'Phase de triple flexion, 8 répétitions', [['Set up: stand with heels together, toes turned out wide. Rise onto the balls of the feet, then lower the heels with knees and hips soft. Arms hang relaxed', 'Mise en place : debout, talons joints, pointes bien ouvertes. Montez sur la plante des pieds, puis reposez les talons, genoux et hanches souples. Bras relâchés', 30], ['Triple flexion: 8 slow reps. Curl the spine, fold ankles, knees and hips together until one joint stops, hold the shins and roll back, or skip the roll', 'Triple flexion : 8 répétitions lentes. Enroulez la colonne, pliez chevilles, genoux et hanches ensemble jusqu’à ce qu’une articulation s’arrête, tenez les tibias et roulez en arrière, ou passez la roulade', 150]]),
          X(lb, 'tflexext', 2, 'Triple flexion and extension, 8 reps', 'Triple flexion et extension, 8 répétitions', [['Triple flexion and extension: 8 slow reps. Fold to your real bottom, push the floor away, spine unrolls last', 'Triple flexion et extension : 8 répétitions lentes. Descendez jusqu’à votre vrai point bas, poussez le sol, la colonne se déroule en dernier', 150]]),
          X(cp, 'pelvlift', 3, 'Integrated pelvic lift breathing, 20 breaths', 'Respiration avec remontée du bassin, 20 respirations', [['Set up: lie on your back facing the wall, feet flat on it, hips and knees at 90 degrees. Towel under the hips if needed, pillow lightly squeezed between the knees, fingertips on the lower belly. Eyes closed, mouth soft', 'Mise en place : allongé sur le dos face au mur, pieds à plat dessus, hanches et genoux à 90 degrés. Serviette sous les hanches si besoin, coussin légèrement serré entre les genoux, bout des doigts sur le bas du ventre. Yeux fermés, bouche détendue', 30], ['Integrated pelvic lift breathing: 20 breaths. Long soft exhale, pelvic floor lifts, belly flattens, then let the air in', 'Respiration avec remontée du bassin : 20 respirations. Longue expiration douce, le plancher pelvien remonte, le ventre s’aplatit, puis laissez l’air entrer', 210]]),
          X(cp, 'recoil', 4, 'Diaphragm–pelvic elastic recoil, 20 breaths', 'Rebond élastique diaphragme–bassin, 20 respirations', [['Diaphragm–pelvic elastic recoil: 20 breaths. Exhale fully, pinch the nose, pull in against the seal, hold 3 seconds, let go', 'Rebond élastique diaphragme–bassin : 20 respirations. Expirez tout, pincez le nez, inspirez contre la fermeture, tenez 3 secondes, relâchez', 210]]),
          X(sa, 'earline', 5, 'Wall-back parallel arm reach (ear line), 2 min', 'Bras parallèles dos au mur (ligne de l’oreille), 2 min', [['Stand up. ' + P(sa, 'earline').seg[0][0].replace('Set up: back', 'Back'), 'Relevez-vous. ' + P(sa, 'earline').seg[0][1].replace('Mise en place : dos', 'Dos'), 30], P(sa, 'earline').seg[1], P(sa, 'earline').seg[2]]),
          X(sa, 'armrot', 6, 'Parallel arm reach, rotation focus, 2 min', 'Bras parallèles, accent sur la rotation, 2 min'),
          X(sa, 'drawbow', 7, 'Wall-back draw the bow (Baduanjin #2), 2 min', 'Tir à l’arc dos au mur (Baduanjin n° 2), 2 min')
        ] });
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function M(b, o) { var r = {}; Object.keys(b).forEach(function (k) { r[k] = b[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
      var c20 = D('combo20');
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(c20) + 1, 0, {
        day: 22, id: 'tripod', pm: false, mins: [11], name: { en: 'Return to Fundamentals: Tripod Rebalancing', fr: 'Retour aux fondamentaux : rééquilibrage du trépied' },
        why: { en: 'Every step pushes into the ground and the ground pushes back into your body, so the foot tripod (heel, big toe ball, little toe ball) sets the orientation of the chain above it: shin, pelvis, spine. Standing, about 50–60% of your weight sits on the heels, 35–40% on the big toe balls and only 5–10% on the little toe balls. Today you rebuild the vertical axis from the heels: a board raised under the edge of each heel that lifts off the floor fills the gap, so the heel bone and Achilles stand vertical while you fold and rise.', fr: 'Chaque pas pousse dans le sol et le sol renvoie cette force dans le corps : le trépied du pied (talon, base du gros orteil, base du petit orteil) oriente toute la chaîne au-dessus, tibia, bassin, colonne. Debout, environ 50 à 60 % du poids repose sur les talons, 35 à 40 % sur la base des gros orteils et seulement 5 à 10 % sur celle des petits orteils. Aujourd’hui on reconstruit l’axe vertical depuis les talons : une planche relevée sous le bord du talon qui se soulève comble l’espace, pour que l’os du talon et le tendon d’Achille restent verticaux pendant la flexion et l’extension.' },
        cue: { en: 'Your set-up, one BlackBoard per foot. The bar goes under the edge that lifts off the floor, flush with that edge, so the board rests on the bar and its other edge and cannot rock. Left board: short bar under the outer edge of the HeelBoard, because your left heel leans in. Right board: short bar under the inner edge of the HeelBoard, because your right heel leans out. Both boards: long bar under the inner edge of the FootBoard, to lift the big toe ball, as the coach does with a book. Second toes forward, hold a wall or chair. Let the weight sink onto the big toe balls: don’t push, don’t grip the toes, don’t shorten the foot. If you feel stiff, soften the knees and hips. If a board rocks, slide the bar to the edge, or use books.', fr: 'Votre mise en place, un BlackBoard par pied. La barre va sous le bord qui se soulève, à fleur de ce bord, pour que la planche repose sur la barre et son autre bord sans pouvoir basculer. Planche gauche : barre courte sous le bord externe du HeelBoard, car votre talon gauche penche vers l’intérieur. Planche droite : barre courte sous le bord interne du HeelBoard, car votre talon droit penche vers l’extérieur. Les deux planches : barre longue sous le bord interne du FootBoard, pour soulever la base du gros orteil, comme la coach le fait avec un livre. Deuxièmes orteils vers l’avant, tenez un mur ou une chaise. Laissez le poids descendre sur la base des gros orteils : sans pousser, sans crisper les orteils, sans raccourcir le pied. Si vous vous sentez raide, relâchez genoux et hanches. Si une planche bascule, glissez la barre au bord, ou utilisez des livres.' },
        pos: [
          M(P(c20, 'tflex'), {}),
          M(P(c20, 'tflexext'), {}),
          { id: 'tripod', fig: 'bat:tripod', sides: 0, seg: [
            ['Set up: one BlackBoard per foot, by a wall or chair. Left board: short bar under the outer edge of the HeelBoard, because your left heel leans in. Right board: short bar under the inner edge of the HeelBoard, because your right heel leans out. Both boards: long bar under the inner edge of the FootBoard, under the big toe ball. Each bar flush with its edge', 'Mise en place : un BlackBoard par pied, près d’un mur ou d’une chaise. Planche gauche : barre courte sous le bord externe du HeelBoard, car votre talon gauche penche vers l’intérieur. Planche droite : barre courte sous le bord interne du HeelBoard, car votre talon droit penche vers l’extérieur. Les deux planches : barre longue sous le bord interne du FootBoard, sous la base du gros orteil. Chaque barre à fleur de son bord', 50],
            ['Step on, second toes forward, hold the wall or chair. Check: no board rocks, heel bones and Achilles tendons vertical', 'Montez dessus, deuxièmes orteils vers l’avant, tenez le mur ou la chaise. Vérifiez : aucune planche ne bascule, os des talons et tendons d’Achille verticaux', 15],
            ['Triple flexion and extension on the boards: 16 slow reps. Relax knees and hips, sink all the way down, about 60 percent on the heels and 40 on the big toe balls. Push the floor away and stand up slowly', 'Triple flexion et extension sur les planches : 16 répétitions lentes. Relâchez genoux et hanches, descendez jusqu’en bas, environ 60 % sur les talons et 40 sur la base des gros orteils. Poussez le sol et remontez lentement', 240]],
            en: ['3 · Tripod rebalancing on the boards, 16 reps', 'The bar fills the edge of each heel that lifts: outer edge under your left heel, inner edge under your right heel, plus the inner edge of each FootBoard under the big toe ball. Bars flush with the edge so the boards stay fixed. Holding a wall or chair, do the same triple flexion and extension as Day 8: sink to the bottom, keep the balance, push the floor away and feel the reaction lift you, slowly. Weight about 60% heels, 40% big toe balls; let it sink, never grip.'],
            fr: ['3 · Rééquilibrage du trépied sur les planches, 16 répétitions', 'La barre comble le bord du talon qui se soulève : bord externe sous le talon gauche, bord interne sous le talon droit, plus le bord interne de chaque FootBoard sous la base du gros orteil. Barres à fleur du bord pour que les planches restent fixes. En tenant un mur ou une chaise, même triple flexion et extension qu’au jour 8 : descendez jusqu’en bas, gardez l’équilibre, poussez le sol et sentez la réaction vous relever, lentement. Poids environ 60 % talons, 40 % base des gros orteils ; laissez-le descendre, sans crisper.'] }
        ] });
      (function () {
        var dr = D('tripod'), tp = P(dr, 'tripod');
        var B = {
          cue: { en: 'Your set-up with books: four books of the same height. The book goes under the half of the heel that lifts off the floor. Left heel leans in, so its outer half lifts: book under the outer half of the left heel. Right heel leans out, so its inner half lifts: book under the inner half of the right heel. One book under each big toe ball. Books must not tilt; one thickness for a small frame, two if you are tall or broad. Feet level, second toes forward, hold a wall or chair. Let the weight sink onto the big toe balls: don’t push, don’t grip the toes, don’t shorten the foot. If you feel stiff, soften the knees and hips.', fr: 'Votre mise en place avec des livres : quatre livres de même épaisseur. Le livre va sous la moitié du talon qui se soulève. Le talon gauche penche vers l’intérieur, sa moitié externe se soulève : livre sous la moitié externe du talon gauche. Le talon droit penche vers l’extérieur, sa moitié interne se soulève : livre sous la moitié interne du talon droit. Un livre sous la base de chaque gros orteil. Les livres ne doivent pas basculer ; une épaisseur pour un petit gabarit, deux si vous êtes grand ou large. Pieds à plat, deuxièmes orteils vers l’avant, tenez un mur ou une chaise. Laissez le poids descendre sur la base des gros orteils : sans pousser, sans crisper les orteils, sans raccourcir le pied. Si vous vous sentez raide, relâchez genoux et hanches.' },
          fig: 'bat:tripodb',
          seg: [['Set up: four books of the same height and a wall or chair to hold. Left foot: book under the outer half of the heel, because your left heel leans in. Right foot: book under the inner half of the heel, because your right heel leans out. Then one book under each big toe ball. Second toes forward, feet level', 'Mise en place : quatre livres de même épaisseur et un mur ou une chaise pour vous tenir. Pied gauche : livre sous la moitié externe du talon, car votre talon gauche penche vers l’intérieur. Pied droit : livre sous la moitié interne du talon, car votre talon droit penche vers l’extérieur. Puis un livre sous la base de chaque gros orteil. Deuxièmes orteils vers l’avant, pieds à plat', 45],
            ['Check: heel bones and Achilles tendons vertical. If a heel still tips when you bend, add a second book under that half', 'Vérifiez : os des talons et tendons d’Achille verticaux. Si un talon bascule encore en pliant, ajoutez un deuxième livre sous cette moitié', 20],
            ['Triple flexion and extension on the books: 16 slow reps. Relax knees and hips, sink all the way down, about 60 percent on the heels and 40 on the big toe balls. Push the floor away and stand up slowly', 'Triple flexion et extension sur les livres : 16 répétitions lentes. Relâchez genoux et hanches, descendez jusqu’en bas, environ 60 % sur les talons et 40 sur la base des gros orteils. Poussez le sol et remontez lentement', 240]],
          en: ['3 · Tripod rebalancing on books, 16 reps', 'Books fill the half of each heel that lifts: outer half under your left heel, inner half under your right heel, plus one under each big toe ball. Feet level, holding a wall or chair. Do the same triple flexion and extension as Day 8: sink to the bottom, keep the balance, push the floor away and feel the reaction lift you, slowly. Weight about 60% heels, 40% big toe balls; let it sink, never grip.'],
          fr: ['3 · Rééquilibrage du trépied sur livres, 16 répétitions', 'Les livres comblent la moitié du talon qui se soulève : moitié externe sous le talon gauche, moitié interne sous le talon droit, plus un sous la base de chaque gros orteil. Pieds à plat, en tenant un mur ou une chaise. Même triple flexion et extension qu’au jour 8 : descendez jusqu’en bas, gardez l’équilibre, poussez le sol et sentez la réaction vous relever, lentement. Poids environ 60 % talons, 40 % base des gros orteils ; laissez-le descendre, sans crisper.']
        };
        var K = { cue: dr.cue, fig: tp.fig, seg: tp.seg, en: tp.en, fr: tp.fr };
        function g(o, k) { Object.defineProperty(o, k, { enumerable: true, configurable: true, get: function () { return (S.batProp === 'books' ? B : K)[k]; } }); }
        g(dr, 'cue'); ['fig', 'seg', 'en', 'fr'].forEach(function (k) { g(tp, k); });
      })();
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function C(b, o) { var r = {}; ['id', 'fig', 'sides', 'seg', 'en', 'fr', 'setup'].forEach(function (k) { if (b[k] !== undefined) r[k] = b[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
      var uw = P(D('unwind'), 'unwind'), pa = P(D('pelvaxis'), 'pelvaxis'), c20 = D('combo20'), tr = D('tripod'), tp = P(tr, 'tripod');
      var tp4 = { id: 'tripod', sides: 0 };
      ['fig', 'seg'].forEach(function (k) { Object.defineProperty(tp4, k, { enumerable: true, get: function () { return tp[k]; } }); });
      ['en', 'fr'].forEach(function (k) { Object.defineProperty(tp4, k, { enumerable: true, get: function () { return [tp[k][0].replace(/^3 · /, '5 · '), tp[k][1]]; } }); });
      var d23 = {
        day: 23, id: 'combo23', pm: false, mins: [18], name: { en: 'Install the Full-System Pattern: Days 5, 6, 8 and 22', fr: 'Installer le schéma complet : jours 5, 6, 8 et 22' },
        why: { en: 'The complete vertical axis plan in one sequence: the unwind lift sets even pressure under the feet, pelvic axis isolation frees rotation at the hip, triple flexion and extension links ankle, knee and hip, and tripod rebalancing loads that axis from the heels up.', fr: 'Le plan complet de l’axe vertical en une séquence : le déroulé pose une pression égale sous les pieds, l’isolation de l’axe du bassin libère la rotation à la hanche, la triple flexion et extension relie cheville, genou et hanche, et le rééquilibrage du trépied charge cet axe depuis les talons.' },
        cue: { en: 'Unwind lift: feel the fascia of the toes spread outward with each body breath. Pelvic axis: small slow rotations from the hip, big-toe ball anchored. Standing: joints fold and extend together. Tripod: pick BlackBoards or books below before you start.', fr: 'Déroulé : sentez le fascia des orteils s’étirer vers l’extérieur à chaque respiration. Axe du bassin : petites rotations lentes depuis la hanche, boule du gros orteil ancrée. Debout : les articulations plient et se tendent ensemble. Trépied : choisissez BlackBoards ou livres ci-dessous avant de commencer.' },
        pos: [
          C(uw, { seg: [[uw.seg[0][0], uw.seg[0][1], 30], ['Unwind lift: with each body breath, feel the fascia of the toes spread outward. Six points even on the wall, groin soft', 'Déroulé : à chaque respiration, sentez le fascia des orteils s’étirer vers l’extérieur. Six points égaux contre le mur, aine relâchée', 210]],
            en: ['1 · Lower-body unwind lift, 4 min', 'Same set-up as Day 5. This time, focus on sensing the fascia of the toes extending outward with each cycle of body breathing, all six points of the feet pressing evenly.'], fr: ['1 · Déroulé du bas du corps, 4 min', 'Même mise en place qu’au jour 5. Cette fois, concentrez-vous sur le fascia des orteils qui s’étire vers l’extérieur à chaque cycle de respiration, les six points des pieds appuyés de façon égale.'] }),
          C(pa, { seg: [['Stay on your back. ' + pa.seg[0][0].replace('Set up: lie on your back, f', 'F'), 'Restez sur le dos. ' + pa.seg[0][1].replace('Mise en place : allongé sur le dos, p', 'P'), 30], pa.seg[1], pa.seg[2]],
            en: ['2 · Pelvic axis isolation, 20 reps each side', 'One leg at a time. Small, slow rotations from the hip, the big-toe ball anchored and the knee simply following.'], fr: ['2 · Isolation de l’axe du bassin, 20 répétitions par côté', 'Une jambe à la fois. Petites rotations lentes depuis la hanche, la boule du gros orteil ancrée et le genou qui suit simplement.'] }),
          C(P(c20, 'tflex'), { seg: [['Stand up. ' + P(c20, 'tflex').seg[0][0].replace('Set up: stand', 'Stand'), 'Relevez-vous. ' + P(c20, 'tflex').seg[0][1].replace('Mise en place : debout', 'Debout'), 30], P(c20, 'tflex').seg[1]],
            en: ['3 · Triple flexion phase, 8 reps', P(c20, 'tflex').en[1]], fr: ['3 · Phase de triple flexion, 8 répétitions', P(c20, 'tflex').fr[1]] }),
          C(P(c20, 'tflexext'), { en: ['4 · Triple flexion and extension, 8 reps', P(c20, 'tflexext').en[1]], fr: ['4 · Triple flexion et extension, 8 répétitions', P(c20, 'tflexext').fr[1]] }),
          tp4
        ] };
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(tr) + 1, 0, d23);
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function C(b, o) { var r = {}; ['id', 'fig', 'sides', 'seg', 'en', 'fr'].forEach(function (k) { if (b[k] !== undefined) r[k] = b[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }
      var d23 = D('combo23'), uw = d23.pos[0], pa = d23.pos[1], fe = P(D('combo20'), 'tflexext');
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(d23) + 1, 0, {
        day: 24, id: 'combo24', pm: false, mins: [11], name: { en: 'Why the Old Pattern Still Feels Natural: Days 5, 6 and 8', fr: 'Pourquoi l’ancien schéma semble encore naturel : jours 5, 6 et 8' },
        why: { en: 'A repeat of the complete vertical axis plan. The old pattern still feels natural because it has been rehearsed for years; the new one needs the same repetition before it feels like yours. Even pressure under the feet, free rotation at the hip, then ankle, knee and hip folding and extending together.', fr: 'Une répétition du plan complet de l’axe vertical. L’ancien schéma semble naturel parce qu’il a été répété pendant des années ; le nouveau demande la même répétition avant de vous appartenir. Pression égale sous les pieds, rotation libre à la hanche, puis cheville, genou et hanche qui plient et se tendent ensemble.' },
        cue: { en: 'Unwind lift: feel the fascia of the toes spread outward with each body breath. Pelvic axis: look for a hollow, floating feeling deep in the hip joints, move with control and stay with your breath. Squats: go down only until you feel a restriction, pause, rise slowly; let the spine lengthen up without lifting the chest or head.', fr: 'Déroulé : sentez le fascia des orteils s’étirer vers l’extérieur à chaque respiration. Axe du bassin : cherchez une sensation de creux et de flottement au fond des hanches, bougez avec contrôle et restez avec votre souffle. Squats : descendez seulement jusqu’à la première restriction, marquez une pause, remontez lentement ; laissez la colonne s’allonger sans lever la poitrine ni la tête.' },
        pos: [
          C(uw, {}),
          C(pa, { seg: [pa.seg[0], ['Left leg: 20 slow reps from the hip. Feel the hollow, floating space deep in the hip joint, breath steady', 'Jambe gauche : 20 répétitions lentes depuis la hanche. Sentez l’espace creux et flottant au fond de l’articulation, souffle régulier', 90], ['Switch: right leg, 20 slow reps, hollow and floating in the hip, stay with your breath', 'Changez : jambe droite, 20 répétitions lentes, creux et flottement dans la hanche, restez avec votre souffle', 90]],
            en: ['2 · Pelvic axis isolation, 20 reps each side', 'One leg at a time. Aim to feel a hollow, floating sensation deep inside the hip joint as you isolate the movement at the pelvis. Move with control and stay connected to your breath.'], fr: ['2 · Isolation de l’axe du bassin, 20 répétitions par côté', 'Une jambe à la fois. Cherchez une sensation de creux et de flottement au fond de l’articulation de la hanche en isolant le mouvement au niveau du bassin. Bougez avec contrôle et restez relié à votre souffle.'] }),
          C(fe, { seg: [['Stand up. Heels together, toes turned out wide, knees and hips soft, arms relaxed, weight centred', 'Relevez-vous. Talons joints, pointes bien ouvertes, genoux et hanches souples, bras relâchés, poids centré', 30], ['8 full squats. Hips, knees and ankles fold together, spine curving naturally. Go down only until you feel a restriction, pause there, then rise slowly and let the spine lengthen up', '8 squats complets. Hanches, genoux et chevilles plient ensemble, la colonne s’arrondit naturellement. Descendez seulement jusqu’à la première restriction, marquez une pause, puis remontez lentement et laissez la colonne s’allonger', 150]],
            en: ['3 · Lower-body alignment, 8 full squats', 'As you squat down, the spine curves naturally while hips, knees and ankles move in coordination. Keep the weight centred and go down only until you feel a restriction: pause there and rise slowly. As hip, knee and ankle extend together, let the spine rise into a natural vertical line. Don’t force the chest up or lift the head; feel the body lengthen along its central axis.'], fr: ['3 · Alignement du bas du corps, 8 squats complets', 'En descendant, la colonne s’arrondit naturellement pendant que hanches, genoux et chevilles bougent ensemble. Gardez le poids centré et descendez seulement jusqu’à la première restriction : marquez une pause et remontez lentement. Quand hanche, genou et cheville se tendent ensemble, laissez la colonne remonter dans un alignement vertical naturel. Ne forcez pas la poitrine vers le haut et ne levez pas la tête ; sentez le corps s’allonger le long de son axe central.'] })
        ] });
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function X(d, id, n, en, fr, spec) {
        var b = P(d, id), seg = spec.map(function (x) { return typeof x[0] === 'number' ? [b.seg[x[0]][0], b.seg[x[0]][1], x[1]] : x; });
        return { id: b.id, fig: b.fig, sides: b.sides, seg: seg, en: [n + ' · ' + en[0], en[1] || b.en[1]], fr: [n + ' · ' + fr[0], fr[1] || b.fr[1]] };
      }
      var ar = D('armrelease'), ro = D('ribopen'), sa = D('shoulderarm');
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(D('combo24')) + 1, 0, {
        day: 25, id: 'combo25', pm: false, mins: [14], name: { en: 'What Is Pain? Horizontal Axis Plan: Days 15, 16 and 18', fr: 'Qu’est-ce que la douleur ? Plan de l’axe horizontal : jours 15, 16 et 18' },
        why: { en: 'The complete horizontal axis plan in one sequence: release tension in the arms and hands, re-open the ribs so the shoulder blades have a rounded surface to sit on, then train the shoulders and arms on the wall.', fr: 'Le plan complet de l’axe horizontal en une séquence : relâcher les tensions des bras et des mains, rouvrir les côtes pour que les omoplates aient une surface arrondie où se poser, puis travailler épaules et bras au mur.' },
        cue: { en: 'Coordinate every movement with your body breathing; let the spine lengthen and stay upright. On the wall: with each breath, open the shoulder blades as wide as you can to the sides and stretch the fascia from the blades to the elbows and fingertips. Don’t press the shoulder blades down: open the rib cage and let the blades settle onto it.', fr: 'Coordonnez chaque mouvement avec la respiration ; laissez la colonne s’allonger et restez droit. Au mur : à chaque respiration, ouvrez les omoplates le plus possible sur les côtés et étirez le fascia des omoplates jusqu’aux coudes et au bout des doigts. N’appuyez pas les omoplates vers le bas : ouvrez la cage thoracique et laissez les omoplates s’y poser.' },
        pos: [
          X(ar, 'fflick', 1, ['Finger flicks, 4 per fingertip'], ['Pichenettes, 4 par doigt'], [[0, 10], ['Finger flicks, both hands together: curl each fingertip under the thumb and flick it out, 4 per finger. Breathe with the movement, spine long', 'Pichenettes, les deux mains ensemble : repliez chaque bout de doigt sous le pouce et projetez-le, 4 par doigt. Respirez avec le mouvement, colonne longue', 50]]),
          X(ar, 'wristrot', 2, ['Full wrist pronation–supination, 6 each direction'], ['Pronation–supination complète, 6 dans chaque sens'], [['Both wrists together: fingers long and spread, turn the wrists fully in and out, 6 slow reps each direction. Stay tall', 'Les deux poignets ensemble : doigts longs et écartés, tournez complètement vers l’intérieur et l’extérieur, 6 répétitions lentes dans chaque sens. Restez grand', 100], [1, 5]]),
          X(ar, 'fixelbow', 3, ['Fixed-elbow wrist rotation, 6 each side'], ['Rotation du poignet coude fixe, 6 par côté'], [['Fixed elbow: elbows against your sides at 90 degrees. Curl in while turning in, open while turning out. 6 reps each side', 'Coude fixe : coudes contre les flancs à 90 degrés. Fermez en tournant vers l’intérieur, ouvrez en tournant vers l’extérieur. 6 répétitions par côté', 60]]),
          X(ro, 'side9090', 4, ['90/90 side-lying breathing, 45 s each side'], ['Respiration 90/90 sur le côté, 45 s par côté'], [[0, 20], ['Left side down: exhale into the lower ribs toward the pelvis, inhale into the armpit', 'Côté gauche au sol : expirez dans les côtes basses vers le bassin, inspirez vers l’aisselle', 45], [2, 15], ['Right side down: exhale low ribs, inhale into the armpit', 'Côté droit au sol : expirez dans les côtes basses, inspirez vers l’aisselle', 45]]),
          X(ro, 'ribcross', 5, ['Wall-supported rib expansion cross, 30 s each side'], ['Croix d’expansion des côtes au mur, 30 s par côté'], [[0, 20], [1, 30], [2, 30]]),
          X(ro, 'diamondplank', 6, ['Diamond-elbow wall plank, 2 × 45 s'], ['Planche au mur coudes en losange, 2 × 45 s'], [[0, 20], [1, 45], [2, 15], [3, 45]]),
          X(sa, 'earline', 7, ['Wall-back parallel arm reach (ear line), 1 min'], ['Bras parallèles dos au mur (ligne de l’oreille), 1 min'], [[0, 30], ['Arms forward at shoulder height, palms facing. With each breath, open the shoulder blades wide to the sides and reach from the blades through the elbows to the fingertips', 'Bras devant à hauteur d’épaules, paumes face à face. À chaque respiration, ouvrez les omoplates vers les côtés et allongez des omoplates aux coudes jusqu’au bout des doigts', 60]]),
          X(sa, 'armrot', 8, ['Parallel arm reach, rotation focus, 1 min'], ['Bras parallèles, accent sur la rotation, 1 min'], [[0, 15], [1, 45]]),
          X(sa, 'drawbow', 9, ['Wall-back draw the bow, 1:30'], ['Tir à l’arc dos au mur, 1 min 30'], [[0, 15], [1, 30], [2, 30], [3, 30]])
        ] });
    })();
    (function () {
      var c25 = BAT_DRILLS.filter(function (x) { return x.id === 'combo25'; })[0];
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(c25) + 1, 0, { day: 26, id: 'combo26', pm: false, mins: c25.mins, pos: c25.pos, cue: c25.cue,
        name: { en: 'What Is Structural Misalignment? Horizontal Axis Plan (Repeat)', fr: 'Qu’est-ce qu’un désalignement structurel ? Plan de l’axe horizontal (répétition)' },
        why: { en: 'Day 25 repeated: the same horizontal axis plan, so arms, ribs and shoulder blades learn the new pattern through repetition.', fr: 'Le jour 25 répété : le même plan de l’axe horizontal, pour que bras, côtes et omoplates apprennent le nouveau schéma par la répétition.' } });
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      var d23 = D('combo23'), d24 = D('combo24');
      d23.pos = [d23.pos[0], d23.pos[1], d24.pos[2]]; d23.mins = [11];
      d23.name = { en: 'Install the Full-System Pattern: Days 5, 6 and 8', fr: 'Installer le schéma complet : jours 5, 6 et 8' };
      d23.why = { en: 'The complete vertical axis plan in one sequence: the unwind lift sets even pressure under the feet, pelvic axis isolation frees rotation at the hip, then full squats link ankle, knee and hip folding and extending together.', fr: 'Le plan complet de l’axe vertical en une séquence : le déroulé pose une pression égale sous les pieds, l’isolation de l’axe du bassin libère la rotation à la hanche, puis les squats complets relient cheville, genou et hanche qui plient et se tendent ensemble.' };
      d23.cue = { en: 'Unwind lift: feel the fascia of the toes spread outward with each body breath. Pelvic axis: small slow rotations from the hip, big-toe ball anchored. Squats: go down only until you feel a restriction, pause, rise slowly and let the spine lengthen.', fr: 'Déroulé : sentez le fascia des orteils s’étirer vers l’extérieur à chaque respiration. Axe du bassin : petites rotations lentes depuis la hanche, boule du gros orteil ancrée. Squats : descendez seulement jusqu’à la première restriction, marquez une pause, remontez lentement et laissez la colonne s’allonger.' };
    })();
    (function () {
      function D(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
      function P(d, id) { return d.pos.filter(function (x) { return x.id === id; })[0]; }
      function X(b, n, en, fr, spec) {
        var seg = spec ? spec.map(function (x) { return typeof x[0] === 'number' ? [b.seg[x[0]][0], b.seg[x[0]][1], x[1]] : x; }) : b.seg;
        return { id: b.id, fig: b.fig, sides: b.sides, seg: seg, en: [n + ' · ' + en, b.en[1]], fr: [n + ' · ' + fr, b.fr[1]] };
      }
      var lf = D('lowerfascia'), tp = P(D('tripod'), 'tripod'), ar = D('armrelease'), ro = D('ribopen'), sa = D('shoulderarm'), sq = D('combo24').pos[2];
      var t8 = { id: 'tripod', sides: 0 };
      Object.defineProperty(t8, 'fig', { enumerable: true, get: function () { return tp.fig; } });
      Object.defineProperty(t8, 'seg', { enumerable: true, get: function () { var g = tp.seg; return [g[0], g[1], [g[2][0].replace('16 slow reps', '8 slow reps'), g[2][1].replace('16 répétitions', '8 répétitions'), 120]]; } });
      ['en', 'fr'].forEach(function (k) { Object.defineProperty(t8, k, { enumerable: true, get: function () { return [tp[k][0].replace(/^3 · /, '4 · ').replace('16', '8'), tp[k][1]]; } }); });
      var c27 = {
        day: 27, id: 'combo27', pm: false, mins: [20], name: { en: 'Input Determines Output: Final Three-Axis Complex', fr: 'L’entrée détermine la sortie : complexe final des trois axes' },
        why: { en: 'The final three-axis complex: free the lower-body fascia, rebuild the vertical axis from the feet up, then release the arms, re-open the ribs and train the shoulders on the wall. What you put in, how you move and breathe, decides what your body gives back.', fr: 'Le complexe final des trois axes : libérer le fascia du bas du corps, reconstruire l’axe vertical depuis les pieds, puis relâcher les bras, rouvrir les côtes et travailler les épaules au mur. Ce que vous y mettez, votre façon de bouger et de respirer, décide de ce que le corps vous rend.' },
        cue: { en: 'Two fascia movements on your back, then standing squats and tripod rebalancing (pick BlackBoards or books below), then arms, ribs and wall work. Coordinate every movement with your body breathing and let the spine lengthen.', fr: 'Deux mouvements de fascia sur le dos, puis squats debout et rééquilibrage du trépied (choisissez BlackBoards ou livres ci-dessous), puis bras, côtes et travail au mur. Coordonnez chaque mouvement avec la respiration et laissez la colonne s’allonger.' },
        pos: [
          X(P(lf, 'ankleflex'), 1, 'Ankle flexion and extension, 1 min per side', 'Flexion et extension de la cheville, 1 min par côté', [[0, 30], [1, 60], [2, 60]]),
          X(P(lf, 'cycle2'), 2, 'Alternating cycling, 1 min', 'Pédalage alterné, 1 min', [[0, 15], [1, 60]]),
          { id: sq.id, fig: sq.fig, sides: sq.sides, seg: sq.seg, en: ['3 · Lower-body alignment, 8 full squats', sq.en[1]], fr: ['3 · Alignement du bas du corps, 8 squats complets', sq.fr[1]] },
          t8,
          X(P(ar, 'fixelbow'), 5, 'Fixed-elbow wrist rotation, 10 reps each side', 'Rotation du poignet coude fixe, 10 répétitions par côté', [['Step off. Stand relaxed, elbows against your sides at 90 degrees, hands slightly lower', 'Descendez. Debout, détendu, coudes contre les flancs à 90 degrés, mains un peu plus basses', 10], ['Fixed elbow: curl in while turning in, open finger by finger while turning out. 10 reps each side', 'Coude fixe : fermez en tournant vers l’intérieur, ouvrez doigt par doigt en tournant vers l’extérieur. 10 répétitions par côté', 90]]),
          X(P(ro, 'side9090'), 6, '90/90 side-lying breathing, 2 min per side', 'Respiration 90/90 sur le côté, 2 min par côté'),
          X(P(sa, 'armrot'), 7, 'Wall-back parallel arm reach, rotation focus, 2 min', 'Bras parallèles dos au mur, accent sur la rotation, 2 min', [['Stand up. ' + P(sa, 'earline').seg[0][0].replace('Set up: back', 'Back'), 'Relevez-vous. ' + P(sa, 'earline').seg[0][1].replace('Mise en place : dos', 'Dos'), 30], [1, 45], [2, 45]]),
          X(P(sa, 'drawbow'), 8, 'Wall-back draw the bow (Baduanjin #2), 2 min', 'Tir à l’arc dos au mur (Baduanjin n° 2), 2 min')
        ] };
      BAT_DRILLS.splice(BAT_DRILLS.indexOf(D('combo26')) + 1, 0, c27);
    })();
  })();
  function batDrill(d) { var n = batDay(d), cur = BAT_DRILLS[0]; BAT_DRILLS.forEach(function (x) { if (!x.extra && x.day <= n && x.day >= cur.day) cur = x; }); return cur; }
  function batById(id) { return BAT_DRILLS.filter(function (x) { return x.id === id; })[0]; }
  function batCur() { return (UI.bt && UI.bt.drill && batById(UI.bt.drill)) || batDrill(today()); }
  function batLog(d) { if (!S.bat) S.bat = {}; if (!S.bat[d]) S.bat[d] = {}; var b = S.bat[d]; if (!b.sides) b.sides = {}; if (plog(d).bat && !b.am) b.am = true; return b; }
  function batPmOn(d) { var b = (S.bat || {})[d] || {}; if (b.pmOn) return true; if (b.pmOff) return false; return batDrill(d).pm !== false; }
  // self-test days: repeat the Day 0 wall-leaning and belly rotation tests and compare
  // self-test dates sit between course days (6 Dec: rest and retest, then Day 8 on 7 Dec)
  var BAT_TEST_DATES = ['2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27'];
  function batIsTest(d) { return BAT_TEST_DATES.indexOf(d || today()) >= 0; }
  function testCard(td) {
    var b = batLog(td), r = b.test;
    return '<section class="card bat"><div class="lab warn">' + esc(t('btTitle')) + '</div><p class="small">' + esc(t('btIntro')) + '</p>' +
      (r ? '<div class="savedline">✓ ' + esc(t('btSaved')) + '</div><button class="link small" data-a="go" data-to="battest">' + esc(t('btEdit')) + '</button>' : '<button class="primary" data-a="go" data-to="battest">' + esc(t('btOpen')) + '</button>') +
      '<button class="link small" data-a="go" data-to="batlib">' + esc(t('btLib')) + '</button></section>';
  }
  function viewBatTest() {
    var td = today(), b = batLog(td), r = UI.btt || (UI.btt = JSON.parse(JSON.stringify(b.test || {})));
    var ch = function (k, opts) { return '<div class="opts">' + opts.map(function (o) { return opt(t(o), r[k] === o, false, 'bttSet', 'data-k="' + k + '" data-v="' + o + '"'); }).join('') + '</div>'; };
    var list = function (k) { return '<ul class="small">' + t(k).split('|').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
    var prev = Object.keys(S.bat || {}).filter(function (d) { return d < td && S.bat[d].test; }).sort().pop();
    var h = '<main class="screen">' + backLink('today', t('tabToday')) + '<h1>' + esc(t('btTitle')) + '</h1><p class="small">' + esc(t('btHow')) + '</p>';
    h += '<section class="card"><div class="strong">1 · ' + esc(t('btWall')) + '</div><p class="small muted">' + esc(t('btWallWhy')) + '</p>' + list('btWallList') +
      '<div class="strong small">' + esc(t('btWallQ')) + '</div>' + ch('wall', ['btCloser', 'btSame', 'btFurther']) +
      '<label class="small">' + esc(t('btGap')) + '<input type="number" inputmode="decimal" step="0.5" min="0" max="20" value="' + (r.gap == null ? '' : r.gap) + '" data-in="btt" data-k="gap"></label></section>';
    h += '<section class="card"><div class="strong">2 · ' + esc(t('btRot')) + '</div><p class="small muted">' + esc(t('btRotWhy')) + '</p>' + list('btRotList') +
      '<div class="strong small">' + esc(t('btRotQ')) + '</div>' + ch('rot', ['btMoreEven', 'btSame', 'btLessEven']) +
      '<div class="strong small">' + esc(t('btRotFar')) + '</div>' + ch('far', ['btLeft', 'btEven', 'btRight']) + '</section>';
    h += '<section class="card"><p class="small">' + esc(t('btMind')) + '</p>' + (prev ? '<p class="small muted">' + esc(t('btPrev', { d: fmtDate(prev), w: t(S.bat[prev].test.wall || 'btSame'), r: t(S.bat[prev].test.rot || 'btSame') })) + '</p>' : '') + '</section>';
    return h + '<button class="primary" data-a="bttSave">' + esc(t('save')) + '</button></main>';
  }
  function batCard() {
    var td = today(), b = batLog(td), dr = batDrill(td);
    if (batIsTest(td)) return testCard(td);
    var slot = function (k, lab) {
      return '<div class="sess"><div class="grow"><div class="strong small">' + esc(lab) + '</div></div>' +
        (b[k] ? '<span class="accent strong small">✓ ' + esc(t('done')) + '</span>' : '<button class="link small" data-a="batMark" data-k="' + k + '">' + esc(t('batMark')) + '</button><button class="pill" data-a="batOpen" data-k="' + k + '">▶ ' + esc(t('start')) + '</button>') + '</div>';
    };
    return '<section class="card bat"><div class="lab warn">' + esc(t('batDayLab', { n: batDay(td) })) + ' · ' + esc(dr.name[L()]) + '</div><p class="small">' + esc(dr.why[L()]) + '</p>' +
      slot('am', t('batAm')) + (batPmOn(td) ? slot('pm', t('batPm')) + (b.pm ? '' : '<button class="link small" data-a="batPmSet" data-v="0">' + esc(t('batPmNone')) + '</button>') : '<div class="sess"><div class="grow small muted">' + esc(t('batPmOffNote')) + '</div><button class="link small" data-a="batPmSet" data-v="1">' + esc(t('batPmAdd')) + '</button></div>') +
      (b.q ? '<div class="savedline">✓ ' + esc(t('batCheckSaved')) + '</div><button class="link small" data-a="go" data-to="batcheck">' + esc(t('batCheckEdit')) + '</button>'
        : '<button class="secondary" data-a="go" data-to="batcheck">' + esc(t('batCheckBtn')) + '</button>') + '<button class="link small" data-a="go" data-to="batlib">' + esc(t('batLibLink', { n: BAT_DRILLS.filter(function (x) { return x.day <= batDay(td); }).length })) + '</button></section>';
  }
  function viewBat() {
    var td = today(), b = batLog(td), dr = batCur(), bt = UI.bt || { slot: 'am', mins: 10 };
    var mo = dr.mins || [5, 10]; if (mo.indexOf(bt.mins) < 0) bt.mins = mo[mo.length - 1];
    var run = UI.bt && UI.bt.left != null, fixed = dr.pos.every(function (p) { return p.seg; });
    var h = '<main class="screen">' + (bt.slot === 'lib' ? backLink('batlib', t('batLibTitle')) : backLink('today', t('tabToday'))) + '<div class="sesshead"><div class="small">' + esc(bt.slot === 'lib' ? t('batLibDay', { n: dr.day }) : t('batDayLab', { n: batDay(td) }) + ' · ' + (bt.slot === 'pm' ? t('batPm') : t('batAm'))) + '</div><h1>' + esc(dr.name[L()]) + '</h1><p class="small">' + esc(dr.why[L()]) + '</p></div>';
    h += (dr.id === 'bodybreath' ? batFig() : '') + '<div class="note small">' + esc(dr.cue[L()]) + '</div>';
    if ((dr.id === 'tripod' || dr.id === 'combo27') && !run) h += '<div class="opts">' + [['boards', t('batPropBoards')], ['books', t('batPropBooks')]].map(function (o) { return opt(o[1], (S.batProp === 'books' ? 'books' : 'boards') === o[0], false, 'batProp', 'data-v="' + o[0] + '"'); }).join('') + '</div>';
    if (!run) h += fixed ? '<p class="small strong">' + esc(t('batFixed', { m: Math.round(batTotal(dr, bt.mins) / 60) })) + '</p>' : '<div class="opts">' + (dr.mins || [5, 10]).map(function (m) { return opt(m + ' min', bt.mins === m, false, 'batMins', 'data-v="' + m + '"'); }).join('') + '</div>';
    else h += '<div class="tclock" id="batclock">' + Math.floor(bt.left / 60) + ':' + pad(bt.left % 60) + '</div><div class="tnext" id="batseg">' + batSegLine(dr, bt.tl || batTL(dr, bt.mins), bt) + '</div>' + batCnt(dr, bt);
    h += '<button class="opt wide' + (S.voiceOff ? '' : ' on') + '" aria-pressed="' + !S.voiceOff + '" data-a="voiceTog">' + esc(t(S.voiceOff ? 'voiceOff' : 'voiceOn')) + '</button>';
    dr.pos.forEach(function (p, i) {
      var on = run && bt.pos === i, sd = b.sides[p.id];
      h += '<section class="card ex' + (on ? ' bathere' : '') + '"><div class="row"><span class="strong">' + esc(p[L()][0]) + '</span><span class="small muted nowrap">' + Math.floor(batPosSec(dr, bt.mins, i) / 60) + ':' + pad(batPosSec(dr, bt.mins, i) % 60) + '</span></div>' + (p.fig ? figOf(p.fig) : '') + '<p class="small">' + esc(p[L()][1]) + '</p>' +
        (p.sides ? '<div class="small muted">' + esc(t(dr.id === 'bodybreath' ? 'batWhich' : (p.id === 'supine' ? 'batWhich' : (dr.id === 'lowerfascia' ? 'batWhichSlide' : dr.id === 'unwind' ? 'batWhichFoot' : dr.id === 'pelvaxis' ? 'batWhichHip' : dr.id === 'ankarch' ? 'batWhichAnkle' : 'batWhichRot')))) + '</div><div class="opts">' + [['L', t('batLeft')], ['E', t('batEven')], ['R', t('batRight')]].map(function (x) { return opt(x[1], sd === x[0], false, 'batSide', 'data-k="' + p.id + '" data-v="' + x[0] + '"'); }).join('') + '</div>' : '') + '</section>';
    });
    h += run ? '<button class="primary" data-a="batToggle">' + esc(bt.running ? t('pause') : t('resume')) + '</button><button class="secondary" data-a="batFinish">' + esc(t('batFinish')) + '</button>'
      : '<button class="primary" data-a="batGo">▶ ' + esc(t('start')) + '</button>';
    return h + '</main>';
  }
  function viewBatLib() {
    var n = batDay(today()), cur = batDrill(today());
    var h = '<main class="screen">' + backLink('today', t('tabToday')) + '<h1>' + esc(t('batLibTitle')) + '</h1><p class="small muted">' + esc(t('batLibIntro')) + '</p><section class="card"><div class="strong">' + esc(t('btLibTestT')) + '</div><p class="small muted">' + esc(t('btLibTestD')) + '</p><button class="pill" data-a="go" data-to="battest">▶ ' + esc(t('btOpen')) + '</button></section>';
    BAT_DRILLS.filter(function (x) { return x.day <= n; }).forEach(function (dr) {
      var done = Object.keys(S.bat || {}).reduce(function (s, d) { var b = S.bat[d]; return s + ((b.lib || {})[dr.id] || 0) + (batDrill(d).id === dr.id ? (b.am ? 1 : 0) + (b.pm ? 1 : 0) : 0); }, 0);
      h += '<section class="card"><div class="row"><span class="small muted">' + esc(dr.extra ? t('batLibExtra') : t('batLibDay', { n: dr.day })) + '</span>' + (dr === cur ? '<span class="small accent strong">' + esc(t('batLibToday')) + '</span>' : '') + '</div><div class="strong">' + esc(dr.name[L()]) + '</div><p class="small">' + esc(dr.why[L()]) + '</p>' +
        '<div class="small muted">' + esc(t('batLibMoves', { m: dr.pos.length, s: done })) + '</div><button class="pill" data-a="batLibOpen" data-id="' + dr.id + '">▶ ' + esc(t('start')) + '</button></section>';
    });
    return h + '</main>';
  }
  var BATQ = [
    ['q1', 5, { en: ['Did your feet feel stable and evenly supported today, in daily life too?', ['I don’t feel my feet clearly', 'Unstable, shifting or stuck on the edges', 'Some support, but it came and went', 'Mostly grounded and stable', 'Solid, even and supportive']], fr: ['Vos pieds se sont-ils sentis stables et bien en appui aujourd’hui, aussi dans la vie courante ?', ['Je ne sens pas clairement mes pieds', 'Instables, qui bougent ou restent sur les bords', 'Un peu d’appui, mais par moments', 'Plutôt ancrés et stables', 'Solides, réguliers et porteurs']] }],
    ['q2', 5, { en: ['When you breathe, what does your body feel like?', ['Chest lifts, ribs flare or lower back arches', 'I try to control it but often lose position', 'I can control it when I focus, not consistently', 'Ribs mostly stable, breathing open', 'Natural, full-body expansion, calm']], fr: ['Quand vous respirez, que ressentez-vous ?', ['La poitrine monte, les côtes s’écartent ou le bas du dos se creuse', 'J’essaie de contrôler mais je perds souvent la position', 'Je contrôle si je me concentre, pas toujours', 'Côtes plutôt stables, respiration ouverte', 'Naturelle, expansion de tout le corps, calme']] }],
    ['q3', 5, { en: ['How did today’s training feel?', ['Very hard effort, still unstable', 'High effort, low control', 'Mixed: some parts easier, some forced', 'Less effort, more control', 'Easier, stable and controlled']], fr: ['Comment s’est passé l’entraînement ?', ['Effort très dur, toujours instable', 'Effort élevé, peu de contrôle', 'Mitigé : certaines parties plus faciles, d’autres forcées', 'Moins d’effort, plus de contrôle', 'Plus facile, stable et contrôlé']] }],
    ['q4', 10, { en: ['Overall discomfort right now (at rest or on waking), 0–10', null], fr: ['Inconfort général en ce moment (au repos ou au réveil), 0–10', null] }],
    ['q5', 1, { en: ['Did you complete today’s training as prescribed?', null], fr: ['Avez-vous fait l’entraînement comme prévu ?', null] }],
    ['q6', 0, { en: ['Small wins or changes you noticed today', null], fr: ['Petites victoires ou changements remarqués aujourd’hui', null] }]
  ];
  function viewBatCheck() {
    var td = today(), b = batLog(td), q = UI.bq || (UI.bq = JSON.parse(JSON.stringify(b.q || {})));
    var h = '<main class="screen">' + backLink('today', t('tabToday')) + '<h1>' + esc(t('batCheckTitle', { n: batDay(td) })) + '</h1><p class="small muted">' + esc(t('batCheckIntro')) + '</p>';
    BATQ.forEach(function (x, i) {
      var k = x[0], tx = x[2][L()], v = q[k];
      h += '<section class="card"><div class="strong">Q' + (i + 1) + ' · ' + esc(tx[0]) + '</div>';
      if (x[1] === 5) h += tx[1].map(function (lab, j) { return '<button class="opt wide' + (v === j + 1 ? ' on' : '') + '" aria-pressed="' + (v === j + 1) + '" data-a="bq" data-k="' + k + '" data-v="' + (j + 1) + '">' + (j + 1) + ' · ' + esc(lab) + '</button>'; }).join('');
      else if (x[1] === 10) h += '<div class="grid11">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return opt(String(n), v === n, false, 'bq', 'data-k="' + k + '" data-v="' + n + '"'); }).join('') + '</div>';
      else if (x[1] === 1) h += '<div class="opts">' + opt(t('yes'), v === 1, false, 'bq', 'data-k="' + k + '" data-v="1"') + opt(t('no'), v === 0, false, 'bq', 'data-k="' + k + '" data-v="0"') + '</div>';
      else h += '<textarea rows="3" data-in="bq6" placeholder="' + esc(t('batWinsPh')) + '">' + esc(q.q6 || '') + '</textarea>';
      h += '</section>';
    });
    if (UI.bqErr) h += '<p class="warn strong small">' + esc(t('qMissing')) + '</p>';
    return h + '<button class="primary" data-a="batCheckSave">' + esc(t('save')) + '</button><button class="secondary" data-a="batCopy">' + esc(t('batCopy')) + '</button></main>';
  }
  function batProgress() {
    var days = Object.keys(S.bat || {}).sort(), qd = days.filter(function (d) { return S.bat[d].q; });
    if (!days.length) return '';
    var h = '<div class="lab">' + esc(t('batProg')) + '</div><section class="card">';
    [['q1', t('batQ1s'), 5], ['q2', t('batQ2s'), 5], ['q3', t('batQ3s'), 5], ['q4', t('batQ4s'), 0]].forEach(function (r) {
      var pts = qd.filter(function (d) { return S.bat[d].q[r[0]] != null; }).map(function (d) { return [fmtDate(d), S.bat[d].q[r[0]]]; });
      h += '<div class="strong small">' + esc(r[1]) + '</div>' + lineChart(pts, r[2] || null);
    });
 h += '<div class="strong small">' + esc(t('batSidesTitle')) + '</div>';
    BAT_DRILLS.forEach(function (dr) { dr.pos.filter(function (p) { return p.sides; }).forEach(function (p) {
      var c = { L: 0, E: 0, R: 0 }; days.slice(-14).forEach(function (d) { var s = (S.bat[d].sides || {})[p.id]; if (s) c[s]++; });
      if (!c.L && !c.E && !c.R) return;
      h += '<div class="trow small"><span>' + esc(p[L()][0]) + '</span><span>' + esc(t('batLeft')) + ' ' + c.L + ' · ' + esc(t('batEven')) + ' ' + c.E + ' · ' + esc(t('batRight')) + ' ' + c.R + '</span></div>';
    }); });
    var n = days.reduce(function (s, d) { var lb = S.bat[d].lib || {}; return s + (S.bat[d].am ? 1 : 0) + (S.bat[d].pm ? 1 : 0) + Object.keys(lb).reduce(function (a, k) { return a + lb[k]; }, 0); }, 0);
    return h + '<p class="tiny muted">' + esc(t('batSessionsN', { n: n, d: days.length })) + '</p></section>';
  }
  var batTicker = null;
  // ---------- BAT timeline: each movement split into its sides, sets or rounds, with spoken cues ----------
  function batTL(dr, mins) {
    var per = Math.round(mins * 60 / dr.pos.length), tl = [];
    dr.pos.forEach(function (p, i) { if (p.seg) p.seg.forEach(function (x, k) { tl.push({ pos: i, k: k, sec: x[2], lab: [x[0], x[1]] }); }); else { var su = 0; (p.setup || []).forEach(function (x, k) { su += x[2]; tl.push({ pos: i, k: k, sec: x[2], lab: [x[0], x[1]] }); }); tl.push({ pos: i, k: (p.setup || []).length, sec: Math.max(30, per - su), lab: p.setup ? [p.en[0].replace(/^\d+\s*·\s*/, ''), p.fr[0].replace(/^\d+\s*·\s*/, '')] : null }); } });
    return tl;
  }
  function batPosSec(dr, mins, i) { return batTL(dr, mins).filter(function (x) { return x.pos === i; }).reduce(function (a, x) { return a + x.sec; }, 0); }
  function batTotal(dr, mins) { return batTL(dr, mins).reduce(function (a, x) { return a + x.sec; }, 0); }
  function batShort(p) { return p[L()][0].replace(/^\d+\s*·\s*/, '').split(',')[0]; }
  function batDur(sec) { return sec % 60 ? t('batSec', { n: sec }) : t('sayMin', { m: sec / 60 }).replace(/^1 minutes$/, t('batOneMin')); }
  function batSegSay(dr, tl, i) {
    var x = tl[i], p = dr.pos[x.pos], lab = x.lab ? x.lab[L() === 'fr' ? 1 : 0] : '';
    return (x.k === 0 ? t('batSayMove', { n: x.pos + 1, x: batShort(p) }) + ' ' : '') + (lab ? lab + ', ' : '') + batDur(x.sec) + '.';
  }
  function batSegIdx(tl, el) { var a = 0; for (var i = 0; i < tl.length; i++) { a += tl[i].sec; if (el < a) return i; } return tl.length - 1; }
  function batSegLeft(tl, el) { var a = 0; for (var i = 0; i < tl.length; i++) { a += tl[i].sec; if (el < a) return a - el; } return 0; }
  function batTick() {
    var bt = UI.bt; if (!bt || !bt.running) return;
    var dr = batCur(), tl = bt.tl || (bt.tl = batTL(dr, bt.mins)), now = Date.now(), dt = bt.ts ? Math.max(1, Math.round((now - bt.ts) / 1000)) : 1; bt.ts = now;
    for (var s0 = 0; s0 < dt && bt.running; s0++) {
      bt.left--;
      if (bt.left <= 0) { clearInterval(batTicker); batTicker = null; beep(3); say(t('batSayDone')); keepAwake(false); A.batFinish(); return; }
      var el = bt.total - bt.left, si = batSegIdx(tl, el), sl = batSegLeft(tl, el), nx = tl[si + 1];
      if (sl === 10 && nx && nx.k === 0) { say(t('batSaySoon', { x: batShort(dr.pos[nx.pos]) })); try { if (navigator.vibrate) navigator.vibrate(150); } catch (e) {} }
      if (si !== bt.seg) {
        bt.seg = si; var x = tl[si], newPos = x.pos !== bt.pos; bt.pos = x.pos;
        beep(newPos ? 2 : 1); try { if (navigator.vibrate) navigator.vibrate(newPos ? [500, 200, 500] : [300]); } catch (e) {}
        say(batSegSay(dr, tl, si)); UI.cnt = null; rerender(); return;
      }
    }
    var c = document.getElementById('batclock'); if (c) c.textContent = Math.floor(bt.left / 60) + ':' + pad(bt.left % 60);
    var g = document.getElementById('batseg'); if (g) g.innerHTML = batSegLine(dr, tl, bt);
  }
  function batCnt(dr, bt) {
    var tl = bt.tl || batTL(dr, bt.mins), si = batSegIdx(tl, bt.total - bt.left), x = tl[si], lab = x && x.lab ? x.lab[0] : '';
    if (!/\b(reps?|circles|breaths)\b/i.test(lab)) return '';
    var m = lab.match(/(\d+)\s*(?:to|–|-)\s*(\d+)/) || lab.match(/(\d+)\s+(?:slow |controlled )?(?:reps?|circles|breaths)/i), tg = m ? +(m[2] || m[1]) : 0;
    return cntBox('bat:' + dr.id + ':' + si, tg);
  }
  function batSegLine(dr, tl, bt) {
    var el = bt.total - bt.left, x = tl[batSegIdx(tl, el)], sl = batSegLeft(tl, el), nx = tl[batSegIdx(tl, el) + 1];
    return '<div class="strong">' + esc(x.lab ? x.lab[L() === 'fr' ? 1 : 0] : batShort(dr.pos[x.pos])) + ' · ' + Math.floor(sl / 60) + ':' + pad(sl % 60) + '</div>' +
      (nx ? '<div class="small muted">' + esc(t('nextUp', { x: nx.k === 0 ? batShort(dr.pos[nx.pos]) : nx.lab[L() === 'fr' ? 1 : 0] })) + '</div>' : '');
  }

  function planTodayCard() {
    var td = today(), wo = planDay(td), lg = (S.plan || {})[td] || {}, BAT = W.WP.BAT_BLOCK;
    var h = '<div class="row"><h2>' + esc(t('myPlanToday')) + '</h2><span class="muted small">' + esc(wo.label) + '</span></div>';
    h += batCard();
    h += '<section class="card"><div class="row"><div class="grow"><div class="strong">' + esc(sessionTitle(wo)) + '</div><div class="small muted">' + esc(wo.note) + '</div></div></div>' +
      (lg.done ? '<div class="savedline">✓ ' + esc(t('sessionLogged')) + (lg.via ? '' : '') + '</div><button class="link small" data-a="go" data-to="session">' + esc(t('openSession')) + '</button>'
        : '<button class="primary" data-a="go" data-to="session">▶ ' + esc(t('openSession')) + '</button>') + '</section>';
    return h;
  }
  function secOf(s) { var m = String(s || '').match(/(\d+)(?:\s*[–-]\s*\d+)?\s*s(?:ec)?\b(?!\s*hold)/); return m ? +m[1] : 0; }
  function restOf(s) { var m = String(s || '').match(/(\d+)(?:\s*[–-]\s*\d+)?\s*s\s*(?:rest|repos)|(?:rest|repos)\s*(\d+)/i); return m ? +(m[1] || m[2]) : 0; }
  // start-up phase: first 2 weeks from the first logged session, one set fewer on every exercise of 3+ sets
  function startupFrom() { if (!S.startupFrom) { var ds = Object.keys(S.plan || {}).filter(function (d) { return (S.plan[d] || {}).ex || (S.plan[d] || {}).done; }).sort(); S.startupFrom = ds[0] || today(); save(); } return S.startupFrom; }
  function startupOn() { return !S.startupOff && daysBetween(startupFrom(), today()) < 14; }
  function suN(n) { return startupOn() && n > 2 ? n - 1 : n; }
  function setPlan(ex) { return setPlan0(ex).map(function (g) { return [g[0], suN(g[1])]; }); }
  function setPlan0(ex) {
    var s = String(ex.setsLabel || ''), m = s.match(/(\d+)\s*[RD]\s*\/\s*(\d+)\s*[LG]/);
    if (m) return [['R', +m[1]], ['L', +m[2]]];
    var me = s.match(/^\s*(\d+)\s*each\b/); if (me) return [['R', Math.min(6, +me[1])], ['L', Math.min(6, +me[1])]];
    var n = Math.min(6, +((s.match(/\d+/) || [3])[0]) || 3);
    if (ex.asymmetric) { var wk = ex.weak || (S.answers || {}).side; return [['R', n + (wk === 'right' ? 1 : 0)], ['L', n + (wk === 'left' ? 1 : 0)]]; }
    return [['', n]];
  }
  function lastSet(name, key) {
    var ds = Object.keys(S.plan || {}).filter(function (d) { return d < today(); }).sort().reverse();
    for (var i = 0; i < ds.length; i++) { var e = ((S.plan[ds[i]].ex || {})[name] || {}).sets; if (e && e[key] && (e[key].w != null || e[key].r != null)) return e[key]; }
    return null;
  }
  // one consistent set table for every exercise and drill
  function setTable(name, groups, o) {
    var sets = (((plog(today()).ex || {})[name]) || {}).sets || {}, cols = o.bw ? ' bw' : '', tot = groups.reduce(function (a, g) { return a + g[1]; }, 0);
    var h = '<div class="settab"><div class="setrow hd' + cols + '"><span>' + esc(t('setH')) + '</span>' + (o.bw ? '' : '<span>kg</span>') + '<span>' + esc(o.timed ? t('secH') : t('repsH')) + '</span><span></span></div>';
    groups.forEach(function (g) {
      for (var i = 1; i <= g[1]; i++) {
        var k = g[0] + i, c = sets[k] || {}, p = lastSet(name, k) || {}, ok = !!c.ok;
        var cell = function (f, step, ph) { return '<input type="number" inputmode="decimal" step="' + step + '" value="' + (c[f] == null ? '' : esc(c[f])) + '" placeholder="' + (p[f] != null ? esc(dec(p[f])) : ph || '–') + '" data-in="setcell" data-ex="' + esc(name) + '" data-k="' + k + '" data-f="' + f + '" data-u="' + (o.timed ? 's' : o.bw ? 'b' : '') + '" aria-label="' + esc(k + ' ' + f) + '">'; };
        var dat = ' data-ex="' + esc(name) + '" data-k="' + k + '" data-rest="' + (o.rest || 0) + '" data-tot="' + tot + '" data-u="' + (o.timed ? 's' : o.bw ? 'b' : '') + '"';
        h += '<div class="setrow' + cols + (ok ? ' ok' : '') + '"><span class="strong small">' + esc(g[0] ? (g[0] === 'R' ? t('sideR') : t('sideL')) + ' ' + i : i) + '</span>' + (o.bw ? '' : cell('w', 0.5)) +
          (o.timed ? '<span class="holdc">' + cell('r', 5, String(o.hold)) + '<button class="pill sm" data-a="hold" data-s="' + (c.r || p.r || o.hold) + '"' + dat + ' aria-label="' + esc(t('holdT')) + '">▶</button></span>' : cell('r', 1, g[0] === 'L' && o.repsL ? o.repsL : o.reps)) +
          '<button class="tick' + (ok ? ' on' : '') + '" aria-pressed="' + ok + '" aria-label="' + esc(t('done')) + '" data-a="setTick"' + dat + '>✓</button></div>';
      }
    });
    if (!o.timed) {
      var nx = null; groups.forEach(function (g) { for (var i = 1; i <= g[1]; i++) { var k = g[0] + i; if (!nx && !(sets[k] || {}).ok) nx = { k: k, lab: g[0] ? (g[0] === 'R' ? t('sideR') : t('sideL')) + ' ' + i : String(i), tg: g[0] === 'L' && o.repsL ? o.repsL : o.reps }; } });
      if (nx) h += '<button class="secondary sm cntopen" data-a="cntOpen" data-ex="' + esc(name) + '" data-k="' + nx.k + '" data-lab="' + esc(nx.lab) + '" data-tg="' + esc(nx.tg || '') + '" data-rest="' + (o.rest || 0) + '" data-tot="' + tot + '" data-u="' + (o.bw ? 'b' : '') + '">' + esc(t('cntOpen', { k: nx.lab })) + '</button>';
    }
    return h + '<p class="tiny muted">' + esc(o.timed ? t('holdHint') : o.rest ? t('setHint') : t('setHint0')) + '</p></div>';
  }
  function allDone(name) { var s = (((plog(today()).ex || {})[name]) || {}).sets || {}; return Object.keys(s).length && Object.keys(s).every(function (k) { return s[k].ok; }); }
  function estMin(wk) {
    // ~40 s per set (or the hold), plus the rest between sets; warm-up counted at its listed minutes
    var sec = 0;
    (wk.exercises || []).forEach(function (ex) {
      var st = ex.ladder ? ex.ladder.steps[ladderStep(ex.ladder)] : null, d = st ? String(st.dose) : '', mm = d.match(/(\d+)\s*[×x]/g);
      var n = mm ? mm.reduce(function (a, x) { return a + suN(+x.match(/\d+/)[0]); }, 0) : setPlan(ex).reduce(function (a, g) { return a + g[1]; }, 0);
      var hold = secOf(d) || 40, rest = ex.noRest ? 0 : (secOf(ex.rest) || 45);
      sec += n * (Math.max(hold, 30) + 10) + Math.max(0, n - 1) * rest;
    });
    (wk.warmup || []).forEach(function (w) { var m = String(w.dur || '').match(/(\d+)\s*min/); sec += m ? +m[1] * 60 : 120; });
    return Math.round(sec / 300) * 5;
  }
  function startupBanner(wk) {
    var on = startupOn(), end = addDays(startupFrom(), 13);
    return '<section class="card"><div class="row"><span class="strong">' + esc(t('estTime', { m: estMin(wk) })) + '</span></div>' +
      (on ? '<p class="small">' + esc(t('startupOn', { d: fmtDate(end) })) + '</p>' : '') +
      ((daysBetween(startupFrom(), today()) < 14) ? '<button class="link small" data-a="startupTog">' + esc(t(on ? 'startupStop' : 'startupResume')) + '</button>' : '') + '</section>';
  }
  function exLogName(ex) { var st = ex.ladder ? ex.ladder.steps[ladderStep(ex.ladder)] : null; if (st && String(st.dose).indexOf('·') > 0 && /^[a-z]/i.test(st.dose)) return ex.name + ' · ' + String(st.dose).split('·').pop().trim().replace(/\s+\d.*$/, ''); return st && /^\s*\d+\s*[×x]\s*\d+(?:\s*[–-]\s*\d+)?\s*s\b/.test(String(st.dose)) ? ex.name + ' · ' + st.name : ex.name; }
  function exCard(ex, key) {
    var timed = !!ex.timed || (!/\d+\s*m\b/.test(ex.setsLabel) && secOf(ex.setsLabel + ' ' + (ex.repsLabel || '')) > 0);
    var h = '<section class="card ex' + (allDone(exLogName(ex)) ? ' isdone' : '') + '"><div class="row"><span class="strong">' + esc(ex.name) + '</span><span class="small accent strong nowrap">' + esc(ex.setsLabel) + (ex.rest && ex.rest !== '—' ? ' · ' + esc(/^\d/.test(ex.rest) ? t('restW') + ' ' + ex.rest : ex.rest) : '') + '</span></div>' +
      plainOf(ex.name) + figOf(ex.name);
    if (ex.repsLabel) h += '<div class="small accent strong">' + esc(ex.repsLabel) + '</div>';
    if (ex.tempo || ex.breathe) h += '<div class="chips small">' + (ex.tempo ? '<span class="chip">↕ ' + esc(ex.tempo) + '</span>' : '') + (ex.breathe ? '<span class="chip">◉ ' + esc(ex.breathe) + '</span>' : '') + '</div>';
    if (ex.side) h += '<div class="note small">' + esc(ex.side) + '</div>';
    if (ex.tip) h += '<details class="small"><summary class="accent">' + esc(t('howTo')) + '</summary><p>' + esc(ex.tip) + '</p></details>';
    if (ex.ladder) h += ladderBox(ex.ladder);
    var rp = String(ex.setsLabel).match(/[×x]\s*(\d+(?:\s*[–-]\s*\d+)?)/);
    // a ladder step dosed as a hold (e.g. "3 × 30–45s") logs seconds with a hold timer, under its own name so kg history stays clean
    var lst = ex.ladder ? ex.ladder.steps[ladderStep(ex.ladder)] : null, lm = lst && String(lst.dose).match(/^\s*(\d+)\s*[×x]\s*(\d+)(?:\s*[–-]\s*\d+)?\s*s\b/);
    // a step made of two parts ("hinge 3 × 10 · dead bug 2 × 8 each") gets one bodyweight table per part
    var parts = lst ? String(lst.dose).split('·').map(function (x) { return x.trim().match(/^([a-zà-ÿ][a-zà-ÿ\s-]*?)\s+(\d+)\s*[×x]\s*(\d+(?:\s*[–-]\s*\d+)?)\s*(s\b)?\s*(each|par côté)?/i); }) : [];
    if (parts.length > 1 && parts.every(function (m) { return m; })) {
      parts.forEach(function (m) {
        var n = suN(Math.min(6, +m[2])), each = !!m[5], tm = !!m[4], last = m === parts[parts.length - 1];
        h += '<div class="strong small" style="margin-top:10px">' + esc(m[1]) + ' · ' + esc(n + ' × ' + m[3] + (tm ? 's' : '') + (each ? ' ' + t('perSideAlt') : '')) + '</div>' +
          setTable(ex.name + ' · ' + m[1], [['', n]], { bw: true, timed: tm, hold: tm ? parseInt(m[3], 10) : 0, rest: last ? (secOf(ex.rest) || 60) : 0, reps: tm ? '' : m[3].replace(/\s/g, '') + (each ? ' ' + t('perSide') : '') });
      });
      return h + '</section>';
    }
    if (lm) { var ln = ex.name + ' · ' + lst.name; h += setTable(ln, [['', suN(Math.min(6, +lm[1]))]], { bw: true, timed: true, hold: +lm[2], rest: secOf(ex.rest) || 60, reps: '' }); return h + '</section>'; }
    var rl = String(ex.repsLabel || '').match(/^(\d+)\s*\+\s*(\d+)\s*[LG]\b/);
    h += setTable(ex.name, setPlan(ex), { repsL: rl ? String(+rl[1] + +rl[2]) : '', noRest: !!ex.noRest, bw: !!ex.bodyweight, timed: timed, hold: timed ? (secOf(ex.repsLabel) || secOf(ex.setsLabel) || 30) : 0, rest: ex.noRest ? 0 : (secOf(ex.rest) || 60), reps: rl ? rl[1] : rp ? rp[1].replace(/\s/g, '') : '' });
    return h + '</section>';
  }
  function ladderBox(ld) {
    var cur = ladderStep(ld);
    return '<div class="ladder"><div class="lab accent">' + esc(t('ladderGoal')) + ' ' + esc(ld.goal) + '</div><div class="small">' + esc(t('corrects')) + ' ' + esc(ld.why) + '</div>' +
      ld.steps.map(function (s, i) {
        var on = i === cur;
        return '<button class="lstep' + (on ? ' on' : '') + '" data-a="ladder" data-k="' + ld.key + '" data-v="' + i + '"><span class="strong small">' + (i + 1) + '. ' + esc(s.name) + (on ? ' · ' + esc(t('current')) : '') + '</span><span class="small accent">' + esc(s.dose) + '</span></button>' +
          (on ? '<div class="lnote">' + figOf('ladder:' + ld.key + ':' + i) + '<p class="small">' + esc(s.note) + '</p></div>' : '');
      }).join('') + '<p class="tiny muted">' + esc(ld.move) + ' ' + esc(t('tapStep')) + '</p></div>';
  }
  function itemCard(m, extra) {
    var lab = extra || m.dur || '', done = allDone(m.name);
    var nm = lab.match(/^(\d+)(?:\s*[–-]\s*\d+)?\s*[×x]/), n = m.sets ? parseInt(m.sets, 10) : nm ? +nm[1] : 1;
    var hs = secOf(m.dur || lab), rp = (m.reps || lab).match(/(\d+(?:\s*[–-]\s*\d+)?)\s*(?:reps|répét|each|chaque|slow|breath|resp|rounds|tours|$)/);
    var rest = restOf(lab) || (m.rest ? secOf(m.rest) || +(String(m.rest).match(/\d+/) || [0])[0] : 0);
    return '<section class="card ex' + (done ? ' isdone' : '') + '"><div class="row"><span class="strong">' + esc(m.name) + '</span>' + (done ? '<span class="accent strong small">✓ ' + esc(t('done')) + '</span>' : '') + '</div>' +
      '<div class="small accent strong">' + esc(lab) + '</div>' + plainOf(m.name) + figOf(m.name) + (m.note ? '<details class="small"><summary class="accent">' + esc(t('howTo')) + '</summary><p>' + esc(m.note) + '</p></details>' : '') +
      setTable(m.name, (hs > 0 && /each (side|leg)|chaque (côté|jambe)/i.test(lab)) ? [['R', Math.min(6, n)], ['L', Math.min(6, n)]] : [['', Math.max(1, Math.min(6, n))]], { bw: true, timed: hs > 0, hold: hs, rest: rest, reps: rp ? rp[1].replace(/\s/g, '') : '' }) + '</section>';
  }
  function footBlock(dn, full) {
    var info = W.WP.FOOT_DAY_TYPE[dn]; if (!info) return '';
    var ph = W.WP.FOOT_BLOCK_PHASES[S.footPhase || 0], h = '<div class="lab">' + esc(t('footTitle')) + ' · ' + esc(info.label) + '</div>';
    if (info.activation && !full) {
      var d = info.type === 'calf' ? ph.calves[0] : ph.drills[0];
      return h + itemCard(d, '2 × ' + (d.dur || d.reps) + ' · ' + t('rest') + ' ' + d.rest);
    }
    h += '<div class="row"><button class="secondary sm" data-a="footPhase" data-d="-1"' + ((S.footPhase || 0) === 0 ? ' disabled' : '') + '>‹</button><span class="strong small center grow">' + esc(ph.label) + '</span><button class="secondary sm" data-a="footPhase" data-d="1"' + ((S.footPhase || 0) === 2 ? ' disabled' : '') + '>›</button></div><p class="tiny muted">' + esc(ph.trigger) + '</p>';
    var list = info.type === 'calf' ? ph.calves : info.type === 'plank' ? ph.drills : info.type === 'stability-heel' ? W.WP.FOOT_STABILITY.heel : W.WP.FOOT_STABILITY.forefoot;
    list.forEach(function (d) { h += itemCard(d, d.sets ? d.sets + ' × ' + (d.dur || d.reps) + ' · ' + t('rest') + ' ' + d.rest : d.dur); });
    return h;
  }
  function viewSession() {
    var td = today(), dn = dayName(td), wo = planDay(td), lg = plog(td);
    var h = '<main class="screen">' + backLink('today', t('tabToday')) + '<div class="sesshead ' + wo.type + '"><div class="small">' + esc(longDate(td)) + '</div><h1>' + esc(sessionTitle(wo)) + '</h1><p class="small">' + esc(wo.note) + '</p></div>';
    if (lg.done) h += '<div class="savedline">✓ ' + esc(t('sessionLogged')) + '</div>';
    if (wo.type === 'strength') {
      var wk = W.WP.WORKOUTS[wo.session];
      h += '<p class="small muted">' + esc(wk.focus) + '</p>' + footBlock(dn, false);
      h += '<div class="lab">' + esc(t('warmup')) + '</div>' + wk.warmup.map(function (w) { return itemCard(w, w.dur); }).join('');
      h += startupBanner(wk);
      h += '<div class="lab">' + esc(t('exercises')) + '</div>' + wk.exercises.map(function (e) { return exCard(e); }).join('');
      h += '<button class="primary" data-a="planDone">' + esc(t('markComplete')) + '</button>';
    } else if (wo.type === 'foot') {
      h += footBlock(dn, true) + '<div class="lab">' + esc(t('mobility')) + '</div>' + W.WP.MOBILITY.map(function (m) { return itemCard(m); }).join('') +
        '<div class="lab">' + esc(t('scolCore')) + '</div>' + W.WP.SCOLIOSIS_BLOCK_SHORT.map(function (m) { return itemCard(m); }).join('') +
        '<button class="primary" data-a="planDone">' + esc(t('logSessionBtn')) + '</button>';
    } else if (wo.walk) {
      h += '<section class="card"><div class="strong">' + esc(t('jwTitle')) + '</div><p class="small">' + esc(t('jwBody')) + '</p><button class="primary" data-a="startJW">▶ ' + esc(t('jwStart')) + '</button>' +
        '<button class="secondary" data-a="openWalkLog">' + esc(t('logWalkBtn')) + '</button></section>';
      h += '<div class="lab">' + esc(t('runLadder')) + '</div>' + ladderBox(W.WP.RUN_LADDER.ladder);
    }
    return h + '<p class="tiny muted">' + esc(t('planSource')) + '</p></main>';
  }
  function walkPace(min, km) { var s0 = Math.round(min * 60 / km); return Math.floor(s0 / 60) + ':' + pad(s0 % 60) + ' /km'; }
  function viewWalkSheet() {
    var w = UI.walk;
    return '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(t('jwTitle')) + '"><div class="row"><h2 class="h2big">' + esc(t('jwTitle')) + '</h2><button class="round" aria-label="' + esc(t('close')) + '" data-a="closeWalk">×</button></div>' +
      '<section class="card"><div class="strong">' + esc(t('minutes')) + '</div>' + stepper('walkStep', 'min', w.min, '') + '</section>' +
      '<section class="card"><div class="strong">' + esc(t('jwKm')) + '</div><input class="bignum" type="number" inputmode="decimal" step="0.01" min="0" value="' + (w.km == null ? '' : esc(w.km)) + '" placeholder="–" data-in="num" data-ctx="walkStep" data-k="km" aria-label="km"><p class="tiny muted">' + esc(t('jwKmHint')) + '</p></section>' +
      '<section class="card"><div class="strong">' + esc(t('jwTalkQ')) + '</div>' + [t('talk0'), t('talk1'), t('talk2')].map(function (x, i) { return '<button class="opt wide' + (w.talk === i ? ' on' : '') + '" data-a="walkTalk" data-v="' + i + '">' + esc(x) + '</button>'; }).join('') +
      '<p class="small muted">' + esc(t('jwCredit')) + '</p></section><button class="primary" data-a="saveWalk">' + esc(t('save')) + '</button></div></div>';
  }

  // ---------- training log (sets, weights, holds, walks, ladders) ----------
  function allLadders() {
    var out = [], seen = {};
    var walk = function (o) { if (!o || typeof o !== 'object') return; if (o.ladder && o.ladder.key && o.ladder.steps && !seen[o.ladder.key]) { seen[o.ladder.key] = 1; out.push(o.ladder); } if (o.key && o.steps && o.goal && !seen[o.key]) { seen[o.key] = 1; out.push(o); } Object.keys(o).forEach(function (k) { if (k !== 'ladder' && typeof o[k] === 'object') walk(o[k]); }); };
    walk(W.WP); return out;
  }
  function exHist(name) {
    return Object.keys(S.plan || {}).sort().map(function (d) {
      var e = ((S.plan[d].ex || {})[name]) || null; if (!e || !e.sets) return null;
      var ks = Object.keys(e.sets).filter(function (k) { var c = e.sets[k]; return c.ok || c.r != null || c.w != null; }).sort();
      if (!ks.length) return null;
      var by = {}; ks.forEach(function (k) { var sd = /^[RL]/.test(k) ? k[0] : ''; (by[sd] = by[sd] || []).push(e.sets[k]); });
      var w = Math.max.apply(null, ks.map(function (k) { return +e.sets[k].w || 0; })), r = Math.max.apply(null, ks.map(function (k) { return +e.sets[k].r || 0; }));
      return { d: d, by: by, w: w, r: r, u: e.u || '', n: ks.length };
    }).filter(Boolean);
  }
  function histLine(x) {
    var u = x.u === 's' ? ' s' : '';
    return Object.keys(x.by).sort().reverse().map(function (sd) {
      var a = x.by[sd], reps = a.map(function (c) { return c.r == null || isNaN(c.r) ? '✓' : dec(c.r) + u; }).join(' / '), w = Math.max.apply(null, a.map(function (c) { return +c.w || 0; }));
      return (sd ? (sd === 'R' ? t('sideR') : t('sideL')) + ' ' : '') + reps + (w ? ' · ' + dec(w) + ' kg' : '');
    }).join(' — ');
  }
  function exHistCard(name) {
    var hs = exHist(name); if (!hs.length) return '';
    var useW = hs.some(function (x) { return x.w > 0; }), key = useW ? 'w' : 'r', u = useW ? ' kg' : hs[hs.length - 1].u === 's' ? ' s' : '';
    var first = hs[0][key], last = hs[hs.length - 1][key];
    if (!last) return '<details class="exh"><summary><span class="strong small">' + esc(name) + '</span><span class="small accent strong nowrap">✓ ' + hs.length + '×</span></summary>' + hs.slice(-6).reverse().map(function (x) { return '<div class="trow small"><span class="muted">' + esc(fmtDate(x.d)) + '</span><span>' + esc(histLine(x)) + '</span></div>'; }).join('') + '</details>';
    var h = '<details class="exh"><summary><span class="strong small">' + esc(name) + '</span><span class="small accent strong nowrap">' + (hs.length > 1 && first !== last ? dec(first) + ' → ' : '') + dec(last) + u + '</span></summary>';
    if (hs.filter(function (x) { return x[key]; }).length > 1) h += '<div class="tiny muted">' + esc(t(useW ? 'bestW' : u ? 'bestS' : 'bestR')) + '</div>' + lineChart(hs.filter(function (x) { return x[key]; }).slice(-8).map(function (x) { return [fmtDate(x.d), x[key]]; }));
    h += hs.slice(-6).reverse().map(function (x) { return '<div class="trow small"><span class="muted">' + esc(fmtDate(x.d)) + '</span><span>' + esc(histLine(x)) + '</span></div>'; }).join('');
    return h + '</details>';
  }
  function trainingLog(weeks, labels) {
    var WK = W.WP.WORKOUTS, sess = Object.keys(WK), cur = UI.histSess || sess[0], strengthNames = {};
    sess.forEach(function (k) { WK[k].exercises.forEach(function (e) { strengthNames[e.name] = 1; }); });
    var h = '<div class="lab">' + esc(t('trainLog')) + '</div><section class="card"><div class="row"><span class="strong">' + esc(t('strengthHist')) + '</span></div><div class="chips">' +
      sess.map(function (k) { return opt(t('sessionTab', { s: k }), k === cur, false, 'histSess', 'data-v="' + k + '"'); }).join('') + '</div>';
    var body = WK[cur].exercises.map(function (e) { return exHistCard(e.name); }).join('');
    h += (body || '<p class="small muted">' + esc(t('noSets')) + '</p>') + '</section>';
    var other = {}; Object.keys(S.plan || {}).forEach(function (d) { Object.keys(S.plan[d].ex || {}).forEach(function (n) { if (!strengthNames[n]) other[n] = 1; }); });
    var ob = Object.keys(other).sort().map(exHistCard).join('');
    h += '<section class="card"><div class="strong">' + esc(t('corrHist')) + '</div>' + (ob || '<p class="small muted">' + esc(t('noSets')) + '</p>') + '</section>';
    var walks = Object.keys(S.plan || {}).sort().filter(function (d) { return S.plan[d].type === 'walk' && S.plan[d].min; });
    h += '<section class="card"><div class="row"><span class="strong">' + esc(t('walkHist')) + '</span></div>';
    if (walks.length) {
      var wm = weeks.map(function (mon) { var m = 0; for (var i = 0; i < 7; i++) { var l = (S.plan || {})[addDays(mon, i)]; if (l && l.type === 'walk') m += +l.min || 0; } return m || null; });
      h += '<div class="tiny muted">' + esc(t('walkMinWk')) + '</div>' + bars(wm, 120, 120, labels) +
        walks.slice(-5).reverse().map(function (d) { var l = S.plan[d]; return '<div class="trow small"><span class="muted">' + esc(fmtDate(d)) + '</span><span>' + l.min + ' min' + (l.km ? ' · ' + dec(l.km) + ' km · ' + walkPace(l.min, l.km) : '') + (l.talk != null ? ' · ' + esc(t(l.talk >= 1 ? 'walkHard' : 'walkEasy')) : '') + '</span></div>'; }).join('');
    } else h += '<p class="small muted">' + esc(t('noData')) + '</p>';
    h += '</section>';
    var lds = allLadders();
    if (lds.length) {
      h += '<section class="card"><div class="strong">' + esc(t('ladderHist')) + '</div>';
      lds.forEach(function (ld) {
        var st = ladderStep(ld), lg = (S.ladderLog || {})[ld.key] || [];
        h += '<div class="trow small"><span>' + esc(ld.goal) + '</span><span class="accent strong nowrap">' + esc(t('ladderAt', { n: st + 1, m: ld.steps.length })) + '</span></div><div class="tiny muted">' + esc(ld.steps[st].name) +
          (lg.length ? ' · ' + lg.slice(-4).map(function (x) { return fmtDate(x.d) + ' → ' + (x.v + 1); }).join(', ') : '') + '</div>';
      });
      h += '</section>';
    }
    return h;
  }
  function planWeekStats(mon) {
    var s = 0, b = 0;
    for (var i = 0; i < 7; i++) { var dd = addDays(mon, i), l = (S.plan || {})[dd], bb = (S.bat || {})[dd]; if (l && l.done) s++; if ((l && l.bat) || (bb && (bb.am || bb.pm))) b++; }
    return { s: s, b: b };
  }

  // ---------- push reminders ----------
  function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function pushBlockedByIos() { return isIos() && !isStandalone(); }
  function b64ToU8(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); var a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function pushPayload(action, sub) {
    return { action: action, sub: sub.toJSON ? sub.toJSON() : sub, times: S.setup.times, labels: S.setup.ex.map(function (x) { return exL(x)[0]; }), lang: L(),
      tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'), checkDue: addDays(today(), nextCheck()), eve: S.setup.eveOn ? (S.setup.eveTime || '21:00') : null, app: 'plus', sched: sched() };
  }
  function postPush(body) { return fetch(PUSH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
  function enablePush(test) {
    if (!pushSupported()) { UI.toast = t('pushUnsupported'); return rerender(); }
    if (pushBlockedByIos()) { UI.toast = t('pushIosInstall'); return rerender(); }
    UI.pushBusy = true; rerender();
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error('denied');
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(VAPID) }); });
    }).then(function (sub) { return postPush(pushPayload(test ? 'test' : 'subscribe', sub)); })
      .then(function (r) { S.push = { on: true }; save(); UI.pushBusy = false; UI.toast = test ? (r && r.ok ? t('pushTestSent') : t('pushError')) : t('pushOn'); rerender(); })
      .catch(function (e) { UI.pushBusy = false; UI.toast = String(e && e.message) === 'denied' ? t('pushDenied') : t('pushError'); rerender(); });
  }
  // ---------- workout reminders: the next 7 days' sessions, sent to the push server with their local times ----------
  function wkTime(d) { var o = (S.setup.sessDays || {})[weekday(d)]; return o === 'off' ? null : (o || S.setup.sessTime || '18:00'); }
  function schedItems(d) {
    var out = [], b = (S.bat || {})[d] || {};
    if (planOn()) {
      var wo = planDay(d), lg = (S.plan || {})[d] || {};
      if (wo && wo.type !== 'rest' && !lg.done) out.push({ k: 'sess', t: wkTime(d), l: sessionTitle(wo) });
      var dn = batDrill(d).name[L()];
      if (!b.am && !(plog(d) || {}).bat) out.push({ k: 'batam', t: S.setup.batTime || '08:00', l: t('remBatL', { s: t('batAm'), n: dn }) });
      if (!b.pm && batPmOn(d)) out.push({ k: 'batpm', t: S.setup.batPmTime || '19:00', l: t('remBatL', { s: t('batPm'), n: dn }) });
    } else if (S.heart && S.heart.on) { var pl = sessionsFor(d) || [], hl = S.hs[d] || {}, mins = pl.reduce(function (s, x) { return s + x[1]; }, 0);
      if (pl.length && !pl.every(function (x, j) { return hl[x[0] + j]; })) out.push({ k: 'heart', t: wkTime(d), l: t('remHeartL', { m: mins }) }); }
    return out;
  }
  function sched() {
    var out = [];
    for (var i = 0; i < 7; i++) { var d = addDays(today(), i); schedItems(d).forEach(function (x) { if (x.t) out.push({ date: d, t: x.t, k: x.k, l: (x.t + ' · ' + x.l).slice(0, 100) }); }); }
    return out;
  }
  function hasWorkouts() { return (typeof planOn === 'function' && planOn()) || (S.heart && S.heart.on); }
  function wdName(i) { return new Date(2024, 0, 1 + i).toLocaleDateString(L() === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long' }); }
  function remSettings() {
    if (!hasWorkouts()) return '';
    var h = '<section class="card"><h2>' + esc(t('remTitle')) + '</h2><p class="small muted">' + esc(t('remIntro')) + '</p>' +
      '<label class="row small">' + esc(t('remBatAm')) + '<input type="time" class="short" style="min-width:8.6em" value="' + esc(S.setup.batTime || '08:00') + '" data-in="rem" data-k="batTime"></label>' +
      '<label class="row small">' + esc(t('remBatPm')) + '<input type="time" class="short" style="min-width:8.6em" value="' + esc(S.setup.batPmTime || '19:00') + '" data-in="rem" data-k="batPmTime"></label>' +      '<label class="row small">' + esc(t('remDefault')) + '<input type="time" class="short" style="min-width:8.6em" value="' + esc(S.setup.sessTime || '18:00') + '" data-in="rem" data-k="sessTime"></label>';
    for (var i = 0; i < 7; i++) {
      var d = addDays(monday(today()), i), it = schedItems(d).filter(function (x) { return x.k === 'sess' || x.k === 'heart'; })[0], o = (S.setup.sessDays || {})[i];
      var any = it || (typeof planOn === 'function' && planOn() && planDay(d) && planDay(d).type !== 'rest');
      h += '<div class="trow small"><span><span class="strong">' + esc(wdName(i)) + '</span>' + (any ? ' <span class="muted">· ' + esc((it && it.l) || sessionLabelFor(d)) + '</span>' : '') + '</span>' +
        (any ? (o === 'off' ? '<button class="link small" data-a="remDay" data-i="' + i + '" data-v="">' + esc(t('remOffOn')) + '</button>'
          : '<span class="nowrap"><input type="time" class="short" style="min-width:8.6em" value="' + esc(o || S.setup.sessTime || '18:00') + '" data-in="remday" data-i="' + i + '"> <button class="link small" data-a="remDay" data-i="' + i + '" data-v="off">' + esc(t('remOff')) + '</button></span>')
          : '<span class="muted">' + esc(t('remRest')) + '</span>') + '</div>';
    }
    return h + (S.push && S.push.on ? '' : '<p class="small">' + esc(t('remNeedPush')) + '</p>') + '</section>';
  }
  function sessionLabelFor(d) { if (typeof planOn === 'function' && planOn()) { var wo = planDay(d); return wo ? sessionTitle(wo) : ''; } var pl = sessionsFor(d) || []; return pl.length ? t('remHeartL', { m: pl.reduce(function (s, x) { return s + x[1]; }, 0) }) : ''; }
  function syncSched() {
    if (!S.push || !S.push.on) return;
    var key = JSON.stringify(sched()); if (key === S.lastSched) return;
    S.lastSched = key; save(); syncPush();
  }
  function syncPush() {
    if (!S.push || !S.push.on || !pushSupported()) return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) { if (sub) return postPush(pushPayload('subscribe', sub)); S.push.on = false; save(); }).catch(function () {});
  }
  function disablePush() {
    S.push = { on: false }; save(); rerender();
    if (!pushSupported()) return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) { if (!sub) return; return postPush({ action: 'unsubscribe', sub: sub.toJSON() }).then(function () { return sub.unsubscribe(); }); }).catch(function () {});
  }
  function pushCard() {
    if ((S.push && S.push.on) || S.pushDismissed || !pushSupported()) return '';
    return '<section class="card install"><div class="row"><div class="strong">' + esc(t('pushTitle')) + '</div><button class="link small" data-a="dismissPush">' + esc(t('later')) + '</button></div>' +
      '<p class="small">' + esc(t('pushBody')) + '</p>' +
      (pushBlockedByIos() ? '<p class="small strong">' + esc(t('pushIosInstall')) + '</p>' : '<button class="primary" data-a="pushOn"' + (UI.pushBusy ? ' disabled' : '') + '>' + esc(t('pushBtn')) + '</button>') + '</section>';
  }

  // ---------- render ----------
  var root;
  function render() {
    var scrollKeep = UI.keepScroll ? window.scrollY : null;
    var html;
    if (!S.setup) html = UI.introStep < NI() ? viewIntro() : UI.introStep === NI() ? viewWhy(true) : viewSetup(false);
    else {
      maybeAdvance(); try { syncSched(); } catch (e) {}
      var v = UI.sub || UI.tab;
      html = v === 'today' ? viewToday() : v === 'food' ? viewFood() : v === 'why' ? viewWhy() : v === 'progress' ? viewProgress() : v === 'me' ? viewSettings() :
        v === 'bodycheck' ? viewBodyCheck() : v === 'heart' ? viewHeart() : v === 'timer' ? viewTimer() : v === 'session' ? viewSession() : v === 'bat' ? viewBat() : v === 'batcheck' ? viewBatCheck() : v === 'battest' ? viewBatTest() : v === 'batlib' ? viewBatLib() : v === 'settings' ? viewSettings() : v === 'editSetup' ? viewSetup(true) : viewToday();
      if (!UI.sub || UI.sub === 'heart') html += nav();
      if (UI.btimer) html += viewBurstTimer();
      if (UI.walk) html += viewWalkSheet();
      if (UI.sheet) html += viewBurstSheet();
      if (UI.csheet) html += viewCntSheet();
      if (UI.log) html += viewLogSheet();
      if (UI.mf) html += viewMfSheet();
      if (UI.dress) html += viewDressSheet();
    }
    if (UI.rt && UI.sub !== 'session' && UI.sub !== 'block') rtEnd();
    root.innerHTML = html + rtHTML();
    document.documentElement.lang = L();
    document.body.classList.toggle('noscroll', !!(UI.mf || UI.pick || UI.sheet || UI.log || UI.btimer || UI.walk || UI.csheet));
    if (scrollKeep != null) window.scrollTo(0, scrollKeep); else window.scrollTo(0, 0);
    UI.keepScroll = false;
  }
  function rerender() { UI.keepScroll = true; render(); }
  function go(to) {
    if (to !== 'bat' && batTicker) { clearInterval(batTicker); batTicker = null; UI.bt = null; keepAwake(false); }
    UI.bq = null; UI.bqErr = false;
    if (to !== 'session' && to !== 'block') rtEnd();
    UI.toast = ''; UI.whyFrom = null;
    if (['today', 'food', 'why', 'progress', 'me'].indexOf(to) >= 0) { UI.tab = to; UI.sub = null; }
    else { if (to === 'editSetup') UI.draft = defaultDraft(); if (to === 'timer') UI.timerBack = UI.sub || 'today'; UI.sub = to; }
    render();
  }

  // ---------- timers & sound ----------
  var ticker = null, actx = null;
  function beep(n) {
    try { if (navigator.vibrate) navigator.vibrate(n > 1 ? [200, 100, 200] : 300); } catch (e) {}
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      for (var i = 0; i < (n || 1); i++) {
        var o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
        var s = actx.currentTime + i * 0.35; g.gain.setValueAtTime(0.2, s); g.gain.exponentialRampToValueAtTime(0.001, s + 0.3); o.start(s); o.stop(s + 0.3);
      }
    } catch (e) {}
  }
  function stopTicker() { if (ticker) { clearInterval(ticker); ticker = null; } }

  // ---------- rest / hold timer bar ----------
  var rtTicker = null;
  function rtHTML() { var r = UI.rt; if (!r) return ''; return '<div class="rtbar ' + r.kind + '" id="rtbar"><span class="strong">' + esc(r.kind === 'hold' ? t('holdT') : t('restT')) + '</span><span class="rtv" id="rtv">' + mmss(r.left) + '</span><button class="pill sm" data-a="rtAdd">+15 s</button><button class="pill sm" data-a="rtStop">' + esc(t('skipT')) + '</button></div>'; }
  function mmss(n) { return Math.floor(n / 60) + ':' + pad(n % 60); }
  function rtStart(kind, sec, after) {
    if (rtTicker) clearInterval(rtTicker);
    UI.rt = { kind: kind, left: sec, after: after || null }; beep(1); keepAwake(true);
    var old = document.getElementById('rtbar'); if (old) old.remove(); root.insertAdjacentHTML('beforeend', rtHTML());
    rtTicker = setInterval(function () {
      if (!UI.rt) { clearInterval(rtTicker); rtTicker = null; return; }
      UI.rt.left--; var el = document.getElementById('rtv'); if (el) el.textContent = mmss(Math.max(0, UI.rt.left));
      if (UI.rt.left <= 3 && UI.rt.left > 0) beep(1);
      if (UI.rt.left <= 0) { beep(3); var a = UI.rt.after; rtEnd(); if (a) a(); }
    }, 1000);
  }
  function rtEnd() { if (rtTicker) clearInterval(rtTicker); rtTicker = null; UI.rt = null; keepAwake(false); var b = document.getElementById('rtbar'); if (b) b.remove(); }
  function startShort(kind) {
    stopTicker(); UI.timer = { kind: kind, left: 30 }; beep(1); rerender();
    ticker = setInterval(function () { UI.timer.left--; if (UI.timer.left <= 0) { stopTicker(); UI.timer.left = 0; beep(3); } rerender(); }, 1000);
  }
  // ---------- interval timer: wall-clock ticks, spoken and vibration cues per phase ----------
  function intPH() { return progPhases(); }
  function intRounds() { return intPH().reduce(function (m, p) { return Math.max(m, p[2] || 0); }, 0); }
  function say(txt) {
    if (S.voiceOff || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(txt); u.lang = L() === 'fr' ? 'fr-FR' : 'en-GB'; u.rate = 1; speechSynthesis.speak(u); } catch (e) {}
  }
  function phaseSay(p) {
    var k = p[0], hard = k === 'fast' || k === 'hard';
    return (hard && p[2] ? t('sayRound', { r: p[2], n: intRounds() }) + ' ' : '') + t('say_' + k) + ', ' + t('sayMin', { m: Math.round(p[1] / 60) }) + '. ' + t('do_' + k);
  }
  var VIB = { fast: [500, 200, 500, 200, 500], hard: [500, 200, 500, 200, 500], slow: [900], easy: [900], warm: [900], cool: [200, 100, 200, 100, 200, 100, 200] };
  function cuePhase(p) {
    beep(p[0] === 'fast' || p[0] === 'hard' ? 3 : 1);
    try { if (navigator.vibrate) navigator.vibrate(VIB[p[0]] || 300); } catch (e) {}
    say(phaseSay(p));
  }
  function intTick() {
    var tm = UI.timer, now = Date.now(), PH = intPH(), dt = tm.ts ? Math.max(1, Math.round((now - tm.ts) / 1000)) : 1; tm.ts = now;
    for (var s0 = 0; s0 < dt && tm.running; s0++) {
      tm.left--; tm.elapsed = (tm.elapsed || 0) + 1;
      if (tm.left === 10 && PH[tm.idx + 1]) { say(t('saySoon', { x: t('say_' + PH[tm.idx + 1][0]) })); try { if (navigator.vibrate) navigator.vibrate(150); } catch (e) {} }
      if (tm.left <= 0) {
        tm.idx++;
        if (tm.idx >= PH.length) { stopTicker(); tm.running = false; tm.idx = PH.length - 1; tm.left = 0; beep(3); say(t('sayDone', { m: Math.round(tm.elapsed / 60) })); keepAwake(false); }
        else { tm.left = PH[tm.idx][1]; cuePhase(PH[tm.idx]); }
      }
    }
    if ((UI.sub === 'timer')) rerender();
  }


  // ---------- actions ----------
  var A = {
    lang: function (d) { S.lang = d.l; save(); syncPush(); rerender(); },
    introNext: function () { UI.introStep++; if (UI.introStep >= NI() + 1 && !UI.draft) UI.draft = defaultDraft(); render(); },
    introBack: function () { UI.introStep = Math.max(0, UI.introStep - 1); render(); },
    introWhy: function () { UI.introStep = NI(); render(); },
    diet: function (d) { UI.draft.diet[d.k] = !UI.draft.diet[d.k]; if (d.k === 'vegan' && UI.draft.diet.vegan) UI.draft.diet.vegetarian = false; rerender(); },
    dset: function (d) { UI.draft[d.k] = d.k === 'lowerBmi' ? !!d.v : d.v; rerender(); },
    heartToggle: function () { UI.draft.heart = !UI.draft.heart; rerender(); },
    saveSetup: function () {
      var d = UI.draft; d.weight = Math.max(30, Math.min(250, +d.weight || 70)); ['age', 'height', 'waist', 'target'].forEach(function (k) { d[k] = +d[k] || ''; });
      d.heart = d.track === 'heart'; var wasOn = S.heart.on; S.setup = d; logBody(d.weight, d.waist); S.heart.on = !!d.heart;
      if (S.heart.on && !wasOn) { S.heart.stage = S.heart.stage || 0; S.heart.stageStart = monday(today()); }
      save(); syncPush(); UI.draft = null; var wasEdit = UI.sub === 'editSetup'; UI.sub = null; UI.tab = wasEdit ? 'me' : 'today'; UI.toast = t('toastSaved'); render();
    },
    tab: function (d) { go(d.to); },
    go: function (d) { go(d.to); },
    whyCard: function (d) { UI.why = +d.i; UI.tab = 'why'; UI.sub = null; UI.whyFrom = 'today'; render(); var el = document.getElementById('why' + d.i); if (el) el.scrollIntoView(); },
    slide: function (d) { UI.whyIntro = ((UI.whyIntro || 0) + (+d.d) + NI()) % NI(); rerender(); },
    why: function (d) { UI.why = UI.why === +d.i ? -1 : +d.i; rerender(); },
    openBurst: function (d) {
      var i = +d.i, rec = (peekDay(today()) || { b: [] }).b[i], last = lastResult(S.setup.ex[i], today());
      UI.toast = ''; UI.sheet = { i: i, talk: rec ? rec.talk : null, n: rec && rec.n != null ? rec.n : (last != null ? last : 0) }; rerender();
    },
    startBurst: function (d) { stopTicker(); UI.toast = ''; UI.cnt = null; UI.btimer = { i: +d.i, left: 180, running: false }; rerender(); },
    btToggle: function () {
      var b = UI.btimer; if (!b) return;
      if (b.running) { stopTicker(); b.running = false; keepAwake(false); } else { stopTicker(); b.running = true; beep(1); keepAwake(true); ticker = setInterval(btTick, 1000); }
      rerender();
    },
    btClose: function () { stopTicker(); keepAwake(false); UI.btimer = null; rerender(); },
    btFinish: function () { var i = UI.btimer.i, cn = UI.cnt && UI.cnt.key === 'burst' + i ? UI.cnt.n : 0; stopTicker(); keepAwake(false); UI.btimer = null; UI.cnt = null; A.openBurst({ i: i }); if (cn && UI.sheet) { UI.sheet.n = cn; rerender(); } },
    closeSheet: function () { UI.sheet = null; rerender(); },
    talk: function (d) { UI.sheet.talk = +d.v; rerender(); },
    rep: function (d) { UI.sheet.n = Math.max(0, (+UI.sheet.n || 0) + (+d.d)); rerender(); },
    saveBurst: function () {
      var s = UI.sheet, dd = day(today()), e = exL(S.setup.ex[s.i]);
      dd.b[s.i] = { ex: S.setup.ex[s.i], talk: s.talk == null ? 1 : s.talk, n: e[2] ? s.n : null, at: Date.now() };
      save(); var n = dd.b.filter(Boolean).length; UI.sheet = null; UI.toast = t('savedBursts', { n: n }) + (n === 3 ? t('fullDay') : ''); rerender();
    },
    fset: function (d) { UI.fd[d.k] = +d.v; rerender(); },
    prot: function (d) { var p = UI.fd.prot; p[d.k] = Math.max(0, (p[d.k] || 0) + (+d.d)); rerender(); },
    fbad: function (d) { UI.fd.bad[d.k] = !UI.fd.bad[d.k]; rerender(); },
    fsup: function (d) { UI.fd[d.k] = !UI.fd[d.k]; rerender(); },
    dressOpen: function (d) { UI.dress = d.k; rerender(); },
    dressClose: function () { UI.dress = null; rerender(); },
    dressList: function () { UI.dressOpen = !UI.dressOpen; rerender(); },
    fcat: function (d) { var f = foodOf(d.d === 'y' ? addDays(today(), -1) : today()); f.c[d.k] = Math.max(0, (f.c[d.k] || 0) + (+d.v)); save(); rerender(); },
    fbad2: function (d) { var f = foodOf(d.d === 'y' ? addDays(today(), -1) : today()); f.bad = f.bad || {}; f.bad[d.k] = !f.bad[d.k]; save(); rerender(); },
    remDay: function (d) { S.setup.sessDays = S.setup.sessDays || {}; if (d.v) S.setup.sessDays[d.i] = d.v; else delete S.setup.sessDays[d.i]; save(); syncSched(); rerender(); },
    wlSave: function () {
      var w = UI.wl || {}, wt = +String(w.weight || '').replace(',', '.'), ws = +String(w.waist || '').replace(',', '.'), bf = +String(w.bf || '').replace(',', '.');
      if (!(wt >= 20 && wt <= 400) && !(ws >= 30 && ws <= 250) && !(bf >= 3 && bf <= 70)) { UI.wlErr = true; return rerender(); }
      logBody(wt >= 20 && wt <= 400 ? wt : null, ws >= 30 && ws <= 250 ? ws : null, bf >= 3 && bf <= 70 ? bf : null); try { trendAdjust(); } catch (e) {}
      UI.wl = null; UI.wlErr = false; save(); UI.toast = t('toastSaved'); rerender();
    },
    nutTog: function (d) { UI.nut = UI.nut || {}; UI.nut[d.k] = !UI.nut[d.k]; rerender(); },
    nutAll: function () { UI.nutAll = !UI.nutAll; rerender(); },
    mfNew: function () { UI.mf = { tags: {} }; UI.mfErr = false; rerender(); },
    mfEdit: function (d) { var m = myFoods().filter(function (x) { return x.id === d.k; })[0]; if (m) { UI.mf = JSON.parse(JSON.stringify(m)); UI.mf.tags = UI.mf.tags || {}; UI.mfErr = false; rerender(); } },
    mfCancel: function () { UI.mf = null; rerender(); },
    mfTag: function (d) { UI.mf.tags[d.k] = !UI.mf.tags[d.k]; rerender(); },
    mfSave: function () {
      var m = UI.mf; m.n = String(m.n || '').trim();
      if (!m.n || ['k', 'p', 'c', 'f'].some(function (k) { return m[k] === '' || m[k] == null || isNaN(+m[k]); })) { UI.mfErr = true; rerender(); return; }
      ['k', 'p', 'c', 'f', 'sf', 'fb', 'sg'].forEach(function (k) { m[k] = m[k] === '' || m[k] == null ? null : Math.max(0, +m[k]); });
      if (!S.myFoods) S.myFoods = [];
      if (m.id) S.myFoods = S.myFoods.map(function (x) { return x.id === m.id ? m : x; }); else { m.id = 'u' + Date.now().toString(36); S.myFoods.push(m); }
      UI.mf = null; UI.mfErr = false; save(); rerender();
    },
    mfDel: function (d) { S.myFoods = myFoods().filter(function (x) { return x.id !== d.k; }); UI.mf = null; save(); rerender(); },
    fsup2: function (d) { var f = foodOf(d.d === 'y' ? addDays(today(), -1) : today()); f[d.k] = !f[d.k]; save(); rerender(); },
    pvPlan: function () { var f = foodOf(today()); f.plan = { c: JSON.parse(JSON.stringify(f.c || {})), bad: JSON.parse(JSON.stringify(f.bad || {})), at: Date.now() }; save(); UI.toast = t('pvPlanSaved'); rerender(); },
    pvYes: function () { var y = addDays(today(), -1), f = foodOf(y), p = f.plan; f.c = JSON.parse(JSON.stringify(p.c || {})); f.bad = JSON.parse(JSON.stringify(p.bad || {})); A.saveDay({ d: 'y' }); },
    pvChange: function () { UI.yEdit = true; rerender(); },
    pvCopy: function () { var ys = peekDay(addDays(today(), -1)).food, src = ys.plan && ys.plan.c ? ys.plan : ys, f = foodOf(today()); f.c = JSON.parse(JSON.stringify(src.c || {})); f.bad = {}; save(); rerender(); },
    saveDay: function (d) {
      var dd = d.d === 'y' ? addDays(today(), -1) : today(), f = foodOf(dd); f.draft = false; f.score = foodScore(f); f.protein = Math.round(sumCats(f).p);
      UI.showBreak = false; UI.editT = false; if (d.d === 'y') UI.yEdit = false; save(); UI.toast = t('foodSavedShort', { s: f.score }); rerender();
    },
    editDay: function (d) { var dd = d.d === 'y' ? addDays(today(), -1) : today(), f = day(dd).food; if (!f || !f.c) day(dd).food = blankFood(); else f.draft = true; if (d.d === 't') UI.editT = true; save(); rerender(); },
    ffast: function (d) { var f = foodOf(d.d === 'y' ? addDays(today(), -1) : today()); f.fast = d.v; S.lastFast = d.v; if (d.d === 'y') { var ft = foodOf(today()); if (!isSaved(ft) && !ft.fast) ft.fast = d.v; } save(); rerender(); },
    eveSet: function (d) { S.setup.eveOn = d.v === '1'; if (!S.setup.eveTime) S.setup.eveTime = '21:00'; save(); syncPush(); rerender(); },
    batOpen: function (d) { UI.bt = { slot: d.k, mins: S.batMins || 10 }; go('bat'); },
    batMark: function (d) { var b = batLog(today()); b[d.k] = true; if (d.k === 'am') plog(today()).bat = true; save(); rerender(); },
    batMins: function (d) { UI.bt.mins = +d.v; S.batMins = +d.v; save(); rerender(); },
    batGo: function () { var bt = UI.bt, dr = batCur(); bt.tl = batTL(dr, bt.mins); bt.total = batTotal(dr, bt.mins); bt.left = bt.total; bt.pos = 0; bt.seg = 0; bt.ts = Date.now(); bt.running = true; beep(1); keepAwake(true); say(batSegSay(dr, bt.tl, 0)); if (batTicker) clearInterval(batTicker); batTicker = setInterval(batTick, 1000); rerender(); },
    batToggle: function () { var bt = UI.bt; bt.running = !bt.running; if (bt.running) { bt.ts = Date.now(); keepAwake(true); say(t('sayResume')); if (!batTicker) batTicker = setInterval(batTick, 1000); } else { keepAwake(false); try { speechSynthesis.cancel(); } catch (e) {} } rerender(); },
    batProp: function (d) { S.batProp = d.v; save(); rerender(); },
    batPmSet: function (d) { var b = batLog(today()); if (d.v === '1') { b.pmOn = true; delete b.pmOff; } else { b.pmOff = true; delete b.pmOn; } save(); try { syncSched(); } catch (e) {} rerender(); },
    bttSet: function (d) { UI.btt[d.k] = UI.btt[d.k] === d.v ? null : d.v; rerender(); },
    bttSave: function () { var b = batLog(today()); b.test = UI.btt || {}; b.am = true; UI.btt = null; save(); UI.toast = t('btSaved'); go('today'); },
    batLibOpen: function (d) { var dr = batById(d.id); UI.bt = { slot: 'lib', drill: d.id, mins: (dr.mins || [5, 10])[0] }; go('bat'); },
    batFinish: function () {
      if (batTicker) { clearInterval(batTicker); batTicker = null; } keepAwake(false);
      var slot = (UI.bt || {}).slot || 'am', b = batLog(today());
      if (slot === 'lib') { var id = UI.bt.drill; b.lib = b.lib || {}; b.lib[id] = (b.lib[id] || 0) + 1; save(); UI.bt = null; UI.toast = t('batSaved'); return go('batlib'); }
      b[slot] = true; if (slot === 'am') plog(today()).bat = true; save(); UI.bt = null;
      if ((slot === 'pm' || !batPmOn(today())) && !b.q) return go('batcheck');
      UI.toast = t('batSaved'); go('today');
    },
    batSide: function (d) { batLog(today()).sides[d.k] = d.v; save(); rerender(); },
    bq: function (d) { UI.bq[d.k] = +d.v; UI.bqErr = false; rerender(); },
    batCheckSave: function () {
      var q = UI.bq || {}; if (['q1', 'q2', 'q3', 'q4', 'q5'].some(function (k) { return q[k] == null; })) { UI.bqErr = true; return rerender(); }
      batLog(today()).q = q; save(); UI.toast = t('batCheckSaved'); go('today');
    },
    batCopy: function () {
      var q = UI.bq || {}, txt = t('batDayLab', { n: batDay(today()) }) + '\n' + BATQ.map(function (x, i) { var v = q[x[0]], tx = x[2][L()]; return 'Q' + (i + 1) + ': ' + (v == null ? '' : x[1] === 5 ? v + ' — ' + tx[1][v - 1] : x[1] === 1 ? (v ? t('yes') : t('no')) : x[1] === 10 ? v : (q.q6 || '')); }).join('\n');
      try { navigator.clipboard.writeText(txt).then(function () { UI.toast = t('copied'); rerender(); }); } catch (e) {}
    },
    batDone: function () { plog(today()).bat = true; save(); rerender(); },
    ladder: function (d) { if (!S.ladders) S.ladders = {}; S.ladders[d.k] = +d.v; if (!S.ladderLog) S.ladderLog = {}; var lg = S.ladderLog[d.k] = S.ladderLog[d.k] || []; if (lg.length && lg[lg.length - 1].d === today()) lg[lg.length - 1].v = +d.v; else lg.push({ d: today(), v: +d.v }); save(); rerender(); },
    histSess: function (d) { UI.histSess = d.v; rerender(); },
    cntOpen: function (d) { UI.cnt = null; UI.csheet = { ex: d.ex, k: d.k, lab: d.lab, tg: d.tg, rest: d.rest, tot: d.tot, u: d.u }; keepAwake(true); rerender(); },
    cntClose: function () { UI.csheet = null; UI.cnt = null; keepAwake(false); rerender(); },
    cntLog: function () {
      var c = UI.csheet, n = UI.cnt ? UI.cnt.n : 0; if (!n) return;
      var l = plog(today()); l.ex = l.ex || {}; var e = l.ex[c.ex] = l.ex[c.ex] || {}; e.sets = e.sets || {}; (e.sets[c.k] = e.sets[c.k] || {}).r = n; (e.sets[c.k]).ok = false;
      UI.csheet = null; UI.cnt = null; keepAwake(false); A.setTick({ ex: c.ex, k: c.k, rest: c.rest, tot: c.tot, u: c.u });
    },
    setTick: function (d, force) {
      if (typeof force !== 'number') force = 0;
      var l = plog(today()); l.ex = l.ex || {}; var e = l.ex[d.ex] = l.ex[d.ex] || {}; e.sets = e.sets || {}; var c = e.sets[d.k] = e.sets[d.k] || {}; if (d.u) e.u = d.u;
      c.ok = force ? true : !c.ok;
      if (c.ok) { var p = lastSet(d.ex, d.k) || {}; if (c.w == null && p.w != null) c.w = p.w; if (c.r == null) c.r = p.r != null ? p.r : (force ? +force : null); }
      var nOk = Object.keys(e.sets).filter(function (k) { return e.sets[k].ok; }).length; l.items = l.items || {}; l.items[d.ex] = nOk >= (+d.tot || 1);
      save(); rerender(); if (c.ok && +d.rest && nOk < (+d.tot || 1)) rtStart('rest', +d.rest);
    },
    startupTog: function () { S.startupOff = !S.startupOff; save(); rerender(); },
    hold: function (d) { var s = +d.s || 30; rtStart('hold', s, function () { A.setTick(d, s); }); },
    rtAdd: function () { if (UI.rt) { UI.rt.left += 15; var el = document.getElementById('rtv'); if (el) el.textContent = mmss(UI.rt.left); } },
    rtStop: function () { rtEnd(); },
    itemTick: function (d) { var l = plog(today()); l.items = l.items || {}; l.items[d.k] = !l.items[d.k]; save(); rerender(); },
    footPhase: function (d) { S.footPhase = Math.max(0, Math.min(2, (S.footPhase || 0) + (+d.d))); save(); rerender(); },
    planDone: function () { var l = plog(today()), wo = planDay(today()); l.done = true; l.type = wo.type; l.session = wo.session || null; save(); UI.sub = null; UI.tab = 'today'; UI.toast = t('sessionLogged'); render(); },
    startJW: function () { stopTicker(); UI.timerProg = 'jw'; UI.timer = null; UI.timerBack = 'session'; UI.sub = 'timer'; render(); },
    openWalkLog: function () { UI.walk = { min: 40, talk: null }; rerender(); },
    closeWalk: function () { UI.walk = null; rerender(); },
    walkStep: function (d) { UI.walk.min = Math.max(0, (+UI.walk.min || 0) + 5 * (+d.d)); rerender(); },
    walkTalk: function (d) { UI.walk.talk = +d.v; rerender(); },
    saveWalk: function () {
      var w = UI.walk, l = plog(today()); l.done = true; l.type = 'walk'; l.min = +w.min || 0; l.talk = w.talk; l.km = +w.km > 0 ? Math.round(+w.km * 100) / 100 : null;
      if (w.talk != null && w.talk >= 1) { var dd = day(today()); for (var i = 0; i < 3; i++) if (!dd.b[i]) dd.b[i] = { ex: 'walk', via: 'walk', talk: w.talk, n: null, at: Date.now() }; }
      save(); UI.walk = null; UI.sub = null; UI.tab = 'today'; UI.toast = t('sessionLogged') + (w.talk >= 1 ? ' ' + t('coveredToast') : ''); render();
    },
    pushOn: function () { enablePush(false); },
    pushTest: function () { enablePush(true); },
    pushOff: function () { disablePush(); },
    dismissPush: function () { S.pushDismissed = true; save(); rerender(); },
    dismissInstall: function () { S.installDismissed = true; save(); rerender(); },
    install: function () { var e = UI.installEvt; if (!e) return; e.prompt(); e.userChoice.then(function () { UI.installEvt = null; rerender(); }); },
    toggleBreak: function () { UI.showBreak = !UI.showBreak; rerender(); },
    editFood: function () { UI.fdEdit = true; UI.fd = null; rerender(); },
    startBC: function () { if (nextCheck() > 0) return; UI.bc = { step: 0, breath: null, chair: 12, beats: 36, wm: '', ws: '', o3: '', weight: curWeight(), waist: curWaist() || '' }; var p = S.checks[S.checks.length - 1]; if (p) { UI.bc.chair = p.chair; UI.bc.beats = Math.round(p.bpm / 2); } go('bodycheck'); },
    bcBreath: function (d) { UI.bc.breath = +d.v; rerender(); },
    bcStep: function (d) { UI.bc[d.k] = Math.max(0, (+UI.bc[d.k] || 0) + (+d.d)); rerender(); },
    chairTimer: function () { startShort('chair'); },
    pulseTimer: function () { startShort('pulse'); },
    pulseSite: function (d) { S.pulseSite = d.v; save(); rerender(); },
    bcNext: function (d) {
      var b = UI.bc; b.chair = +b.chair || 0; b.beats = +b.beats || 0; stopTicker(); UI.timer = null;
      if (b.step === 1 && b.breath == null) return;
      if (b.step === 4) {
        var walk = d.skip ? null : ((+b.wm || 0) * 60 + (+b.ws || 0)) || null, o3 = d.skip || b.o3 === '' ? null : +b.o3;
        var wt = +b.weight || null, ws = +b.waist || null; logBody(wt, ws); trendAdjust(); setTimeout(syncPush, 0); S.checks.push({ date: today(), breath: b.breath, chair: b.chair, bpm: b.beats * 2, walk: walk, o3: o3, weight: wt, waist: ws, whtr: ws && su().height ? Math.round(ws / su().height * 100) / 100 : null }); save();
        b.prevIdx = S.checks.length - 2;
      }
      b.step++; render();
    },
    openLog: function (d) { var plan = W.STAGES[S.heart.stage || 0].week[weekday(d.d)][+d.j]; UI.log = { d: d.d, k: d.k, j: +d.j, min: plan ? plan[1] : 30, effort: null, num: d.k === 'int' ? 4 : d.k === 'str' ? 3 : null }; rerender(); },
    closeLog: function () { UI.log = null; rerender(); },
    logStep: function (d) { var step = d.k === 'min' ? 5 : 1; UI.log[d.k] = Math.max(0, (+UI.log[d.k] || 0) + step * (+d.d)); rerender(); },
    logEffort: function (d) { UI.log.effort = +d.v; rerender(); },
    saveLog: function () { var l = UI.log; hsDay(l.d)[l.k + l.j] = { min: +l.min || 0, effort: l.effort || 5, num: l.k === 'rec' ? null : l.num }; save(); UI.log = null; rerender(); },
    voiceTog: function () { S.voiceOff = !S.voiceOff; save(); if (!S.voiceOff) say(t('voiceOnSay')); rerender(); },
    intToggle: function () {
      if (!UI.timer || UI.timer.kind !== 'int') UI.timer = { kind: 'int', idx: 0, left: progPhases()[0][1], running: false, elapsed: 0 };
      var tm = UI.timer;
      if (tm.running) { stopTicker(); tm.running = false; keepAwake(false); try { speechSynthesis.cancel(); } catch (e) {} } else { stopTicker(); tm.running = true; tm.ts = Date.now(); beep(1); keepAwake(true); say((tm.elapsed ? t('sayResume') + ' ' : '') + phaseSay(intPH()[tm.idx])); ticker = setInterval(intTick, 1000); }
      rerender();
    },
    intFinish: function () {
      keepAwake(false); try { speechSynthesis.cancel(); } catch (e) {}
      stopTicker();
      if (UI.timerProg === 'jw') { var mm = UI.timer && UI.timer.elapsed ? Math.max(5, Math.round(UI.timer.elapsed / 60)) : 40; UI.timer = null; UI.timerProg = null; UI.sub = 'session'; UI.walk = { min: mm, talk: null }; render(); return; } var mins = UI.timer && UI.timer.elapsed ? Math.max(5, Math.round(UI.timer.elapsed / 60)) : 40;
      var td = today(), plan = sessionsFor(td), j = -1; plan.forEach(function (x, i) { if (x[0] === 'int') j = i; });
      var rounds = UI.timer ? Math.min(4, PHASES.slice(0, UI.timer.idx).filter(function (p) { return p[0] === 'hard'; }).length) : 4;
      UI.timer = null; UI.sub = UI.timerBack === 'today' ? null : 'heart'; if (UI.timerBack === 'today') UI.tab = 'today';
      UI.log = { d: td, k: 'int', j: j < 0 ? 9 : j, min: mins, effort: null, num: rounds }; render();
    },
    ics: function () { downloadICS(); },
    export: function () {
      var blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'healthspan-backup-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove();
    },
    reset: function () { if (confirm(t('resetConfirm'))) { localStorage.removeItem(KEY); S = blank(); UI = { tab: 'today', sub: null, introStep: 0, why: 2 }; render(); } }
  };

  function downloadICS() {
    var now = new Date(), stamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z', d0 = today().replace(/-/g, '');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Healthspan//Bursts//' + L().toUpperCase(), 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    S.setup.times.forEach(function (tm, i) {
      var name = t('calEvent', { n: i + 1, ex: exL(S.setup.ex[i])[0] });
      lines.push('BEGIN:VEVENT', 'UID:healthspan-burst-' + (i + 1) + '@healthspan', 'DTSTAMP:' + stamp, 'DTSTART:' + d0 + 'T' + tm.replace(':', '') + '00', 'DURATION:PT3M', 'RRULE:FREQ=DAILY',
        'SUMMARY:' + name, 'DESCRIPTION:' + t('calDesc'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + name, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    var due = nextCheck(), dd = addDays(today(), due).replace(/-/g, ''), ct = t('calCheck');
    lines.push('BEGIN:VEVENT', 'UID:healthspan-bodycheck@healthspan', 'DTSTAMP:' + stamp, 'DTSTART:' + dd + 'T' + S.setup.times[0].replace(':', '') + '00', 'DURATION:PT5M', 'RRULE:FREQ=WEEKLY;INTERVAL=4',
      'SUMMARY:' + ct, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ct, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    for (var wi = 0; wi < 7; wi++) {
      var wd = addDays(today(), wi);
      schedItems(wd).forEach(function (x) { if (!x.t) return; var dd2 = wd.replace(/-/g, '');
        lines.push('BEGIN:VEVENT', 'UID:healthspan-' + x.k + '-' + wi + '@healthspan', 'DTSTAMP:' + stamp, 'DTSTART:' + dd2 + 'T' + x.t.replace(':', '') + '00', 'DURATION:PT30M', 'RRULE:FREQ=' + (x.k === 'sess' || x.k === 'heart' ? 'WEEKLY' : 'DAILY'), 'SUMMARY:' + x.l, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + x.l, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'); });
    }
    lines.push('END:VCALENDAR');
    var ics = lines.join('\r\n');
    var a = document.createElement('a');
    a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    a.download = 'healthspan-reminders.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  function onInput(e) {
    if (e.target.dataset && e.target.dataset.in === 'bq6') { if (UI.bq) UI.bq.q6 = e.target.value; return; }
    if (e.target.dataset && e.target.dataset.in === 'ffastother') { var ff = foodOf(e.target.dataset.d === 'y' ? addDays(today(), -1) : today()); ff.fastOther = e.target.value; S.lastFastOther = e.target.value; if (e.target.dataset.d === 'y') { var ft2 = foodOf(today()); if (!isSaved(ft2) && ft2.fast === 'other' && !ft2.fastOther) ft2.fastOther = e.target.value; } save(); return; }
    if (e.target.dataset && e.target.dataset.in === 'evetime') { S.setup.eveTime = e.target.value || '21:00'; save(); syncPush(); return; }
    var el = e.target, k = el.dataset && el.dataset.in; if (!k) return;
    if (k === 'mf') { if (UI.mf) UI.mf[el.dataset.k] = el.value; return; }
    if (k === 'rem') { if (el.value) { S.setup[el.dataset.k] = el.value; save(); syncSched(); } return; }
    if (k === 'remday') { if (el.value) { S.setup.sessDays = S.setup.sessDays || {}; S.setup.sessDays[el.dataset.i] = el.value; save(); syncSched(); } return; }
    if (k === 'wl') { UI.wl = UI.wl || {}; UI.wl[el.dataset.k] = el.value; UI.wlErr = false; return; }
    if (k === 'btt') { if (!UI.btt) UI.btt = {}; var gv = String(el.value).replace(',', '.'); UI.btt.gap = gv === '' ? null : +gv; return; }
    if (k === 'supph') { if (!S.supph) S.supph = {}; S.supph[el.dataset.k] = el.value.trim(); save(); return; }
    if (k === 'supp') { if (!S.supp) S.supp = {}; S.supp[el.dataset.k] = el.value === '' ? '' : Math.max(0, +el.value); save(); return; }
    if (k === 'num') { var o = { rep: UI.sheet, bcStep: UI.bc, logStep: UI.log, walkStep: UI.walk }[el.dataset.ctx]; if (o) o[el.dataset.k] = el.value === '' ? null : Math.max(0, +el.value); if (e.type === 'change') setTimeout(rerender, 0); return; }
    if (k === 'setcell') { var l2 = plog(today()); l2.ex = l2.ex || {}; var e2 = l2.ex[el.dataset.ex] = l2.ex[el.dataset.ex] || {}; e2.sets = e2.sets || {}; if (el.dataset.u) e2.u = el.dataset.u; var c2 = e2.sets[el.dataset.k] = e2.sets[el.dataset.k] || {}; c2[el.dataset.f] = el.value === '' ? null : +el.value; save(); return; }
    if (k === 'setv') { var l = plog(today()); l.ex = l.ex || {}; l.ex[el.dataset.ex] = l.ex[el.dataset.ex] || {}; l.ex[el.dataset.ex][el.dataset.f] = el.value === '' ? null : +el.value; save(); return; }
    if (k === 'km') { if (UI.log) UI.log.num = el.value === '' ? null : Math.max(0, +el.value); return; }
    if (k === 'time') UI.draft.times[+el.dataset.i] = el.value || UI.draft.times[+el.dataset.i];
    else if (k === 'ex') { UI.draft.ex[+el.dataset.i] = el.value; rerender(); }
    else if (k === 'dnum') { UI.draft[el.dataset.k] = el.value; if (e.type === 'change') setTimeout(rerender, 0); }
    else if (k === 'wm' || k === 'ws' || k === 'o3') UI.bc[k] = el.value;
    else if (k === 'bcw') UI.bc.weight = el.value;
    else if (k === 'bcwaist') UI.bc.waist = el.value;
    else if (k === 'import' && el.files && el.files[0]) {
      var r = new FileReader(); r.onload = function () { try { var s = JSON.parse(r.result); if (s && s.v === 1) { S = s; save(); UI.toast = t('imported'); UI.sub = null; UI.tab = 'today'; render(); } } catch (err) {} }; r.readAsText(el.files[0]);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    root = document.getElementById('app');
    document.addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-cnt]'); if (!b) return; e.preventDefault(); cntTap(+b.dataset.cnt); });
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-a]'); if (!el) return;
      var fn = A[el.dataset.a]; if (fn) { e.preventDefault(); fn(el.dataset, el); }
    });
    document.addEventListener('input', onInput);
    document.addEventListener('change', function (e) { if (e.target.dataset && (e.target.dataset.in === 'dnum' || e.target.dataset.in === 'ex' || e.target.dataset.in === 'import' || e.target.dataset.in === 'time' || e.target.dataset.in === 'num')) onInput(e); });
    window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); UI.installEvt = ev; if (S.setup) rerender(); });
    window.addEventListener('appinstalled', function () { UI.installEvt = null; rerender(); });
    render();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      var hadCtrl = !!navigator.serviceWorker.controller, reloaded = false;
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        reg.update();
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reg.update(); });
      }).catch(function () {});
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (hadCtrl && !reloaded && !UI.btimer && !UI.sheet) { reloaded = true; location.reload(); } });
    }
  });

  // exposed for testing only
  W.__hs = { S: function () { return S; }, foodScore: foodScore, set: function (s) { S = s; save(); render(); } };
})();
