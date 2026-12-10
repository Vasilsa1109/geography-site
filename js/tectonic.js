/* Модуль «Тектонический конструктор»: полигоны эпох складчатости. */
(function () {
  'use strict';

  var DB = function () { return window.DB_TECTONIC; };
  var EP = function () { return window.DB_EPOCHS; };
  var maps = [];
  var tectonicMap = null;

  function cleanup() {
    maps.forEach(function (m) { try { m.remove(); } catch (e) {} });
    maps = []; tectonicMap = null;
  }

  function baseLayer(m) {
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
      maxZoom: 10, attribution: '© OpenStreetMap contributors, © CARTO'
    }).addTo(m);
  }

  function fit(m) {
    m.setView([25, 15], 2);
    setTimeout(function () { m.invalidateSize(); }, 50);
  }

  /* ---------- Режим «Раскраска»: определить эпоху подсвеченной структуры ---------- */
  function renderPaint(container, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container); cleanup();
    var includePlatforms = opts.includePlatforms !== undefined ? opts.includePlatforms : true;
    var pool = DB().filter(function (p) { return includePlatforms || p.epoch !== 'platform'; });
    var poly = opts.polyId ? pool.filter(function (p) { return p.id === opts.polyId; })[0] : null;
    if (!poly) poly = Quiz.pick(pool);

    var wrap = Quiz.h('div', 'q-card');
    wrap.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Тектонический конструктор · раскраска</span>'));
    wrap.appendChild(Quiz.h('div', 'q-ask', 'Какая складчатость (или платформа) у структуры: <b>' + poly.name + '</b>?'));
    var mapEl = Quiz.h('div', 'q-map q-map-tall');
    wrap.appendChild(mapEl);
    var palette = Quiz.h('div', 'palette');
    wrap.appendChild(palette);
    container.appendChild(wrap);

    var m = L.map(mapEl, { center: [25, 15], zoom: 2, attributionControl: true });
    baseLayer(m); maps.push(m); tectonicMap = m;
    fit(m);

    var showAll = opts.showAll !== false;
    if (showAll) {
      DB().forEach(function (p) {
        var c = EP()[p.epoch].color;
        L.polygon(p.ring, { color: c, weight: 1, opacity: 0.35, fillOpacity: 0.10, interactive: false }).addTo(m);
      });
    }
    var target = L.polygon(poly.ring, { color: '#e4572e', weight: 3, fillOpacity: 0.45, className: 'pulse-poly' }).addTo(m);
    m.fitBounds(target.getBounds().pad(0.3));

    Object.keys(EP()).forEach(function (k) {
      var e = EP()[k];
      var b = Quiz.h('button', 'palette-btn');
      b.innerHTML = '<span class="swatch" style="background:' + e.color + '"></span>' + e.label;
      b.onclick = function () {
        palette.querySelectorAll('.palette-btn').forEach(function (x) { x.disabled = true; });
        var correct = k === poly.epoch;
        target.setStyle({ color: correct ? '#4f7942' : '#c0392b', fillOpacity: 0.5 });
        if (!opts.review) {
          Quiz[correct ? 'ok' : 'fail']();
          App.registerAnswer('tectonic', poly.id, correct, 'Тектоника', EP()[poly.epoch].label,
            correct ? Quiz.bonus(12) : 0);
        }
        Quiz.feedback(wrap, correct, poly.name + ' — ' + EP()[poly.epoch].label,
          '<p>' + EP()[poly.epoch].note + '</p><p><b>Типичные полезные ископаемые:</b> ' + poly.minerals + '</p>');
        Quiz.nextBtn(wrap, opts.review ? 'Готово' : 'Следующая структура →', function () { onDone(correct); });
      };
      palette.appendChild(b);
    });
  }

  /* ---------- Режим «Фильтр»: найти все структуры одной эпохи ---------- */
  function renderFilter(container, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container); cleanup();
    var target = opts.target || Quiz.pick(Object.keys(EP()));
    var e = EP()[target];

    var wrap = Quiz.h('div', 'q-card');
    wrap.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Тектонический конструктор · фильтр</span>'));
    var found = { n: 0, wrong: 0, total: DB().filter(function (p) { return p.epoch === target; }).length };
    var ask = Quiz.h('div', 'q-ask',
      'Отметьте все области: <b style="color:' + e.color + '">' + e.label + '</b> (' + found.total + ' шт.)');
    wrap.appendChild(ask);
    var counter = Quiz.h('div', 'q-hint', 'Найдено 0 из ' + found.total + ' · ошибок: 0');
    wrap.appendChild(counter);
    var mapEl = Quiz.h('div', 'q-map q-map-tall');
    wrap.appendChild(mapEl);
    var doneBtn = Quiz.h('button', 'primary', 'Завершить и проверить');
    doneBtn.classList.add('secondary');
    wrap.appendChild(doneBtn);
    container.appendChild(wrap);

    var m = L.map(mapEl, { center: [25, 15], zoom: 2 });
    baseLayer(m); maps.push(m); tectonicMap = m;
    fit(m);

    var solvedIds = {};
    DB().forEach(function (p) {
      var layer = L.polygon(p.ring, { color: '#9aa7b0', weight: 1.5, fillOpacity: 0.25 }).addTo(m);
      layer.on('click', function () {
        if (solvedIds[p.id]) return;
        if (p.epoch === target) {
          solvedIds[p.id] = true;
          found.n++;
          layer.setStyle({ color: '#4f7942', fillColor: '#4f7942', fillOpacity: 0.55 });
          counter.innerHTML = 'Найдено ' + found.n + ' из ' + found.total + ' · ошибок: ' + found.wrong;
          if (found.n === found.total) finish();
        } else {
          found.wrong++;
          layer.setStyle({ color: '#c0392b', fillColor: '#c0392b', fillOpacity: 0.35 });
          counter.innerHTML = 'Найдено ' + found.n + ' из ' + found.total + ' · ошибок: ' + found.wrong;
        }
      });
    });

    function finish() {
      doneBtn.disabled = false;
    }
    doneBtn.onclick = function () {
      if (doneBtn.disabled) return;
      var correct = found.n === found.total && found.wrong === 0;
      var body = '<p>' + e.note + '</p><p>Найдено областей: ' + found.n + ' из ' + found.total +
        ', ошибочных кликов: ' + found.wrong + '.</p>' +
        '<p>Этому классу структур соответствуют: ' +
        DB().filter(function (p) { return p.epoch === target; }).map(function (p) { return p.name; }).join(', ') + '.</p>';
      if (correct) { window.streakCorrect(); } else { window.streakReset(); }
      App.registerAnswer('tectonic', 'filter-' + target, correct, 'Тектоника', e.label, correct ? 15 : 0);
      Quiz.feedback(wrap, correct, e.label, body);
      Quiz.nextBtn(wrap, 'В меню модуля →', function () { onDone(correct); });
    };
    doneBtn.disabled = true;
  }

  function render(container) {
    Quiz.clear(container); cleanup();
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '⛰ Тектонический конструктор'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Свяжите рельеф, возраст горных систем и полезные ископаемые: ' + DB().length +
      ' структур — от байкалид до альпийских хребтов и древних платформ.'));
    var legend = Quiz.h('div', 'legend');
    Object.keys(EP()).forEach(function (k) {
      var e = EP()[k];
      var item = Quiz.h('div', 'legend-item');
      item.innerHTML = '<span class="swatch" style="background:' + e.color + '"></span>' + e.label;
      item.title = e.note;
      legend.appendChild(item);
    });
    intro.appendChild(legend);
    Quiz.nextBtn(intro, '▶ Раскраска: определить эпоху структуры', function () {
      renderPaint(container, function () { render(container); });
    });
    Quiz.nextBtn(intro, '▶ Фильтр: найти все области одной эпохи', function () {
      renderFilter(container, function () { render(container); });
    }).classList.add('secondary');
    container.appendChild(intro);
  }

  window.TectonicView = { render: render, renderPaint: renderPaint, cleanup: cleanup };
  App.registerView('tectonic', { render: render });
})();
