/* Модуль «Рекорды мира»: квиз по экстремумам Земли, странам, климату и рекордам Беларуси/Казахстана.
   Режимы: Квиз (варианты), Ввод (свободный ответ), Справочник (фильтр + поиск). */
(function () {
  'use strict';

  var MODE = { quiz: 'Квиз', input: 'Ввод', ref: 'Справочник' };
  var lastRec = null;

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[’'`´«»".,()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function isRight(user, rec) {
    var u = norm(user);
    if (u.length < 2) return false;
    var variants = [rec.a].concat(rec.alts || []);
    for (var i = 0; i < variants.length; i++) {
      var v = norm(variants[i]);
      if (!v) continue;
      if (u === v) return true;
      if (u.length >= 4 && v.indexOf(u) !== -1) return true;
      var words = v.split(' ');
      for (var j = 0; j < words.length; j++) {
        if (words[j].length >= 5 && u.indexOf(words[j]) !== -1) return true;
      }
    }
    return false;
  }
  function catName(id) { return window.RECORD_CATS[id] || id; }

  /* ---------- Один вопрос (варианты) ---------- */
  function runOne(container, rec, done, review) {
    lastRec = rec;
    var qid = 'rec|' + rec.id;
    var others = shuffle(window.RECORDS.filter(function (o) {
      return o.id !== rec.id && o.cat === rec.cat;
    })).slice(0, 3);
    if (others.length < 3) {
      others = others.concat(shuffle(window.RECORDS.filter(function (o) {
        return o.id !== rec.id && o.cat !== rec.cat;
      })).slice(0, 3 - others.length));
    }
    var options = shuffle(others.map(function (o) { return o.a; }).concat([rec.a]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Рекорды · ' + catName(rec.cat) +
      (review ? ' · повтор' : '') + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', '<b>' + rec.q + '</b> — это:'));

    var wrap = Quiz.h('div', 'q-options');
    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.setAttribute('data-val', opt);
      b.onclick = function () {
        var ok = opt === rec.a;
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (btn) {
            if (btn.getAttribute('data-val') === rec.a) btn.className += ' chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        Quiz.feedback(container, ok, rec.a, rec.fact);
        if (review) { done(ok); return; }
        App.registerAnswer('records', qid, ok, 'Рекорды', catName(rec.cat), 10);
        Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  /* ---------- Ввод ответа ---------- */
  function runInput(container, done) {
    var rec = Quiz.pickFresh('records-input', window.RECORDS, function (o) { return o.id; },
      lastRec && lastRec.id);
    var qid = 'rec|' + rec.id;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Рекорды · ' + catName(rec.cat) + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', rec.q + '?'));
    var row = Quiz.h('div', 'answer-row');
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.placeholder = 'Ответ';
    input.autocomplete = 'off';
    row.appendChild(input);
    card.appendChild(row);
    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      var ok = isRight(input.value, rec);
      input.disabled = true;
      check.disabled = true;
      Quiz.feedback(container, ok, rec.a, rec.fact);
      App.registerAnswer('records', qid, ok, 'Рекорды', catName(rec.cat), 12);
      Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
    };
    card.appendChild(check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    container.appendChild(card);
  }

  /* ---------- Справочник ---------- */
  function runRef(container) {
    var filter = 'all';
    var query = '';

    var chipRow = Quiz.h('div', 'q-options');
    var holder = Quiz.h('div');

    function draw() {
      Quiz.clear(holder);
      var list = window.RECORDS.filter(function (r) {
        if (filter !== 'all' && r.cat !== filter) return false;
        if (query && (norm(r.q) + ' ' + norm(r.a) + ' ' + norm(r.fact)).indexOf(norm(query)) === -1) return false;
        return true;
      });
      list.forEach(function (r) {
        var row = Quiz.h('div', 'q-card');
        row.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + catName(r.cat) + '</span>'));
        row.appendChild(Quiz.h('p', 'q-ask', r.q + '?'));
        row.appendChild(Quiz.h('p', '', '<b>' + r.a + '</b>'));
        row.appendChild(Quiz.h('p', 'muted', r.fact));
        holder.appendChild(row);
      });
      if (!list.length) holder.appendChild(Quiz.h('p', 'muted', 'Ничего не найдено.'));
    }

    [['all', 'Всё']].concat(Object.keys(window.RECORD_CATS).map(function (k) {
      return [k, window.RECORD_CATS[k]];
    })).forEach(function (f) {
      var b = Quiz.h('button', 'chip-btn' + (f[0] === filter ? ' active' : ''), f[1]);
      b.type = 'button';
      b.onclick = function () {
        filter = f[0];
        Array.prototype.forEach.call(chipRow.children, function (btn) { btn.className = 'chip-btn'; });
        b.className = 'chip-btn active';
        draw();
      };
      chipRow.appendChild(b);
    });

    var search = document.createElement('input');
    search.className = 'text-input';
    search.type = 'text';
    search.placeholder = 'Поиск по справочнику…';
    search.autocomplete = 'off';
    search.addEventListener('input', function () { query = search.value; draw(); });

    container.appendChild(search);
    container.appendChild(chipRow);
    container.appendChild(holder);
    draw();
  }

  /* ---------- Общий вид ---------- */
  var mode = 'quiz';

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Рекорды мира'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Экстремумы планеты: высоты, воды, страны, климатические рекорды — и отдельная категория ' +
      'по Беларуси и Казахстану. Квиз, свободный ввод и справочник.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(MODE).forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), MODE[m]);
      b.type = 'button';
      b.onclick = function () { mode = m; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    var holder = Quiz.h('div');
    container.appendChild(holder);

    if (mode === 'ref') { runRef(holder); return; }

    function next() {
      Quiz.clear(holder);
      if (mode === 'quiz') {
        runOne(holder, Quiz.pickFresh('records-quiz', window.RECORDS, function (o) { return o.id; },
          lastRec && lastRec.id), next, false);
      }
      else runInput(holder, next);
    }
    next();
  }

  /* ---------- Повтор из колоды ошибок ---------- */
  function labelOf(qid) {
    var rec = window.RECORDS_BY_ID[String(qid).replace('rec|', '')];
    return rec ? rec.q + ' (рекорды)' : qid;
  }

  function renderReview(container, qid, finish) {
    var rec = window.RECORDS_BY_ID[String(qid).replace('rec|', '')];
    if (!rec) { App.removeMistake(qid); finish(true); return; }
    runOne(container, rec, function (ok) { finish(ok); }, true);
  }

  window.RecordsView = { render: render, renderReview: renderReview, labelOf: labelOf };
  App.registerView('records', { render: render });
})();
