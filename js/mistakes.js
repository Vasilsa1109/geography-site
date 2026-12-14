/* Модуль «Работа над ошибками»: колода повторения с интервалами 10 мин → 1 день → 3 дня. */
(function () {
  'use strict';

  function fmtDue(ts) {
    var d = new Date(ts), now = Date.now();
    if (ts <= now) return 'готово к повторению';
    var mins = Math.round((ts - now) / 60000);
    if (mins < 60) return 'через ' + mins + ' мин';
    if (mins < 60 * 24) return 'через ' + Math.round(mins / 60) + ' ч';
    return 'через ' + Math.round(mins / (60 * 24)) + ' дн';
  }

  function labelOf(m) {
    if (m.module === 'blitz') {
      var q = window.DB_BLITZ.filter(function (x) { return x.id === m.qid; })[0];
      return q ? q.answer : m.qid;
    }
    if (m.module === 'map') {
      var o = window.DB_MAP.filter(function (x) { return x.id === m.qid; })[0];
      return o ? o.name : m.qid;
    }
    if (m.module === 'tectonic') {
      if (m.qid.indexOf('filter-') === 0) {
        var ep = window.DB_EPOCHS[m.qid.slice(7)];
        return 'Фильтр: ' + (ep ? ep.label : m.qid);
      }
      var p = window.DB_TECTONIC.filter(function (x) { return x.id === m.qid; })[0];
      return p ? p.name : m.qid;
    }
    if (m.module === 'detective') {
      var c = window.DB_DETECTIVE.filter(function (x) { return x.id === m.qid; })[0];
      return c ? c.answer : m.qid;
    }
    if (m.module === 'twins') {
      var pairId = m.qid.split(':')[0];
      var t = window.DB_TWINS.filter(function (x) { return x.id === pairId; })[0];
      return t ? t.a + ' / ' + t.b : m.qid;
    }
    if (m.module === 'hard') {
      var item = window.DB_OBSCURA.filter(function (x) { return x.id === m.qid; })[0];
      return item ? item.q : m.qid;
    }
    if (m.module === 'calc') {
      var fid = m.qid.split(':').pop();
      var fx = window.FORMULAS_BY_ID[fid];
      return fx ? fx.name : m.qid;
    }
    if (m.module === 'people' && window.PeopleView) {
      return window.PeopleView.labelOf(m.qid);
    }
    if (m.module === 'fun' && window.FunView) {
      return window.FunView.labelOf(m.qid);
    }
    if (m.module === 'world' && window.WorldView) {
      return window.WorldView.labelOf(m.qid);
    }
    if (m.module === 'places' && window.PlacesView) {
      return window.PlacesView.labelOf(m.qid);
    }
    if (m.module === 'climate' && window.ClimatView) {
      return window.ClimatView.labelOf(m.qid);
    }
    if (m.module === 'astro' && window.AstroView) {
      return window.AstroView.labelOf(m.qid);
    }
    if (m.module === 'records' && window.RecordsView) {
      return window.RecordsView.labelOf(m.qid);
    }
    if (m.module === 'bel' && window.BelarusView) {
      return window.BelarusView.labelOf(m.qid);
    }
    return m.qid;
  }

  /* Повтор одного вопроса: правильный ответ уменьшает интервал, ошибка сбрасывает.
     finish срабатывает ровно один раз на карточку и всегда даёт кнопку перехода к следующей. */
  function reviewItem(container, m, onDone) {
    var handled = false;

    var finish = function (correct) {
      if (handled) return;
      handled = true;
      var result = correct;
      if (result === true) {
        var r = App.mistakeSolvedOnce(m.qid);
        App.addXP(5);
        container.appendChild(Quiz.h('div', 'q-hint', r.solved ?
          'Карточка выучена и удалена из колоды (+5 XP)' :
          'Верно (+5 XP). Следующее повторение: ' + fmtDue(r.nextDue)));
      } else if (result === false) {
        App.addMistake(m.module, m.qid);
        window.streakReset();
        container.appendChild(Quiz.h('div', 'q-hint',
          'Снова неверно — интервал сброшен, карточка вернётся через 10 минут.'));
      } else {
        App.removeMistake(m.qid);
        container.appendChild(Quiz.h('div', 'q-hint muted',
          'Карточка устарела (вопроса больше нет в базе) — удалена из колоды.'));
      }
      Quiz.nextBtn(container, 'Следующая карточка →', function () { onDone(result); });
    };

    if (m.module === 'blitz') {
      var q = window.DB_BLITZ.filter(function (x) { return x.id === m.qid; })[0];
      if (q) return window.BlitzView.renderQuestion(container, q, finish, { review: true });
    }
    if (m.module === 'map') {
      var o = window.DB_MAP.filter(function (x) { return x.id === m.qid; })[0];
      if (o) return window.MapView.renderQuestion(container, o, function (ok) { finish(ok); }, { review: true });
    }
    if (m.module === 'tectonic') {
      if (m.qid.indexOf('filter-') === 0) {
        return window.TectonicView.renderFilter(container, function (ok) { finish(ok); }, { target: m.qid.slice(7), review: true });
      }
      return window.TectonicView.renderPaint(container, function (ok) { finish(ok); }, { polyId: m.qid, review: true, showAll: true });
    }
    if (m.module === 'detective') {
      var c = window.DB_DETECTIVE.filter(function (x) { return x.id === m.qid; })[0];
      if (c) return window.DetectiveView.renderCase(container, c, function (ok) { finish(ok); }, { review: true });
    }
    if (m.module === 'twins') {
      var parts = m.qid.split(':');
      var pair = window.DB_TWINS.filter(function (x) { return x.id === parts[0]; })[0];
      var qi = parseInt(parts[1], 10) || 0;
      if (pair && pair.questions[qi]) {
        return window.TwinsView.renderQuestion(container, pair, pair.questions[qi], finish, { review: true });
      }
    }
    if (m.module === 'hard') {
      var item = window.DB_OBSCURA.filter(function (x) { return x.id === m.qid; })[0];
      if (item) return window.ObscuraView.renderQuestion(container, item, function (ok) { finish(ok); }, { review: true });
    }
    if (m.module === 'calc' && window.CalcView && m.qid.indexOf(':') === -1) {
      var fid = m.qid;
      if (window.FORMULAS_BY_ID[fid]) {
        return window.CalcView.renderReview(container, fid, function (ok) { finish(ok); });
      }
    }
    if (m.module === 'people' && window.PeopleView) {
      return window.PeopleView.renderReview(container, m.qid, function (ok) { finish(ok); });
    }
    if (m.module === 'fun' && window.FunView) {
      return window.FunView.renderReview(container, m.qid, function (ok) { finish(ok); });
    }
    if (m.module === 'world' && window.WorldView && m.qid.indexOf('|') !== -1) {
      var partsW = m.qid.split('|');
      var wx = window.WORLD.filter(function (o) { return o.c === partsW[1]; })[0];
      if (wx) {
        return window.WorldView.renderReview(container, m.qid, function (ok) { finish(ok); });
      }
    }
    if (m.module === 'places' && window.PlacesView && m.qid.indexOf('|') !== -1) {
      var partsP = m.qid.split('|');
      var known = partsP[0] === 'cap' ?
        window.CAPITALS.filter(function (o) { return o.c === partsP[1]; })[0] :
        window.LANDMARKS.filter(function (o) { return o.n === partsP[1]; })[0];
      if (known) {
        return window.PlacesView.renderReview(container, m.qid, function (ok) { finish(ok); });
      }
    }
    if (m.module === 'climate' && window.ClimatView && m.qid.indexOf('|') !== -1) {
      var partsC = m.qid.split('|');
      if (window.CLIMATE_BY_ID[partsC[1]]) {
        return window.ClimatView.renderReview(container, m.qid, function (ok) { finish(ok); });
      }
    }
    if (m.module === 'astro' && window.AstroView && window.ASTRO_KINDS && window.ASTRO_KINDS[m.qid]) {
      return window.AstroView.renderReview(container, m.qid, function (ok) { finish(ok); });
    }
    if (m.module === 'records' && window.RecordsView && m.qid.indexOf('rec|') === 0 &&
        window.RECORDS_BY_ID[m.qid.slice(4)]) {
      return window.RecordsView.renderReview(container, m.qid, function (ok) { finish(ok); });
    }
    if (m.module === 'bel' && window.BelarusView && m.qid.indexOf('bel|') === 0) {
      return window.BelarusView.renderReview(container, m.qid, function (ok) { finish(ok); });
    }
    finish(undefined);
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    var all = App.allMistakes();
    var due = App.dueMistakes();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Работа над ошибками'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Все неверные ответы из модулей попадают сюда автоматически. ' +
      'Колода повторяется по интервальному алгоритму: 10 минут → 1 день → 3 дня. ' +
      'Карточка уходит из колоды после трёх верных ответов.'));
    intro.appendChild(Quiz.h('p', '', 'В колоде: <b>' + all.length + '</b> · готовы к повторению: <b>' + due.length + '</b>'));
    container.appendChild(intro);

    if (due.length) {
      var c = Quiz.h('div', 'q-card');
      Quiz.nextBtn(c, 'Повторять готовые (' + due.length + ')', function () { runDeck(container, due.slice()); });
      container.appendChild(c);
    } else if (all.length) {
      container.appendChild(Quiz.h('div', 'q-card muted', 'Пока нечего повторять — карточки появятся по расписанию.'));
    } else {
      container.appendChild(Quiz.h('div', 'q-card muted', 'Колода пуста. Ошибайтесь смелее — учёный процесс идёт. 🙂'));
    }

    if (all.length) {
      var list = Quiz.h('div', 'q-card');
      list.appendChild(Quiz.h('h2', '', 'Расписание колоды'));
      all.slice().sort(function (a, b) { return a.nextDue - b.nextDue; }).forEach(function (m) {
        var row = Quiz.h('div', 'deck-row');
        row.innerHTML = '<span>' + labelOf(m) + '</span><span class="muted">' +
          fmtDue(m.nextDue) + ' · верных подряд: ' + m.tries + '/3</span>';
        list.appendChild(row);
      });
      var clearBtn = Quiz.h('button', 'danger-btn', 'Очистить колоду');
      clearBtn.onclick = function () {
        App.state.mistakes = []; App.save(); render(container);
      };
      list.appendChild(clearBtn);
      container.appendChild(list);
    }
  }

  function runDeck(container, deck) {
    if (!deck.length) return render(container);
    var i = 0, right = 0, wrong = 0, stale = 0;

    function summary() {
      Quiz.clear(container);
      if (window.MapView) window.MapView.cleanupMaps();
      var due = App.dueMistakes().length;
      var card = Quiz.h('div', 'q-card intro');
      card.appendChild(Quiz.h('h1', '', 'Серия повторения завершена'));
      card.appendChild(Quiz.h('p', '',
        'Карточек пройдено: <b>' + deck.length + '</b> · верно: <b>' + right + '</b> · с ошибкой: <b>' + wrong + '</b>' +
        (stale ? ' · устаревших удалено: <b>' + stale + '</b>' : '')));
      card.appendChild(Quiz.h('p', 'muted', due ?
        'Готовых к повторению осталось: ' + due + ' — остальные вернутся по расписанию.' :
        'Готовых к повторению больше нет. Отличная работа! 👍'));
      Quiz.nextBtn(card, 'К расписанию колоды →', function () { render(container); });
      container.appendChild(card);
    }

    (function step() {
      if (i >= deck.length) return summary();
      Quiz.clear(container);
      if (window.MapView) window.MapView.cleanupMaps();
      var prog = Quiz.h('div', 'q-hint muted deck-progress',
        'Карточка ' + (i + 1) + ' из ' + deck.length +
        ' · верно: ' + right + ' · с ошибкой: ' + wrong);
      container.appendChild(prog);
      var holder = Quiz.h('div', 'deck-holder');
      container.appendChild(holder);
      var m = deck[i];
      reviewItem(holder, m, function (result) {
        if (result === true) right++;
        else if (result === false) wrong++;
        else stale++;
        i++;
        step();
      });
    })();
  }

  window.MistakesView = { render: render };
  App.registerView('mistakes', { render: render });
})();
