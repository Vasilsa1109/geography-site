/* Ядро приложения: состояние, XP, ошибки, история, роутер. */
(function () {
  'use strict';

  var LS = 'geoTrainer.v1';

  var App = {
    state: null,
    views: {},

    defaults: function () {
      return { xp: 0, answered: 0, correct: 0, bestStreak: 0, difficulty: 'base',
               mistakes: [], history: {}, mhistory: {}, lastSim: null };
    },

    load: function () {
      try { this.state = JSON.parse(localStorage.getItem(LS)) || this.defaults(); }
      catch (e) { this.state = this.defaults(); }
      for (var k in this.defaults()) if (!(k in this.state)) this.state[k] = this.defaults()[k];
      return this.state;
    },

    save: function () { try { localStorage.setItem(LS, JSON.stringify(this.state)); } catch (e) {} },

    diff: function () { return this.state.difficulty; },
    setDifficulty: function (d) { this.state.difficulty = d; this.save(); this.renderHeader(); },

    level: function () { return Math.floor(this.state.xp / 100) + 1; },
    xpInLevel: function () { return this.state.xp % 100; },

    addXP: function (n) {
      this.state.xp = Math.max(0, this.state.xp + Math.round(n));
      this.save(); this.renderHeader();
    },

    /* Регистрация ответа: история для тепловой карты + ошибки + стрик. */
    registerAnswer: function (module, qid, correct, region, topic, points) {
      var s = this.state;
      s.answered++;
      if (correct) {
        s.correct++;
        this.addXP(points || 10);
        this.removeMistake(qid);
      } else {
        this.addMistake(module, qid);
        this.addXP(-(Math.round((points || 10) / 3)));
      }
      var key = (region || 'Прочее') + '|' + (topic || module);
      if (!s.history[key]) s.history[key] = { ok: 0, total: 0 };
      s.history[key].total++;
      if (correct) s.history[key].ok++;
      var mkey = module + '|' + (region || 'Прочее');
      if (!s.mhistory) s.mhistory = {};
      if (!s.mhistory[mkey]) s.mhistory[mkey] = { ok: 0, total: 0 };
      s.mhistory[mkey].total++;
      if (correct) s.mhistory[mkey].ok++;
      this.save(); this.renderHeader();
    },

    setStreak: function (n) {
      this.state.bestStreak = Math.max(this.state.bestStreak, n || 0);
      this.save();
    },

    /* ---------- Ошибки (интервальное повторение) ---------- */
    MISTAKE_DELAYS: [10 * 60 * 1000, 24 * 3600 * 1000, 3 * 24 * 3600 * 1000],

    addMistake: function (module, qid) {
      var m = this.state.mistakes.filter(function (x) { return x.qid === qid; })[0];
      if (!m) {
        m = { module: module, qid: qid, added: Date.now(), tries: 0, nextDue: Date.now() + this.MISTAKE_DELAYS[0] };
        this.state.mistakes.push(m);
      } else {
        m.module = module; m.tries = 0; m.nextDue = Date.now() + this.MISTAKE_DELAYS[0];
      }
      this.save();
    },

    removeMistake: function (qid) {
      this.state.mistakes = this.state.mistakes.filter(function (x) { return x.qid !== qid; });
      this.save();
    },

    mistakeSolvedOnce: function (qid) {
      var m = this.state.mistakes.filter(function (x) { return x.qid === qid; })[0];
      if (!m) return { solved: true, nextDue: 0 };
      m.tries++;
      if (m.tries >= 3) { this.removeMistake(qid); return { solved: true, nextDue: 0 }; }
      m.nextDue = Date.now() + this.MISTAKE_DELAYS[Math.min(m.tries, this.MISTAKE_DELAYS.length - 1)];
      this.save();
      return { solved: false, nextDue: m.nextDue };
    },

    dueMistakes: function () {
      var now = Date.now();
      return this.state.mistakes.filter(function (m) { return m.nextDue <= now; });
    },

    allMistakes: function () { return this.state.mistakes; },

    /* ---------- История для тепловой карты ---------- */
    heatmap: function () { return this.state.history; },

    resetAll: function () { this.state = this.defaults(); this.save(); this.renderHeader(); },

    /* ---------- Роутер ---------- */
    registerView: function (id, view) { this.views[id] = view; },

    show: function (id) {
      /* Остановить таймеры и убрать карты предыдущего экрана. */
      if (window.Quiz) Quiz.stopAllTimers();
      if (window.MapView) MapView.cleanupMaps();
      if (window.TectonicView) TectonicView.cleanup();
      var container = document.getElementById('view');
      if (!container) return;
      container.innerHTML = '';
      var view = this.views[id];
      if (view) view.render(container);
      document.querySelectorAll('.nav-btn').forEach(function (b) {
        b.classList.toggle('active', b.dataset.view === id);
      });
    },

    renderHeader: function () {
      var s = this.state;
      var el = document.getElementById('hud');
      if (!el) return;
      var due = this.dueMistakes().length;
      var lvl = this.level();
      var xpBar = '<span class="xpbar" title="До уровня ' + (lvl + 1) + ': ' + (100 - this.xpInLevel()) + ' XP">' +
        '<span style="width:' + this.xpInLevel() + '%"></span></span>';
      el.innerHTML =
        '<div class="hud-item" title="Опыт">⭐ ' + s.xp + ' <span class="muted">ур.' + lvl + '</span>' + xpBar + '</div>' +
        '<div class="hud-item" title="Серия верных ответов">🔥 стрик: ' + (window.currentStreak || 0) + ' <span class="muted">(рекорд ' + s.bestStreak + ')</span></div>' +
        '<div class="hud-item" title="Точность">' + (s.answered ? Math.round(100 * s.correct / s.answered) : 0) + '%</div>' +
        '<div class="hud-item" title="Сложность">' +
        '<button class="mini-btn' + (s.difficulty === 'base' ? ' active' : '') + '" data-diff="base">База</button>' +
        '<button class="mini-btn' + (s.difficulty === 'hard' ? ' active' : '') + '" data-diff="hard">Олимпиадная</button></div>' +
        (due ? '<a class="hud-item hud-alert" href="#" data-goto="mistakes">📌 к повторению: ' + due + '</a>' : '');
      el.querySelectorAll('[data-diff]').forEach(function (b) {
        b.onclick = function () { App.setDifficulty(b.dataset.diff); };
      });
      el.querySelectorAll('[data-goto]').forEach(function (a) {
        a.onclick = function (e) { e.preventDefault(); App.show(a.dataset.goto); };
      });
    }
  };

  window.App = App;
  window.currentStreak = 0;
  window.streakCorrect = function () {
    window.currentStreak++;
    App.setStreak(window.currentStreak);
    App.renderHeader();
  };
  window.streakReset = function () {
    window.currentStreak = 0;
    App.renderHeader();
  };

  document.addEventListener('DOMContentLoaded', function () {
    App.load();
    App.renderHeader();
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.onclick = function () { App.show(b.dataset.view); };
    });
    var start = 'blitz';
    App.show(start);
  });
})();
