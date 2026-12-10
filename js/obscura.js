/* Модуль «Сложные»: вопросы, которые почти никто не берёт с первого раза. */
(function () {
  'use strict';

  var queue = [], idx = 0, sessionOk = 0, sessionTotal = 0;

  function renderQuestion(container, item, finish, opts) {
    opts = opts || {};
    Quiz.clear(container);

    var wrap = Quiz.h('div', 'q-card');
    wrap.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">Сложные · ' + item.area + ' · ' + item.topic + '</span>'));
    wrap.appendChild(Quiz.h('p', 'q-ask', item.q));

    var order = Quiz.shuffle(item.options.map(function (_, i) { return i; }));
    var done = false;
    var btns = [];
    order.forEach(function (optIdx) {
      var b = Quiz.h('button', 'opt-btn', item.options[optIdx]);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        var correct = optIdx === item.correct;
        btns.forEach(function (x) { x.disabled = true; });
        b.classList.add(correct ? 'chosen-right' : 'chosen-wrong');
        if (!correct) {
          btns.forEach(function (x) {
            if (x.dataset.opt === String(item.correct)) x.classList.add('chosen-right');
          });
        }
        if (!opts.review) App.registerAnswer('hard', item.id, correct, item.area, item.topic, 15);
        Quiz.feedback(container, correct, 'Разбор', item.why);
        if (finish) finish(correct);
        if (!opts.review && !opts.last) {
          Quiz.nextBtn(container, 'Дальше →', function () { next(container); });
        }
      });
      b.dataset.opt = String(optIdx);
      btns.push(b);
      wrap.appendChild(b);
    });

    container.appendChild(wrap);
  }

  function next(container) {
    idx++;
    if (idx >= queue.length) return summary(container);
    paintProgress(container);
    renderQuestion(container, queue[idx], function (ok) {
      sessionTotal++;
      if (ok) sessionOk++;
    });
  }

  function paintProgress(container) {
    var old = document.querySelector('.hard-progress');
    if (old) old.remove();
    var bar = Quiz.h('div', 'hard-progress muted',
      'Вопрос ' + (idx + 1) + ' из ' + queue.length + ' · верных в серии: ' + sessionOk);
    container.insertBefore(bar, container.querySelector('.q-card'));
  }

  function summary(container) {
    Quiz.clear(container);
    var pct = sessionTotal ? Math.round(100 * sessionOk / sessionTotal) : 0;
    var card = Quiz.h('div', 'q-card intro');
    card.appendChild(Quiz.h('h1', '', 'Серия закрыта'));
    card.appendChild(Quiz.h('p', '', 'Верных: <b>' + sessionOk + '</b> из ' + sessionTotal + ' (' + pct + '%). ' +
      (pct >= 80 ? 'Это уровень знатока — держите планку.' :
       pct >= 50 ? 'Достойно. Ошибки уже в колоде повторения.' :
       'Нормально для первого захода: разборы запомнятся лучше ответов.')));
    Quiz.nextBtn(card, 'Ещё серия', function () { start(queue.length, container); });
    var other = Quiz.h('button', 'secondary next-btn', 'Другой раздел');
    other.type = 'button';
    other.onclick = function () { App.show('profile'); };
    card.appendChild(other);
    container.appendChild(card);
  }

  function start(count, container) {
    Quiz.stopAllTimers();
    if (window.MapView) window.MapView.cleanupMaps();
    queue = Quiz.shuffle(window.DB_OBSCURA).slice(0, count || 10);
    idx = 0; sessionOk = 0; sessionTotal = 0;
    Quiz.clear(container);
    paintProgress(container);
    var holder = Quiz.h('div');
    container.appendChild(holder);
    renderQuestion(holder, queue[0], function (ok) { sessionTotal++; if (ok) sessionOk++; });
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Сложные'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Вопросы уровня «факультатив знатока»: полосы и коридоры на карте, флаги-близнецы, ' +
      'дважды безморозные страны, озёра под льдом. Ошибки автоматически уходят в колоду повторения.'));
    container.appendChild(intro);

    var card = Quiz.h('div', 'q-card');
    Quiz.nextBtn(card, 'Серия из 10 вопросов', function () { start(10, container); });
    Quiz.nextBtn(card, 'Серия из 20 вопросов', function () { start(20, container); }, 'secondary');
    Quiz.nextBtn(card, 'Все ' + window.DB_OBSCURA.length + ' подряд', function () { start(window.DB_OBSCURA.length, container); }, 'secondary');
    container.appendChild(card);
  }

  window.ObscuraView = { render: render, renderQuestion: renderQuestion };
  App.registerView('hard', { render: render });
})();
