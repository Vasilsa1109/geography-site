/* Раздел «Физгео-Про»: кейсы письменного тура международной олимпиады.
   Кейс = легенда + данные (таблицы, профили, климатограммы) + 5 заданий с разбором.
   Итог кейса оценивается как на iGeO: золото/серебро/бронза/участник. */
(function () {
  'use strict';

  var caseId = null, taskIdx = 0, score = 0, mode = 'single', order = [], orderIdx = 0;

  function medalOf(score, total) {
    var pct = total ? score / total : 0;
    if (pct === 1) return { t: 'Золото письменного тура', e: '🥇', m: 'Абсолют. Так пишут топ-10 iGeO.' };
    if (pct >= 0.8) return { t: 'Серебро письменного тура', e: '🥈', m: 'Близко к идеалу: одна задача отделила от золота.' };
    if (pct >= 0.6) return { t: 'Бронза письменного тура', e: '🥉', m: 'Достойно уровня международки. Разборы доработают.' };
    return { t: 'Участник тура', e: '📝', m: 'Кейсы международного уровня не сдаются с первого захода — разборы уже в памяти.' };
  }

  /* ---------- Фигуры ---------- */

  function tableHtml(b) {
    var s = '<div class="pp-fig"><div class="pp-fig-title">' + b.title + '</div><table class="pp-table"><thead><tr>';
    b.head.forEach(function (h) { s += '<th>' + h + '</th>'; });
    s += '</tr></thead><tbody>';
    b.rows.forEach(function (r) {
      s += '<tr>';
      r.forEach(function (c, i) { s += (i === 0 ? '<td class="pp-first">' : '<td>') + c + '</td>'; });
      s += '</tr>';
    });
    return s + '</tbody></table></div>';
  }

  function noteHtml(b) {
    return '<div class="pp-fig pp-note"><b>Данные:</b> ' + b.text + '</div>';
  }

  function profileSvg(b) {
    var W = 680, H = 240, L = 18, R = 18, T = 16, B = 34;
    var iw = W - L - R, ih = H - T - B;
    var max = Math.max.apply(null, b.hs);
    var n = b.hs.length;
    var step = iw / (n - 1);
    var py = function (h) { return T + ih - (h / max) * ih; };
    var pts = b.hs.map(function (h, i) { return (L + i * step).toFixed(1) + ',' + py(h).toFixed(1); }).join(' ');
    var s = '<svg class="pp-svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    s += '<polygon points="' + L + ',' + (T + ih) + ' ' + pts + ' ' + (W - R) + ',' + (T + ih) + '" fill="#c8b48c" opacity="0.55" stroke="#8a7a56" stroke-width="2"/>';
    var labels = b.xs || [];
    labels.forEach(function (t, i) {
      if (!t) return;
      var x = L + i * step;
      var anchor = i === 0 ? 'start' : (i === n - 1 ? 'end' : 'middle');
      s += '<line x1="' + x.toFixed(1) + '" y1="' + (T + ih) + '" x2="' + x.toFixed(1) + '" y2="' + (T + ih + 5) + '" stroke="#8a7a56"/>';
      s += '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="' + anchor + '" class="pp-t">' + t + '</text>';
    });
    s += '<text x="' + (W - R) + '" y="' + (T + 4) + '" text-anchor="end" class="pp-t">макс. ' + Math.round(max) + ' м</text>';
    s += '</svg>';
    return '<div class="pp-fig"><div class="pp-fig-title">' + b.title + '</div>' + s + '</div>';
  }

  function climaSvg(b) {
    var W = 660, H = 250, L = 46, R = 54, T = 14, B = 30;
    var iw = W - L - R, ih = H - T - B;
    var temps = b.temps, prec = b.prec;
    var tMax = Math.ceil((Math.max.apply(null, temps) + 4) / 10) * 10;
    var tMin = Math.floor((Math.min.apply(null, temps) - 4) / 10) * 10;
    if (tMax - tMin < 20) tMax = tMin + 20;
    var P = Math.max(200, Math.ceil(Math.max.apply(null, prec) / 100) * 100);
    var ty = function (t) { return T + ih * (tMax - t) / (tMax - tMin); };
    var py = function (p) { return T + ih - Math.min(p, P) / P * ih; };
    var mw = iw / 12;
    var s = '<svg class="pp-svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img">';
    s += '<rect x="' + L + '" y="' + T + '" width="' + iw + '" height="' + ih + '" fill="none" stroke="#c8d2dc"/>';
    var m, x, y;
    for (m = 0; m < 12; m++) {
      x = L + m * mw + mw * 0.19;
      y = py(prec[m]);
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (mw * 0.62).toFixed(1) +
        '" height="' + Math.max(0, T + ih - y).toFixed(1) + '" fill="#4a90c2" opacity="0.55"/>';
    }
    s += '<polyline points="' + temps.map(function (t, i) {
      return (L + i * mw + mw / 2).toFixed(1) + ',' + ty(t).toFixed(1);
    }).join(' ') + '" fill="none" stroke="#d1495b" stroke-width="2.5"/>';
    var tv;
    for (tv = tMin; tv <= tMax; tv += 10) {
      y = ty(tv);
      s += '<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (L + iw) + '" y2="' + y.toFixed(1) + '" stroke="#e4e9ee"/>';
      s += '<text x="' + (L - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="pp-t">' + tv + '°</text>';
    }
    [0, P / 2, P].forEach(function (pv) {
      y = py(pv);
      s += '<text x="' + (L + iw + 8) + '" y="' + (y + 4).toFixed(1) + '" class="pp-t pp-c">' + Math.round(pv) + '</text>';
    });
    ['Я', 'Ф', 'М', 'А', 'М', 'И', 'И', 'А', 'С', 'О', 'Н', 'Д'].forEach(function (mo, i) {
      s += '<text x="' + (L + i * mw + mw / 2).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" class="pp-t">' + mo + '</text>';
    });
    s += '<text x="' + (L - 6) + '" y="' + (T - 2) + '" text-anchor="end" class="pp-t">°C</text>';
    s += '<text x="' + (L + iw + 8) + '" y="' + (T - 2) + '" class="pp-t pp-c">мм</text>';
    s += '</svg>';
    return '<div class="pp-fig"><div class="pp-fig-title">' + b.title + '</div>' + s + '</div>';
  }

  function blocksHtml(c) {
    return (c.blocks || []).map(function (b) {
      if (b.type === 'table') return tableHtml(b);
      if (b.type === 'note') return noteHtml(b);
      if (b.type === 'profile') return profileSvg(b);
      if (b.type === 'clima') return climaSvg(b);
      return '';
    }).join('');
  }

  /* ---------- Ход кейса ---------- */

  function renderTask(container) {
    var c = window.DB_PHYSPRO.filter(function (x) { return x.id === caseId; })[0];
    if (!c) return;
    var task = c.tasks[taskIdx];
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var bar = Quiz.h('div', 'hard-progress muted',
      'Задание ' + (taskIdx + 1) + ' из ' + c.tasks.length + ' · баллов в кейсе: ' + score);
    container.appendChild(bar);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">Физгео-Про · ' + c.region + ' · ' + c.topic + '</span>'));
    if (taskIdx === 0) {
      card.appendChild(Quiz.h('h2', '', c.title));
      card.appendChild(Quiz.h('p', 'q-ask', c.intro));
      card.appendChild(Quiz.h('div', 'pp-blocks', blocksHtml(c)));
      card.appendChild(Quiz.h('p', 'q-ask', '<b>Задание 1.</b> ' + task.q));
    } else {
      card.appendChild(Quiz.h('p', 'q-ask', '<b>Задание ' + (taskIdx + 1) + '.</b> ' + task.q));
    }

    var order = Quiz.shuffle(task.options.map(function (_, i) { return i; }));
    var done = false;
    var btns = [];
    order.forEach(function (optIdx) {
      var b = Quiz.h('button', 'opt-btn', task.options[optIdx]);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        var correct = optIdx === task.correct;
        btns.forEach(function (x) { x.disabled = true; });
        b.classList.add(correct ? 'chosen-right' : 'chosen-wrong');
        if (!correct) {
          btns.forEach(function (x) {
            if (x.dataset.opt === String(task.correct)) x.classList.add('chosen-right');
          });
        }
        if (correct) { score++; window.streakCorrect(); } else window.streakReset();
        App.registerAnswer('physpro', c.id + '#' + taskIdx, correct, c.region, c.topic, 15);
        Quiz.feedback(container, correct, 'Разбор задания ' + (taskIdx + 1), task.why);
        var last = taskIdx === c.tasks.length - 1;
        if (!last) {
          Quiz.nextBtn(container, 'Задание ' + (taskIdx + 2) + ' →', function () {
            taskIdx++;
            renderTask(container);
          });
        } else {
          Quiz.nextBtn(container, 'Итоги кейса →', function () { renderResult(container); });
        }
      });
      b.dataset.opt = String(optIdx);
      btns.push(b);
      card.appendChild(b);
    });

    container.appendChild(card);
  }

  function renderResult(container) {
    var c = window.DB_PHYSPRO.filter(function (x) { return x.id === caseId; })[0];
    Quiz.clear(container);
    var med = medalOf(score, c.tasks.length);
    var card = Quiz.h('div', 'q-card intro');
    card.appendChild(Quiz.h('h1', '', med.e + ' ' + med.t));
    card.appendChild(Quiz.h('p', 'muted', 'Кейс «' + c.title.replace(/^Кейс \d+\. /, '') + '»: верных заданий ' + score + ' из ' + c.tasks.length + '. ' + med.m));
    var hasNext = mode === 'all' && orderIdx < order.length - 1;
    if (hasNext) {
      Quiz.nextBtn(card, 'Следующий кейс →', function () {
        orderIdx++;
        startCase(order[orderIdx], container);
      });
    } else {
      Quiz.nextBtn(card, mode === 'all' ? 'Вернуться к списку' : 'Ещё раз', function () {
        render(container);
      }, 'primary');
      Quiz.nextBtn(card, 'Все кейсы подряд', function () { startAll(container); }, 'secondary');
    }
    var other = Quiz.h('button', 'secondary next-btn', 'Другой раздел');
    other.type = 'button';
    other.onclick = function () { App.show('profile'); };
    card.appendChild(other);
    container.appendChild(card);
  }

  function startCase(id, container) {
    Quiz.stopAllTimers();
    if (window.MapView) window.MapView.cleanupMaps();
    caseId = id;
    taskIdx = 0;
    score = 0;
    renderTask(container);
  }

  function startAll(container) {
    order = Quiz.shuffle(window.DB_PHYSPRO.map(function (c) { return c.id; }));
    orderIdx = 0;
    mode = 'all';
    startCase(order[0], container);
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    mode = 'single';
    caseId = null; taskIdx = 0; score = 0; order = []; orderIdx = 0;

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Физгео-Про'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Письменный тур международной олимпиады наизнанку: ' + window.DB_PHYSPRO.length +
      ' кейсов по 5 заданий. Профили рельефа, климатограммы, таблицы данных — ' +
      'читайте материал как следователь, отвечайте с расчётом. Итог кейса — как на iGeO: ' +
      'золото, серебро, бронза или «участник». Ошибки уходят в колоду повторения.'));
    container.appendChild(intro);

    var card = Quiz.h('div', 'q-card');
    var totalTasks = window.DB_PHYSPRO.reduce(function (a, c) { return a + c.tasks.length; }, 0);
    Quiz.nextBtn(card, 'Случайный кейс', function () {
      var c = Quiz.pick(window.DB_PHYSPRO);
      startCase(c.id, container);
    });
    var all = Quiz.h('button', 'secondary next-btn', 'Все кейсы подряд (' + totalTasks + ' заданий)');
    all.type = 'button';
    all.onclick = function () { startAll(container); };
    card.appendChild(all);
    container.appendChild(card);

    window.DB_PHYSPRO.forEach(function (c) {
      var b = Quiz.h('button', 'opt-btn pp-case-btn',
        '<b>' + c.title + '</b><span class="muted">' + c.region + ' · ' + c.topic + ' · ' + c.tasks.length + ' заданий</span>');
      b.type = 'button';
      b.onclick = function () { startCase(c.id, container); };
      container.appendChild(b);
    });
  }

  window.PhysproView = { render: render };
  if (window.App && window.App.registerView) App.registerView('physpro', { render: render });
})();
