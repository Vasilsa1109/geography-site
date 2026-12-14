/* Модуль «Картинки»: тренажёр, в котором варианты ответа — фотографии.
   Два режима: «найди фото» (выбери снимок объекта) и «что на фото?» (один снимок и
   четыре текстовых варианта). Категории: природа, пляжи и курорты, достопримечательности,
   блюда мира, породы и минералы, океаны, реки и воды, Беларусь.
   Фото — из window.IMG или Википедии (WorldPhoto). */
(function () {
  'use strict';

  var CATS = [
    { id: 'mix', label: 'Всё подряд' },
    { id: 'nature', label: 'Природа' },
    { id: 'beaches', label: 'Пляжи и курорты' },
    { id: 'places', label: 'Достопримечательности' },
    { id: 'dishes', label: 'Блюда мира' },
    { id: 'rocks', label: 'Породы и минералы' },
    { id: 'ocean', label: 'Океаны' },
    { id: 'hydro', label: 'Реки и воды' },
    { id: 'belarus', label: 'Беларусь' }
  ];

  /* Кураторский список блюд: у всех названий есть статья в Википедии с фото. */
  var DISHES = [
    { n: 'Пицца', c: 'Италия', w: 'Пицца', d: 'Тесто, томаты и моцарелла: родом из Неаполя, теперь — символ Италии.' },
    { n: 'Суши', c: 'Япония', w: 'Суши', d: 'Рис с уксусом и сырой рыбой: из способа консервации вырос мировой фастфуд.' },
    { n: 'Паэлья', c: 'Испания', w: 'Паэлья', d: 'Рис с шафраном на огромной сковороде: родина — Валенсия.' },
    { n: 'Гуляш', c: 'Венгрия', w: 'Гуляш', d: 'Густой суп из говядины и паприки: еда венгерских пастухов.' },
    { n: 'Мусака', c: 'Греция', w: 'Мусака', d: 'Запечённые баклажаны с мясом и соусом бешамель.' },
    { n: 'Кимчи', c: 'Южная Корея', w: 'Кимчи', d: 'Острая ферментированная капуста: корейцы едят её каждый день.' },
    { n: 'Фейжоада', c: 'Бразилия', w: 'Фейжоада', d: 'Чёрные бобы со свининой: блюдо рабов и плантаторов, ставшее национальным.' },
    { n: 'Плов', c: 'Узбекистан', w: 'Плов', d: 'Рис, морковь, баранина и зирвак: в Узбекистане плов варят мужчины.' },
    { n: 'Драники', c: 'Беларусь', w: 'Драники', d: 'Картофельные оладьи «дранные» на тёрке — символ белорусской кухни.' },
    { n: 'Тако', c: 'Мексика', w: 'Тако', d: 'Кукурузная лепёшка с начинкой: уличная еда с тысячелетней историей.' },
    { n: 'Борщ', c: 'Украина', w: 'Борщ', d: 'Свекольный суп с пампушками: в 2022 году внесён в наследие ЮНЕСКО.' },
    { n: 'Хачапури', c: 'Грузия', w: 'Хачапури', d: 'Лепёшка с сыром: аджарская — лодочкой с яйцом, имеретинская — круглая.' },
    { n: 'Хумус', c: 'Ближний Восток', w: 'Хумус', d: 'Паста из нута с тахини: спорят Ливан, Израиль и весь Левант.' },
    { n: 'Утка по-пекински', c: 'Китай', w: 'Утка по-пекински', d: 'Хрустящая корочка и тонкие блинчики: блюдо с 600-летней историей.' },
    { n: 'Фуа-гра', c: 'Франция', w: 'Фуа-гра', d: 'Гусиная печень: деликатес, который ведут с эпохи Древнего Египта.' },
    { n: 'Тикка масала', c: 'Индия', w: 'Тикка масала', d: 'Курица в сливочно-томатном соусе: возможно, придумана в Британии.' },
    { n: 'Пад-тхай', c: 'Таиланд', w: 'Пад-тхай', d: 'Рисовая лапша с арахисом и лаймом: «национальное блюдо», вписанное в меню в 1930-е.' },
    { n: 'Кускус', c: 'Магриб', w: 'Кускус', d: 'Манные крупинки с овощами: наследие ЮНЕСКО Туниса, Алжира и Марокко.' },
    { n: 'Бигос', c: 'Польша', w: 'Бигос', d: '«Охотничье рагу» из свежей и квашеной капусты с мясом: чем дольше стоит, тем вкуснее.' },
    { n: 'Шварцвальдский торт', c: 'Германия', w: 'Шварцвальдский торт', d: 'Шоколад, вишня и взбитые сливки: назван в честь Шварцвальда.' },
    { n: 'Штрудель', c: 'Австрия', w: 'Штрудель', d: 'Яблочный рулет из тончайшего теста, растянутого до «просвечивания».' },
    { n: 'Клэм-чаудер', c: 'США', w: 'Клэм-чаудер', d: 'Сливочный суп с моллюсками: в Новой Англии его едят с устричными крекерами.' },
    { n: 'Бешбармак', c: 'Казахстан', w: 'Бешбармак', d: '«Пять пальцев»: лапша с мясом и бульоном — главное блюдо казахского дастархана.' },
    { n: 'Фалафель', c: 'Левант', w: 'Фалафель', d: 'Шарики из нута или бобов: уличная еда от Каира до Бейрута.' }
  ];

  /* Объекты с «неудобными» для поиска фото названиями не показываем. */
  var SKIP = { 'Старицы у Хьюстона': 1, 'Излучина-«букет» Грина': 1 };

  function poolNature() {
    return (window.NATURE || []).filter(function (o) { return !SKIP[o.n]; }).map(function (o) {
      return { id: 'nat|' + o.n, name: o.n, sub: o.t || '', hint: o.d || '', img: o.img, wiki: o.n };
    });
  }
  function poolBeaches() {
    return (window.BEACHES || []).map(function (o) {
      return { id: 'bea|' + o.n, name: o.n, sub: o.c, hint: o.d, wiki: o.n };
    });
  }
  function poolPlaces() {
    return (window.LANDMARKS || []).map(function (o) {
      return { id: 'lm|' + o.n, name: o.n, sub: o.c, hint: o.fact, wiki: o.n };
    });
  }
  function poolDishes() {
    return DISHES.map(function (d) {
      return { id: 'dis|' + d.n, name: d.n, sub: d.c, hint: d.d, wiki: d.w };
    });
  }
  function poolRocks() {
    return (window.ROCKS_PICS || []).map(function (o) {
      return { id: 'rk|' + o.n, name: o.n, sub: 'породы и минералы', hint: o.d, wiki: o.w || o.n };
    });
  }
  function poolBelarus() {
    var out = [];
    (window.BEL_OBLASTS || []).forEach(function (o) {
      (o.places || []).forEach(function (p) {
        out.push({ id: 'bel|' + p[0], name: p[0], sub: o.name + ' область', hint: p[1], wiki: p[0] });
      });
    });
    return out;
  }
  function poolOcean() {
    return (window.OCEAN_PICS || []).map(function (o) {
      return { id: 'ocp|' + o.n, name: o.n, sub: o.c || 'океаны', hint: o.d || '', img: o.img, wiki: o.w || o.n };
    });
  }
  function poolHydro() {
    return (window.HYDRO_PICS || []).map(function (o) {
      return { id: 'hp|' + o.n, name: o.n, sub: o.c || 'воды мира', hint: o.d || '', img: o.img, wiki: o.w || o.n };
    });
  }

  var POOLS = {
    nature: poolNature,
    beaches: poolBeaches,
    places: poolPlaces,
    dishes: poolDishes,
    rocks: poolRocks,
    ocean: poolOcean,
    hydro: poolHydro,
    belarus: poolBelarus
  };

  var catId = 'mix';
  var mode = 'find'; /* find — найди фото, rev — что на фото */

  function next(h) { Quiz.clear(h); runOne(h); }

  function catLabel(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].label;
    return '';
  }
  function totalAll() {
    var n = 0;
    Object.keys(POOLS).forEach(function (k) { n += POOLS[k]().length; });
    return n;
  }

  /* Один вопрос: либо подпись-задание и четыре фото-варианта, либо снимок и четыре названия. */
  function runOne(holder) {
    var catIdNow = catId;
    if (catIdNow === 'mix') {
      var opts = Object.keys(POOLS).filter(function (k) { return POOLS[k]().length >= 4; });
      catIdNow = opts[Math.floor(Math.random() * opts.length)];
    }
    var items = POOLS[catIdNow]();

    if (mode === 'rev') {
      PhotoQuiz.run(holder, {
        items: items,
        deckKey: 'pics-rev-' + catIdNow,
        module: 'pics',
        region: 'Картинки',
        topic: catLabel(catIdNow),
        tag: 'Картинки · ' + catLabel(catIdNow) + ' · что на фото',
        reverseAsk: 'Что на фотографии?',
        reverse: true,
        points: 10,
        onDone: function () { next(holder); }
      });
      return;
    }

    var target = Quiz.pickFresh('pics-' + catIdNow, items, function (o) { return o.id; });
    if (!target) return;

    var same = items.filter(function (o) { return o.id !== target.id && o.name !== target.name && o.sub === target.sub; });
    var rest = items.filter(function (o) { return o.id !== target.id && o.name !== target.name; });
    var source = same.length >= 3 ? same : rest;
    var distr = Quiz.pickN(source, 3);
    var tiles = Quiz.shuffle(distr.concat([target]));
    Quiz.ensurePicStyle();

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Картинки · ' + catLabel(catIdNow) + '</span>'));
    var ask = catIdNow === 'dishes'
      ? 'Национальное блюдо <b>' + target.sub + '</b>: найди его фотографию — «<b>' + target.name + '</b>».'
      : 'Найди фотографию: <b>' + target.name + '</b>';
    card.appendChild(Quiz.h('p', 'q-ask', ask));
    var grid = Quiz.h('div', 'pic-grid');
    card.appendChild(grid);
    holder.appendChild(card);
    var answered = false;

    tiles.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pic-tile';
      b._picId = t.id;
      var ph = Quiz.h('div', 'world-photo-holder');
      b.appendChild(ph);
      b.appendChild(Quiz.h('div', 'pic-label', t.name));
      if (t.img && window.IMG && window.IMG[t.img]) {
        var im = document.createElement('img');
        im.className = 'world-photo';
        im.src = PhotoQuiz.shrink(window.IMG[t.img]);
        im.alt = '?';
        im.loading = 'lazy';
        im.decoding = 'async';
        ph.appendChild(im);
      } else {
        window.WorldPhoto.renderPhoto(ph, t.wiki || t.name);
      }
      b.onclick = function () {
        if (answered) return;
        answered = true;
        var ok = t.id === target.id;
        Array.prototype.forEach.call(grid.children, function (tile) {
          tile.disabled = true;
          tile.classList.add('revealed');
          if (tile._picId === target.id) tile.classList.add('chosen-right');
        });
        if (!ok) b.classList.add('chosen-wrong');
        Quiz[ok ? 'ok' : 'fail']();
        App.registerAnswer('pics', target.id, ok, 'Картинки', catLabel(catIdNow), 10);
        Quiz.feedback(holder, ok, target.name,
          (target.sub ? '<b>' + target.sub + '</b>. ' : '') + (target.hint || ''));
        Quiz.nextBtn(holder, 'Дальше →', function () { next(holder); });
      };
      grid.appendChild(b);
    });
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Картинки'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Два режима: «найди фото» — выбери нужный снимок из четырёх, и «что на фото?» — один снимок и ' +
      'четыре названия. Подписи открываются после ответа, фото — из Википедии и Wikimedia Commons. ' +
      'Всего ' + totalAll() + ' вопросов.'));
    container.appendChild(intro);

    var modes = Quiz.h('div', 'q-options');
    [['find', 'Найди фото'], ['rev', 'Что на фото?']].forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (mode === m[0] ? ' active' : ''), m[1]);
      b.type = 'button';
      b.onclick = function () { mode = m[0]; render(container); };
      modes.appendChild(b);
    });
    container.appendChild(modes);

    var tabs = Quiz.h('div', 'q-options');
    CATS.forEach(function (c) {
      var n = c.id === 'mix' ? totalAll() : (POOLS[c.id] ? POOLS[c.id]().length : 0);
      var b = Quiz.h('button', 'chip-btn' + (c.id === catId ? ' active' : ''), c.label + (n ? ' (' + n + ')' : ''));
      b.type = 'button';
      b.onclick = function () { catId = c.id; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    var holder = Quiz.h('div');
    container.appendChild(holder);
    next(holder);
  }

  App.registerView('pics', { render: render });
})();
