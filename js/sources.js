/* Модуль «Источники»: подборка материалов для подготовки к олимпиадам по географии. */
(function () {
  'use strict';

  var SECTIONS = [
    {
      title: '🇧🇾 Беларусь: архивы заданий и олимпиады',
      note: 'Задания республиканской олимпиады — главный ориентир: их формат (теория + практический тур с полевыми работами) совпадает с международным.',
      items: [
        { name: 'Аду.by: Республиканская олимпиада по учебным предметам', url: 'https://adu.by/ru/uchenikam/respublikanskaya-olimpiada-po-uchebnym-predmetam.html', desc: 'Официальный архив Национального образовательного портала: задания всех этапов, в том числе заключительного тура по географии (теория, топокарта, практический тур).' },
        { name: 'Факультет географии и геоинформатики БГУ', url: 'https://geo.bsu.by/', desc: 'Открытые олимпиады и Турнир БГУ по географии «Radius Iuventae» для 7–11 классов, новости и материалы для подготовки.' },
        { name: 'Видео: подготовка белорусской сборной к iGeO на ФГиГ БГУ', url: 'https://www.youtube.com/watch?v=UDv7uNjzV-U', desc: 'Как тренеры БГУ готовят сборную Беларуси к международным олимпиадам: форматы туров, стратегия, разборы.' },
        { name: 'Адукар — YouTube', url: 'https://www.youtube.com/@adukar', desc: 'Белорусский образовательный канал: ЦТ и ЦЭ, олимпиады, советы по подготовке.' }
      ]
    },
    {
      title: '🇰🇿 Казахстан: архивы заданий и олимпиады',
      note: 'Республиканская олимпиада РК отличается сильными практическими и картографическими заданиями — хорошая тренировка сложных кейсов.',
      items: [
        { name: 'Daryn.kz: Республиканская олимпиада (9–11 классы)', url: 'https://daryn.kz/ru/respa/', desc: 'РНПЦ «Дарын»: положение, этапы и задания республиканской олимпиады по общеобразовательным предметам, включая географию.' },
        { name: 'Daryn.kz: олимпиада для сельских школ', url: 'https://daryn.kz/ru/aul-olimp/', desc: 'Дополнительный контур республиканской олимпиады: задания и результаты доступны онлайн.' },
        { name: 'RCDO.kz: Всеказахстанская олимпиада по географии', url: 'https://rcdo.kz/olimp/geo/', desc: 'Варианты заданий на русском и казахском языках, несколько уровней сложности — удобно для самопроверки.' },
        { name: 'Видео: геоэкономическое положение регионов РК (11 класс)', url: 'https://www.youtube.com/watch?v=QLxi31UTK9Q', desc: 'Видеоурок по географии Казахстана: регионы, экономика, потенциал — частая тема кейсовых заданий.' }
      ]
    },
    {
      title: '🌍 Международные олимпиады',
      note: 'Самый высокий уровень сложности. Задания iGeO — эталон: письменный тест, мультимедийный тур и полевое исследование (fieldwork).',
      items: [
        { name: 'iGeO — Международная географическая олимпиада', url: 'https://geoolympiad.org/', desc: 'Официальный сайт: формат, новости, следующая олимпиада. Ориентир для всех, кто готовится «на максимум».' },
        { name: 'iGeO: архив заданий и результатов', url: 'https://geoolympiad.org/document-library/', desc: 'Задания прошлых лет по всем турам (written response, multimedia, fieldwork) с ресурсами и результатами.' },
        { name: 'iGeO 2023 (Индонезия) — плейлист', url: 'https://www.youtube.com/playlist?list=PL6fo1l2HL7bqLpMrLykdgCKpLUg44630g', desc: 'Видеозаписи олимпиады: атмосферный тур, задания и церемонии.' },
        { name: 'European Geography Olympiad', url: 'https://bgo.org.rs/', desc: 'Европейская географическая олимпиада: промежуточная ступень между национальными и мировым уровнем.' },
        { name: 'Canadian Geographic Challenge', url: 'https://challenge.canadiangeographic.ca/', desc: 'Канадский национальный чемпионат с открытыми учебными материалами (Study Zone) — готовые подборки вопросов и карт.' }
      ]
    },
    {
      title: '🎥 Видеолекции и курсы',
      note: 'Для «пассивной» подготовки и системного повторения тем.',
      items: [
        { name: 'Crash Course Geography (плейлист)', url: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtO85Sl24rSiVQ93q7vcntNF', desc: 'Классический англоязычный курс из ~50 эпизодов: физическая и социальная география, наглядная графика.' },
        { name: 'Видеоуроки географии Казахстана (9–11 классы)', url: 'https://www.youtube.com/watch?v=byaqcG9MNhw', desc: 'Школьные видеоуроки по географии Казахстана — для повторения страноведческой базы.' }
      ]
    },
    {
      title: '📖 Справочники, атласы и тренажёры',
      note: 'Инструменты, без которых сложные задания и кейсы решать трудно.',
      items: [
        { name: 'Seterra — картографические тренажёры', url: 'https://online.seterra.com/en', desc: 'Сотни «слепых карт» на скорость: страны, столицы, флаги, рельеф — идеальная разминка перед слепой картой.' },
        { name: 'CIA World Factbook', url: 'https://www.cia.gov/the-world-factbook/', desc: 'Справочник по всем странам: население, экономика, климат, ресурсы — источник цифр для кейсов.' },
        { name: 'NASA Earth Observatory', url: 'https://earthobservatory.nasa.gov/', desc: 'Спутниковые снимки и объяснения глобальных процессов — база для заданий по снимкам из космоса.' },
        { name: 'Our World in Data', url: 'https://ourworldindata.org/', desc: 'Графики и карты по демографии, энергетике, сельскому хозяйству — для статистических заданий.' },
        { name: 'Worldmapper', url: 'https://worldmapper.org/', desc: 'Картограммы-анизоморфы: территория стран искажена под величину показателя — учит «читать» хороплеты.' },
        { name: 'Google Earth', url: 'https://www.google.com/earth/', desc: 'Виртуальный глобус: тренировка ориентирования по снимкам, ландшафтам и объектам.' }
      ]
    }
  ];

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '📚 Источники для подготовки'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Подборка по Беларуси, Казахстану и международным олимпиадам: архивы заданий, видеолекции, каналы, справочники и тренажёры. Открываются в новой вкладке.'));
    container.appendChild(intro);

    SECTIONS.forEach(function (sec) {
      var card = Quiz.h('div', 'q-card');
      card.appendChild(Quiz.h('h2', 'src-title', sec.title));
      if (sec.note) card.appendChild(Quiz.h('p', 'muted src-note', sec.note));
      var list = Quiz.h('div', 'src-list');
      sec.items.forEach(function (it) {
        var a = document.createElement('a');
        a.className = 'src-item';
        a.href = it.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.innerHTML = '<span class="src-name">' + it.name + ' ↗</span>' +
          '<span class="src-desc">' + it.desc + '</span>';
        list.appendChild(a);
      });
      card.appendChild(list);
      container.appendChild(card);
    });
  }

  App.registerView('sources', { render: render });
})();
