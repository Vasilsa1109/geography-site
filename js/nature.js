/* Модуль «Природа»: природные объекты мира.
   Режимы: Угадай на карте (фото и название → точка на карте), Что на фото (фото → название),
   Справочник (по типам). Фото — из window.IMG или Википедии. */
(function () {
  'use strict';

  var TAB = { map: 'Угадай на карте', photo: 'Что на фото', ref: 'Справочник' };
  var mode = 'map';
  var current = null;
  var total = 0;
  var hits = 0;

  function DB() { return window.NATURE || []; }
  function geoDB() { return DB().filter(function (o) { return typeof o.lat === 'number'; }); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function byN(o) { return o.n; }
  function nextGeo(avoid) { return Quiz.pickFresh('nature-map', geoDB(), byN, avoid); }

  function emojiFor(o) {
    var map = { 'горы и вулканы': '⛰', 'каньоны и пустыни': '🏜', 'реки, озёра и водопады': '💧',
      'ледники и льды': '🧊', 'необычный рельеф': '🪨', 'джунгли и зелёный мир': '🌴', 'облака': '☁️' };
    return map[o.t] || '📍';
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
    return 'Мимо, но природа где-то рядом…';
  }

  function photoInto(holder, o) {
    if (o.img && window.IMG && window.IMG[o.img]) {
      var img = document.createElement('img');
      img.className = 'q-img';
      img.src = window.IMG[o.img];
      img.alt = o.n;
      img.loading = 'lazy';
      holder.appendChild(img);
      return;
    }
    if (window.WorldPhoto) window.WorldPhoto.renderPhoto(holder, o.n);
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Природа'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Природные объекты мира: вулканы и каньоны, водопады и ледники, розовые озёра и облака. ' +
      'Угадывай их на карте и по фотографиям или листай справочник. Всего ' + DB().length + ' объектов.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(TAB).forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), TAB[m]);
      b.type = 'button';
      b.onclick = function () {
        mode = m;
        if (m === 'map') current = nextGeo(current && current.n);
        render(container);
      };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (!DB().length) return;
    if (mode === 'map') { if (!current) current = nextGeo(); runMap(container); }
    else if (mode === 'photo') runPhoto(container);
    else runRef(container);
  }

  /* ---------- Угадай на карте ---------- */
  function runMap(container) {
    var o = current;
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">Природа · ' + o.t + ' · угадано ' + hits + ' из ' + total + '</span>'));
    var ph = Quiz.h('div', 'world-photo-holder');
    card.appendChild(ph);
    photoInto(ph, o);
    card.appendChild(Quiz.h('p', 'q-ask', 'Где находится: ' + o.n + '?'));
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
      var distKm = Math.round(L.latLng(ev.latlng.lat, ev.latlng.lng).distanceTo(L.latLng(o.lat, o.lon)) / 1000);
      var pts = pointsFor(distKm);
      total += 1;
      if (pts >= 7) hits += 1;
      App.addXP(pts);

      L.marker([o.lat, o.lon], {
        icon: L.divIcon({ className: 'ans-marker', html: emojiFor(o), iconSize: [28, 28], iconAnchor: [14, 14] })
      }).addTo(map);
      L.circle([o.lat, o.lon], { radius: 150000, color: '#7e9c6b', fillOpacity: 0.08, weight: 1 }).addTo(map);
      L.circleMarker([ev.latlng.lat, ev.latlng.lng],
        { radius: 6, color: pts >= 7 ? '#7e9c6b' : '#c0392b', fillOpacity: 0.9 }).addTo(map);
      map.fitBounds(L.latLngBounds([[ev.latlng.lat, ev.latlng.lng], [o.lat, o.lon]]).pad(0.4));

      status.innerHTML = '<b>' + gradeFor(distKm) + '</b> ' + o.n + ' (' + o.t + ') — промах ' +
        distKm.toLocaleString('ru-RU') + ' км · +' + pts + ' XP';
      card.appendChild(Quiz.h('p', '', o.d));
      var wrap = Quiz.h('div', 'q-options');
      var next = Quiz.h('button', 'opt-btn', 'Следующий объект →');
      next.type = 'button';
      next.onclick = function () {
        current = nextGeo(o.n);
        render(container);
      };
      wrap.appendChild(next);
      card.appendChild(wrap);
    });
  }

  /* ---------- Что на фото ---------- */
  function runPhoto(container) {
    var pool = DB().filter(function (o) { return o.img && window.IMG && window.IMG[o.img]; });
    if (!pool.length) return;
    var o = Quiz.pickFresh('nature-photo', pool, byN);
    var others = [];
    var guard = 0;
    while (others.length < 3 && guard++ < 100) {
      var cand = pick(pool);
      if (cand !== o && cand.n !== o.n && others.indexOf(cand) === -1) others.push(cand);
    }
    var options = Quiz.shuffle(others.map(function (x) { return x.n; }).concat([o.n]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Природа · что на фото?</span>'));
    var ph = Quiz.h('div', 'q-img-wrap');
    var img = document.createElement('img');
    img.className = 'q-img';
    img.src = window.IMG[o.img];
    img.alt = '?';
    img.loading = 'lazy';
    ph.appendChild(img);
    card.appendChild(ph);
    card.appendChild(Quiz.h('p', 'q-ask', 'Что на фотографии?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    options.forEach(function (name) {
      var b = Quiz.h('button', 'opt-btn', name);
      b.type = 'button';
      b.onclick = function () {
        var right = name === o.n;
        if (right) {
          App.addXP(3);
          b.className = 'opt-btn chosen-right';
        } else {
          b.className = 'opt-btn chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (x) {
            if (x.innerHTML === o.n) x.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (x) { x.disabled = true; });
        card.appendChild(Quiz.h('p', 'muted', o.n + ' (' + o.t + '). ' + o.d));
        Quiz.nextBtn(card, 'Дальше →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  /* ---------- Справочник ---------- */
  function runRef(container) {
    var types = window.NATURE_TYPES;
    Object.keys(types).forEach(function (tk) {
      var items = DB().filter(function (o) { return o.t === types[tk]; });
      if (!items.length) return;
      var card = Quiz.h('div', 'q-card');
      card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + types[tk] + ' · ' + items.length + '</span>'));
      var grid = Quiz.h('div', 'beach-grid');
      items.forEach(function (o) {
        var c = Quiz.h('div', 'q-card beach-card');
        var ph = Quiz.h('div', 'world-photo-holder');
        c.appendChild(ph);
        photoInto(ph, o);
        c.appendChild(Quiz.h('p', 'q-ask', emojiFor(o) + ' ' + o.n));
        c.appendChild(Quiz.h('p', '', o.d));
        grid.appendChild(c);
      });
      card.appendChild(grid);
      container.appendChild(card);
    });
  }

  App.registerView('nature', { render: render });
})();
