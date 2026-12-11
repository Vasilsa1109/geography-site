/* Модуль «Задачи»: формулы на выбор, конструктор, генератор расчётных задач, справочник. */
(function () {
  'use strict';

  var MODE = { match: 'Сопоставление', build: 'Конструктор', tasks: 'Задачи', ref: 'Справочник' };

  /* ---------- Служебное ---------- */
  function rnd(min, max, step) {
    step = step || 1;
    var n = Math.floor((max - min) / step) + 1;
    return min + step * Math.floor(Math.random() * n);
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }
  function fmt(n) {
    return (Math.round(n * 100) / 100).toString().replace('.', ',');
  }
  function parseNum(s) {
    if (typeof s !== 'string') return NaN;
    var v = s.trim().replace(/\s+/g, '').replace(',', '.');
    return parseFloat(v);
  }
  function closeEnough(user, answer, tolPct, tolAbs) {
    if (isNaN(user)) return false;
    var tol = Math.max(tolAbs || 0, Math.abs(answer) * (tolPct === undefined ? 1 : tolPct) / 100);
    return Math.abs(user - answer) <= tol + 1e-9;
  }

  /* ---------- Генераторы расчётных задач ---------- */
  var GEN = {
    'scale-dist': function () {
      var m = pick([10000, 25000, 50000, 100000, 500000, 1000000]);
      var s = rnd(2, 14), kmPerCm = m / 100000;
      var km = s * kmPerCm;
      return { text: 'На карте масштаба 1:' + fmt(m) + ' отрезок составляет ' + s + ' см. ' +
        'Какое расстояние на местности (в км) он изображает?',
        answer: km, unit: 'км', tolPct: 1,
        steps: ['1 см карты = ' + fmt(kmPerCm) + ' км местности (убрали 5 нулей у ' + fmt(m) + ').',
                s + ' см × ' + fmt(kmPerCm) + ' км = ' + fmt(km) + ' км.'] };
    },
    'scale-area': function () {
      var pair = pick([[25000, 160], [50000, 40], [100000, 10]]);
      var s = rnd(2, 20, 2);
      return { text: 'Пастбище площадью ' + s + ' км² изображено на карте масштаба 1:' + fmt(pair[0]) + '. ' +
        'Сколько см² оно занимает на карте?',
        answer: s * pair[1], unit: 'см²', tolPct: 1,
        steps: ['1 км² = 10¹⁰ см²; площадь уменьшается в M² = ' + fmt(pair[0]) + '² раз.',
                'На карте: ' + fmt(s) + ' км² × 10¹⁰ / ' + fmt(pair[0]) + '² = ' + fmt(s * pair[1]) + ' см².'] };
    },
    'local-time': function () {
      var a = rnd(0, 60), d = rnd(2, 45);
      var b = a + d;
      return { text: 'Пункт A лежит на ' + a + '° в.д., пункт B — на ' + b + '° в.д. ' +
        'На сколько минут местное время в B опережает время в A?',
        answer: d * 4, unit: 'мин', tolPct: 0, tolAbs: 0,
        steps: ['Разница долгот: ' + d + '°.',
                d + '° × 4 мин = ' + (d * 4) + ' мин. B восточнее — время больше.'] };
    },
    'sun-height': function () {
      var phi = rnd(-60, 66);
      var season = pick([['в день равноденствия', 0], ['22 июня', 23.5], ['22 декабря', -23.5]]);
      var h = 90 - Math.abs(phi - season[1]);
      var pol = phi < 0 ? 'ю.ш.' : 'с.ш.';
      return { text: 'Определите полуденную высоту Солнца в пункте на широте ' + Math.abs(phi) + '° ' + pol + ' ' + season[0] + '.',
        answer: h, unit: '°', tolPct: 0, tolAbs: 0.1,
        steps: ['Склонение Солнца δ = ' + fmt(season[1]) + '°.',
                'h = 90° − |' + phi + ' − ' + fmt(season[1]) + '| = 90° − ' + fmt(Math.abs(phi - season[1])) + '° = ' + fmt(h) + '°.'] };
    },
    'azimuth-back': function () {
      var a = rnd(1, 359);
      var back = a < 180 ? a + 180 : a - 180;
      return { text: 'Прямой азимут на холм — ' + a + '°. Чему равен обратный азимут?',
        answer: back, unit: '°', tolPct: 0, tolAbs: 0,
        steps: ['Азимут ' + a + '° ' + (a < 180 ? 'меньше' : 'больше') + ' 180°, поэтому ' + (a < 180 ? 'прибавляем' : 'вычитаем') + ' 180°.',
                'Обратный азимут: ' + back + '°.'] };
    },
    'temp-alt': function () {
      var t1 = rnd(2, 28), h = rnd(3, 42) * 250;
      var t2 = t1 - h / 100 * 0.6;
      return { text: 'У подножия горы температура +' + t1 + ' °C. Какова температура на вершине на высоте ' + fmt(h) + ' м?',
        answer: t2, unit: '°C', tolPct: 0, tolAbs: 0.1,
        steps: ['Подъём на ' + fmt(h) + ' м = ' + fmt(h / 100) + ' сотен метров.',
                'Падение: ' + fmt(h / 100) + ' × 0,6 °C = ' + fmt(h * 0.006) + ' °C.',
                't на вершине = ' + t1 + ' − ' + fmt(h * 0.006) + ' = ' + fmt(t2) + ' °C.'] };
    },
    'pressure-alt': function () {
      var p1 = rnd(720, 770, 5), h = rnd(5, 60) * 21;
      var p2 = p1 - h / 10.5;
      return { text: 'У подножия давление ' + p1 + ' мм рт. ст. Определите давление на высоте ' + fmt(h) + ' м (мм рт. ст.).',
        answer: p2, unit: 'мм рт. ст.', tolPct: 1,
        steps: ['Падение: ' + fmt(h) + ' м / 10,5 = ' + fmt(h / 10.5) + ' мм рт. ст.',
                'P = ' + p1 + ' − ' + fmt(h / 10.5) + ' ≈ ' + fmt(p2) + ' мм рт. ст.'] };
    },
    'humidity': function () {
      var a = rnd(3, 19), A = pick([20, 25, 30]);
      while (a >= A) a = rnd(3, 19);
      return { text: 'Абсолютная влажность воздуха ' + a + ' г/м³, максимальное насыщение при этой температуре — ' + A + ' г/м³. Относительная влажность (%).',
        answer: a / A * 100, unit: '%', tolPct: 1,
        steps: ['RH = ' + a + ' / ' + A + ' × 100 = ' + fmt(a / A * 100) + '%.'] };
    },
    'moisture': function () {
      var o = rnd(15, 60) * 10, e = rnd(20, 60) * 10;
      return { text: 'Годовые осадки — ' + fmt(o) + ' мм, испаряемость — ' + fmt(e) + ' мм. Коэффициент увлажнения (округлите до сотых).',
        answer: o / e, unit: '', tolPct: 2,
        steps: ['K = O / E = ' + fmt(o) + ' / ' + fmt(e) + ' ≈ ' + fmt(o / e) + '.',
                (o / e > 1 ? 'K > 1 — увлажнение избыточное.' : o / e < 0.3 ? 'K < 0,3 — увлажнение скудное.' : 'Увлажнение достаточное/неустойчивое.')] };
    },
    'gtk': function () {
      var o = rnd(15, 55) * 10, t = rnd(18, 40) * 100;
      return { text: 'За тёплый период выпало ' + fmt(o) + ' мм осадков, сумма активных температур (среднесуточные >10 °C) — ' + fmt(t) + '°. Рассчитайте ГТК (до сотых).',
        answer: o / (0.1 * t), unit: '', tolPct: 2,
        steps: ['0,1 × Σt = 0,1 × ' + fmt(t) + ' = ' + fmt(0.1 * t) + '.',
                'ГТК = ' + fmt(o) + ' / ' + fmt(0.1 * t) + ' ≈ ' + fmt(o / (0.1 * t)) + '.',
                (o / (0.1 * t) < 1 ? 'ГТК < 1 — условия засушливые.' : 'ГТК ≥ 1 — увлажнение достаточное.')] };
    },
    'river-slope': function () {
      var hI = rnd(10, 60) * 10, hU = rnd(1, 9) * 10, L = rnd(4, 20) * 25;
      return { text: 'Река длиной ' + fmt(L) + ' км начинается на высоте ' + fmt(hI) + ' м и впадает в озеро на высоте ' + fmt(hU) + ' м. Уклон реки (м/км, до сотых).',
        answer: (hI - hU) / L, unit: 'м/км', tolPct: 1,
        steps: ['Падение: ' + fmt(hI) + ' − ' + fmt(hU) + ' = ' + fmt(hI - hU) + ' м.',
                'Уклон: ' + fmt(hI - hU) + ' / ' + fmt(L) + ' = ' + fmt((hI - hU) / L) + ' м/км.'] };
    },
    'discharge': function () {
      var s = rnd(10, 90) / 10, v = rnd(4, 30) / 10;
      return { text: 'Площадь живого сечения реки ' + fmt(s) + ' м², средняя скорость течения ' + fmt(v) + ' м/с. Расход воды (м³/с).',
        answer: s * v, unit: 'м³/с', tolPct: 1,
        steps: ['Q = S × v = ' + fmt(s) + ' × ' + fmt(v) + ' = ' + fmt(s * v) + ' м³/с.'] };
    },
    'annual-flow': function () {
      var q = rnd(50, 180) * 10;
      return { text: 'Средний многолетний расход воды в устье — ' + fmt(q) + ' м³/с. Годовой сток реки (км³, до целых).',
        answer: q * 31536000 / 1e9, unit: 'км³', tolPct: 1,
        steps: ['В году 31 536 000 с.',
                'W = ' + fmt(q) + ' × 31 536 000 ≈ ' + fmt(q * 31536000 / 1e6) + ' млн м³ = ' + fmt(q * 31536000 / 1e9) + ' км³.'] };
    },
    'salinity': function () {
      var m = rnd(10, 50), g = rnd(2, 9) * 10 + rnd(1, 9);
      return { text: 'В ' + m + ' кг морской воды растворено ' + g + ' г солей. Определите солёность (‰).',
        answer: g / m, unit: '‰', tolPct: 1,
        steps: ['S = ' + g + ' г / ' + m + ' кг = ' + fmt(g / m) + ' ‰.'] };
    },
    'nat-growth': function () {
      var n = rnd(20, 200) * 5, r = rnd(30, 130) * 5, d = rnd(10, Math.floor(r / 5) - 1) * 5;
      return { text: 'В стране с населением ' + fmt(n * 1000) + ' человек за год родилось ' + fmt(r * 1000) + ', умерло ' + fmt(d * 1000) + '. Естественный прирост (‰, до десятых).',
        answer: (r - d) / n, unit: '‰', tolPct: 1,
        steps: ['Прирост в людях: ' + fmt(r * 1000) + ' − ' + fmt(d * 1000) + ' = ' + fmt((r - d) * 1000) + '.',
                'ЕП = ' + fmt((r - d) * 1000) + ' / ' + fmt(n * 1000) + ' × 1000 = ' + fmt((r - d) / n) + ' ‰.'] };
    },
    'density': function () {
      var n = rnd(20, 200) * 5, s = rnd(10, 80) * 5;
      return { text: 'Население страны — ' + fmt(n * 1000) + ' человек на территории ' + fmt(s * 100) + ' км². Плотность населения (чел/км², до десятых).',
        answer: n * 1000 / (s * 100), unit: 'чел/км²', tolPct: 1,
        steps: ['ρ = ' + fmt(n * 1000) + ' / ' + fmt(s * 100) + ' ≈ ' + fmt(n * 1000 / (s * 100)) + ' чел/км².'] };
    },
    'urbanization': function () {
      var total = rnd(60, 300) * 5, share = rnd(30, 85) / 100;
      var city = Math.round(total * share);
      return { text: 'Из ' + fmt(total * 1000) + ' жителей страны в городах живёт ' + fmt(city * 1000) + '. Уровень урбанизации (%).',
        answer: city / total * 100, unit: '%', tolPct: 1,
        steps: ['U = ' + fmt(city * 1000) + ' / ' + fmt(total * 1000) + ' × 100 ≈ ' + fmt(city / total * 100) + '%.'] };
    },
    'res-years': function () {
      var res = pick([['нефти (млн т)', rnd(20, 90) * 10, rnd(2, 18) * 5],
                      ['угля (млн т)', rnd(50, 200) * 10, rnd(2, 25) * 10],
                      ['меди (млн т)', rnd(6, 40) * 5, rnd(2, 15)]]);
      return { text: 'Разведанные запасы ' + res[0] + ' — ' + fmt(res[1]) + ', годовая добыча — ' + fmt(res[2]) + '. Ресурсообеспеченность (лет, до десятых).',
        answer: res[1] / res[2], unit: 'лет', tolPct: 1,
        steps: ['R = Запасы / Добыча = ' + fmt(res[1]) + ' / ' + fmt(res[2]) + ' ≈ ' + fmt(res[1] / res[2]) + ' лет.'] };
    },
    'res-person': function () {
      var res = rnd(20, 90) * 10, n = rnd(20, 200) * 5;
      return { text: 'Запасы угля в стране — ' + fmt(res) + ' млн т, население — ' + fmt(n) + ' млн человек. Запасы на душу населения (т/человека).',
        answer: res * 1e6 / (n * 1e6), unit: 'т/чел', tolPct: 1,
        steps: ['R = ' + fmt(res) + ' млн т / ' + fmt(n) + ' млн чел = ' + fmt(res / n) + ' т на человека.'] };
    },
    'gdp-person': function () {
      var gdp = rnd(20, 400) * 5, n = rnd(20, 200) * 5;
      return { text: 'ВВП страны — ' + fmt(gdp) + ' млрд $, население — ' + fmt(n) + ' млн человек. ВВП на душу населения (тыс. $).',
        answer: gdp / n, unit: 'тыс. $', tolPct: 1,
        steps: ['ВВП(душу) = ' + fmt(gdp) + ' млрд $ / ' + fmt(n) + ' млн чел = ' + fmt(gdp / n) + ' тыс. $/чел.'] };
    },
    'freight': function () {
      var m = rnd(20, 200) * 5, l = rnd(4, 30) * 50;
      return { text: 'По железной дороге перевезено ' + fmt(m * 10) + ' тыс. т груза на расстояние ' + fmt(l) + ' км. Грузооборот (млн т·км).',
        answer: m * 10 * l / 1000, unit: 'млн т·км', tolPct: 1,
        steps: ['P = ' + fmt(m * 10) + ' тыс. т × ' + fmt(l) + ' км = ' + fmt(m * 10 * l) + ' тыс. т·км = ' + fmt(m * 10 * l / 1000) + ' млн т·км.'] };
    }
  };

  /* ---------- Экраны ---------- */
  function subNav(container, active, go) {
    var bar = Quiz.h('div', 'q-options');
    Object.keys(MODE).forEach(function (key) {
      var b = Quiz.h('button', 'chip-btn' + (key === active ? ' active' : ''), MODE[key]);
      b.type = 'button';
      b.onclick = function () { go(key); };
      bar.appendChild(b);
    });
    container.appendChild(bar);
  }

  /* 1. Сопоставление: показателю — его формула */
  function runMatch(container) {
    var f = pick(window.FORMULAS);
    var wrong = shuffle(window.FORMULAS.filter(function (x) {
      return x.id !== f.id && x.area === f.area;
    })).slice(0, 3);
    while (wrong.length < 3) {
      var extra = pick(window.FORMULAS);
      if (extra.id !== f.id && wrong.indexOf(extra) === -1) wrong.push(extra);
    }
    Quiz.clear(container);
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Сопоставление · ' + f.area + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', f.name));
    var opts = shuffle([f].concat(wrong));
    var done = false, btns = [];
    opts.forEach(function (o) {
      var b = Quiz.h('button', 'opt-btn opt-formula', o.expr);
      b.type = 'button';
      b.dataset.fid = o.id;
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        var ok = o.id === f.id;
        btns.forEach(function (x) { x.disabled = true; });
        b.classList.add(ok ? 'chosen-right' : 'chosen-wrong');
        if (!ok) btns.forEach(function (x) { if (x.dataset.fid === f.id) x.classList.add('chosen-right'); });
        App.registerAnswer('calc', 'match:' + f.id, ok, f.area, 'Формулы', 10);
        Quiz.feedback(container, ok, f.name, '<b>' + f.expr + '</b><br>' + f.legend);
        var next = Quiz.h('button', 'primary next-btn', 'Дальше →');
        next.type = 'button';
        next.onclick = function () { runMatch(container); };
        container.appendChild(next);
      });
      btns.push(b);
      card.appendChild(b);
    });
    container.appendChild(card);
  }

  /* 2. Конструктор: собрать формулу из блоков */
  function runBuild(container) {
    var f = pick(window.FORMULAS);
    Quiz.clear(container);
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Конструктор · ' + f.area + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Соберите формулу: ' + f.name));
    card.appendChild(Quiz.h('p', 'muted', f.legend));

    var slot = Quiz.h('div', 'build-slot muted', 'Кликайте блоки в правильном порядке…');
    card.appendChild(slot);
    var done = false, chosen = [];
    var bank = Quiz.h('div', 'q-options');
    shuffle(f.blocks.map(function (t, i) { return { t: t, i: i }; })).forEach(function (tok) {
      var b = Quiz.h('button', 'chip-btn', tok.t);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (done || b.disabled) return;
        chosen.push(tok.i);
        b.disabled = true;
        slot.textContent = chosen.map(function (i) { return f.blocks[i]; }).join('  ');
      });
      bank.appendChild(b);
    });
    card.appendChild(bank);

    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      if (done) return;
      done = true;
      var ok = chosen.length === f.blocks.length &&
        chosen.every(function (v, i) { return v === i; });
      App.registerAnswer('calc', 'build:' + f.id, ok, f.area, 'Формулы', ok ? 15 : 10);
      Quiz.feedback(container, ok, f.expr,
        'Правильный порядок: ' + f.blocks.join(' ') + '<br>Разбор: ' + f.steps.join(' → '));
      var next = Quiz.h('button', 'primary next-btn', 'Следующая формула →');
      next.type = 'button';
      next.onclick = function () { runBuild(container); };
      container.appendChild(next);
    };
    card.appendChild(check);
    container.appendChild(card);
  }

  /* 3. Задачи: генератор с проверкой и допуском */
  var taskFilter = 'Все';

  function runTask(container, forcedId) {
    var ids = Object.keys(GEN).filter(function (id) {
      return taskFilter === 'Все' || window.FORMULAS_BY_ID[id] &&
        window.FORMULAS_BY_ID[id].area === taskFilter;
    });
    if (!ids.length) ids = Object.keys(GEN);
    var id = forcedId || pick(ids);
    var f = window.FORMULAS_BY_ID[id];
    var task = GEN[id]();
    Quiz.clear(container);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Задача · ' + f.area + ' · ' + f.name + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', task.text));

    var row = Quiz.h('div', 'answer-row');
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.autocomplete = 'off';
    input.placeholder = 'Ответ';
    if (task.unit) row.appendChild(Quiz.h('span', 'answer-unit', task.unit));
    row.insertBefore(input, row.firstChild);
    card.appendChild(row);
    card.appendChild(Quiz.h('p', 'muted', 'Допускается запятая или точка. Ответ считается верным с точностью до 1%.'));

    var done = false;
    var reveal = function (counted) {
      var box = Quiz.h('div', 'q-hint');
      box.appendChild(Quiz.h('div', 'theory-facts-title', 'Решение по шагам'));
      var ol = document.createElement('ol');
      task.steps.forEach(function (s) {
        var li = document.createElement('li');
        li.textContent = s;
        ol.appendChild(li);
      });
      box.appendChild(ol);
      card.appendChild(box);
      if (counted) {
        var next = Quiz.h('button', 'primary next-btn', 'Новая задача →');
        next.type = 'button';
        next.onclick = function () { runTask(container); };
        card.appendChild(next);
      }
    };

    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      if (done) return;
      var user = parseNum(input.value);
      if (isNaN(user)) { input.classList.add('urgent'); return; }
      done = true;
      var ok = closeEnough(user, task.answer, task.tolPct, task.tolAbs);
      input.disabled = true;
      check.disabled = true;
      App.registerAnswer('calc', id, ok, f.area, 'Расчёты', ok ? 20 : 8);
      Quiz.feedback(container, ok, f.name, 'Верный ответ: <b>' + fmt(task.answer) + (task.unit ? ' ' + task.unit : '') + '</b>');
      reveal(true);
    };
    card.appendChild(check);

    var showBtn = Quiz.h('button', 'secondary next-btn', 'Сдаться и посмотреть решение');
    showBtn.type = 'button';
    showBtn.onclick = function () {
      if (done) return;
      done = true;
      check.disabled = true;
      App.registerAnswer('calc', id, false, f.area, 'Расчёты', 0);
      Quiz.feedback(container, false, f.name, 'Верный ответ: <b>' + fmt(task.answer) + (task.unit ? ' ' + task.unit : '') + '</b>');
      reveal(true);
    };
    card.appendChild(showBtn);
    container.appendChild(card);

    input.focus();
  }

  /* 4. Справочник */
  function runRef(container) {
    Quiz.clear(container);
    var filters = ['Все', 'Картография', 'Атмосфера', 'Гидрология', 'Население'];
    var bar = Quiz.h('div', 'q-options');
    filters.forEach(function (flt) {
      var b = Quiz.h('button', 'chip-btn' + (flt === refFilter ? ' active' : ''), flt);
      b.type = 'button';
      b.onclick = function () { refFilter = flt; runRef(container); };
      bar.appendChild(b);
    });
    container.appendChild(bar);

    window.FORMULAS.filter(function (f) { return refFilter === 'Все' || f.area === refFilter; })
      .forEach(function (f) {
        var card = Quiz.h('div', 'q-card');
        card.appendChild(Quiz.h('h2', 'src-title', f.name));
        card.appendChild(Quiz.h('p', 'ref-formula', f.expr));
        card.appendChild(Quiz.h('p', 'muted', f.legend));
        var ul = Quiz.h('ul', 'theory-list');
        f.steps.forEach(function (s) {
          var li = document.createElement('li');
          li.textContent = s;
          ul.appendChild(li);
        });
        card.appendChild(ul);
        card.appendChild(Quiz.h('p', 'muted', 'Блоки конструктора: ' + f.blocks.join('  ')));
        container.appendChild(card);
      });
  }
  var refFilter = 'Все';

  /* ---------- Роутер раздела ---------- */
  var mode = 'tasks';

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Задачи и формулы'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Формулы, конструктор, генератор расчётных задач и справочник. Числа в задачах каждый раз новые — ' +
      'решение проверяется с точностью до 1%, запятая и точка равнозначны.'));
    container.appendChild(intro);

    subNav(container, mode, function (m) { mode = m; render(container); });

    var holder = Quiz.h('div');
    container.appendChild(holder);

    if (mode === 'tasks') {
      var flt = Quiz.h('div', 'q-options');
      ['Все', 'Картография', 'Атмосфера', 'Гидрология', 'Население'].forEach(function (fltName) {
        var b = Quiz.h('button', 'chip-btn' + (fltName === taskFilter ? ' active' : ''), fltName);
        b.type = 'button';
        b.onclick = function () { taskFilter = fltName; render(container); };
        flt.appendChild(b);
      });
      container.insertBefore(flt, holder);
      runTask(holder);
    } else if (mode === 'match') {
      runMatch(holder);
    } else if (mode === 'build') {
      runBuild(holder);
    } else {
      runRef(holder);
    }
  }

  /* Повтор из колоды ошибок: новый экземпляр того же шаблона */
  function renderReview(container, formulaId, finish) {
    var task = GEN[formulaId]();
    var f = window.FORMULAS_BY_ID[formulaId];
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · ' + f.name + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', task.text));
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.placeholder = 'Ответ';
    card.appendChild(input);
    if (task.unit) card.appendChild(Quiz.h('span', 'answer-unit', task.unit));
    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      var user = parseNum(input.value);
      var ok = closeEnough(user, task.answer, task.tolPct, task.tolAbs);
      Quiz.feedback(container, ok, f.name, task.steps.join('<br>'));
      finish(ok);
    };
    card.appendChild(check);
    container.appendChild(card);
  }

  window.CalcView = { render: render, renderReview: renderReview };
  App.registerView('calc', { render: render });
})();
