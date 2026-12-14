/* Модуль «Пляжи и курорты»: популярные пляжи и курорты мира — морские, горные (лыжные)
   и термальные (SPA). «Угадай на карте»: фото и название → укажи место на карте, очки за точность.
   «Список»: справочник с фото, страной, типом и фактом. Фото — из Википедии. */
(function () {
  'use strict';

  var DB = function () { return window.BEACHES || []; };
  var TAB = { map: 'Угадай на карте', photo: '🖼️ Угадай по фото', list: 'Список' };
  var TYPES = [
    { key: 'all', label: 'Все' },
    { key: 'beach', label: 'Пляжи' },
    { key: 'горный', label: 'Горные и лыжные' },
    { key: 'термальный', label: 'Термальные и SPA' }
  ];

  var mode = 'map';
  var current = null;
  var total = 0;
  var hits = 0;
  var listShown = 12;
  var listQuery = '';
  var listType = 'all';

  function matchesType(b) {
    if (listType === 'all') return true;
    if (listType === 'beach') return !b.t;
    return b.t === listType;
  }

  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[’'`´«»".,()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function pickBeach() {
    return Quiz.pickFresh('beaches-map', DB(), function (b) { return b.n; }, current && current.n);
  }

  function pointsFor(km) {
    if (km <= 150) return 10;
    if (km <= 600) return 7;
    if (km <= 1500) return 4;
    return 1;
  }

  function gradeFor(km) {
    if (km <= 150) return 'Точное попадание!';
    if (km <= 600) return 'Очень близко!';
    if (km <= 1500) return 'Правильный регион!';
    return 'Мимо, но курорт где-то рядом…';
  }

  function photoInto(holder, name) {
    if (window.WorldPhoto) window.WorldPhoto.renderPhoto(holder, name);
  }

  function renderMapMode(container) {
    var b = current;
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">Пляжи и курорты · угадано ' + hits + ' из ' + total + '</span>'));
    var ph = Quiz.h('div', 'world-photo-holder');
    card.appendChild(ph);
    photoInto(ph, b.n);
    card.appendChild(Quiz.h('p', 'q-ask', 'Где находится: ' + b.n + '?'));
    card.appendChild(Quiz.h('p', 'q-hint muted', 'Клик по карте = ответ. Чем ближе — тем больше очков.'));
    var mapEl = Quiz.h('div', 'q-map q-map-tall');
    card.appendChild(mapEl);
    var status = Quiz.h('div', 'muted', '');
    card.appendChild(status);
    container.appendChild(card);

    var map = L.map(mapEl, { center: [22, 10], zoom: 2, worldCopyJump: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      { maxZoom: 18, attribution: '© OpenStreetMap contributors' }).addTo(map);
    if (window.MapView) window.MapView.track(map);
    setTimeout(function () { map.invalidateSize(); }, 50);

    var answered = false;
    map.on('click', function (ev) {
      if (answered) return;
      answered = true;
      var distKm = Math.round(L.latLng(ev.latlng.lat, ev.latlng.lng).distanceTo(L.latLng(b.lat, b.lon)) / 1000);
      var pts = pointsFor(distKm);
      total += 1;
      if (pts >= 7) hits += 1;
      App.addXP(pts);

      L.marker([b.lat, b.lon], {
        icon: L.divIcon({ className: 'ans-marker', html: '🏖', iconSize: [28, 28], iconAnchor: [14, 14] })
      }).addTo(map);
      L.circle([b.lat, b.lon], { radius: 150000, color: '#7e9c6b', fillOpacity: 0.08, weight: 1 }).addTo(map);
      L.circleMarker([ev.latlng.lat, ev.latlng.lng],
        { radius: 6, color: pts >= 7 ? '#7e9c6b' : '#c0392b', fillOpacity: 0.9 }).addTo(map);
      map.fitBounds(L.latLngBounds([[ev.latlng.lat, ev.latlng.lng], [b.lat, b.lon]]).pad(0.4));

      status.innerHTML = '<b>' + gradeFor(distKm) + '</b> ' + b.n + ' (' + b.c + ') — промах ' +
        distKm.toLocaleString('ru-RU') + ' км · +' + pts + ' XP';
      card.appendChild(Quiz.h('p', '', b.d));
      var wrap = Quiz.h('div', 'q-options');
      var next = Quiz.h('button', 'opt-btn', 'Следующий пляж →');
      next.type = 'button';
      next.onclick = function () {
        current = pickBeach();
        render(container);
      };
      wrap.appendChild(next);
      card.appendChild(wrap);
    });
  }

  function beachCard(b) {
    var c = Quiz.h('div', 'q-card beach-card');
    var ph = Quiz.h('div', 'world-photo-holder');
    c.appendChild(ph);
    photoInto(ph, b.n);
    c.appendChild(Quiz.h('p', 'q-ask', b.n + ' · ' + b.c + (b.t ? ' · ' + b.t : '')));
    c.appendChild(Quiz.h('p', '', b.d));
    return c;
  }

  function renderListMode(container) {
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">Пляжи и курорты · справочник · ' + DB().length + ' мест</span>'));

    var chips = Quiz.h('div', 'q-options');
    TYPES.forEach(function (tp) {
      var btn = Quiz.h('button', 'chip-btn' + (listType === tp.key ? ' active' : ''), tp.label);
      btn.type = 'button';
      btn.onclick = function () {
        listType = tp.key;
        listShown = 12;
        render(container);
      };
      chips.appendChild(btn);
    });
    card.appendChild(chips);

    var input = document.createElement('input');
    input.className = 'text-input';
    input.placeholder = 'Поиск: пляж или страна…';
    input.value = listQuery;
    input.oninput = function () { listQuery = input.value; listShown = 12; fill(); };
    card.appendChild(input);

    var grid = Quiz.h('div', 'beach-grid');
    card.appendChild(grid);
    var more = Quiz.h('button', 'opt-btn', 'Показать ещё');
    more.type = 'button';
    more.onclick = function () { listShown += 12; fill(); };
    card.appendChild(more);
    container.appendChild(card);

    function filtered() {
      var q = norm(listQuery);
      return DB().filter(function (b) {
        if (!matchesType(b)) return false;
        return !q || norm(b.n).indexOf(q) !== -1 || norm(b.c).indexOf(q) !== -1;
      });
    }
    function fill() {
      var items = filtered();
      Quiz.clear(grid);
      items.slice(0, listShown).forEach(function (b) { grid.appendChild(beachCard(b)); });
      var left = Math.max(items.length - listShown, 0);
      more.disabled = !left;
      more.innerHTML = left ? 'Показать ещё (' + left + ')' : 'Это всё';
    }
    fill();
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Пляжи и курорты'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Популярные пляжи, горные лыжные и термальные курорты мира: угадывай, где они находятся, по фото и названию — или листай справочник с фактами. Всего ' + DB().length + ' мест.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(TAB).forEach(function (m) {
      var btn = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), TAB[m]);
      btn.type = 'button';
      btn.onclick = function () {
        mode = m;
        if (m === 'map') current = pickBeach();
        render(container);
      };
      tabs.appendChild(btn);
    });
    container.appendChild(tabs);

    if (!DB().length) return;
    if (mode === 'map') {
      if (!current) current = pickBeach();
      renderMapMode(container);
    } else if (mode === 'photo') {
      renderPhotoMode(container);
    } else {
      renderListMode(container);
    }
  }

  /* «Угадай по фото»: снимок курорта из Википедии → название, или название → фото. */
  function renderPhotoMode(container) {
    var holder = Quiz.h('div');
    container.appendChild(holder);
    var pool = DB().map(function (b) {
      return { id: b.n, name: b.n, sub: b.c, hint: b.d, wiki: b.n };
    });
    function next() {
      PhotoQuiz.run(holder, {
        items: pool,
        deckKey: 'photo',
        module: 'beaches',
        region: 'Пляжи',
        topic: 'Фото курортов',
        tag: 'Пляжи · угадай по фото',
        askHtml: function (t) { return 'Найди фото: <b>' + t.name + '</b> (' + t.sub + ')'; },
        reverseAsk: 'Что за курорт на фото?',
        reverse: Math.random() < 0.6,
        points: 10,
        onDone: next
      });
    }
    next();
  }

  App.registerView('beaches', { render: render });
})();
