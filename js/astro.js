/* Модуль «Астрономия»: разбор решения астрономических задач с чертежами (SVG)
   и тренажёр: высота Солнца, тень, местное/поясное время, зенит, полярный день/ночь. */
(function () {
  'use strict';

  var KIND = {
    sun: 'Высота Солнца', shadow: 'Тень', local: 'Местное время',
    extremes: 'Максимум/минимум за год', zenith: 'Солнце в зените',
    polar: 'Полярный день и ночь', belt: 'Поясное время',
    lat: 'Обратная задача: широта', lon: 'Обратная задача: долгота'
  };
  var DATES = [['22 марта', 0], ['22 июня', 23.5], ['22 декабря', -23.5]];

  function rnd(min, max, step) {
    step = step || 1;
    var n = Math.floor((max - min) / step) + 1;
    return +(min + step * Math.floor(Math.random() * n)).toFixed(1);
  }
  function rndInt(min, max) { return Math.floor(rnd(min, max + 1, 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }
  function parseNum(s) {
    if (typeof s !== 'string') return NaN;
    return parseFloat(s.trim().replace(/\s+/g, '').replace(',', '.'));
  }
  function closeEnough(user, answer, tolAbs, tolPct) {
    if (isNaN(user)) return false;
    var tol = Math.max(tolAbs || 0, Math.abs(answer) * (tolPct || 0) / 100);
    return Math.abs(user - answer) <= tol + 1e-9;
  }
  function fmt(n) { return (Math.round(n * 100) / 100).toString().replace('.', ','); }

  /* ---------- Чертежи (SVG) ---------- */
  function svgWrap(w, h, inner) {
    return '<svg class="astro-svg" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + '</svg>';
  }
  function txt(x, y, s, cls, anchor) {
    return '<text x="' + x + '" y="' + y + '" class="astro-t ' + (cls || '') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  }

  /* Полуденная высота: горизонт, зенит, луч, угол h */
  function drawSunHeight() {
    var s = '';
    s += '<line x1="40" y1="170" x2="380" y2="170" stroke="#7a8794" stroke-width="2"/>';
    s += txt(60, 188, 'горизонт', '', 'start');
    s += '<line x1="210" y1="170" x2="210" y2="30" stroke="#7a8794" stroke-width="1.5" stroke-dasharray="5 4"/>';
    s += txt(210, 22, 'зенит', 'astro-prec');
    s += '<circle cx="360" cy="30" r="14" fill="#f0b429"/>';
    s += txt(360, 58, 'Солнце');
    s += '<line x1="210" y1="170" x2="352" y2="38" stroke="#d1495b" stroke-width="2"/>';
    s += '<path d="M 210 120 A 50 50 0 0 1 244 133" fill="none" stroke="#2a7a4b" stroke-width="1.5"/>';
    s += txt(238, 112, 'h', 'astro-ok');
    s += '<circle cx="210" cy="170" r="4" fill="#2b3a4a"/>';
    s += txt(210, 148, 'наблюдатель', 'astro-prec', 'start');
    return svgWrap(420, 200, s);
  }

  /* Тень от гномона: прямоугольный треугольник */
  function drawShadow() {
    var s = '';
    s += '<line x1="50" y1="180" x2="380" y2="180" stroke="#7a8794" stroke-width="2"/>';
    s += '<line x1="230" y1="180" x2="230" y2="60" stroke="#2b3a4a" stroke-width="5"/>';
    s += txt(230, 50, 'столб H', 'astro-prec');
    s += '<circle cx="330" cy="20" r="13" fill="#f0b429"/>';
    s += '<line x1="330" y1="26" x2="150" y2="180" stroke="#d1495b" stroke-width="2"/>';
    s += '<line x1="150" y1="180" x2="230" y2="180" stroke="#4a90c2" stroke-width="6" opacity="0.5"/>';
    s += txt(190, 198, 'тень L', 'astro-prec');
    s += '<path d="M 170 180 A 24 24 0 0 0 175 164" fill="none" stroke="#2a7a4b" stroke-width="1.5"/>';
    s += txt(162, 156, 'h', 'astro-ok');
    s += txt(330, 44, 'луч Солнца', 'astro-prec');
    return svgWrap(420, 210, s);
  }

  /* Глобус в июне: наклонная ось, лучи, тропики и круг */
  function drawGlobeJune() {
    var s = '';
    var cx = 190, cy = 130, r = 80;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#dfeaf2" stroke="#7a8794" stroke-width="2"/>';
    s += '<line x1="' + (cx - 62) + '" y1="' + (cy - 90) + '" x2="' + (cx + 62) + '" y2="' + (cy + 90) + '" stroke="#2b3a4a" stroke-width="2"/>';
    s += txt(cx + 70, cy + 92, 'ось', 'astro-prec', 'start');
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="22" fill="none" stroke="#2a7a4b" stroke-width="1.5"/>';
    s += txt(cx - r - 26, cy + 4, 'экватор', 'astro-ok', 'start');
    [23.5, -23.5].forEach(function (dy, i) {
      s += '<ellipse cx="' + cx + '" cy="' + (cy + dy * 2.2) + '" rx="' + Math.round(r * 0.97) + '" ry="18" fill="none" stroke="#4a90c2" stroke-width="1.2" stroke-dasharray="4 3"/>';
      s += txt(cx + r + 8, cy + dy * 2.2 + 4, (i === 0 ? 'тропик +23,5°' : 'тропик −23,5°'), 'astro-prec', 'start');
    });
    [66.5, -66.5].forEach(function (dy, i) {
      s += '<ellipse cx="' + cx + '" cy="' + (cy + dy * 1.12) + '" rx="' + Math.round(r * 0.72) + '" ry="10" fill="none" stroke="#d1495b" stroke-width="1.2" stroke-dasharray="3 3"/>';
      s += txt(cx + r + 8, cy + dy * 1.12 + 4, (i === 0 ? 'полярный круг' : ''), 'astro-prec', 'start');
    });
    for (var i = 0; i < 5; i++) {
      var y = 60 + i * 30;
      s += '<line x1="400" y1="' + y + '" x2="318" y2="' + y + '" stroke="#f0b429" stroke-width="2"/>';
      s += '<path d="M 318 ' + y + ' l 8 -3 v 6 z" fill="#f0b429"/>';
    }
    s += txt(400, 44, 'параллельные лучи', 'astro-prec', 'start');
    return svgWrap(560, 260, s);
  }

  /* Терминатор и полярный день */
  function drawTerminator() {
    var s = '';
    var cx = 200, cy = 120, r = 80;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f7efd8" stroke="#7a8794" stroke-width="2"/>';
    s += '<path d="M ' + cx + ' ' + (cy - r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + ' Z" fill="#2b3a4a" opacity="0.75"/>';
    s += '<line x1="' + cx + '" y1="' + (cy - r - 14) + '" x2="' + cx + '" y2="' + (cy + r + 14) + '" stroke="#2b3a4a" stroke-width="1.5"/>';
    s += txt(cx, cy - r - 22, 'к полюсу (ночь)', 'astro-prec');
    s += txt(cx + 56, cy - r + 16, 'полярный', 'astro-ok');
    s += txt(cx + 56, cy - r + 32, 'день', 'astro-ok');
    s += txt(cx - 56, cy - r + 16, 'полярная', 'astro-prec');
    s += txt(cx - 56, cy - r + 32, 'ночь', 'astro-prec');
    s += txt(cx, cy + r + 34, 'терминатор делит Землю на день и ночь; вид сбоку в июне', 'astro-prec');
    s += '<circle cx="' + (cx + r + 70) + '" cy="' + cy + '" r="14" fill="#f0b429"/>';
    s += txt(cx + r + 70, cy + 34, 'Солнце');
    return svgWrap(460, 240, s);
  }

  /* Лента часовых поясов */
  function drawZones() {
    var s = '';
    s += '<rect x="30" y="70" width="500" height="44" fill="#dfeaf2" stroke="#7a8794" stroke-width="1.5"/>';
    for (var i = 0; i <= 12; i++) {
      var x = 30 + i * 41.6;
      s += '<line x1="' + x + '" y1="70" x2="' + x + '" y2="114" stroke="#7a8794" stroke-width="1"/>';
    }
    var labels = ['UTC−12', '−8', '−4', '0', '+4', '+8', '+12'];
    labels.forEach(function (lb, i) {
      s += txt(30 + i * 83.3, 134, lb, 'astro-prec');
    });
    s += '<circle cx="196.6" cy="92" r="5" fill="#d1495b"/>';
    s += txt(196.6, 60, 'Гринвич, 0', 'astro-ok');
    s += txt(280, 160, 'К востоку — время больше (+), к западу — меньше (−)', 'astro-prec');
    return svgWrap(560, 175, s);
  }

  /* ---------- Разбор и чертежи ---------- */
  function runLearn(container) {
    var cards = [];

    cards.push({
      title: '1. Полуденная высота Солнца',
      body: '<b>Формула:</b> h = 90° − |φ − δ|, где φ — широта места, δ — склонение Солнца.<br>' +
        '<b>Склонение:</b> 22 марта и 22 сентября δ = 0°; 22 июня δ = +23,5°; 22 декабря δ = −23,5°.<br>' +
        '<b>Алгоритм:</b> 1) определи δ по дате; 2) вычти широту из склонения (учитывай знаки!); ' +
        '3) возьми модуль; 4) вычти из 90°.<br>' +
        '<b>На чертеже:</b> горизонт — горизонтальная линия, зенит — отвесная линия вверх от наблюдателя, ' +
        'луч Солнца — под углом h к горизонту, угол h отмечай дугой. ' +
        'Высоту всегда измеряют от горизонта до луча, а не от зенита!',
      svg: drawSunHeight()
    });

    cards.push({
      title: '2. Тень от предмета',
      body: '<b>Идея:</b> столб, луч Солнца и тень образуют прямоугольный треугольник.<br>' +
        '<b>Формула:</b> L = H / tg h (тень = высота, делённая на тангенс высоты Солнца).<br>' +
        '<b>Запомни:</b> tg 45° = 1 (тень равна столбу), tg 30° ≈ 0,58, tg 60° ≈ 1,73.<br>' +
        '<b>На чертеже:</b> столб — вертикальный отрезок, земля — горизонталь, луч — от Солнца к верхушке столба, ' +
        'тень — от основания столба до точки падения луча. Угол h — между лучом и землёй (в точке конца тени). ' +
        'Чем ниже Солнце, тем длиннее тень.',
      svg: drawShadow()
    });

    cards.push({
      title: '3. Местное и поясное время',
      body: '<b>Местное время:</b> каждый меридиан имеет своё. Разница: 1° = 4 минуты, 15° = 1 час.<br>' +
        '<b>Правило:</b> к востоку время больше, к западу — меньше.<br>' +
        '<b>Поясное время:</b> внутри пояса время по центральному меридиану (UTC±n). ' +
        'Соседний пояс — разница ровно 1 час.<br>' +
        '<b>Алгоритм:</b> 1) найди разницу долгот или поясов; 2) умножь градусы на 4 (или пояса на 1 час); ' +
        '3) прибавь, если цель восточнее; 4) если вышел за 0 или 24 — прибавь/вычти 24 (и смени дату!).',
      svg: drawZones()
    });

    cards.push({
      title: '4. Солнце в зените, тропики и полярные круги',
      body: '<b>В зените</b> (h = 90°) Солнце бывает только между тропиками: |φ| ≤ 23,5°.<br>' +
        'На экваторе — дважды в год (равноденствия), на тропике — один раз (солнцестояние), ' +
        'между ними — дважды. За тропиками — никогда.<br>' +
        '<b>Максимум за год:</b> в умеренных широтах h_max = 90° − φ + 23,5° (в «своё» солнцестояние), ' +
        'в тропиках h_max = 90°.<br>' +
        '<b>Минимум за год:</b> h_min = 90° − φ − 23,5°.<br>' +
        '<b>На чертеже:</b> ось Земли всегда наклонена (поэтому рисуй её не вертикально, а с наклоном ~23°), ' +
        'лучи Солнца — строго параллельные стрелки, тропики и полярный круг — пунктирные линии с подписями.',
      svg: drawGlobeJune()
    });

    cards.push({
      title: '5. Полярный день и полярная ночь',
      body: '<b>Условие:</b> бывает только за полярными кругами (|φ| > 66,5°).<br>' +
        '<b>Полярный день:</b> широта и склонение одного знака (июнь — на севере, декабрь — на юге).<br>' +
        '<b>Полярная ночь:</b> знаки противоположные.<br>' +
        'На самом полюсе — по полгода день и ночь. В равноденствие весь земной шар получает 12 часов.<br>' +
        '<b>Чертёж:</b> вид сбоку — заштрихуй ночную половину, подпиши терминатор, отметь у полюсов, ' +
        'где день, а где ночь.',
      svg: drawTerminator()
    });

    cards.push({
      title: '6. Чек-лист: как правильно чертить',
      body: '<ul class="theory-list">' +
        '<li>Ось Земли — с наклоном, а не вертикально; полюсы подписывай N/S или С/Ю.</li>' +
        '<li>Лучи Солнца — строго параллельные стрелки со стороны Солнца.</li>' +
        '<li>Экватор — перпендикулярно оси; тропики (±23,5°) и полярные круги (±66,5°) — пунктиром, с подписями.</li>' +
        '<li>Все углы (h, наклон) отмечай дугой и обозначай буквой.</li>' +
        '<li>Тень — штрих или жирная линия по земле от основания предмета.</li>' +
        '<li>Ночную половину шара заштриховывай, терминатор подписывай.</li>' +
        '<li>Под каждым чертежом — «дано» и формула, по которой считал.</li></ul>'
    });

    cards.push({
      title: '7. Обратные задачи: находим широту и долготу',
      body: '<b>Широта по высоте Солнца:</b> из формулы h = 90° − |φ − δ| выражаем |φ − δ| = 90° − h, ' +
        'значит φ = δ ± (90° − h).<br>' +
        '<b>Как выбрать знак:</b> если пункт между тропиками — два решения (проверь оба!); ' +
        'если за тропиками (|φ| > 23,5°) — решение одно, и знак определяется полушарием: ' +
        'в северном полушарии широта больше склонения, φ = δ + (90° − h).<br>' +
        '<b>Проверка:</b> подставь найденную широту в прямую формулу — высота должна совпасть.<br>' +
        '<b>Долгота по времени:</b> разница с Гринвичем в минутах, делённая на 4, даёт градусы. ' +
        'Местное время больше гринвичского — пункт восточный (долгота со знаком «+»), меньше — западный («−»).' +
        '<b>Пример:</b> в Гринвиче 12:00, в пункте 14:20 → разница 140 мин → 140/4 = 35° в.д.'
    });

    cards.forEach(function (c) {
      var card = Quiz.h('div', 'q-card');
      card.appendChild(Quiz.h('h3', '', c.title));
      card.appendChild(Quiz.h('p', '', c.body));
      if (c.svg) card.appendChild(Quiz.h('div', 'clim-holder', c.svg));
      container.appendChild(card);
    });
  }

  /* ---------- Генераторы задач ---------- */
  var GEN = {
    sun: function () {
      var phi = rnd(-64, 64);
      var d = pick(DATES);
      var h = 90 - Math.abs(phi - d[1]);
      var pol = phi < 0 ? 'ю.ш.' : 'с.ш.';
      return {
        text: 'Определи полуденную высоту Солнца в пункте с широтой ' + Math.abs(phi) + '° ' + pol + ' ' + d[0] + '.',
        answer: h, unit: '°', tolAbs: 0.5,
        steps: ['Склонение ' + d[0] + ': δ = ' + fmt(d[1]) + '°.',
          '|φ − δ| = |' + fmt(phi) + ' − ' + fmt(d[1]) + '| = ' + fmt(Math.abs(phi - d[1])) + '°.',
          'h = 90° − ' + fmt(Math.abs(phi - d[1])) + '° = ' + fmt(h) + '°.']
      };
    },
    shadow: function () {
      var h = pick([30, 45, 60]);
      var H = rndInt(2, 20);
      var tan = h === 45 ? 1 : h === 30 ? 0.58 : 1.73;
      var L = H / Math.tan(h * Math.PI / 180);
      return {
        text: 'Столб высотой ' + H + ' м отбрасывает тень. Полуденная высота Солнца — ' + h + '°. Найди длину тени.',
        answer: L, unit: 'м', tolPct: 2,
        steps: ['tg ' + h + '° ≈ ' + fmt(tan) + '.',
          'L = H / tg h = ' + H + ' / ' + fmt(tan) + ' ≈ ' + fmt(L) + ' м.',
          h === 45 ? 'При h = 45° тень равна высоте столба.' : h === 30 ? 'Солнце низко — тень длиннее столба.' : 'Солнце высоко — тень короче столба.']
      };
    },
    local: function () {
      var a = rndInt(0, 60), d = rndInt(3, 45);
      var ans = d * 4;
      return {
        text: 'Пункт A лежит на ' + a + '° в.д., пункт B — на ' + (a + d) + '° в.д. На сколько минут местное время в B опережает время в A?',
        answer: ans, unit: 'мин', tolAbs: 0,
        steps: ['Разница долгот: ' + d + '°.',
          '1° = 4 минуты → ' + d + '° × 4 = ' + ans + ' мин.',
          'B восточнее — время больше.' + (d % 15 === 0 ? ' Это ' + (d / 15) + ' ч.' : '')]
      };
    },
    extremes: function () {
      var abs = rndInt(20, 64);
      var phi = pick([-1, 1]) * abs;
      var isMax = Math.random() < 0.5;
      var hMax = abs <= 23.5 ? 90 : 90 - abs + 23.5;
      var hMin = 90 - abs - 23.5;
      var ans = isMax ? hMax : hMin;
      var pol = phi < 0 ? 'ю.ш.' : 'с.ш.';
      return {
        text: (isMax ? 'Наибольшую' : 'Наименьшую') + ' полуденную высоту Солнца за год на широте ' + abs + '° ' + pol + ' (в градусах).',
        answer: ans, unit: '°', tolAbs: 0.5,
        steps: isMax ?
          (abs <= 23.5 ?
            ['Широта между тропиками (≤ 23,5°) → Солнце бывает в зените.', 'h_max = 90°.'] :
            ['За тропиками максимум — в «своё» солнцестояние (δ = ±23,5° в свою сторону).',
              'h_max = 90° − (' + abs + '° − 23,5°) = ' + fmt(hMax) + '°.']) :
          ['Минимум — когда Солнце в противоположном полушарии: δ = ∓23,5°.',
            'h_min = 90° − ' + abs + '° − 23,5° = ' + fmt(hMin) + '°.']
      };
    },
    zenith: function () {
      var scenario = pick(['eq', 'inner', 'tropic', 'outer']);
      var phi, ans;
      if (scenario === 'eq') { phi = 0; ans = 2; }
      else if (scenario === 'inner') { phi = pick([-1, 1]) * rndInt(3, 21); ans = 2; }
      else if (scenario === 'tropic') { phi = pick([-23.5, 23.5]); ans = 1; }
      else { phi = pick([-1, 1]) * rndInt(28, 68); ans = 0; }
      var pol = phi < 0 ? 'ю.ш.' : phi > 0 ? 'с.ш.' : '';
      return {
        text: 'Сколько раз в году Солнце бывает в зените на параллели ' + Math.abs(phi) + '° ' + pol + '?',
        options: ['Ни разу', 'Один раз', 'Два раза'], answerIdx: ans,
        steps: ['В зените Солнце бывает только между тропиками: |φ| ≤ 23,5°.',
          scenario === 'eq' ? 'На экваторе — дважды, в дни равноденствий.' :
            scenario === 'inner' ? '|φ| < 23,5° → Солнце пересекает зенит дважды в год.' :
              scenario === 'tropic' ? 'На самом тропике — один раз, в солнцестояние.' :
                '|φ| > 23,5° → за тропиками Солнце в зените не бывает.']
      };
    },
    polar: function () {
      var abs = rndInt(67, 89);
      var phi = pick([-1, 1]) * abs;
      var d = pick(DATES);
      var sameSign = (phi > 0 && d[1] > 0) || (phi < 0 && d[1] < 0);
      var ans;
      if (d[1] === 0) ans = 2;
      else ans = sameSign ? 0 : 1;
      var pol = phi < 0 ? 'ю.ш.' : 'с.ш.';
      var opts = ['Полярный день', 'Полярная ночь', 'Обычный день (≈ 12 часов)'];
      return {
        text: 'Что происходит на широте ' + abs + '° ' + pol + ' ' + d[0] + '?',
        options: opts, answerIdx: ans,
        steps: ['|φ| = ' + abs + '° > 66,5° → за полярным кругом, обычного дня быть не может.',
          d[1] === 0 ? 'В равноденствие терминатор проходит через полюсы: везде 12 часов.' :
            '22 июня δ = +23,5°, 22 декабря δ = −23,5°. Широта ' + (phi > 0 ? 'северная' : 'южная') +
            ' → ' + (sameSign ? 'знаки одинаковые: полярный день.' : 'знаки противоположные: полярная ночь.')]
      };
    },
    belt: function () {
      var n = rndInt(-11, 12), m = rndInt(-11, 12);
      if (m === n) m = n === 12 ? -11 : n + 1;
      var cur = rndInt(0, 23);
      var raw = cur + (m - n);
      var ans = ((raw % 24) + 24) % 24;
      return {
        text: 'В городе пояса UTC' + (n >= 0 ? '+' : '') + n + ' сейчас ' + cur + ':00. Сколько времени (часов) в городе пояса UTC' + (m >= 0 ? '+' : '') + m + '?',
        answer: ans, unit: 'ч', tolAbs: 0,
        steps: ['Разница поясов: (' + m + ') − (' + n + ') = ' + (m - n) + ' ч.',
          cur + ':00 ' + (m - n >= 0 ? '+' : '−') + ' ' + Math.abs(m - n) + ' ч = ' + raw + ':00.',
          raw < 0 ? 'Отрицательно → прибавляем 24, дата — предыдущие сутки: ' + ans + ':00.' :
            raw > 23 ? 'Больше 24 → вычитаем 24, дата — следующие сутки: ' + ans + ':00.' :
              'Ответ: ' + ans + ':00.']
      };
    },
    lat: function () {
      var phi = rndInt(40, 64);
      var d = pick(DATES);
      var diff = phi - d[1];
      var h = 90 - diff;
      return {
        text: 'В полдень ' + d[0] + ' в пункте северного полушария Солнце поднимается на высоту ' +
          fmt(h) + '° над горизонтом. Определи широту пункта (число градусов, без буквы).',
        answer: phi, unit: '°', tolAbs: 0.5,
        steps: ['|φ − δ| = 90° − h = 90° − ' + fmt(h) + '° = ' + fmt(diff) + '°.',
          'Склонение ' + d[0] + ': δ = ' + fmt(d[1]) + '°.',
          'Пункт в северном полушарии за тропиком (широта > 23,5°), поэтому решение одно: φ = δ + |φ − δ|.',
          'φ = ' + fmt(d[1]) + ' + ' + fmt(diff) + ' = ' + phi + '° с.ш.',
          'Проверка: h = 90° − |' + phi + ' − ' + fmt(d[1]) + '| = ' + fmt(h) + '° — совпало.']
      };
    },
    lon: function () {
      var deg = rndInt(3, 179) * (Math.random() < 0.5 ? 1 : -1);
      var total = ((720 + 4 * deg) % 1440 + 1440) % 1440;
      var hh = Math.floor(total / 60), mm = total % 60;
      var t = hh + ':' + (mm < 10 ? '0' : '') + mm;
      var ans = deg;
      return {
        text: 'В Гринвиче (0°) сейчас 12:00. Местное время в пункте — ' + t +
          '. Определи его долготу (восточную — положительным числом, западную — со знаком минус).',
        answer: ans, unit: '°', tolAbs: 0,
        steps: ['Разница с Гринвичем: ' + t + ' − 12:00 = ' + (4 * deg) + ' мин ' +
          (deg > 0 ? '(местное время больше — пункт восточнее)' : '(меньше — западнее)') + '.',
          'Долгота = ' + (4 * deg) + ' мин ÷ 4 мин/° = ' + Math.abs(deg) + '° ' + (deg > 0 ? 'в.д.' : 'з.д.') + '.',
          'Ответ: ' + ans + '°.']
      };
    }
  };

  /* ---------- Тренировка ---------- */
  function runTask(container, kind, done, review, onAnswer) {
    var task = GEN[kind]();
    var qid = kind;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Астрономия · ' + KIND[kind] +
      (review ? ' · повтор' : '') + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', task.text));

    function answered(ok, title) {
      Quiz.feedback(container, ok, title, task.steps.join('<br>') +
        '<br><span class="muted">Чертёж к этой задаче — во вкладке «Разбор и чертежи».</span>');
      if (review) { onAnswer(ok); return; }
      App.registerAnswer('astro', qid, ok, 'Астрономия', KIND[kind], 12);
      Quiz.nextBtn(container, 'Следующая задача', function () { done(); });
    }

    if (task.options) {
      var wrap = Quiz.h('div', 'q-options');
      task.options.forEach(function (opt, i) {
        var b = Quiz.h('button', 'opt-btn', opt);
        b.type = 'button';
        b.setAttribute('data-val', i);
        b.onclick = function () {
          var ok = i === task.answerIdx;
          b.className += ok ? ' chosen-right' : ' chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (btn) {
            btn.disabled = true;
            if (btn.getAttribute('data-val') === String(task.answerIdx)) btn.className += ' chosen-right';
          });
          answered(ok, task.options[task.answerIdx]);
        };
        wrap.appendChild(b);
      });
      card.appendChild(wrap);
    } else {
      var input = document.createElement('input');
      input.className = 'text-input';
      input.type = 'text';
      input.placeholder = 'Ответ';
      input.autocomplete = 'off';
      var row = Quiz.h('div', 'answer-row');
      row.appendChild(input);
      row.appendChild(Quiz.h('span', 'answer-unit', task.unit || ''));
      card.appendChild(row);
      var check = Quiz.h('button', 'primary next-btn', 'Проверить');
      check.type = 'button';
      check.onclick = function () {
        var ok = closeEnough(parseNum(input.value), task.answer, task.tolAbs, task.tolPct);
        input.disabled = true;
        answered(ok, fmt(task.answer) + ' ' + (task.unit || ''));
      };
      card.appendChild(check);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    }
    container.appendChild(card);
  }

  /* ---------- Общий вид ---------- */
  var mode = 'learn';
  var filter = 'all';

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Астрономические задачи'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Высота Солнца, тени, местное и поясное время, зенит, полярный день и ночь: разбор алгоритмов, ' +
      'чертежи «как рисовать правильно» и тренажёр с бесконечными задачами и пошаговыми решениями.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    [['learn', 'Разбор и чертежи'], ['quiz', 'Тренировка']].forEach(function (f) {
      var b = Quiz.h('button', 'chip-btn' + (f[0] === mode ? ' active' : ''), f[1]);
      b.type = 'button';
      b.onclick = function () { mode = f[0]; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (mode === 'learn') {
      var learnHolder = Quiz.h('div');
      container.appendChild(learnHolder);
      runLearn(learnHolder);
      return;
    }

    var fmtRow = Quiz.h('div', 'q-options');
    [['all', 'Всё']].concat(Object.keys(KIND).map(function (k) { return [k, KIND[k]]; })).forEach(function (f) {
      var b = Quiz.h('button', 'chip-btn' + (f[0] === filter ? ' active' : ''), f[1]);
      b.type = 'button';
      b.onclick = function () { filter = f[0]; render(container); };
      fmtRow.appendChild(b);
    });
    container.appendChild(fmtRow);

    var holder = Quiz.h('div');
    container.appendChild(holder);

    function next() {
      Quiz.clear(holder);
      runTask(holder, filter === 'all' ? pick(Object.keys(KIND)) : filter, next, false, null);
    }
    next();
  }

  /* ---------- Повтор из колоды ошибок ---------- */
  function labelOf(qid) {
    return KIND[qid] ? KIND[qid] + ' (астрономия)' : qid;
  }

  function renderReview(container, qid, finish) {
    if (!KIND[qid]) { App.removeMistake(qid); finish(true); return; }
    runTask(container, qid, null, true, function (ok) { finish(ok); });
  }

  window.AstroView = { render: render, renderReview: renderReview, labelOf: labelOf };
  window.ASTRO_KINDS = KIND;
  App.registerView('astro', { render: render });
})();
