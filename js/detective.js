/* Модуль «Географический детектив»: кейсы на дедукцию. */
(function () {
  'use strict';

  var DB = function () { return window.DB_DETECTIVE; };
  var MULTIPLIERS = [5, 4, 3, 2, 1];

  function renderCase(container, c, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var wrap = Quiz.h('div', 'q-card');
    wrap.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Географический детектив</span>'));
    wrap.appendChild(Quiz.h('div', 'q-ask', 'Определите объект по уликам и укажите его на карте.'));
    var clueList = Quiz.h('ul', 'clue-list');
    wrap.appendChild(clueList);
    var revealed = 0;
    var openBtn = Quiz.h('button', 'primary', '🔍 Открыть улику (осталось ' + (c.clues.length - revealed) + ')');
    wrap.appendChild(openBtn);

    var mapEl = Quiz.h('div', 'q-map');
    wrap.appendChild(mapEl);
    var status = Quiz.h('div', 'q-hint muted', 'Открыто улик: 0 · множитель очков: ×5. Клик по карте = ответ (чем раньше, тем больше очков).');
    wrap.appendChild(status);
    container.appendChild(wrap);

    var map = L.map(mapEl, { center: [20, 10], zoom: 2, worldCopyJump: true });
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18, maxNativeZoom: 16, attribution: '© Esri, © OpenStreetMap contributors' }).addTo(map);
    if (window.MapView) window.MapView.track(map);
    setTimeout(function () { map.invalidateSize(); }, 50);

    var answered = false, opened = 0;

    openBtn.onclick = function () {
      if (opened >= c.clues.length) return;
      var li = document.createElement('li');
      li.textContent = c.clues[opened];
      clueList.appendChild(li);
      opened++;
      if (opened >= c.clues.length) openBtn.disabled = true;
      else openBtn.textContent = '🔍 Открыть улику (осталось ' + (c.clues.length - opened) + ')';
      status.innerHTML = 'Открыто улик: ' + opened + ' · множитель очков: ×' + MULTIPLIERS[Math.min(opened, MULTIPLIERS.length - 1)] + '. Клик по карте = ответ.';
    };

    map.on('click', function (ev) {
      if (answered) return;
      answered = true;
      var distKm = Math.round(L.latLng(ev.latlng.lat, ev.latlng.lng).distanceTo(L.latLng(c.lat, c.lon)) / 1000);
      var correct = distKm <= c.tol;

      L.marker([c.lat, c.lon], {
        icon: L.divIcon({ className: 'ans-marker', html: '🎯', iconSize: [28, 28], iconAnchor: [14, 14] })
      }).addTo(map);
      L.polyline([[ev.latlng.lat, ev.latlng.lng], [c.lat, c.lon]], { color: '#c07d6e', dashArray: '6 6', weight: 2 }).addTo(map);
      L.circle([c.lat, c.lon], { radius: c.tol * 1000, color: '#7e9c6b', fillOpacity: 0.08, weight: 1 }).addTo(map);
      L.circleMarker([ev.latlng.lat, ev.latlng.lng], { radius: 6, color: correct ? '#7e9c6b' : '#c0392b', fillOpacity: 0.9 }).addTo(map);

      var mult = MULTIPLIERS[Math.min(opened, MULTIPLIERS.length - 1)];
      if (!opts.review) {
        Quiz[correct ? 'ok' : 'fail']();
        App.registerAnswer('detective', c.id, correct, 'Мир', 'Дедукция',
          correct ? Quiz.bonus(8 * mult) : 0);
      }
      Quiz.feedback(wrap, correct, c.answer,
        '<p>' + c.note + '</p><p>Улик открыто: ' + opened + ' · промах: ' +
        distKm.toLocaleString('ru-RU') + ' км (допуск ' + c.tol + ' км).</p>');
      Quiz.nextBtn(wrap, opts.review ? 'Дальше →' : 'Следующее дело →', function () { onDone(correct); });
      map.fitBounds(L.latLngBounds([[ev.latlng.lat, ev.latlng.lng], [c.lat, c.lon]]).pad(0.4));
    });
  }

  function startRound(container, n) {
    var qs = Quiz.pickN(DB(), Math.min(n, DB().length));
    var idx = 0, correct = 0;
    (function step() {
      if (idx >= qs.length) {
        Quiz.clear(container);
        var c = Quiz.h('div', 'q-card');
        c.appendChild(Quiz.h('h2', '', 'Расследования завершены'));
        c.appendChild(Quiz.h('p', 'score-big', correct + ' / ' + qs.length));
        Quiz.nextBtn(c, 'Ещё дела', function () { startRound(container, n); });
        Quiz.nextBtn(c, 'В меню', function () { render(container); }).classList.add('secondary');
        container.appendChild(c);
        return;
      }
      renderCase(container, qs[idx], function (ok) { if (ok) correct++; idx++; step(); });
    })();
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '🕵 Географический детектив'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Улики из разных разделов географии: тектоника, климат, хозяйство, культура. ' +
      'Открывайте их по одной — чем раньше назовёте объект кликом по карте, тем больше очков. ' +
      'Дел в архиве: ' + DB().length + '.'));
    Quiz.nextBtn(intro, '▶ Начать дело', function () { startRound(container, 3); });
    Quiz.nextBtn(intro, '▶ Все дела', function () { startRound(container, DB().length); }).classList.add('secondary');
    container.appendChild(intro);
  }

  window.DetectiveView = { render: render, renderCase: renderCase };
  App.registerView('detective', { render: render });
})();
