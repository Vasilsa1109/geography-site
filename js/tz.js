/* Модуль «Часовые пояса»: генератор задач.
   Режим 1: «Когда в городе A столько-то, сколько в городе B?»
   Режим 2: «Какой город находится в поясе UTC+X?» */
(function () {
  'use strict';

  var TAB = { time: 'Сколько времени?', zone: 'Часовые пояса' };
  var mode = 'time';
  var stats = { answered: 0, right: 0 };

  function DB() { return window.TZ_DB || []; }
  function byN(o) { return o.n; }

  function norm(mins) { return ((mins % 1440) + 1440) % 1440; }
  function fmt(mins) {
    var m = norm(mins);
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function offStr(off) {
    var sign = off >= 0 ? '+' : '−';
    var a = Math.abs(off);
    var hh = Math.floor(a);
    var mm = Math.round((a - hh) * 60);
    return 'UTC' + sign + hh + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '');
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Часовые пояса'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Задачи, которые на олимпиадах любят давать «на подумать»: когда в Минске 12:00 — сколько в Токио? ' +
      'Земля поделена на 24 пояса по 15° долготы; движение на восток — время прибавляем, на запад — отнимаем. ' +
      'Здесь везде стандартное (не летнее) время. ' + DB().length + ' городов, задачи генерируются — не повторяются.'));
    if (stats.answered) {
      intro.appendChild(Quiz.h('p', 'muted', 'В этой сессии: ' + stats.right + ' из ' + stats.answered + ' правильных.'));
    }
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(TAB).forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), TAB[m]);
      b.type = 'button';
      b.onclick = function () { mode = m; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (mode === 'time') runTime(container);
    else runZone(container);
  }

  function finish(container, right, title, explain) {
    stats.answered += 1;
    if (right) stats.right += 1;
    Quiz[right ? 'ok' : 'fail']();
    Quiz.feedback(container, right, title, explain);
    Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
  }

  function runTime(container) {
    var db = DB();
    if (db.length < 4) return;
    var a = Quiz.pick(db);
    var b = Quiz.pick(db);
    if (a.n === b.n) { runTime(container); return; }
    var baseMin = Math.floor(Math.random() * 24) * 60 + (Math.random() < 0.5 ? 0 : 30);
    var delta = Math.round((b.off - a.off) * 60);
    var ansMin = norm(baseMin + delta);
    var ans = fmt(ansMin);

    var opts = [ans];
    var shifts = Quiz.shuffle([60, -60, 120, -120, 180, -180, 240, -240, 300, 150, -150, 30, -30]);
    var i = 0;
    while (opts.length < 4 && i < shifts.length) {
      var cand = fmt(ansMin + shifts[i]);
      if (opts.indexOf(cand) === -1) opts.push(cand);
      i++;
    }
    opts = Quiz.shuffle(opts);

    var qid = 'tz|time|' + a.n + '|' + b.n;
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Часовые пояса · задача</span>'));
    card.appendChild(Quiz.h('p', 'q-ask',
      'Когда в <b>' + a.n + '</b> ' + fmt(baseMin) + ', сколько времени в <b>' + b.n + '</b>?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    opts.forEach(function (opt) {
      var btn = Quiz.h('button', 'opt-btn', opt);
      btn.type = 'button';
      btn.onclick = function () {
        var right = opt === ans;
        btn.className = right ? 'opt-btn chosen-right' : 'opt-btn chosen-wrong';
        if (!right) {
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === ans) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        App.registerAnswer('tz', qid, right, 'Часовые пояса', 'Сколько времени?', 10);
        finish(container, right, b.n + ' — ' + ans,
          '<b>' + b.n + '</b> — ' + offStr(b.off) + ', <b>' + a.n + '</b> — ' + offStr(a.off) +
          '. Разница ' + (delta >= 0 ? '+' : '−') + Math.abs(delta / 60).toString().replace('.5', ':30') + ' ч. Правильный ответ: ' + ans + '.');
      };
      wrap.appendChild(btn);
    });
  }

  function runZone(container) {
    var db = DB();
    if (db.length < 4) return;
    var target = Quiz.pickFresh('tz-zone', db, byN);
    var others = db.filter(function (o) { return o.n !== target.n && o.off !== target.off; });
    var picked = [];
    var guard = 0;
    while (picked.length < 3 && guard++ < 100) {
      var cand = Quiz.pick(others);
      if (cand && picked.indexOf(cand) === -1) picked.push(cand);
    }
    var opts = Quiz.shuffle(picked.concat([target]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Часовые пояса · в какой зоне?</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Какой из городов находится в поясе <b>' + offStr(target.off) + '</b>?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    opts.forEach(function (o) {
      var btn = Quiz.h('button', 'opt-btn', o.n);
      btn.type = 'button';
      btn.onclick = function () {
        var right = o.n === target.n;
        btn.className = right ? 'opt-btn chosen-right' : 'opt-btn chosen-wrong';
        if (!right) {
          Array.prototype.forEach.call(wrap.children, function (x) {
            if (x.innerHTML === target.n) x.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (x) { x.disabled = true; });
        App.registerAnswer('tz', 'tz|zone|' + target.n, right, 'Часовые пояса', 'Часовые пояса', 10);
        var list = opts.map(function (c) { return c.n + ' — ' + offStr(c.off); }).join('; ');
        finish(container, right, target.n + ' — ' + offStr(target.off), 'Для памяти: ' + list + '.');
      };
      wrap.appendChild(btn);
    });
  }

  App.registerView('tz', { render: render });
})();
