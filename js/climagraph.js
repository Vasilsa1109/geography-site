/* Модуль «Климатограммы»: чтение графиков температура + осадки.
   Режимы: Разбор типов (обучение с диаграммами) и Тренировка (полушарие, тип климата,
   годовая амплитуда, годовые осадки — ввод с допуском). Диаграммы рисуются SVG на лету. */
(function () {
  'use strict';

  var KIND = { hemi: 'Полушарие', type: 'Тип климата', amp: 'Амплитуда', prec: 'Осадки' };
  var MONTHS = ['Я', 'Ф', 'М', 'А', 'М', 'И', 'И', 'А', 'С', 'О', 'Н', 'Д'];
  var MONTH_NAMES = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле',
    'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];

  function rnd(min, max, step) {
    step = step || 0.1;
    var n = Math.floor((max - min) / step) + 1;
    return +(min + step * Math.floor(Math.random() * n)).toFixed(1);
  }
  function rndInt(min, max) { return Math.floor(rnd(min, max + 1, 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }
  function parseNum(s) {
    if (typeof s !== 'string') return NaN;
    return parseFloat(s.trim().replace(/\s+/g, '').replace(',', '.'));
  }
  function closeEnough(user, answer, tolAbs, tolPct) {
    if (isNaN(user)) return false;
    var tol = Math.max(tolAbs || 0, Math.abs(answer) * (tolPct || 0) / 100);
    return Math.abs(user - answer) <= tol + 1e-9;
  }

  /* ---------- Генератор станции ---------- */
  function genStation(typeId, forcedHemi) {
    var t = window.CLIMATE_BY_ID[typeId];
    var hemi = forcedHemi || pick(t.hemi);
    var tMean = rnd(t.tMean[0], t.tMean[1], 0.5);
    var amp = rnd(t.amp[0], t.amp[1], 1);
    var peak = hemi === 'N' ? 6 : 0;
    var temps = [];
    for (var m = 0; m < 12; m++) {
      var base = tMean + (amp / 2) * Math.cos((m - peak) * Math.PI / 6);
      temps.push(Math.round(base + rnd(-0.7, 0.7, 0.1)));
    }
    var prec = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    var j;
    if (t.p === 'uniform') {
      for (j = 0; j < 12; j++) prec[j] = rndInt(t.pMin, t.pMax);
    } else if (t.p === 'desert') {
      for (j = 0; j < 12; j++) prec[j] = rndInt(t.dryMin, t.dryMax);
    } else if (t.p === 'summer') {
      var wetStart = (peak - Math.floor(t.wet / 2) + 12) % 12;
      for (j = 0; j < t.wet; j++) {
        var w = (wetStart + j) % 12;
        var near = Math.abs(((w - peak + 18) % 12) - 6) >= 4;
        prec[w] = near ? rndInt(t.wetMin, t.wetMax) : rndInt(Math.round((t.wetMin + t.wetMax) / 2), t.wetMax);
      }
      for (j = 0; j < 12; j++) if (!prec[j]) prec[j] = rndInt(t.dryMin, t.dryMax);
    } else if (t.p === 'winter') {
      var winterMonths = hemi === 'N' ? [10, 11, 0, 1, 2, 3] : [4, 5, 6, 7, 8, 9];
      winterMonths.slice(0, t.wet).forEach(function (wm, idx) {
        prec[wm] = idx < 4 ? rndInt(t.wetMin, t.wetMax) : rndInt(t.dryMin, t.wetMin);
      });
      for (j = 0; j < 12; j++) if (!prec[j]) prec[j] = rndInt(t.dryMin, t.dryMax);
    }
    var annual = prec.reduce(function (a, b) { return a + b; }, 0);
    var tMax = Math.max.apply(null, temps), tMin = Math.min.apply(null, temps);
    var lat = rnd(t.lat[0], t.lat[1], 1);
    var st = Quiz.pickFresh('clima-st-' + t.id, t.stations, function (s) { return s[0]; });
    return {
      type: t, hemi: hemi, temps: temps, prec: prec,
      annual: annual, amp: tMax - tMin,
      station: st[0], coords: st[1],
      latStr: lat.toFixed(0) + '° ' + (hemi === 'N' ? 'с.ш.' : 'ю.ш.')
    };
  }

  /* ---------- SVG-диаграмма ---------- */
  function diagram(temps, prec) {
    var W = 660, H = 262, L = 50, R = 60, T = 14, B = 32;
    var iw = W - L - R, ih = H - T - B;
    var tMax = Math.ceil((Math.max.apply(null, temps) + 5) / 10) * 10;
    var tMin = Math.floor((Math.min.apply(null, temps) - 5) / 10) * 10;
    if (tMax - tMin < 20) tMax = tMin + 20;
    var P = 300;
    var ty = function (t) { return T + ih * (tMax - t) / (tMax - tMin); };
    var py = function (p) { return T + ih - Math.min(p, P) / P * ih; };
    var mw = iw / 12;
    var s = '<svg class="clim-svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    s += '<rect x="' + L + '" y="' + T + '" width="' + iw + '" height="' + ih + '" fill="none" stroke="#c8d2dc" stroke-width="1"/>';
    var m, x, y;
    for (m = 0; m < 12; m++) {
      x = L + m * mw + mw * 0.19;
      y = py(prec[m]);
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (mw * 0.62).toFixed(1) +
        '" height="' + Math.max(0, T + ih - y).toFixed(1) + '" fill="#4a90c2" opacity="0.55"/>';
    }
    var pts = temps.map(function (t, i) {
      return (L + i * mw + mw / 2).toFixed(1) + ',' + ty(t).toFixed(1);
    }).join(' ');
    s += '<polyline points="' + pts + '" fill="none" stroke="#d1495b" stroke-width="2.5" stroke-linejoin="round"/>';
    var tv;
    for (tv = tMin; tv <= tMax; tv += 10) {
      y = ty(tv);
      s += '<line x1="' + (L - 4) + '" y1="' + y + '" x2="' + (L + iw) + '" y2="' + y +
        '" stroke="#e4e9ee" stroke-width="1"/>';
      s += '<text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" class="clim-t">' + tv + '°</text>';
    }
    [0, 100, 200, 300].forEach(function (pv) {
      y = py(pv);
      s += '<text x="' + (L + iw + 8) + '" y="' + (y + 4) + '" class="clim-t clim-prec">' + pv + '</text>';
    });
    for (m = 0; m < 12; m++) {
      s += '<text x="' + (L + m * mw + mw / 2) + '" y="' + (H - 12) + '" text-anchor="middle" class="clim-t">' + MONTHS[m] + '</text>';
    }
    s += '<text x="' + (L - 8) + '" y="' + (T - 2) + '" text-anchor="end" class="clim-t">°C</text>';
    s += '<text x="' + (L + iw + 8) + '" y="' + (T - 2) + '" class="clim-t clim-prec">мм</text>';
    s += '</svg>';
    return s;
  }

  function feedbackHtml(st, kind) {
    var t = st.type;
    var extra = '';
    if (kind === 'hemi') {
      var peakMonth = st.temps.indexOf(Math.max.apply(null, st.temps));
      extra = 'Максимум температуры ' + (peakMonth === 6 || peakMonth === 7 ? 'летом (' : peakMonth === 0 || peakMonth === 11 ? 'зимой (' : '(') +
        MONTH_NAMES[peakMonth] + ') → <b>' + (st.hemi === 'N' ? 'северное' : 'южное') + '</b> полушарие.';
    } else if (kind === 'type') {
      extra = 'Признаки: ' + t.signs.slice(0, 3).join('; ') + '.';
    } else if (kind === 'amp') {
      extra = 'Самый тёплый месяц +' + Math.max.apply(null, st.temps) + '°, самый холодный ' +
        Math.min.apply(null, st.temps) + '° → амплитуда ' + st.amp + '°C.';
    } else {
      extra = 'Складываем 12 столбиков: ' + st.annual + ' мм/год.';
    }
    return '<b>' + t.name + '</b> (' + t.zone + ') · станция ' + st.station + ' (' + st.coords + ')' +
      '<br>' + extra + '<br><span class="muted">' + t.desc + '</span>';
  }

  /* Типы, у которых пик температуры различим (для вопроса о полушарии) */
  function hemiCapableIds() {
    return window.CLIMATE_TYPES.filter(function (t) { return t.amp[0] >= 8; }).map(function (t) { return t.id; });
  }

  /* ---------- Тренировка ---------- */
  function runQuiz(container, kind, typeId, done, review, onAnswer) {
    if (kind === 'hemi' && window.CLIMATE_BY_ID[typeId].amp[0] < 8) {
      typeId = pick(hemiCapableIds());
    }
    var st = genStation(typeId);
    var qid = kind + '|' + typeId;
    var t = st.type;

    var ask = {
      hemi: 'В каком полушарии находится станция?',
      type: 'Определи тип климата.',
      amp: 'Годовая амплитуда температур (разница самого тёплого и холодного месяца), °C — допуск ±2.',
      prec: 'Годовое количество осадков, мм — допуск ±10%.'
    }[kind];

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Климатограммы · ' + KIND[kind] +
      (review ? ' · повтор' : '') + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', ask));
    card.appendChild(Quiz.h('div', 'clim-holder', diagram(st.temps, st.prec)));

    function answered(ok, title) {
      Quiz.feedback(container, ok, title, feedbackHtml(st, kind));
      if (review) { onAnswer(ok); return; }
      App.registerAnswer('climate', qid, ok, 'Климат', KIND[kind], kind === 'amp' || kind === 'prec' ? 12 : 10);
      Quiz.nextBtn(container, 'Следующая диаграмма', function () { done(); });
    }

    if (kind === 'hemi' || kind === 'type') {
      var options, correct;
      if (kind === 'hemi') {
        correct = st.hemi === 'N' ? 'Северное' : 'Южное';
        options = shuffle(['Северное', 'Южное']);
      } else {
        var others = shuffle(window.CLIMATE_TYPES.filter(function (o) { return o.id !== t.id; })).slice(0, 3);
        correct = t.name;
        options = shuffle(others.map(function (o) { return o.name; }).concat([t.name]));
      }
      var wrap = Quiz.h('div', 'q-options');
      options.forEach(function (opt) {
        var b = Quiz.h('button', 'opt-btn', opt);
        b.type = 'button';
        b.setAttribute('data-val', opt);
        b.onclick = function () {
          var ok = opt === correct;
          b.className += ok ? ' chosen-right' : ' chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (btn) {
            btn.disabled = true;
            if (btn.getAttribute('data-val') === correct) btn.className += ' chosen-right';
          });
          answered(ok, correct);
        };
        wrap.appendChild(b);
      });
      card.appendChild(wrap);
    } else {
      var answer = kind === 'amp' ? st.amp : st.annual;
      var input = document.createElement('input');
      input.className = 'text-input';
      input.type = 'text';
      input.placeholder = kind === 'amp' ? 'Амплитуда, °C' : 'Осадки, мм';
      input.autocomplete = 'off';
      var row = Quiz.h('div', 'answer-row');
      row.appendChild(input);
      row.appendChild(Quiz.h('span', 'answer-unit', kind === 'amp' ? '°C' : 'мм/год'));
      card.appendChild(row);
      var check = Quiz.h('button', 'primary next-btn', 'Проверить');
      check.type = 'button';
      check.onclick = function () {
        var ok = kind === 'amp' ?
          closeEnough(parseNum(input.value), answer, 2) :
          closeEnough(parseNum(input.value), answer, 0, 10);
        input.disabled = true;
        answered(ok, kind === 'amp' ? answer + '°C' : answer + ' мм/год');
      };
      card.appendChild(check);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    }
    container.appendChild(card);
  }

  /* ---------- Разбор типов ---------- */
  function runLearn(container) {
    var intro = Quiz.h('div', 'q-card');
    intro.appendChild(Quiz.h('h2', '', 'Как читать климатограмму'));
    intro.appendChild(Quiz.h('ul', 'theory-list',
      '<li>Красная линия — температура по левой шкале (°C).</li>' +
      '<li>Синие столбики — осадки по правой шкале (мм), максимум шкалы 300 мм.</li>' +
      '<li>Пик температуры в июле → северное полушарие, в январе → южное.</li>' +
      '<li>Амплитуда = самый тёплый месяц минус самый холодный.</li>' +
      '<li>Годовые осадки = сумма всех 12 столбиков.</li>'));
    container.appendChild(intro);

    window.CLIMATE_TYPES.forEach(function (t) {
      var st = genStation(t.id, t.hemi.length === 1 ? t.hemi[0] : 'N');
      var card = Quiz.h('div', 'q-card');
      card.appendChild(Quiz.h('h3', '', t.name + ' · ' + t.zone));
      card.appendChild(Quiz.h('p', 'muted', t.desc));
      card.appendChild(Quiz.h('div', 'clim-holder', diagram(st.temps, st.prec)));
      card.appendChild(Quiz.h('p', '', 'Признаки: ' + t.signs.join('; ') + '.'));
      card.appendChild(Quiz.h('p', 'muted', 'Примеры станций: ' +
        t.stations.map(function (s) { return s[0] + ' (' + s[1] + ')'; }).join(', ') + '.'));
      container.appendChild(card);
    });
  }

  /* ---------- Общий вид ---------- */
  var mode = 'quiz';
  var filter = 'all';

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Климатограммы'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Чтение графиков «температура + осадки» — типовое задание олимпиад и ВПР. Диаграммы генерируются ' +
      'каждый раз заново по 8 типам климата: определяйте полушарие, тип, амплитуду и годовые осадки.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    [['quiz', 'Тренировка'], ['learn', 'Разбор типов']].forEach(function (f) {
      var b = Quiz.h('button', 'chip-btn' + (f[0] === mode ? ' active' : ''), f[1]);
      b.type = 'button';
      b.onclick = function () { mode = f[0]; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (mode === 'learn') {
      var learnHolder = Quiz.h('div');
      container.appendChild(learnHolder);
      runLearn(learnHolder);
      return;
    }

    var fmtRow = Quiz.h('div', 'q-options');
    [['all', 'Всё']].concat(Object.keys(KIND).map(function (k) { return [k, KIND[k]]; })).forEach(function (f) {
      var b = Quiz.h('button', 'chip-btn' + (f[0] === filter ? ' active' : ''), f[1]);
      b.type = 'button';
      b.onclick = function () { filter = f[0]; render(container); };
      fmtRow.appendChild(b);
    });
    container.appendChild(fmtRow);

    var holder = Quiz.h('div');
    container.appendChild(holder);

    function next() {
      Quiz.clear(holder);
      var kind = filter === 'all' ? pick(Object.keys(KIND)) : filter;
      var id = kind === 'hemi' ? pick(hemiCapableIds()) : pick(window.CLIMATE_TYPES).id;
      runQuiz(holder, kind, id, next, false, null);
    }
    next();
  }

  /* ---------- Повтор из колоды ошибок ---------- */
  function labelOf(qid) {
    var parts = (qid || '').split('|');
    if (parts.length !== 2) return qid;
    var t = window.CLIMATE_BY_ID[parts[1]];
    if (!t) return qid;
    return (KIND[parts[0]] || parts[0]) + ' · ' + t.name;
  }

  function renderReview(container, qid, finish) {
    var parts = (qid || '').split('|');
    if (!window.CLIMATE_BY_ID[parts[1]] || !KIND[parts[0]]) { App.removeMistake(qid); finish(true); return; }
    runQuiz(container, parts[0], parts[1], null, true, function (ok) { finish(ok); });
  }

  window.ClimatView = { render: render, renderReview: renderReview, labelOf: labelOf };
  window.ClimatGen = { genStation: genStation, diagram: diagram, closeEnough: closeEnough, parseNum: parseNum };
  App.registerView('climate', { render: render });
})();
