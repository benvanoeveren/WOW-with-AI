/* Sorter (p06), model picker (p11), step viewer (p12) */
(function () {
  document.querySelectorAll('.sort-items').forEach(function (list) {
    if (list.dataset.ready) return; list.dataset.ready = '1';
    var score = document.getElementById(list.id.replace('sorter', 'score'));
    list.querySelectorAll('.sort-item button[data-pick]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var item = b.closest('.sort-item');
        item.classList.add('done', b.dataset.pick === item.dataset.answer ? 'ok' : 'bad');
        var done = list.querySelectorAll('.sort-item.done').length, all = list.querySelectorAll('.sort-item').length;
        var ok = list.querySelectorAll('.sort-item.ok').length;
        if (score) score.textContent = done === all ? ok + ' of ' + all + ' right.' : '';
      });
    });
  });
  document.querySelectorAll('.picker').forEach(function (p) {
    if (p.dataset.ready) return; p.dataset.ready = '1';
    var models = document.getElementById(p.id.replace('picker', 'models'));
    p.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var was = b.classList.contains('on');
        p.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
        models.querySelectorAll('.model').forEach(function (m) { m.classList.remove('hit'); });
        if (was) { models.classList.remove('picking'); return; }
        b.classList.add('on'); models.classList.add('picking');
        models.querySelector('.model[data-model="' + b.dataset.model + '"]').classList.add('hit');
      });
    });
  });
  document.querySelectorAll('.steps').forEach(function (s) {
    if (s.dataset.ready) return; s.dataset.ready = '1';
    var detail = document.getElementById(s.id.replace('steps', 'detail'));
    s.querySelectorAll('.step').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        s.querySelectorAll('.step').forEach(function (x) { x.classList.toggle('on', x === b); });
        detail.querySelectorAll('.sd').forEach(function (d) { d.classList.toggle('on', d.dataset.step === b.dataset.step); });
      });
    });
  });
})();

/* v4.0: part bar + audience paths.
   PARTS maps chapter numbers (start of each page's menu section) to a part.
   PATHS lists page titles from magazine.json; edit both here when pages change. */
(function () {
  var PARTS = [
    { id: 'A', name: 'Understand AI', ch: [1, 2] },
    { id: 'B', name: 'Claude’s building blocks', ch: [3, 4] },
    { id: 'C', name: 'Self-learning WOW loop', ch: [5, 6, 7] },
    { id: 'D', name: 'Build with HTML', ch: [8] }
  ];
  var PATHS = {
    ai: { name: 'How AI works', titles: ['Four parts, three paths', 'Six things to know', 'Prompting techniques', 'What Claude loads', 'Six building blocks', 'Memory vs. files', 'Which source wins'] },
    builder: { name: 'WOW builder', titles: ['Four parts, three paths', 'What Claude loads', 'Six building blocks', 'How the blocks connect', 'Safety settings', 'Claude Code', 'Models and fresh facts', 'Memory vs. files', 'Which source wins', 'Goals and success criteria', 'The self-learning WOW loop', '1 · Capture', '2 · Route', '3 · Change with approval', '4 · Verify and prune', 'The engine: a Claude Code project', 'A sparring partner', 'Clean threads', 'Files hold the truth', 'Folder structure', 'Skills toolbox', 'Where skills overlap'] },
    presentation: { name: 'Presentation', titles: null }
  };
  function cfgPages() {
    var n = document.getElementById('mz-config');
    try { return JSON.parse(n.textContent).pages || []; } catch (e) { return []; }
  }
  function ready(fn) {
    if (window.MZ && window.MZ.go && document.querySelector('.mz-topbar')) fn();
    else setTimeout(function () { ready(fn); }, 50);
  }
  ready(function () {
    var pages = cfgPages(), MZ = window.MZ;
    var partOf = pages.map(function (p) {
      var m = /^(\d+)/.exec(p.section || ''); if (!m) return null;
      var c = +m[1]; for (var i = 0; i < PARTS.length; i++) if (PARTS[i].ch.indexOf(c) >= 0) return i;
      return null;
    });
    var firstOf = PARTS.map(function (_, i) { return partOf.indexOf(i); });
    var seq = {};
    Object.keys(PATHS).forEach(function (k) {
      var t = PATHS[k].titles;
      seq[k] = t ? pages.map(function (p, i) { return t.indexOf(p.title) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; })
                 : pages.map(function (_, i) { return i; });
    });
    var path = null; try { path = sessionStorage.getItem('mz-path'); } catch (e) {}
    if (!seq[path]) path = null;

    var top = document.querySelector('.mz-topbar');
    var bar = document.createElement('nav'); bar.className = 'partbar'; bar.setAttribute('aria-label', 'Parts');
    PARTS.forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pseg p' + p.id.toLowerCase();
      b.innerHTML = '<b>' + p.id + '</b><span>' + p.name + '</span>';
      b.title = 'Part ' + p.id + ': ' + p.name;
      b.onclick = function () { MZ.go(firstOf[i]); };
      bar.appendChild(b);
    });
    var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'pathchip';
    chip.title = 'Leave this path'; chip.onclick = function () { setPath(null); };
    bar.appendChild(chip);
    var title = top.querySelector('.mz-title') || top.children[1];
    if (title && title.nextSibling) top.insertBefore(bar, title.nextSibling); else top.appendChild(bar);

    function setPath(k) {
      path = k; try { k ? sessionStorage.setItem('mz-path', k) : sessionStorage.removeItem('mz-path'); } catch (e) {}
      update();
    }
    function update() {
      var cur = MZ.current(), pi = partOf[cur];
      bar.querySelectorAll('.pseg').forEach(function (s, i) { s.classList.toggle('on', i === pi); s.setAttribute('aria-current', i === pi ? 'true' : 'false'); });
      bar.classList.toggle('none', pi === null || pi === undefined);
      if (path && path !== 'presentation') {
        var s = seq[path], at = s.indexOf(cur);
        chip.hidden = false;
        chip.textContent = PATHS[path].name + (at >= 0 ? ' · ' + (at + 1) + '/' + s.length : ' · off path') + ' ✕';
      } else chip.hidden = true;
    }
    function step(d) {
      var s = seq[path], cur = MZ.current(), i;
      if (d > 0) { for (i = 0; i < s.length; i++) if (s[i] > cur) return MZ.go(s[i]); }
      else { for (i = s.length - 1; i >= 0; i--) if (s[i] < cur) return MZ.go(s[i]); }
    }
    function onPath() { return path && path !== 'presentation'; }
    document.addEventListener('click', function (e) {
      var pb = e.target.closest('.pathbtn');
      if (pb) { e.stopPropagation(); setPath(pb.dataset.path); MZ.go(seq[pb.dataset.path][0] || 1); return; }
      if (!onPath()) return;
      var nx = e.target.closest('.mz-arrow-next,.mz-bar-next'), pv = e.target.closest('.mz-arrow-prev,.mz-bar-prev');
      if (nx || pv) { e.preventDefault(); e.stopImmediatePropagation(); step(nx ? 1 : -1); }
    }, true);
    document.addEventListener('keydown', function (e) {
      if (!onPath() || e.target.closest('input,textarea,[contenteditable]')) return;
      if (document.querySelector('.mz-popup.mz-open,.mz-drawer.mz-open,.mz-menu.mz-open')) return;
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') { e.preventDefault(); e.stopImmediatePropagation(); step(1); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); e.stopImmediatePropagation(); step(-1); }
    }, true);
    var pn = document.querySelector('.mz-pagenum');
    if (pn) new MutationObserver(update).observe(pn, { childList: true, characterData: true, subtree: true });
    update();
  });
})();

/* v4.4: return to origin. A data-goto jump remembers where it came from; the target page shows
   "← Back to pNN · title". Normal next/prev, menu or another jump clears it.
   Folder mode: pages run in iframes, so a page posts {mzReturn: n} to the shell, which keeps the state. */
(function () {
  var isShell = !!document.getElementById('mz-config');
  if (!isShell) {   // page inside the folder-mode shell
    if (window.parent === window) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-goto]');
      if (a) parent.postMessage({ mzReturn: parseInt(a.getAttribute('data-goto'), 10) }, '*');
    }, true);
    return;
  }
  var tries = 0;
  function ready(fn) {
    if (window.MZ && window.MZ.go && document.querySelector('.mz-topbar')) fn();
    else if (++tries < 200) setTimeout(function () { ready(fn); }, 50);
  }
  ready(function () {
    var MZ = window.MZ, pages = [];
    try { pages = JSON.parse(document.getElementById('mz-config').textContent).pages || []; } catch (e) {}
    var st = null;
    var chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'returnchip'; chip.hidden = true;
    (document.querySelector('.mz-stage') || document.body).appendChild(chip);
    function arm(n) { var to = n - 1, from = MZ.current(); if (to !== from) st = { from: from, to: to, pending: true }; }
    function show() {
      var cur = MZ.current();
      if (st && st.to === cur) {
        var p = pages[st.from] || {};
        chip.textContent = '← Back to p' + ('0' + (st.from + 1)).slice(-2) + (p.title ? ' · ' + p.title : '');
        chip.hidden = false; st.pending = false;
      } else if (st && !st.pending) { st = null; chip.hidden = true; }
      else chip.hidden = true;
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-goto]');
      if (a && a !== chip) arm(parseInt(a.getAttribute('data-goto'), 10));
    }, true);
    window.addEventListener('message', function (e) { if (e.data && e.data.mzReturn) arm(e.data.mzReturn); });
    chip.addEventListener('click', function (e) {
      e.stopPropagation(); var back = st.from; st = null; chip.hidden = true; MZ.go(back);
    });
    var pn = document.querySelector('.mz-pagenum');
    if (pn) new MutationObserver(show).observe(pn, { childList: true, characterData: true, subtree: true });
    show();
  });
})();
