/* Модуль «Культура»: национальные блюда, танцы, одежда, валюта и флаги 195 стран.
   Режимы: квиз с вариантами, квиз с вводом ответа, справочник с поиском. */
(function () {
  'use strict';

  var ATTRS = [
    { id: 'd', label: 'Блюдо', ask: 'Национальное блюдо', askRev: 'Какая страна считается родиной блюда' },
    { id: 't', label: 'Танец', ask: 'Народный танец', askRev: 'Родина танца' },
    { id: 'w', label: 'Одежда', ask: 'Элемент традиционной одежды', askRev: 'Родина одежды' },
    { id: 'cur', label: 'Валюта', ask: 'Денежная единица', askRev: 'Страна этой валюты' },
    { id: 'flag', label: 'Флаг', ask: 'Флаг', askRev: 'Какой флаг у страны' }
  ];

  function attrById(id) {
    for (var i = 0; i < ATTRS.length; i++) if (ATTRS[i].id === id) return ATTRS[i];
    return ATTRS[0];
  }
  function val(x, id) { return id === 'flag' ? x.f : x[id]; }
  function pool(id) {
    return window.WORLD.filter(function (x) { return val(x, id); });
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }

  /* Лояльная проверка текстового ответа: регистр, ё/е, знаки, псевдонимы. */
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[’'`´«»".,()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function isRight(user, x, id) {
    var u = norm(user);
    if (u.length < 2) return false;
    var cands = [val(x, id)];
    if (id === 'c' && x.a) cands = cands.concat(x.a);
    for (var i = 0; i < cands.length; i++) {
      var v = norm(cands[i]);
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

  /* ---------- Квиз с вариантами ---------- */
  function runChoice(container, attr, done) {
    var items = pool(attr.id);
    var x = pick(items);
    var rev = Math.random() < 0.4 && attr.id !== 'flag';
    var qid = attr.id + '|' + x.c;
    var correctVal = rev ? x.c : val(x, attr.id);

    var distractors = shuffle(items.filter(function (o) {
      return o !== x && (rev ? true : val(o, attr.id) !== val(x, attr.id));
    })).slice(0, 3);
    var options = shuffle(distractors.map(function (o) { return rev ? o.c : val(o, attr.id); }).concat([correctVal]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Культура · ' + attr.label + '</span>'));
    if (rev) {
      card.appendChild(Quiz.h('p', 'q-ask', attr.askRev + ' «' + val(x, attr.id) + '»?'));
    } else {
      var head = x.c + (attr.id === 'flag' ? '' : ' ' + x.f);
      card.appendChild(Quiz.h('p', 'q-ask', attr.ask + (attr.id === 'flag' ? ' — какая страна?' : ' — какая у страны «' + head + '»?')));
    }

    var wrap = Quiz.h('div', 'q-options');
    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var ok = opt === correctVal;
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (btn) {
            if (btn.textContent === correctVal) btn.className += ' chosen-right';
          });
        }
        Quiz.feedback(container, ok, correctVal,
          x.c + ' ' + x.f + ' — ' + attr.label.toLowerCase() + ': <b>' + val(x, attr.id) + '</b>');
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        App.registerAnswer('world', qid, ok, 'Культура', attr.label, 10);
        Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  /* ---------- Квиз с вводом ответа ---------- */
  function runInput(container, attr, done) {
    var items = pool(attr.id);
    var x = pick(items);
    var rev = Math.random() < 0.45;
    var qid = attr.id + '|' + x.c;
    var answer = rev ? x.c : val(x, attr.id);
    var extra = (x.a && x.a.length) ? ' (принимается также: ' + x.a.join(', ') + ')' : '';

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Культура · ' + attr.label + ' · ввод</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', rev ?
      attr.askRev + ' «' + val(x, attr.id) + '»?' :
      attr.ask + ' страны ' + x.f + ' <b>' + x.c + '</b> — впишите ответ.'));
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.placeholder = rev ? 'Страна' : 'Ответ';
    input.autocomplete = 'off';
    card.appendChild(input);
    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      var ok = isRight(input.value, x, rev ? 'c' : attr.id);
      Quiz.feedback(container, ok, answer,
        x.c + ' ' + x.f + ' — ' + attr.label.toLowerCase() + ': <b>' + val(x, attr.id) + '</b>' + extra);
      input.disabled = true;
      App.registerAnswer('world', qid, ok, 'Культура', attr.label, 12);
      Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
    };
    card.appendChild(check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    container.appendChild(card);
    input.focus();
  }

  /* ---------- Справочник с поиском ---------- */
  function runRef(container) {
    var search = document.createElement('input');
    search.className = 'text-input';
    search.type = 'text';
    search.placeholder = 'Поиск по стране, блюду, танцу, одежде или валюте';
    search.autocomplete = 'off';
    var list = Quiz.h('div', 'q-card theory-list');
    container.appendChild(search);
    container.appendChild(list);

    function draw() {
      var q = norm(search.value);
      list.innerHTML = '';
      var rows = window.WORLD.filter(function (x) {
        if (!q) return true;
        var hay = norm([x.c].concat(x.a || []).concat([x.d, x.t, x.w, x.cur]).join(' '));
        return hay.indexOf(q) !== -1;
      });
      rows.forEach(function (x) {
        var row = Quiz.h('div', 'deck-row world-row');
        row.innerHTML = '<span>' + x.f + ' <b>' + x.c + '</b></span><span class="muted">' +
          [x.d ? 'Блюдо: ' + x.d : null, x.t ? 'Танец: ' + x.t : null,
           x.w ? 'Одежда: ' + x.w : null, x.cur ? 'Валюта: ' + x.cur : null]
            .filter(Boolean).join(' · ') + '</span>';
        list.appendChild(row);
      });
      if (!rows.length) list.appendChild(Quiz.h('div', 'muted', 'Ничего не найдено.'));
    }
    search.addEventListener('input', draw);
    draw();
  }

  /* ---------- Общий вид ---------- */
  var attr = ATTRS[0];
  var useInput = false;

  function render(container, showRef) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Культура мира'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Национальные блюда, танцы, одежда, денежные единицы и флаги всех ' + window.WORLD.length +
      ' стран. Отвечайте выбором из вариантов или вписывайте ответ сами — проверка принимает ' +
      'сокращения, регистр и ё/е.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    ATTRS.forEach(function (a) {
      var n = pool(a.id).length;
      var b = Quiz.h('button', 'chip-btn' + (a.id === attr.id ? ' active' : ''), a.label + ' (' + n + ')');
      b.type = 'button';
      b.onclick = function () { attr = a; render(container); };
      tabs.appendChild(b);
    });
    var refBtn = Quiz.h('button', 'chip-btn', 'Справочник');
    refBtn.type = 'button';
    refBtn.onclick = function () { renderRef(container); };
    tabs.appendChild(refBtn);
    container.appendChild(tabs);

    if (attr.id !== 'flag') {
      var fmtRow = Quiz.h('div', 'q-options');
      [['choice', 'Варианты'], ['input', 'Ввод']].forEach(function (f) {
        var b = Quiz.h('button', 'chip-btn' + ((f[0] === 'input') === useInput ? ' active' : ''), f[1]);
        b.type = 'button';
        b.onclick = function () { useInput = f[0] === 'input'; render(container); };
        fmtRow.appendChild(b);
      });
      container.appendChild(fmtRow);
    }

    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      Quiz.clear(holder);
      if (useInput && attr.id !== 'flag') runInput(holder, attr, next);
      else runChoice(holder, attr, next);
    }
    next();
  }

  function renderRef(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Культура мира — справочник'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Все ' + window.WORLD.length + ' стран: блюда, танцы, одежда и валюты. Ищите по любому слову.'));
    var back = Quiz.h('button', 'chip-btn', 'Вернуться к квизу');
    back.type = 'button';
    back.onclick = function () { render(container); };
    intro.appendChild(back);
    container.appendChild(intro);
    runRef(container);
  }

  /* ---------- Повтор из колоды ошибок ---------- */
  function labelOf(qid) {
    var parts = (qid || '').split('|');
    if (parts.length !== 2) return qid;
    var x = window.WORLD.filter(function (o) { return o.c === parts[1]; })[0];
    if (!x) return qid;
    if (parts[0] === 'flag') return 'Флаг — ' + x.c;
    var a = attrById(parts[0]);
    return a.label + ' — ' + x.c + ': ' + (val(x, parts[0]) || '');
  }

  function renderReview(container, qid, finish) {
    var parts = (qid || '').split('|');
    var x = window.WORLD.filter(function (o) { return o.c === parts[1]; })[0];
    var attr = attrById(parts[0]);
    if (!x || !val(x, attr.id)) { App.removeMistake(qid); finish(true); return; }

    var items = pool(attr.id);
    var options = shuffle(items.filter(function (o) {
      return o !== x && val(o, attr.id) !== val(x, attr.id);
    }).slice(0, 40)).slice(0, 3).map(function (o) { return val(o, attr.id); }).concat([val(x, attr.id)]);
    shuffle(options);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · ' + attr.label + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', attr.ask + ' — какая у страны «' + x.c + ' ' + x.f + '»?'));
    var wrap = Quiz.h('div', 'q-options');
    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var ok = opt === val(x, attr.id);
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        Quiz.feedback(container, ok, val(x, attr.id),
          x.c + ' ' + x.f + ' — ' + attr.label.toLowerCase() + ': <b>' + val(x, attr.id) + '</b>');
        finish(ok);
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  window.WorldView = { render: render, renderReview: renderReview, labelOf: labelOf };
  App.registerView('culture', { render: render });
})();
