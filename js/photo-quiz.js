/* Помощник фото-вопросов для разделов с фотографиями.
   Два режима: «найди фото» (сетка из четырёх снимков) и «что на фото?» (один снимок и
   четыре текстовых варианта). Фото — из window.IMG или Википедии (WorldPhoto). */
(function () {
  'use strict';

  /* Wikimedia отдаёт уменьшенные копии: 1280px-снимок в плитке ~150px — лишний трафик
     и лаги. /thumb/.../NNNpx-NAME правим на меньший размер, оригинал upload.wikimedia.org
     (jpg/png) превращаем в thumb-ссылку того же размера. */
  function shrink(url, px) {
    if (typeof url !== 'string' || url.indexOf('wikimedia') === -1) return url;
    px = px || 640;
    if (/\/thumb\/[^/]+\/[^/]+\/[^/]+\/\d+px-/.test(url)) {
      var cur = url.match(/\/(\d+)px-/);
      if (cur && +cur[1] <= px) return url;
      return url.replace(/\/\d+px-/, '/' + px + 'px-');
    }
    var m = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2}\/((?:[^/]+\.jpe?g)|(?:[^/]+\.png)))$/i);
    if (m) return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/' + m[1] + '/' + px + 'px-' + m[2];
    return url;
  }

  function photoInto(holder, o, px) {
    if (o.img && window.IMG && window.IMG[o.img]) {
      var im = document.createElement('img');
      im.className = 'world-photo';
      im.src = shrink(window.IMG[o.img], px);
      im.alt = '?';
      im.loading = 'lazy';
      im.decoding = 'async';
      holder.appendChild(im);
    } else if (window.WorldPhoto) {
      window.WorldPhoto.renderPhoto(holder, o.wiki || o.name);
    }
  }

  /* opts: { items, deckKey, module, region, topic, tag, askHtml(target), reverseAsk,
             reverse, points, onDone } */
  function run(holder, opts) {
    var items = opts.items;
    var target = Quiz.pickFresh(opts.deckKey, items, function (o) { return o.id; });
    if (!target) return;
    var answered = false;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + opts.tag + '</span>'));

    function finish(ok, title, why) {
      Quiz[ok ? 'ok' : 'fail']();
      App.registerAnswer(opts.module, opts.deckKey + '|' + target.id, ok, opts.region, opts.topic, opts.points || 10);
      Quiz.feedback(holder, ok, title, why);
      Quiz.nextBtn(holder, 'Дальше →', function () { Quiz.clear(holder); opts.onDone(); });
    }

    if (!opts.reverse) {
      card.appendChild(Quiz.h('p', 'q-ask', opts.askHtml(target)));
      var grid = Quiz.h('div', 'pic-grid');
      card.appendChild(grid);
      holder.appendChild(card);
      Quiz.ensurePicStyle();

      var same = items.filter(function (o) { return o.id !== target.id && o.name !== target.name && o.sub === target.sub; });
      var rest = items.filter(function (o) { return o.id !== target.id && o.name !== target.name; });
      var distr = Quiz.pickN(same.length >= 3 ? same : rest, 3);
      var tiles = Quiz.shuffle(distr.concat([target]));

      tiles.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pic-tile';
        b._pid = t.id;
        var ph = Quiz.h('div', 'world-photo-holder');
        b.appendChild(ph);
        b.appendChild(Quiz.h('div', 'pic-label', t.name));
        photoInto(ph, t);
        b.onclick = function () {
          if (answered) return;
          answered = true;
          var ok = t.id === target.id;
          Array.prototype.forEach.call(grid.children, function (tile) {
            tile.disabled = true;
            tile.classList.add('revealed');
            if (tile._pid === target.id) tile.classList.add('chosen-right');
          });
          if (!ok) b.classList.add('chosen-wrong');
          finish(ok, target.name, (target.sub ? '<b>' + target.sub + '</b>. ' : '') + (target.hint || ''));
        };
        grid.appendChild(b);
      });
      return;
    }

    card.appendChild(Quiz.h('p', 'q-ask', opts.reverseAsk || 'Что на фотографии?'));
    var hero = Quiz.h('div', 'world-photo-holder');
    card.appendChild(hero);
    photoInto(hero, target);
    holder.appendChild(card);

    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    var options = Quiz.pickN(items.filter(function (o) { return o.id !== target.id; }), 3).concat([target]);
    Quiz.shuffle(options).forEach(function (o) {
      var b = Quiz.h('button', 'opt-btn', o.name);
      b.type = 'button';
      b._pid = o.id;
      b.onclick = function () {
        if (answered) return;
        answered = true;
        var ok = o.id === target.id;
        Array.prototype.forEach.call(wrap.children, function (x) {
          x.disabled = true;
          if (x._pid === target.id) x.classList.add('chosen-right');
        });
        if (!ok) b.classList.add('chosen-wrong');
        finish(ok, target.name, (target.sub ? '<b>' + target.sub + '</b>. ' : '') + (target.hint || ''));
      };
      wrap.appendChild(b);
    });
  }

  window.PhotoQuiz = { run: run, photoInto: photoInto, shrink: shrink };
})();
