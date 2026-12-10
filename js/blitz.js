/* Модуль «Мультимедийный блиц». */
(function () {
  'use strict';

  var DB = function () { return window.DB_BLITZ; };
  var TIMER = { base: 30, hard: 20 };
  var TOPICS = ['Все темы', 'Рельеф', 'Гидросфера', 'Атмосфера', 'Природные зоны', 'Космоснимки', 'Хозяйство', 'Биосфера'];
  var currentTopic = 'Все темы';
  var round = null;

  function imgUrl(key) { return window.IMG[key]; }

  /* Какая пара «близнецов» связана с объектом (undefined — случайная пара). */
  var TWIN_LINK = {
    atacama: 'tw-atacama-namib',
    namib: 'tw-atacama-namib',
    thermokarst: 'tw-karst-thermokarst'
  };

  /* Один вопрос: контейнер, колбэк по завершении (correct, usedTime). */
  function renderQuestion(container, q, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container);

    var hard = opts.hard !== undefined ? opts.hard : (App.diff() === 'hard');
    var wrap = Quiz.h('div', 'q-card');
    container.appendChild(wrap);

    var head = Quiz.h('div', 'q-head');
    head.appendChild(Quiz.h('span', 'q-tag', 'Мультимедийный блиц · ' + q.topic));
    var timerEl = Quiz.h('span', 'q-timer');
    head.appendChild(timerEl);
    wrap.appendChild(head);

    var img = Quiz.h('div', 'q-img-wrap');
    var a = document.createElement('a');
    a.href = imgUrl(q.img);
    a.target = '_blank';
    a.rel = 'noopener';
    a.title = 'Открыть изображение крупно (в новой вкладке)';
    var im = document.createElement('img');
    im.className = 'q-img';
    im.alt = 'Вопрос';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.src = imgUrl(q.img);
    a.appendChild(im);
    img.appendChild(a);
    wrap.appendChild(img);

    var hint = Quiz.h('div', 'q-hint', hard ? 'Введите термин вручную (без подсказок):' : 'Что изображено? Выберите вариант:');
    wrap.appendChild(hint);

    var answersRow = Quiz.h('div', 'q-options');
    wrap.appendChild(answersRow);

    var answered = false;
    var keyHandler = null;

    function cleanupKeys() {
      if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
    }

    function finish(correct) {
      if (answered) return;
      answered = true;
      cleanupKeys();
      if (t) t.stop();
      var body = '<p><b>Генезис:</b> ' + q.genesis + '</p>' +
                 '<p><b>Диагностические признаки:</b> ' + q.diag + '</p>' +
                 '<p><b>Правильный ответ:</b> ' + q.answer + '</p>';
      if (!opts.review) {
        Quiz[correct ? 'ok' : 'fail']();
        App.registerAnswer('blitz', q.id, correct, q.region, q.topic,
          correct ? Quiz.bonus(hard ? 12 : 10) : 0);
      }
      Quiz.feedback(wrap, correct, q.answer, body);
      if (!opts.review && q.twins && q.twins.length) {
        var linkId = TWIN_LINK[q.twins[0]] !== undefined ? TWIN_LINK[q.twins[0]] : null;
        var tw = Quiz.h('button', 'link-btn',
          linkId ? '↔ Тренировать похожие объекты' : '↔ Случайная пара «близнецов»');
        tw.onclick = function () { window.TwinsView && TwinsView.startPair(linkId); };
        wrap.appendChild(tw);
      }
      Quiz.nextBtn(wrap, opts.review ? 'Дальше →' : 'Следующий вопрос →', function () { onDone(correct); });
    }

    var t = null;
    if (!opts.review && !opts.noTimer) {
      t = Quiz.timer(TIMER[hard ? 'hard' : 'base'], timerEl, function () { finish(false); });
    } else if (opts.noTimer) {
      timerEl.textContent = 'без таймера';
    } else {
      timerEl.textContent = '🔁 повторение';
    }

    if (!hard) {
      var buttons = [];
      Quiz.shuffle(q.options.slice()).forEach(function (opt) {
        var b = Quiz.h('button', 'opt-btn', opt);
        b.onclick = function () {
          answersRow.querySelectorAll('.opt-btn').forEach(function (x) { x.disabled = true; });
          b.classList.toggle('chosen-right', opt === q.answer);
          finish(opt === q.answer);
        };
        answersRow.appendChild(b);
        buttons.push(b);
      });
      /* Горячие клавиши 1–4 (не в повторении и не в симуляции). */
      if (!opts.review && !opts.noTimer) {
        keyHandler = function (e) {
          var n = parseInt(e.key, 10);
          if (n >= 1 && n <= buttons.length && !answered) {
            e.preventDefault();
            buttons[n - 1].click();
          }
        };
        document.addEventListener('keydown', keyHandler);
        wrap.appendChild(Quiz.h('div', 'q-hint', 'Подсказка: клавиши 1–4 выбирают вариант.'));
      }
    } else {
      var input = document.createElement('input');
      input.className = 'text-input';
      input.placeholder = 'Например: вулкан Фудзи';
      answersRow.appendChild(input);
      var names = DB().map(function (x) { return x.answer; });
      var dl = document.createElement('datalist');
      dl.id = 'blitz-names';
      dl.innerHTML = names.map(function (n) { return '<option value="' + n + '">'; }).join('');
      wrap.appendChild(dl);
      input.setAttribute('list', 'blitz-names');
      var go = Quiz.h('button', 'opt-btn', 'Ответить');
      go.onclick = function () {
        var v = (input.value || '').trim().toLowerCase();
        var correct = v.length > 2 && (q.answer.toLowerCase().indexOf(v) >= 0 || v.indexOf(q.answer.toLowerCase().split(' ')[0]) >= 0);
        finish(correct);
      };
      answersRow.appendChild(go);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go.click(); });
      input.focus();
    }
  }

  function startRound(container, n, topic) {
    var pool = DB().filter(function (q) { return topic === 'Все темы' || q.topic === topic; });
    var qs = Quiz.pickN(pool, Math.min(n || 10, pool.length));
    round = { pool: qs, idx: 0, correct: 0, results: [] };
    next(container);
  }

  function next(container) {
    if (round.idx >= round.pool.length) return summary(container);
    var q = round.pool[round.idx];
    renderQuestion(container, q, function (correct) {
      round.results.push({ q: q, ok: correct });
      if (correct) round.correct++;
      round.idx++;
      next(container);
    });
  }

  function summary(container) {
    Quiz.clear(container);
    var c = Quiz.h('div', 'q-card');
    c.appendChild(Quiz.h('h2', '', 'Раунд завершён'));
    c.appendChild(Quiz.h('p', 'score-big', round.correct + ' / ' + round.pool.length));
    var wrong = round.results.filter(function (r) { return !r.ok; });
    if (wrong.length) {
      c.appendChild(Quiz.h('p', 'muted', 'Ошибки отправлены в колоду повторения: ' +
        wrong.map(function (r) { return r.q.answer; }).join(', ')));
    }
    Quiz.nextBtn(c, 'Ещё раунд', function () { startRound(container, round.pool.length, currentTopic); });
    Quiz.nextBtn(c, 'В меню', function () { render(container); }).classList.add('secondary');
    container.appendChild(c);
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '🎬 Мультимедийный блиц'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Опознайте объект по изображению за отведённое время — как в мультимедийном туре олимпиады. ' +
      'После ответа открывается карточка разбора: генезис и диагностические признаки. ' +
      App.diff() === 'hard' ? 'Олимпиадная сложность: 20 секунд и ввод термина вручную.' : 'База: 30 секунд и 4 варианта ответа.'));
    intro.appendChild(Quiz.h('p', 'muted', 'В базе: ' + DB().length + ' объектов (рельеф, облака, космоснимки, хозяйство). Клик по фото — увеличить.'));
    var topics = Quiz.h('div', 'chip-row');
    TOPICS.forEach(function (t) {
      var b = Quiz.h('button', 'chip-btn' + (t === currentTopic ? ' active' : ''), t);
      b.onclick = function () { currentTopic = t; render(container); };
      topics.appendChild(b);
    });
    intro.appendChild(topics);
    var inTopic = DB().filter(function (q) { return currentTopic === 'Все темы' || q.topic === currentTopic; }).length;
    Quiz.nextBtn(intro, '▶ Начать раунд (10 вопросов)', function () { startRound(container, 10, currentTopic); });
    Quiz.nextBtn(intro, '▶ Длинный раунд (' + inTopic + ')', function () { startRound(container, inTopic, currentTopic); }).classList.add('secondary');
    container.appendChild(intro);
  }

  window.BlitzView = {
    render: render,
    renderQuestion: renderQuestion
  };

  App.registerView('blitz', { render: render });
})();
