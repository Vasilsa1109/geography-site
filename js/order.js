/* Модуль «Порядок»: расставь 4 объекта по возрастанию или убыванию величины
   (высота, длина, площадь) или по хронологии. Кликай в нужном порядке. */
(function () {
  'use strict';

  var stats = { answered: 0, right: 0 };

  function DB() { return window.ORDER_DB || []; }
  function byId(o) { return o.id; }

  function fmtVal(v, unit) {
    if (unit) return (v > 0 ? v : Math.abs(v) + ' до н.э.') + ' ' + unit;
    return v < 0 ? Math.abs(v) + ' до н.э.' : (v < 1000 && v > 2000 ? '' : '') + String(v);
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Порядок'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Классика олимпиадного formats — сравнение: расставь четыре объекта по возрастанию или убыванию ' +
      'высоты, длины, площади или по хронологии. Кликай по карточкам в нужном порядке. ' +
      'Всего ' + DB().length + ' наборов.'));
    if (stats.answered) {
      intro.appendChild(Quiz.h('p', 'muted', 'В этой сессии: ' + stats.right + ' из ' + stats.answered + ' правильных.'));
    }
    container.appendChild(intro);
    runOne(container);
  }

  function runOne(container) {
    var set = Quiz.pickFresh('order-sets', DB(), byId);
    if (!set) return;
    var asc = Math.random() < 0.7;
    var items = Quiz.shuffle(set.items.slice());
    var picked = [];

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Порядок · сравнение</span>'));
    card.appendChild(Quiz.h('p', 'q-ask',
      'Расставь <b>' + (asc ? 'от меньшего к большему' : 'от большего к меньшему') + '</b>: ' +
      set.prompt + (set.unit ? ' (' + set.unit + ')' : '') + '.'));
    var status = Quiz.h('p', 'q-hint muted', 'Выбрано: 0 из 4');
    card.appendChild(status);
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    var done = false;
    items.forEach(function (it) {
      var b = Quiz.h('button', 'opt-btn', it.n);
      b.type = 'button';
      b.onclick = function () {
        if (done || b.disabled) return;
        b.disabled = true;
        b.className = 'opt-btn selected';
        picked.push(it);
        status.innerHTML = 'Выбрано: ' + picked.length + ' из 4' +
          ' <span class="muted">(' + picked.map(function (p) { return p.n; }).join(' → ') + ')</span>';
        if (picked.length >= items.length) {
          done = true;
          check();
        }
      };
      wrap.appendChild(b);
    });

    function check() {
      var vals = picked.map(function (p) { return p.v; });
      var okAsc = true, okDesc = true;
      for (var i = 1; i < vals.length; i++) {
        if (vals[i] <= vals[i - 1]) okAsc = false;
        if (vals[i] >= vals[i - 1]) okDesc = false;
      }
      var right = asc ? okAsc : okDesc;
      stats.answered += 1;
      if (right) stats.right += 1;
      Array.prototype.forEach.call(wrap.children, function (x, i) {
        x.className = 'opt-btn ' + (picked[i].v === sortedVals()[i] ? 'chosen-right' : 'chosen-wrong');
        x.innerHTML = (i + 1) + '. ' + picked[i].n + ' <span class="muted">(' + fmtVal(picked[i].v, set.unit) + ')</span>';
      });
      var correctOrder = sortedItems().map(function (p, i) {
        return (i + 1) + '. ' + p.n + ' (' + fmtVal(p.v, set.unit) + ')';
      }).join('; ');
      Quiz[right ? 'ok' : 'fail']();
      App.registerAnswer('order', set.id, right, 'Порядок', set.prompt, 12);
      Quiz.feedback(container, right, 'Верный порядок: ' + correctOrder + '.', set.e || '');
      Quiz.nextBtn(container, 'Следующий набор →', function () { render(container); });
    }

    function sortedItems() {
      return set.items.slice().sort(function (a, b) { return a.v - b.v; });
    }
    function sortedVals() {
      var v = set.items.map(function (p) { return p.v; }).sort(function (a, b) { return a - b; });
      return asc ? v : v.slice().reverse();
    }
  }

  App.registerView('order', { render: render });
})();
