/* Модуль «Источники»: подборка материалов для подготовки к олимпиадам по географии. */
(function () {
  'use strict';

  var SECTIONS = [
    {
      title: '🏛 Официальные архивы заданий',
      note: 'Главный способ подготовки — прорешивать задания прошлых лет. Начните с этапов прошлого года.',
      items: [
        { name: 'ВсОШ по географии — задания прошлых лет', url: 'https://olimpiada.ru/activity/82/tasks', desc: 'Полный архив школьного, регионального и заключительного этапов Всероссийской олимпиады.' },
        { name: 'Высшая проба — задания по географии', url: 'https://olymp.hse.ru/mmo/tasks-geography', desc: 'Задания всех лет перечневой олимпиады НИУ ВШЭ.' },
        { name: 'Высшая проба — материалы и разборы', url: 'https://olymp.hse.ru/mmo/materials-geography', desc: 'Официальные материалы, учебные пособия и разборы вариантов.' },
        { name: 'Олимпиада СПбГУ по географии', url: 'https://olympiada.spbu.ru', desc: 'Задания и методические материалы, в том числе по курсу А. Наумова.' },
        { name: 'Олимпиада РУДН по географии', url: 'https://olympiada.rudn.ru/subject/geografiia', desc: 'Архив заданий перечневой олимпиады РУДН.' }
      ]
    },
    {
      title: '🎓 Видеолекции и курсы',
      note: 'Системные курсы от тренеров сборных и победителей олимпиад.',
      items: [
        { name: 'ЦПМ: «Особенности подготовки к олимпиадам по географии»', url: 'https://xn--l1afu.xn--p1ai/%D0%BA%D1%83%D1%80%D1%81%D1%8B/%D0%BF%D0%BE%D0%B4%D0%B3%D0%BE%D1%82%D0%BE%D0%B2%D0%BA%D0%B0-%D0%BA-%D0%BE%D0%BB%D0%B8%D0%BC%D0%BF%D0%B8%D0%B0%D0%B4%D0%B0%D0%BC-%D0%BF%D0%BE-%D0%B3%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D0%B8/', desc: 'Курс Центра педагогического мастерства из 11 видеолекций — можно смотреть бесплатно в любое время.' },
        { name: 'АПО: кафедра географии', url: 'https://xn--80a2ac.xn--p1ai/%D0%BF%D1%80%D0%B5%D0%B4%D0%BC%D0%B5%D1%82%D1%8B/%D0%B3%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F/', desc: 'Ассоциация победителей олимпиад: курсы, лекции и школа для олимпиадников по географии.' },
        { name: 'АПО: «С чего начать подготовку и какие ресурсы использовать»', url: 'https://xn--80a2ac.xn--p1ai/%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B/%D1%80%D0%B5%D1%81%D1%83%D1%80%D1%81%D1%8B-%D0%B4%D0%BB%D1%8F-%D0%BF%D0%BE%D0%B4%D0%B3%D0%BE%D1%82%D0%BE%D0%B2%D0%BA%D0%B8-%D0%B3%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F/', desc: 'Методическая статья кафедры географии АПО: книги, ресурсы и стратегия подготовки.' },
        { name: 'olimpiada.ru: «АПО рекомендует»', url: 'https://olimpiada.ru/article/1128', desc: 'Победители и призёры международных олимпиад делятся книгами и интернет-ресурсами.' },
        { name: 'olimpiada.ru: «Карта победителя ВсОШ по географии»', url: 'https://olimpiada.ru/article/1192', desc: 'Путеводитель по топографической карте и советы по подготовке к практическим турам.' },
        { name: 'Геошкола Москвы', url: 'https://geoschool.mosolymp.ru/', desc: 'Олимпиады, курсы и материалы тренеров московской сборной по географии.' }
      ]
    },
    {
      title: '📺 YouTube-каналы и лекции',
      note: 'Хороший формат для «пассивной» подготовки в дороге.',
      items: [
        { name: 'Лекторий Русского географического общества', url: 'https://www.youtube.com/channel/UCMgAJsnI00fDZ592Fh5PCWQ', desc: 'Путешествия и лекции РГО по регионам России — источник фактологии для страноведческих вопросов.' },
        { name: 'YouTube АПО (Ассоциация победителей олимпиад)', url: 'https://www.youtube.com/@apo_rf', desc: 'Разборы и лекции преподавателей АПО.' },
        { name: 'Лекция «Подготовка к олимпиадам по географии»', url: 'https://www.youtube.com/watch?v=gTt9iBHOggM', desc: 'Обзорная лекция о стратегии подготовки к ВсОШ.' },
        { name: 'Плейлист «Курс подготовки по географии»', url: 'https://www.youtube.com/playlist?list=PLjkHpZ57d-RyuiC-U_KB1EgdXMUeWAyKN', desc: 'Систематический курс видеоуроков по физической географии.' },
        { name: 'Инфоурок: видеоуроки по географии', url: 'https://www.youtube.com/playlist?list=PLvtJKssE5NrhYsg7hJKCKKsuKdpQ518zn', desc: 'Короткие школьные видеоуроки с тестами — для повторения базовых тем.' }
      ]
    },
    {
      title: '📖 Книги и платформы',
      note: 'База, без которой сложные задания решать трудно.',
      items: [
        { name: 'А. Наумов, К. Кунха «Как готовиться к олимпиаде по географии»', url: 'https://olymp.hse.ru/mmo/materials-geography', desc: 'Книга тренеров сборной России (серия National Geographic + ВсОШ) — стратегия и типовые задания.' },
        { name: 'ИнтернетУрок: география', url: 'https://interneturok.ru/subject/geografy', desc: 'Библиотека видеоуроков по школьному курсу географии 5–11 классов.' },
        { name: 'Foxford: олимпиадная география', url: 'https://foxford.ru/catalog/geografiya/olimpiady', desc: 'Каталог олимпиадных курсов по географии.' },
        { name: 'Т—Ж: «Как я стал призёром ВсОШ по географии»', url: 'https://t-j.ru/vseros-by-yourself/', desc: 'Личный опыт подготовки: расписание, ресурсы, ошибки новичков.' }
      ]
    }
  ];

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '📚 Источники для подготовки'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Проверенная подборка: архивы заданий, видеолекции, каналы и книги. Открываются в новой вкладке.'));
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
