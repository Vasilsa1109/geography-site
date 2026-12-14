/* Модуль «Метка»: отметь на карте столицы и крупнейшие города мира.
   Кликни ближе чем за tol километров — работа с настоящей картой (Leaflet). */
(function () {
  'use strict';

  var TYPES = ['Все', 'Столицы', 'Крупные города'];
  var currentType = 'Все';

  function DB() {
    return (window.MARK_DB || []).filter(function (o) {
      return currentType === 'Все' || o.type === currentType;
    });
  }

  function cleanup() {
    if (window.MapView && window.MapView.cleanupMaps) window.MapView.cleanupMaps();
  }

  function newMap(el) {
    var m = L.map(el, { center: [24, 12], zoom: 2, worldCopyJump: true, zoomControl: true, attributionControl: true });
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18, attribution: '© Esri, © OpenStreetMap contributors' }).addTo(m);
    if (window.MapView && window.MapView.track) window.MapView.track(m);
    return m;
  }

  function render(container) {
    Quiz.clear(container);
    cleanup();
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Метка'));
    intro.appendChild(Quiz.h('h1', '', '')); 
    intro.removeChild(intro.lastChild);
    intro.appendChild(Quiz.h('p', 'muted',
      'Отмечай на слепой карте столицы и мегаполисы: кликни по месту, где стоит город. ' +
      'Показывает расстояние промаха и радиус попадания. В базе: ' + (window.MARK_DB || []).length + ' городов.'));
    container.appendChild(intro);

    var types = Quiz.h('div', 'q-options');
    TYPES.forEach(function (t) {
      var b = Quiz.h('button', 'chip-btn' + (t === currentType ? ' active' : ''), t);
      b.type = 'button';
      b.onclick = function () { currentType = t; render(container); };
      types.appendChild(b);
    });
    container.appendChild(types);

    Quiz.nextBtn(intro, '▶ Начать раунд (8 городов)', function () { startRound(container, 8); });
    Quiz.nextBtn(intro, '▶ Марафон (все города)', function () { startRound(container, DB().length); }).classList.add('secondary');
  }

  function startRound(container, n) {
    var pool = DB();
    if (pool.length < n) n = pool.length;
    var qs = Quiz.pickN(pool, n);
    var idx = 0, correct = 0;
    (function step() {
      if (idx >= qs.length) {
        Quiz.clear(container);
        cleanup();
        var c = Quiz.h('div', 'q-card');
        c.appendChild(Quiz.h('h2', '', 'Раунд завершён'));
        c.appendChild(Quiz.h('p', 'score-big', correct + ' / ' + qs.length));
        Quiz.nextBtn(c, 'Ещё раунд', function () { startRound(container, n); });
        Quiz.nextBtn(c, 'В меню', function () { render(container); }).classList.add('secondary');
        container.appendChild(c);
        return;
      }
      renderQuestion(container, qs[idx], function (ok) {
        if (ok) correct++;
        idx++;
        step();
      });
    })();
  }

  function renderQuestion(container, item, onDone) {
    Quiz.clear(container);
    cleanup();

    var wrap = Quiz.h('div', 'q-card');
    wrap.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Метка · ' + item.type + '</span>'));
    wrap.appendChild(Quiz.h('div', 'q-ask', 'Отметь на карте: <b>' + item.name + '</b>'));
    wrap.appendChild(Quiz.h('div', 'q-hint', 'Кликните по карте в место города. Допуск: ' + item.tol + ' км.'));
    var mapEl = Quiz.h('div', 'q-map');
    wrap.appendChild(mapEl);
    var status = Quiz.h('div', 'q-hint muted', 'Кликните по карте.');
    wrap.appendChild(status);
    container.appendChild(wrap);

    var map = newMap(mapEl);
    setTimeout(function () { map.invalidateSize(); }, 50);

    var answered = false;
    map.on('click', function (e) {
      if (answered) return;
      answered = true;
      var distKm = Math.round(L.latLng(e.latlng.lat, e.latlng.lng).distanceTo(L.latLng(item.lat, item.lon)) / 1000);
      var correct = distKm <= item.tol;

      L.marker([item.lat, item.lon], {
        icon: L.divIcon({ className: 'ans-marker', html: '🎯', iconSize: [28, 28], iconAnchor: [14, 14] })
      }).addTo(map);
      L.polyline([[e.latlng.lat, e.latlng.lng], [item.lat, item.lon]],
        { color: '#c07d6e', dashArray: '6 6', weight: 2 }).addTo(map);
      L.circle([item.lat, item.lon], { radius: item.tol * 1000, color: '#7e9c6b', fillOpacity: 0.08, weight: 1 }).addTo(map);
      L.circleMarker([e.latlng.lat, e.latlng.lng],
        { radius: 6, color: correct ? '#7e9c6b' : '#c07d6e', fillOpacity: 0.9 }).addTo(map);

      var info = 'Расстояние промаха: <b>' + distKm.toLocaleString('ru-RU') + ' км</b> (допуск ' + item.tol + ' км).';
      if (correct) info += ' Отлично!';

      Quiz[correct ? 'ok' : 'fail']();
      var pts = correct ? (distKm < item.tol / 3 ? 14 : 10) : 0;
      App.registerAnswer('mark', item.id, correct, 'Метка', item.type, Quiz.bonus(pts));
      Quiz.feedback(wrap, correct, item.name + ' — ' + item.type, '<p>' + item.hint + '</p><p>' + info + '</p>');
      Quiz.nextBtn(wrap, 'Следующий город →', function () { onDone(correct); });
      map.fitBounds(L.latLngBounds([[e.latlng.lat, e.latlng.lng], [item.lat, item.lon]]).pad(0.4));
    });
  }

  App.registerView('mark', { render: render });
})();
