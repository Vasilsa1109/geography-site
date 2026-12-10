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
        el.textContent = fmt ? fmt(remain) : ('⏱ ' + remain + ' с');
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
      return '⏱ ' + m + ':' + (s < 10 ? '0' : '') + s;
    },

    /* Панель разбора после ответа. */
    feedback: function (container, correct, title, bodyHtml) {
      var box = this.h('div', 'feedback ' + (correct ? 'ok' : 'fail'));
      box.appendChild(this.h('div', 'feedback-title', (correct ? '✅ Верно! ' : '❌ ') + title));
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
    }
  };

  window.Quiz = Quiz;
})();
