/* Модуль «Теория»: конспекты по темам олимпиадной географии с поиском. */
(function () {
  'use strict';

  var openTopics = {};

  function normalize(s) {
    return (s || '').toLowerCase().replace(/ё/g, 'е');
  }

  function topicMatches(topic, secTitle, q) {
    if (!q) return true;
    var hay = normalize(topic.name + ' ' + secTitle + ' ' +
      (topic.bullets || []).join(' ') + ' ' + (topic.facts || []).join(' '));
    return q.split(/\s+/).every(function (word) { return hay.indexOf(normalize(word)) !== -1; });
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '📖 Теория и лекции'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Краткие конспекты по ключевым темам олимпиадной географии: картография, природа, Беларусь, Казахстан, мир. Открывайте тему и повторяйте перед туром.'));
    container.appendChild(intro);

    var searchCard = Quiz.h('div', 'q-card');
    var input = document.createElement('input');
    input.className = 'theory-search';
    input.type = 'search';
    input.placeholder = 'Поиск по теории: например, «муссон», «Балхаш», «складчатость»…';
    searchCard.appendChild(input);
    container.appendChild(searchCard);

    var results = Quiz.h('div', 'theory-results');
    container.appendChild(results);

    function draw(q) {
      Quiz.clear(results);
      var found = 0;
      DB_THEORY.forEach(function (sec) {
        var topics = sec.topics.filter(function (t) { return topicMatches(t, sec.section, q); });
        if (!topics.length) return;
        found += topics.length;
        var card = Quiz.h('div', 'q-card');
        card.appendChild(Quiz.h('h2', 'src-title', sec.section));
        topics.forEach(function (topic) {
          var key = topic.name;
          var box = Quiz.h('div', 'theory-topic' + (openTopics[key] ? ' theory-open' : ''));
          var head = Quiz.h('button', 'theory-head', topic.name);
          head.type = 'button';
          head.addEventListener('click', function () {
            openTopics[key] = !openTopics[key];
            box.classList.toggle('theory-open');
          });
          box.appendChild(head);
          var body = Quiz.h('div', 'theory-body');
          var ul = Quiz.h('ul', 'theory-list');
          (topic.bullets || []).forEach(function (b) {
            var li = document.createElement('li');
            li.textContent = b;
            ul.appendChild(li);
          });
          body.appendChild(ul);
          if (topic.facts && topic.facts.length) {
            var facts = Quiz.h('div', 'theory-facts');
            facts.appendChild(Quiz.h('div', 'theory-facts-title', '⚡ Запомнить'));
            var ful = Quiz.h('ul', 'theory-list');
            topic.facts.forEach(function (f) {
              var li = document.createElement('li');
              li.textContent = f;
              ful.appendChild(li);
            });
            facts.appendChild(ful);
            body.appendChild(facts);
          }
          box.appendChild(body);
          card.appendChild(box);
        });
        results.appendChild(card);
      });
      if (!found) {
        var empty = Quiz.h('div', 'q-card muted', 'Ничего не найдено. Попробуйте другой запрос.');
        results.appendChild(empty);
      }
    }

    input.addEventListener('input', function () { draw(input.value.trim()); });
    draw('');
  }

  App.registerView('theory', { render: render });
})();
