/* Профиль: статистика и тепловая карта знаний (матрица слабых мест). */
(function () {
  'use strict';

  var MODULES = [
    ['blitz', 'Блиц'],
    ['map', 'Карта'],
    ['tectonic', 'Тектоника'],
    ['detective', 'Детектив'],
    ['twins', 'Близнецы']
  ];

  function color(pct) {
    if (pct >= 85) return '#7e9c6b';
    if (pct >= 65) return '#a8b06a';
    if (pct >= 45) return '#c0a35e';
    if (pct >= 25) return '#c0845e';
    return '#c05b5b';
  }

  function render(container) {
    Quiz.clear(container);
    var s = App.state;

    var stats = Quiz.h('div', 'q-card');
    stats.appendChild(Quiz.h('h1', '', '📈 Профиль: тепловая карта знаний'));
    var row = Quiz.h('div', 'stat-row');
    [
      ['⭐ Опыт', s.xp + ' (уровень ' + App.level() + ')'],
      ['✔ Ответов', s.answered + ' из них верных ' + s.correct],
      ['🎯 Точность', (s.answered ? Math.round(100 * s.correct / s.answered) : 0) + '%'],
      ['🔥 Лучший стрик', s.bestStreak],
      ['📌 В колоде ошибок', s.mistakes.length]
    ].forEach(function (x) {
      var c = Quiz.h('div', 'stat-box');
      c.innerHTML = '<div class="stat-label">' + x[0] + '</div><div class="stat-value">' + x[1] + '</div>';
      row.appendChild(c);
    });
    stats.appendChild(row);
    container.appendChild(stats);

    /* Матрица: регионы × модули */
    var mh = s.mhistory || {};
    var regions = [];
    Object.keys(mh).forEach(function (k) {
      var r = k.split('|')[1];
      if (regions.indexOf(r) < 0) regions.push(r);
    });
    regions.sort();

    var heat = Quiz.h('div', 'q-card');
    heat.appendChild(Quiz.h('h2', '', 'Матрица слабых мест'));
    heat.appendChild(Quiz.h('p', 'muted', 'Красное — срочно повторить, зелёное — уверенная зона. Наведите курсор для деталей.'));
    if (!regions.length) {
      heat.appendChild(Quiz.h('p', 'muted', 'Данных пока нет: пройдите модули, и здесь появится тепловая карта.'));
    } else {
      var t = Quiz.h('table', 'heat-table');
      var head = document.createElement('tr');
      head.innerHTML = '<th>Регион / раздел</th>' + MODULES.map(function (m) { return '<th>' + m[1] + '</th>'; }).join('');
      t.appendChild(head);
      regions.forEach(function (r) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + r + '</td>';
        MODULES.forEach(function (m) {
          var k = m[0] + '|' + r;
          var cell = mh[k];
          if (!cell) { tr.innerHTML += '<td class="heat-cell empty">·</td>'; return; }
          var pct = Math.round(100 * cell.ok / cell.total);
          tr.innerHTML += '<td class="heat-cell" style="background:' + color(pct) +
            '" title="' + r + ' · ' + m[1] + ': ' + cell.ok + ' из ' + cell.total + ' (' + pct + '%)">' + pct + '%</td>';
        });
        t.appendChild(tr);
      });
      heat.appendChild(t);
    }
    container.appendChild(heat);

    /* Список тем по точности */
    var h = s.history || {};
    var keys = Object.keys(h);
    if (keys.length) {
      var weak = Quiz.h('div', 'q-card');
      weak.appendChild(Quiz.h('h2', '', 'Темы по точности'));
      keys.sort(function (a, b) {
        return (h[a].ok / h[a].total) - (h[b].ok / h[b].total);
      }).forEach(function (k) {
        var cell = h[k];
        var pct = Math.round(100 * cell.ok / cell.total);
        var line = Quiz.h('div', 'weak-row');
        line.innerHTML = '<span class="swatch" style="background:' + color(pct) + '"></span>' +
          '<span class="weak-name">' + k.replace('|', ' · ') + '</span>' +
          '<span class="muted">' + cell.ok + '/' + cell.total + ' · ' + pct + '%</span>';
        weak.appendChild(line);
      });
      container.appendChild(weak);
    }

    var danger = Quiz.h('div', 'q-card');
    var reset = Quiz.h('button', 'danger-btn', 'Сбросить весь прогресс');
    reset.onclick = function () {
      if (confirm('Сбросить опыт, колоду ошибок и всю статистику?')) {
        App.resetAll(); render(container);
      }
    };
    danger.appendChild(reset);
    container.appendChild(danger);
  }

  App.registerView('profile', { render: render });
})();
