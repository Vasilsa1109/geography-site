/* Общие помощники интерфейса. */
(function () {
  'use strict';

  var Quiz = {
    shuffle: function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    },
    pickN: function (arr, n) { return this.shuffle(arr).slice(0, n); },
    pick: function (arr) { return arr[Math.floor(Math.random() * arr.length)]; },

    /* Колода без повторов: pickFresh(ключ, пул, idOf?, avoidId?).
       Пока в пуле остались невыпавшие элементы — возвращает только их;
       после полного прохода колода тасуется заново. Колоды хранятся в localStorage,
       поэтому вопросы не повторяются и между визитами. */
    deckKey: 'geoTrainer.decks.v1',
    _decks: null,
    pickFresh: function (key, arr, idOf, avoidId) {
      if (!arr || !arr.length) return null;
      idOf = idOf || function (x) { return x.id !== undefined ? x.id : x.n; };
      if (this._decks === null) {
        try { this._decks = JSON.parse(localStorage.getItem(this.deckKey)) || {}; }
        catch (e) { this._decks = {}; }
      }
      var self = this;
      function id(x) { return String(idOf(x)); }
      var seen = (this._decks[key] || []).slice();
      var fresh = arr.filter(function (x) { return seen.indexOf(id(x)) === -1; });
      if (!fresh.length) { seen = []; fresh = arr.slice(); }
      if (avoidId !== undefined && fresh.length > 1) {
        var alt = fresh.filter(function (x) { return id(x) !== String(avoidId); });
        if (alt.length) fresh = alt;
      }
      var chosen = fresh[Math.floor(Math.random() * fresh.length)];
      seen.push(id(chosen));
      if (seen.length > arr.length) seen = seen.slice(-arr.length);
      this._decks[key] = seen;
      try { localStorage.setItem(this.deckKey, JSON.stringify(this._decks)); } catch (e) {}
      return chosen;
    },

    h: function (tag, cls, html) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html !== undefined) e.innerHTML = html;
      return e;
    },

    clear: function (el) { while (el.firstChild) el.removeChild(el.firstChild); },

    /* Таймер обратного отсчёта. Возвращает {stop, remain}. */
    _timers: [],
    timer: function (seconds, el, onEnd, fmt) {
      var remain = seconds, t = null;
      var paint = function () {
        el.textContent = fmt ? fmt(remain) : (remain + ' с');
        el.classList.toggle('urgent', remain <= 5);
      };
      var stop = function () { if (t) { clearInterval(t); t = null; } };
      var self = { stop: stop, get remain() { return remain; } };
      this._timers.push(self);
      paint();
      t = setInterval(function () {
        remain--;
        if (remain <= 0) { stop(); onEnd(); }
        else paint();
      }, 1000);
      return self;
    },

    /* Остановить все запущенные таймеры (при смене экрана). */
    stopAllTimers: function () {
      this._timers.forEach(function (t) { t.stop(); });
      this._timers = [];
    },

    fmtClock: function (sec) {
      var m = Math.floor(sec / 60), s = sec % 60;
      return m + ':' + (s < 10 ? '0' : '') + s;
    },

    /* Панель разбора после ответа. */
    feedback: function (container, correct, title, bodyHtml) {
      var box = this.h('div', 'feedback ' + (correct ? 'ok' : 'fail'));
      box.appendChild(this.h('div', 'feedback-title', (correct ? 'Верно. ' : 'Мимо. ') + title));
      if (bodyHtml) {
        var b = this.h('div', 'feedback-body');
        b.innerHTML = bodyHtml;
        box.appendChild(b);
      }
      container.appendChild(box);
      return box;
    },

    /* Кнопка продолжения. */
    nextBtn: function (container, label, fn) {
      var b = this.h('button', 'primary next-btn', label || 'Дальше →');
      b.onclick = fn;
      container.appendChild(b);
      return b;
    },

    /* Стрик: нарастить или сбросить. */
    ok: function () { window.streakCorrect(); },
    fail: function () { window.streakReset(); },

    /* Стрик-бонус к очкам. */
    bonus: function (base) {
      return base + Math.min(window.currentStreak || 0, 10);
    },

    /* Стили для вопросов с фото-вариантами (использует модуль «Картинки»). */
    ensurePicStyle: function () {
      if (document.getElementById('pic-choice-style')) return;
      var s = document.createElement('style');
      s.id = 'pic-choice-style';
      s.textContent =
        '.pic-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;}' +
        '.pic-tile{display:flex;flex-direction:column;gap:8px;padding:10px;border:2px solid #e4e4dd;border-radius:14px;background:#fff;cursor:pointer;transition:transform .15s ease,border-color .15s ease;text-align:initial;}' +
        '.pic-tile:hover:not(:disabled){transform:translateY(-2px);border-color:#b9c6ab;}' +
        '.pic-tile:disabled{cursor:default;}' +
        '.pic-tile .pic-label{font-weight:600;font-size:14px;text-align:center;visibility:hidden;}' +
        '.pic-tile.revealed .pic-label{visibility:visible;}' +
        '.pic-tile .world-photo{width:100%;height:150px;object-fit:cover;}' +
        '.pic-tile.chosen-right{border-color:#7e9c6b;background:#f3f7ee;}' +
        '.pic-tile.chosen-wrong{border-color:#c0392b;background:#fdf1ef;}' +
        '@media (max-width:640px){.pic-grid{gap:8px;}}';
      document.head.appendChild(s);
    }
  };

  window.Quiz = Quiz;
})();
