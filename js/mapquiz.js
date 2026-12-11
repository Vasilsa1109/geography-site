/* Модуль «Слепая карта»: Leaflet + OSM/Carto. */
(function () {
  'use strict';

  var DB = function () { return window.DB_MAP; };
  var TYPES = ['Все', 'Проливы', 'Течения', 'Пустыни', 'Горы', 'Реки', 'Озёра', 'Месторождения', 'Моря и заливы', 'Острова', 'Мысы', 'Полуострова', 'Каналы'];
  var currentType = 'Все';
  var maps = [];

  function newMap(el, style) {
    var layers = {
      classic: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18, attribution: '© OpenStreetMap contributors'
      }),
      blind: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18, maxNativeZoom: 16, attribution: '© Esri, © OpenStreetMap contributors'
      })
    };
    var m = L.map(el, { center: [22, 10], zoom: 2, worldCopyJump: true, zoomControl: true, attributionControl: true });
    (layers[style === 'classic' ? 'classic' : 'blind']).addTo(m);
    if (style === 'hardcore') {
      el.classList.add('map-hardcore');
      drawGraticule(m);
    }
    maps.push(m);
    return m;
  }

  function drawGraticule(m) {
    function paint() {
      m.eachLayer(function (l) { if (l._grat) m.removeLayer(l); });
      var b = m.getBounds();
      var step = 15;
      var latStart = Math.ceil(b.getSouth() / step) * step;
      var latEnd = Math.floor(b.getNorth() / step) * step;
      var lonStart = Math.ceil(b.getWest() / step) * step;
      var lonEnd = Math.floor(b.getEast() / step) * step;
      var style = { color: '#7a92a8', weight: 0.7, opacity: 0.5, noClip: true };
      for (var lat = latStart; lat <= latEnd; lat += step) {
        var l1 = L.polyline([[lat, b.getWest()], [lat, b.getEast()]], style);
        l1._grat = true; l1.addTo(m);
      }
      for (var lon = lonStart; lon <= lonEnd; lon += step) {
        var l2 = L.polyline([[b.getSouth(), lon], [b.getNorth(), lon]], style);
        l2._grat = true; l2.addTo(m);
      }
    }
    m.on('moveend', paint);
    setTimeout(paint, 100);
  }

  function cleanupMaps() {
    maps.forEach(function (m) { try { m.remove(); } catch (e) {} });
    maps = [];
  }

  /* Регистрация карты из других модулей (детектив), чтобы закрывать её при смене экрана. */
  function track(m) { maps.push(m); }

  function nearestKnown(lat, lon, excludeId) {
    var best = null, bestD = Infinity;
    DB().forEach(function (o) {
      if (o.id === excludeId) return;
      var d = L.latLng(lat, lon).distanceTo(L.latLng(o.lat, o.lon)) / 1000;
      if (d < bestD) { bestD = d; best = o; }
    });
    return { obj: best, dist: Math.round(bestD) };
  }

  function tolerance(item) {
    var t = item.tol;
    if (App.diff() === 'hard') t = Math.round(t * 0.7);
    return t;
  }

  /* Один вопрос карты. onDone(correct, info) */
  function renderQuestion(container, item, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container);
    cleanupMaps();

    var hard = opts.hard !== undefined ? opts.hard : (App.diff() === 'hard');
    var style = opts.style || (function () {
      var r = document.querySelector('input[name=mapstyle]:checked');
      return r ? r.value : null;
    })() || (hard ? 'hardcore' : 'blind');

    var wrap = Quiz.h('div', 'q-card');
    wrap.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">Слепая карта · ' + item.type + '</span>'));
    var ask = Quiz.h('div', 'q-ask', 'Укажите на карте: <b>' + item.name + '</b>');
    wrap.appendChild(ask);
    if (!hard) wrap.appendChild(Quiz.h('div', 'q-hint', 'Подсказка: ' + item.hint));
    else wrap.appendChild(Quiz.h('div', 'q-hint', 'Олимпиадный режим: без подсказки, радиус ответа уменьшен.'));

    var mapEl = Quiz.h('div', 'q-map');
    wrap.appendChild(mapEl);
    var status = Quiz.h('div', 'q-hint muted', 'Кликните по карте в место объекта.');
    wrap.appendChild(status);
    container.appendChild(wrap);

    var map = newMap(mapEl, style === 'zoom' ? 'blind' : style);
    setTimeout(function () { map.invalidateSize(); }, 50);
    var zoomSteps = 0;
    if (style === 'zoom') {
      map.setView([item.lat, item.lon], 10);
      var zoomInfo = Quiz.h('div', 'q-hint',
        'Определите объект по фрагменту местности. Отдаление даёт контекст, но снижает баллы: ' +
        '<b class="zoom-pts">16</b> → минимум 6.');
      var zbtn = Quiz.h('button', 'secondary zoom-btn', '🔍 Отдалить');
      var zoomRow = Quiz.h('div', 'zoom-row');
      zoomRow.appendChild(zbtn);
      zoomRow.appendChild(zoomInfo);
      wrap.insertBefore(zoomRow, status);
      zbtn.onclick = function () {
        if (answered) return;
        zoomSteps++;
        var z = Math.max(2, map.getZoom() - 2);
        map.setZoom(z);
        zoomInfo.querySelector('.zoom-pts').textContent = Math.max(6, 16 - 4 * zoomSteps);
        if (z <= 2) zbtn.disabled = true;
      };
    } else {
      map.fitWorld();
    }

    var answered = false;
    map.on('click', function (e) {
      if (answered) return;
      answered = true;
      var distKm = Math.round(L.latLng(e.latlng.lat, e.latlng.lng).distanceTo(L.latLng(item.lat, item.lon)) / 1000);
      var tol = tolerance(item);
      var correct = distKm <= tol;

      L.marker([item.lat, item.lon], {
        icon: L.divIcon({ className: 'ans-marker', html: '🎯', iconSize: [28, 28], iconAnchor: [14, 14] })
      }).addTo(map);
      L.polyline([[e.latlng.lat, e.latlng.lng], [item.lat, item.lon]],
        { color: '#c07d6e', dashArray: '6 6', weight: 2 }).addTo(map);
      L.circle([item.lat, item.lon], { radius: tol * 1000, color: '#7e9c6b', fillOpacity: 0.08, weight: 1 }).addTo(map);
      L.circleMarker([e.latlng.lat, e.latlng.lng],
        { radius: 6, color: correct ? '#7e9c6b' : '#c07d6e', fillOpacity: 0.9 }).addTo(map);

      var near = nearestKnown(e.latlng.lat, e.latlng.lng, item.id);
      var info = 'Расстояние промаха: <b>' + distKm.toLocaleString('ru-RU') + ' км</b> (допуск ' + tol + ' км).';
      if (!correct && near.obj) {
        info += '<br>Вы кликнули ближе всего к: <b>' + near.obj.name + '</b> (' + near.dist.toLocaleString('ru-RU') + ' км).';
      }

      if (!opts.review) {
        Quiz[correct ? 'ok' : 'fail']();
        var pts = 0;
        if (correct) {
          pts = style === 'zoom'
            ? Math.max(6, 16 - 4 * zoomSteps)
            : (distKm < tol / 3 ? 14 : 10);
        }
        App.registerAnswer('map', item.id, correct, item.type, 'Номенклатура', Quiz.bonus(pts));
      }
      Quiz.feedback(wrap, correct, item.name,
        '<p>' + item.hint + '</p><p>' + info + '</p>' +
        (style === 'zoom' && zoomSteps ? '<p>Отдалений использовано: ' + zoomSteps + '.</p>' : ''));
      Quiz.nextBtn(wrap, opts.review ? 'Дальше →' : 'Следующий вопрос →', function () { onDone(correct, distKm); });
      map.fitBounds(L.latLngBounds([[e.latlng.lat, e.latlng.lng], [item.lat, item.lon]]).pad(0.4));
    });
  }

  function startRound(container, n, type) {
    var pool = DB().filter(function (o) { return type === 'Все' || o.type === type; });
    if (pool.length < n) n = pool.length;
    var qs = Quiz.pickN(pool, n);
    var idx = 0, correct = 0, results = [];
    (function step() {
      if (idx >= qs.length) {
        Quiz.clear(container); cleanupMaps();
        var c = Quiz.h('div', 'q-card');
        c.appendChild(Quiz.h('h2', '', 'Раунд завершён'));
        c.appendChild(Quiz.h('p', 'score-big', correct + ' / ' + qs.length));
        Quiz.nextBtn(c, 'Ещё раунд', function () { startRound(container, n, type); });
        Quiz.nextBtn(c, 'В меню', function () { render(container); }).classList.add('secondary');
        container.appendChild(c);
        return;
      }
      renderQuestion(container, qs[idx], function (ok) {
        results.push({ q: qs[idx], ok: ok });
        if (ok) correct++;
        idx++;
        step();
      });
    })();
  }

  function render(container) {
    Quiz.clear(container); cleanupMaps();
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '🗺 Слепая карта'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Найдите объект на реальной карте мира без подписей. Система покажет расстояние промаха и объект, ' +
      'на который вы кликнули по ошибке. В базе: ' + DB().length + ' объектов.'));
    var styles = Quiz.h('div', 'chip-row');
    [
      ['classic', 'Классика (с подписями)'],
      ['blind', 'Слепая (без подписей)'],
      ['hardcore', 'Хардкор (сетка координат)'],
      ['zoom', 'Слепой зум (фрагмент)']
    ].forEach(function (s) {
      var l = document.createElement('label');
      l.className = 'chip';
      l.innerHTML = '<input type="radio" name="mapstyle" value="' + s[0] + '"' +
        (s[0] === 'blind' ? ' checked' : '') + '> ' + s[1];
      styles.appendChild(l);
    });
    intro.appendChild(styles);

    var types = Quiz.h('div', 'chip-row');
    TYPES.forEach(function (t) {
      var b = Quiz.h('button', 'chip-btn' + (t === currentType ? ' active' : ''), t);
      b.onclick = function () { currentType = t; render(container); };
      types.appendChild(b);
    });
    intro.appendChild(types);
    Quiz.nextBtn(intro, '▶ Начать раунд (10 объектов)', function () { startRound(container, 10, currentType); });
    Quiz.nextBtn(intro, '▶ Марафон (все ' + (currentType === 'Все' ? DB().length : 'категории') + ')',
      function () { startRound(container, DB().length, currentType); }).classList.add('secondary');
    container.appendChild(intro);
  }

  window.MapView = { render: render, renderQuestion: renderQuestion, cleanupMaps: cleanupMaps, track: track };
  App.registerView('map', { render: render });
})();
