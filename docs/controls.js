/* Interactive magazine engine
 * One script for three roles, chosen by <body data-mz-role>:
 *   shell  – magazine.html in folder mode: chrome + iframes per page
 *   page   – pagina-XX.html in folder mode: components, forwards keys to shell
 *   single – single-file mode: chrome + all pages as <section>s
 * Works from file:// (no fetch, no server). Shell<->page talk via postMessage.
 */
(function () {
  'use strict';

  /* ---------- UI labels ---------- */
  var I18N = {
    nl: { menu: 'Menu', contents: 'Inhoud', close: 'Sluiten', prev: 'Vorige pagina', next: 'Volgende pagina',
      page: 'Pagina', of: 'van', fullscreen: 'Volledig scherm', exitFullscreen: 'Volledig scherm verlaten',
      help: 'Hulp', cues: 'Toon interactief', cuesOff: 'Verberg interactief', shortcuts: 'Sneltoetsen',
      kPrevNext: 'Vorige / volgende pagina', kHomeEnd: 'Eerste / laatste pagina', kMenu: 'Menu openen of sluiten',
      kCues: 'Interactieve elementen tonen', kFull: 'Volledig scherm', kHelp: 'Deze hulp', kEsc: 'Venster sluiten',
      swipe: 'Op een touchscreen: veeg naar links of rechts om te bladeren.',
      hint: 'Tip: druk op H voor sneltoetsen', prevImg: 'Vorige afbeelding', nextImg: 'Volgende afbeelding',
      slide: 'Dia', flip: 'Klik om om te draaien', more: 'Lees meer' },
    en: { menu: 'Menu', contents: 'Contents', close: 'Close', prev: 'Previous page', next: 'Next page',
      page: 'Page', of: 'of', fullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen',
      help: 'Help', cues: 'Show interactive', cuesOff: 'Hide interactive', shortcuts: 'Keyboard shortcuts',
      kPrevNext: 'Previous / next page', kHomeEnd: 'First / last page', kMenu: 'Open or close menu',
      kCues: 'Highlight interactive elements', kFull: 'Fullscreen', kHelp: 'This help', kEsc: 'Close window',
      swipe: 'On a touchscreen: swipe left or right to turn pages.',
      hint: 'Tip: press H for keyboard shortcuts', prevImg: 'Previous image', nextImg: 'Next image',
      slide: 'Slide', flip: 'Click to flip', more: 'Read more' },
    de: { menu: 'Menü', contents: 'Inhalt', close: 'Schließen', prev: 'Vorherige Seite', next: 'Nächste Seite',
      page: 'Seite', of: 'von', fullscreen: 'Vollbild', exitFullscreen: 'Vollbild beenden',
      help: 'Hilfe', cues: 'Interaktives zeigen', cuesOff: 'Interaktives ausblenden', shortcuts: 'Tastenkürzel',
      kPrevNext: 'Vorherige / nächste Seite', kHomeEnd: 'Erste / letzte Seite', kMenu: 'Menü öffnen oder schließen',
      kCues: 'Interaktive Elemente hervorheben', kFull: 'Vollbild', kHelp: 'Diese Hilfe', kEsc: 'Fenster schließen',
      swipe: 'Auf Touchscreens: nach links oder rechts wischen zum Blättern.',
      hint: 'Tipp: H drücken für Tastenkürzel', prevImg: 'Vorheriges Bild', nextImg: 'Nächstes Bild',
      slide: 'Folie', flip: 'Zum Umdrehen klicken', more: 'Weiterlesen' },
    fr: { menu: 'Menu', contents: 'Sommaire', close: 'Fermer', prev: 'Page précédente', next: 'Page suivante',
      page: 'Page', of: 'sur', fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran',
      help: 'Aide', cues: 'Afficher l’interactif', cuesOff: 'Masquer l’interactif', shortcuts: 'Raccourcis clavier',
      kPrevNext: 'Page précédente / suivante', kHomeEnd: 'Première / dernière page', kMenu: 'Ouvrir ou fermer le menu',
      kCues: 'Mettre en évidence les éléments interactifs', kFull: 'Plein écran', kHelp: 'Cette aide', kEsc: 'Fermer la fenêtre',
      swipe: 'Sur écran tactile : balayez vers la gauche ou la droite pour tourner les pages.',
      hint: 'Astuce : appuyez sur H pour les raccourcis', prevImg: 'Image précédente', nextImg: 'Image suivante',
      slide: 'Diapositive', flip: 'Cliquez pour retourner', more: 'Lire la suite' },
    es: { menu: 'Menú', contents: 'Índice', close: 'Cerrar', prev: 'Página anterior', next: 'Página siguiente',
      page: 'Página', of: 'de', fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa',
      help: 'Ayuda', cues: 'Mostrar interactivos', cuesOff: 'Ocultar interactivos', shortcuts: 'Atajos de teclado',
      kPrevNext: 'Página anterior / siguiente', kHomeEnd: 'Primera / última página', kMenu: 'Abrir o cerrar el menú',
      kCues: 'Resaltar elementos interactivos', kFull: 'Pantalla completa', kHelp: 'Esta ayuda', kEsc: 'Cerrar ventana',
      swipe: 'En pantalla táctil: desliza a la izquierda o derecha para pasar página.',
      hint: 'Consejo: pulsa H para ver los atajos', prevImg: 'Imagen anterior', nextImg: 'Imagen siguiente',
      slide: 'Diapositiva', flip: 'Haz clic para girar', more: 'Leer más' }
  };

  var body = document.body;
  var role = body.getAttribute('data-mz-role') || 'single';
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var L = Object.assign({}, I18N.en, I18N[lang] || {});
  // Labels can be overridden per magazine (for languages not listed above).
  var cfg = readConfig();
  if (cfg.labels) Object.assign(L, cfg.labels);

  var NAV_KEYS = { ArrowLeft: 1, ArrowRight: 1, PageUp: 1, PageDown: 1, Home: 1, End: 1, m: 1, M: 1, i: 1, I: 1, f: 1, F: 1, h: 1, H: 1, '?': 1 };
  var INTERACTIVE = '.mz-cue,.mz-hotspot,[data-popup],[data-tip],[data-lightbox],[data-drawer],[data-goto],.mz-flip,.mz-acc-head,.mz-tab,.mz-carousel,.mz-reveal,.mz-zoom,.mz-svg-hover';

  var ICON = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
    unfull: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9M12 16.8v.2"/></svg>',
    hand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5V4.5a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V12m0-2.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L4.6 15.6a1.6 1.6 0 0 1 2.4-2.1L8 14.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };

  /* ---------- helpers ---------- */
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function readConfig() {
    var node = document.getElementById('mz-config');
    if (node) { try { return JSON.parse(node.textContent); } catch (e) { console.error('mz-config', e); } }
    return {};
  }
  function opt(name, fallback) {
    var o = cfg.options || {};
    if (o[name] != null) return o[name];
    var v = body.getAttribute('data-' + name);
    return v != null ? v : fallback;
  }
  function isTyping(t) {
    return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  }
  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var motion = opt('motion', 'calm');          // calm | lively | minimal
  var cuesMode = opt('cues', 'pulse');          // pulse | button | hover
  body.classList.add('mz-motion-' + motion, 'mz-cuesmode-' + cuesMode);
  if (reducedMotion()) body.classList.add('mz-reduced');

  /* =====================================================================
   * Components – everything that lives inside a page.
   * ctx.canvas : element whose box is the visible page area (overlays stay inside it)
   * ctx.layer  : element overlays are appended to
   * ctx.goto(n): jump to page n (1-based)
   * ===================================================================== */
  var openStack = [];      // open overlays (modal / lightbox / drawer)
  var tooltip = null;

  function canvasScale(ctx) {
    var r = ctx.canvas.getBoundingClientRect();
    return ctx.canvas.offsetWidth ? r.width / ctx.canvas.offsetWidth : 1;
  }
  // rect of element in unscaled canvas coordinates
  function rectInCanvas(node, ctx) {
    var c = ctx.canvas.getBoundingClientRect(), r = node.getBoundingClientRect(), s = canvasScale(ctx);
    return { left: (r.left - c.left) / s, top: (r.top - c.top) / s, width: r.width / s, height: r.height / s,
      right: (r.right - c.left) / s, bottom: (r.bottom - c.top) / s };
  }

  /* ----- overlays: popup, drawer, lightbox share one mechanism ----- */
  function openOverlay(kind, opts, ctx) {
    closeTooltip();
    var back = el('div', 'mz-overlay mz-overlay--' + kind);
    var box = el('div', 'mz-dialog mz-dialog--' + kind + (opts.size ? ' mz-size-' + opts.size : ''));
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    var head = el('div', 'mz-dialog-head');
    if (opts.title) {
      var h = el('h2', 'mz-dialog-title');
      h.textContent = opts.title;
      h.id = 'mz-dlg-' + Date.now();
      box.setAttribute('aria-labelledby', h.id);
      head.appendChild(h);
    } else if (opts.label) box.setAttribute('aria-label', opts.label);
    var x = el('button', 'mz-icon-btn mz-dialog-close', ICON.close);
    x.type = 'button';
    x.setAttribute('aria-label', L.close);
    x.title = L.close + ' (Esc)';
    head.appendChild(x);
    var content = el('div', 'mz-dialog-body');
    box.appendChild(head);
    box.appendChild(content);
    back.appendChild(box);
    ctx.layer.appendChild(back);

    var entry = { back: back, box: box, content: content, opener: opts.opener, onClose: opts.onClose, ctx: ctx, onKey: opts.onKey };
    openStack.push(entry);
    back.addEventListener('click', function (e) { if (e.target === back) closeOverlay(entry); });
    x.addEventListener('click', function () { closeOverlay(entry); });
    if (opts.fill) opts.fill(content, entry);
    requestAnimationFrame(function () { back.classList.add('mz-open'); });
    setTimeout(function () { x.focus({ preventScroll: true }); }, 30);
    body.classList.add('mz-has-overlay');
    return entry;
  }
  function closeOverlay(entry) {
    entry = entry || openStack[openStack.length - 1];
    if (!entry) return;
    var i = openStack.indexOf(entry);
    if (i < 0) return;
    openStack.splice(i, 1);
    entry.back.classList.remove('mz-open');
    entry.back.classList.add('mz-closing');
    var done = false;
    function finish() {
      if (done) return; done = true;
      if (entry.onClose) entry.onClose();
      if (entry.back.parentNode) entry.back.parentNode.removeChild(entry.back);
    }
    entry.back.addEventListener('transitionend', finish);
    setTimeout(finish, 400);
    if (!openStack.length) body.classList.remove('mz-has-overlay');
    if (entry.opener && entry.opener.focus) entry.opener.focus({ preventScroll: true });
  }
  function closeAllOverlays() { while (openStack.length) closeOverlay(openStack[openStack.length - 1]); }

  // Moves the popup's own children into the dialog and back on close,
  // so listeners/components inside a popup keep working.
  function openPopup(id, opener, ctx, kind) {
    var src = document.getElementById(id);
    if (!src) { console.warn('popup not found: #' + id); return; }
    var nodes = [];
    openOverlay(kind || 'popup', {
      title: src.getAttribute('data-title'),
      label: opener && (opener.getAttribute('aria-label') || opener.textContent.trim()),
      size: src.getAttribute('data-size'),
      opener: opener,
      fill: function (content) {
        while (src.firstChild) { nodes.push(src.firstChild); content.appendChild(src.firstChild); }
        initComponents(content, ctx, true);
      },
      onClose: function () { nodes.forEach(function (n) { src.appendChild(n); }); }
    }, ctx);
  }

  function openLightbox(trigger, ctx, scope) {
    var group = trigger.getAttribute('data-lightbox');
    var items = qsa('[data-lightbox="' + group + '"]', scope);
    var idx = Math.max(0, items.indexOf(trigger));
    openOverlay('lightbox', {
      label: L.slide, opener: trigger,
      fill: function (content, entry) {
        var fig = el('figure', 'mz-lb-figure');
        var img = el('img', 'mz-lb-img');
        var cap = el('figcaption', 'mz-lb-caption');
        fig.appendChild(img); fig.appendChild(cap); content.appendChild(fig);
        function show(i) {
          idx = (i + items.length) % items.length;
          var it = items[idx];
          var srcImg = it.tagName === 'IMG' ? it : qs('img', it);
          img.src = it.getAttribute('data-src') || (srcImg && (srcImg.currentSrc || srcImg.src)) || '';
          img.alt = (srcImg && srcImg.alt) || '';
          cap.textContent = it.getAttribute('data-caption') || img.alt || '';
          cap.hidden = !cap.textContent;
          if (count) count.textContent = (idx + 1) + ' / ' + items.length;
        }
        var count = null;
        if (items.length > 1) {
          var p = el('button', 'mz-icon-btn mz-lb-prev', ICON.prev), n = el('button', 'mz-icon-btn mz-lb-next', ICON.next);
          p.type = n.type = 'button';
          p.setAttribute('aria-label', L.prevImg); n.setAttribute('aria-label', L.nextImg);
          p.onclick = function () { show(idx - 1); }; n.onclick = function () { show(idx + 1); };
          count = el('div', 'mz-lb-count');
          content.appendChild(p); content.appendChild(n); content.appendChild(count);
          entry.onKey = function (k) {
            if (k === 'ArrowLeft') { show(idx - 1); return true; }
            if (k === 'ArrowRight') { show(idx + 1); return true; }
          };
          addSwipe(content, function (dir) { show(idx + dir); });
        }
        show(idx);
      }
    }, ctx);
  }

  /* ----- tooltip ----- */
  function showTooltip(target, ctx) {
    var text = target.getAttribute('data-tip');
    if (!text) return;
    if (!tooltip || tooltip.parentNode !== ctx.layer) {
      if (tooltip && tooltip.parentNode) tooltip.parentNode.removeChild(tooltip);
      tooltip = el('div', 'mz-tooltip');
      tooltip.setAttribute('role', 'tooltip');
      ctx.layer.appendChild(tooltip);
    }
    tooltip.textContent = text;
    tooltip.classList.remove('mz-show', 'mz-below');
    tooltip.style.left = '0px'; tooltip.style.top = '0px';
    var r = rectInCanvas(target, ctx);
    var cw = ctx.canvas.offsetWidth, ch = ctx.canvas.offsetHeight;
    var tw = tooltip.offsetWidth, th = tooltip.offsetHeight, m = 12, gap = 12;
    var x = r.left + r.width / 2 - tw / 2;
    x = Math.max(m, Math.min(cw - tw - m, x));
    var y = r.top - th - gap, below = false;
    if (y < m) { y = r.bottom + gap; below = true; }
    if (y + th > ch - m) y = Math.max(m, ch - th - m);
    // the canvas may be scrolled (responsive mode); the layer is fixed to the viewport
    tooltip.style.left = Math.round(x) + 'px';
    tooltip.style.top = Math.round(y) + 'px';
    tooltip.style.setProperty('--arrow-x', Math.round(r.left + r.width / 2 - x) + 'px');
    tooltip.classList.toggle('mz-below', below);
    tooltip.classList.add('mz-show');
    tooltip._for = target;
  }
  function closeTooltip() { if (tooltip) { tooltip.classList.remove('mz-show'); tooltip._for = null; } }

  /* ----- swipe ----- */
  function addSwipe(node, cb) {
    var sx = 0, sy = 0, st = 0, active = false;
    node.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      active = true; sx = e.clientX; sy = e.clientY; st = Date.now();
    }, { passive: true });
    node.addEventListener('pointerup', function (e) {
      if (!active) return; active = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Date.now() - st < 800 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        e.stopPropagation();
        cb(dx < 0 ? 1 : -1);
      }
    });
    node.addEventListener('pointercancel', function () { active = false; });
  }

  /* ----- component init on a scope (page root or popup body) ----- */
  function initComponents(scope, ctx, inPopup) {
    if (scope._mzInit) return;
    scope._mzInit = true;

    // popups/drawers: hide sources, wire openers
    qsa('.mz-popup, .mz-drawer', scope).forEach(function (p) { p.hidden = true; });
    qsa('[data-popup]', scope).forEach(function (b) {
      makeClickable(b);
      b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', function (e) { e.preventDefault(); openPopup(b.getAttribute('data-popup'), b, ctx); });
    });
    qsa('[data-drawer]', scope).forEach(function (b) {
      makeClickable(b);
      b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', function (e) { e.preventDefault(); openPopup(b.getAttribute('data-drawer'), b, ctx, 'drawer'); });
    });

    // hotspots get an icon if empty
    qsa('.mz-hotspot', scope).forEach(function (h) {
      if (!h.innerHTML.trim()) h.innerHTML = '<span class="mz-hotspot-icon">' + ICON.plus + '</span>';
      if (h.tagName !== 'BUTTON') makeClickable(h);
      else h.type = 'button';
    });

    // tooltips
    qsa('[data-tip]', scope).forEach(function (t) {
      if (!t.hasAttribute('tabindex') && !/^(A|BUTTON)$/.test(t.tagName)) t.setAttribute('tabindex', '0');
      if (!t.getAttribute('aria-label') && !t.textContent.trim()) t.setAttribute('aria-label', t.getAttribute('data-tip'));
      t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showTooltip(t, ctx); });
      t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') closeTooltip(); });
      t.addEventListener('focus', function () { showTooltip(t, ctx); });
      t.addEventListener('blur', closeTooltip);
      t.addEventListener('pointerup', function (e) {
        // touch: tap toggles tooltip (unless element also opens something)
        if (e.pointerType !== 'mouse' && !t.matches('[data-popup],[data-drawer],[data-goto],[data-lightbox]')) {
          if (tooltip && tooltip._for === t && tooltip.classList.contains('mz-show')) closeTooltip(); else showTooltip(t, ctx);
        }
      });
    });

    // lightbox
    qsa('[data-lightbox]', scope).forEach(function (t) {
      makeClickable(t);
      t.addEventListener('click', function (e) { e.preventDefault(); openLightbox(t, ctx, scope); });
    });

    // jump links
    qsa('[data-goto]', scope).forEach(function (a) {
      makeClickable(a);
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (openStack.length) closeAllOverlays();
        ctx.goto(parseInt(a.getAttribute('data-goto'), 10));
      });
    });

    // accordions
    qsa('.mz-accordion', scope).forEach(function (acc) {
      var single = acc.hasAttribute('data-single');
      qsa('.mz-acc-item', acc).forEach(function (item, i) {
        var head = qs('.mz-acc-head', item), bodyEl = qs('.mz-acc-body', item);
        if (!head || !bodyEl) return;
        if (!bodyEl.firstElementChild || bodyEl.children.length !== 1 || !bodyEl.firstElementChild.classList.contains('mz-acc-inner')) {
          var inner = el('div', 'mz-acc-inner');
          while (bodyEl.firstChild) inner.appendChild(bodyEl.firstChild);
          bodyEl.appendChild(inner);
        }
        if (head.tagName !== 'BUTTON') makeClickable(head); else head.type = 'button';
        if (!qs('.mz-acc-chevron', head)) head.insertAdjacentHTML('beforeend', '<span class="mz-acc-chevron">' + ICON.chevron + '</span>');
        bodyEl.id = bodyEl.id || ('mz-acc-' + Math.random().toString(36).slice(2, 8));
        head.setAttribute('aria-controls', bodyEl.id);
        var open = item.classList.contains('mz-open');
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        head.addEventListener('click', function () {
          var willOpen = !item.classList.contains('mz-open');
          if (single && willOpen) qsa('.mz-acc-item.mz-open', acc).forEach(function (o) {
            o.classList.remove('mz-open'); var hh = qs('.mz-acc-head', o); if (hh) hh.setAttribute('aria-expanded', 'false');
          });
          item.classList.toggle('mz-open', willOpen);
          head.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        });
      });
    });

    // tabs
    qsa('.mz-tabs', scope).forEach(function (tabs) {
      var btns = qsa('.mz-tab', tabs);
      btns.forEach(function (b, i) {
        b.setAttribute('role', 'tab');
        if (b.tagName === 'BUTTON') b.type = 'button'; else makeClickable(b);
        var panel = document.getElementById(b.getAttribute('data-tab'));
        if (panel) { panel.setAttribute('role', 'tabpanel'); b.setAttribute('aria-controls', panel.id); }
        b.addEventListener('click', function () { selectTab(tabs, b); });
      });
      var list = qs('.mz-tablist', tabs); if (list) list.setAttribute('role', 'tablist');
      selectTab(tabs, qs('.mz-tab.mz-active', tabs) || btns[0]);
    });

    // flip cards
    qsa('.mz-flip', scope).forEach(function (f) {
      if (!qs('.mz-flip-inner', f)) {
        var inner = el('div', 'mz-flip-inner');
        while (f.firstChild) inner.appendChild(f.firstChild);
        f.appendChild(inner);
      }
      makeClickable(f);
      f.setAttribute('aria-pressed', 'false');
      if (!f.title) f.title = L.flip;
      f.addEventListener('click', function (e) {
        if (e.target.closest('a,[data-popup],[data-goto]') && e.target.closest('.mz-flip') === f && e.target !== f) return;
        var on = !f.classList.contains('mz-flipped');
        f.classList.toggle('mz-flipped', on);
        f.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });

    // reveal cards: hover/focus via CSS, tap toggles
    qsa('.mz-reveal', scope).forEach(function (r) {
      if (!r.hasAttribute('tabindex')) r.setAttribute('tabindex', '0');
      r.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') r.classList.toggle('mz-revealed'); });
    });

    // carousels
    qsa('.mz-carousel', scope).forEach(function (c) { initCarousel(c); });

    // entrance-animation delays
    qsa('[data-delay]', scope).forEach(function (n) { n.style.setProperty('--d', parseInt(n.getAttribute('data-delay'), 10) || 0); });
  }

  function makeClickable(n) {
    if (!/^(A|BUTTON)$/.test(n.tagName)) {
      if (!n.hasAttribute('tabindex')) n.setAttribute('tabindex', '0');
      if (!n.hasAttribute('role')) n.setAttribute('role', 'button');
      if (!n._mzKey) {
        n._mzKey = true;
        n.addEventListener('keydown', function (e) {
          if ((e.key === 'Enter' || e.key === ' ') && e.target === n) { e.preventDefault(); n.click(); }
        });
      }
    }
  }

  function selectTab(tabs, btn) {
    if (!btn) return;
    qsa('.mz-tab', tabs).forEach(function (b) {
      var on = b === btn;
      b.classList.toggle('mz-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      var p = document.getElementById(b.getAttribute('data-tab'));
      if (p) { p.hidden = !on; p.classList.toggle('mz-active', on); }
    });
  }

  function initCarousel(c) {
    var slides = qsa('.mz-slide', c);
    if (!slides.length) return;
    var track = qs('.mz-track', c);
    if (!track) {
      track = el('div', 'mz-track');
      slides.forEach(function (s) { track.appendChild(s); });
      var vp = el('div', 'mz-viewport');
      vp.appendChild(track);
      c.insertBefore(vp, c.firstChild);
    }
    var idx = 0;
    var prev = el('button', 'mz-icon-btn mz-car-prev', ICON.prev), next = el('button', 'mz-icon-btn mz-car-next', ICON.next);
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', L.prevImg); next.setAttribute('aria-label', L.nextImg);
    var dots = el('div', 'mz-car-dots');
    slides.forEach(function (s, i) {
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', (i + 1) + ' / ' + slides.length);
      var d = el('button', 'mz-car-dot');
      d.type = 'button';
      d.setAttribute('aria-label', L.slide + ' ' + (i + 1));
      d.onclick = function () { go(i); };
      dots.appendChild(d);
    });
    c.appendChild(prev); c.appendChild(next); c.appendChild(dots);
    c.setAttribute('aria-roledescription', 'carousel');
    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * idx) + '%)';
      qsa('.mz-car-dot', dots).forEach(function (d, j) { d.classList.toggle('mz-active', j === idx); d.setAttribute('aria-current', j === idx ? 'true' : 'false'); });
      slides.forEach(function (s, j) { s.setAttribute('aria-hidden', j === idx ? 'false' : 'true'); });
    }
    prev.onclick = function () { go(idx - 1); };
    next.onclick = function () { go(idx + 1); };
    addSwipe(c, function (dir) { go(idx + dir); });
    go(0);
  }

  // restart entrance animations on a page root
  function playEntrance(rootEl) {
    rootEl.classList.remove('mz-in');
    void rootEl.offsetWidth;
    rootEl.classList.add('mz-in');
  }

  /* overlay-first key handling; returns true if consumed */
  function overlayKey(e) {
    var top = openStack[openStack.length - 1];
    if (!top) return false;
    if (e.key === 'Escape') { closeOverlay(top); e.preventDefault(); return true; }
    if (top.onKey && top.onKey(e.key)) { e.preventDefault(); return true; }
    if (e.key === 'Tab') trapFocus(e, top.box);
    // while an overlay is open, page navigation keys are swallowed
    if (NAV_KEYS[e.key]) { e.preventDefault(); return true; }
    return true;
  }
  function trapFocus(e, box) {
    var f = qsa('button,[href],[tabindex]:not([tabindex="-1"]),input,select,textarea', box).filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  }

  function setCues(rootEl, on) { rootEl.classList.toggle('mz-cues-on', !!on); }

  /* =====================================================================
   * ROLE: page (folder mode, inside an iframe)
   * ===================================================================== */
  if (role === 'page') {
    var embedded = window.parent !== window;
    if (!embedded) {
      // opened directly: show it inside the magazine instead
      var shellFile = body.getAttribute('data-shell') || 'magazine.html';
      location.replace(shellFile + '#' + (body.getAttribute('data-index') || '1'));
      return;
    }
    var layer = el('div', 'mz-layer');
    body.appendChild(layer);
    var pageRoot = qs('.mz-page') || body;
    var pctx = {
      canvas: body, layer: layer,
      goto: function (n) { parent.postMessage({ mz: 'goto', page: n }, '*'); }
    };
    initComponents(pageRoot, pctx);
    window.addEventListener('message', function (e) {
      if (e.source !== parent || !e.data || !e.data.mz) return;
      var d = e.data;
      if (d.mz === 'cues') setCues(body, d.on);
      if (d.mz === 'enter') { setCues(body, d.cues); playEntrance(pageRoot); }
      if (d.mz === 'closeOverlays') closeAllOverlays();
    });
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (overlayKey(e)) return;
      if (NAV_KEYS[e.key]) { e.preventDefault(); parent.postMessage({ mz: 'key', key: e.key }, '*'); }
    });
    addSwipe(body, function (dir) {
      if (openStack.length) return;
      parent.postMessage({ mz: 'nav', dir: dir }, '*');
    });
    // a click inside the page closes the shell's menu
    document.addEventListener('pointerdown', function (e) {
      parent.postMessage({ mz: 'pagepointer' }, '*');
      if (tooltip && tooltip._for && !tooltip._for.contains(e.target)) closeTooltip();
    });
    parent.postMessage({ mz: 'ready', index: parseInt(body.getAttribute('data-index'), 10) }, '*');
    // exposed for automated tests
    window.MZ = { openStack: openStack, closeAll: closeAllOverlays };
    return;
  }

  /* =====================================================================
   * ROLE: shell / single – chrome, navigation, transitions
   * ===================================================================== */
  var pages = cfg.pages || [];
  var single = role === 'single';
  var layout = opt('layout', 'canvas');          // canvas | spread | responsive
  var navMode = opt('nav', 'menu');              // menu | thumbs | arrows
  var transition = opt('transition', 'slide');   // slide | flip | fade | none
  var progressMode = opt('progress', 'both');    // both | numbers | none
  if (motion === 'minimal' && transition !== 'none') transition = 'fade';
  if (reducedMotion()) transition = 'none';
  var W = layout === 'responsive' ? 0 : 1920, H = layout === 'responsive' ? 0 : 1080;
  var DUR = { calm: 650, lively: 560, minimal: 320 }[motion] || 600;
  if (transition === 'flip') DUR += 250;

  body.classList.add('mz-shell', 'mz-layout-' + layout, 'mz-nav-' + navMode, 'mz-tr-' + transition, 'mz-progress-' + progressMode);
  document.documentElement.style.setProperty('--mz-dur', DUR + 'ms');

  var cur = -1, cuesOn = false;
  var sections = single ? qsa('.mz-page', qs('#mz-pages') || body) : [];
  if (single && !pages.length) pages = sections.map(function (s, i) { return { title: s.getAttribute('data-title') || (L.page + ' ' + (i + 1)) }; });
  var total = pages.length;

  /* ----- build chrome ----- */
  var top = el('header', 'mz-topbar');
  var btnMenu = el('button', 'mz-btn mz-btn-menu', ICON.menu + '<span>' + L.menu + '</span>');
  btnMenu.setAttribute('aria-expanded', 'false');
  btnMenu.setAttribute('aria-controls', 'mz-menu');
  btnMenu.title = L.menu + ' (M)';
  var titleEl = el('div', 'mz-title');
  titleEl.textContent = cfg.title || document.title;
  var spacer = el('div', 'mz-spacer');
  var btnCues = el('button', 'mz-btn mz-btn-cues', ICON.hand + '<span>' + L.cues + '</span>');
  btnCues.setAttribute('aria-pressed', 'false');
  btnCues.title = L.cues + ' (I)';
  var btnHelp = el('button', 'mz-icon-btn mz-btn-help', ICON.help);
  btnHelp.setAttribute('aria-label', L.help); btnHelp.title = L.help + ' (H)';
  var btnFull = el('button', 'mz-icon-btn mz-btn-full', ICON.full);
  btnFull.setAttribute('aria-label', L.fullscreen); btnFull.title = L.fullscreen + ' (F)';
  [btnMenu, btnCues, btnHelp, btnFull].forEach(function (b) { b.type = 'button'; });
  top.appendChild(btnMenu); top.appendChild(titleEl); top.appendChild(spacer);
  if (cuesMode !== 'hover') top.appendChild(btnCues);
  top.appendChild(btnHelp); top.appendChild(btnFull);

  var stage = el('main', 'mz-stage');
  var canvas = qs('#mz-canvas') || el('div');
  canvas.id = 'mz-canvas';
  canvas.classList.add('mz-canvas');
  var pagesWrap = qs('#mz-pages') || el('div');
  pagesWrap.id = 'mz-pages';
  pagesWrap.classList.add('mz-pages');
  canvas.appendChild(pagesWrap);
  var layer = el('div', 'mz-layer');
  canvas.appendChild(layer);
  stage.appendChild(canvas);

  var arrowPrev = el('button', 'mz-arrow mz-arrow-prev', ICON.prev), arrowNext = el('button', 'mz-arrow mz-arrow-next', ICON.next);
  arrowPrev.setAttribute('aria-label', L.prev); arrowNext.setAttribute('aria-label', L.next);
  arrowPrev.title = L.prev + ' (←)'; arrowNext.title = L.next + ' (→)';
  arrowPrev.type = arrowNext.type = 'button';
  stage.appendChild(arrowPrev); stage.appendChild(arrowNext);

  var bar = el('footer', 'mz-pagebar');
  var pnum = el('div', 'mz-pagenum');
  pnum.setAttribute('aria-live', 'polite');
  var prog = el('div', 'mz-progress', '<div class="mz-progress-fill"></div>');
  prog.setAttribute('role', 'progressbar');
  prog.setAttribute('aria-valuemin', '1'); prog.setAttribute('aria-valuemax', String(total));
  var thumbs = null;
  if (navMode === 'thumbs') {
    thumbs = el('nav', 'mz-thumbs');
    thumbs.setAttribute('aria-label', L.contents);
    pages.forEach(function (p, i) {
      var b = el('button', 'mz-thumb');
      b.type = 'button';
      b.innerHTML = '<span class="mz-thumb-img"' + (p.thumb ? ' data-thumb' : '') + '></span><span class="mz-thumb-num">' + (i + 1) + '</span>';
      if (p.thumb) qs('.mz-thumb-img', b).style.backgroundImage = 'url("' + p.thumb + '")';
      b.title = p.title || '';
      b.setAttribute('aria-label', L.page + ' ' + (i + 1) + (p.title ? ': ' + p.title : ''));
      b.onclick = function () { go(i); };
      thumbs.appendChild(b);
    });
    bar.appendChild(thumbs);
  }
  var barLine = el('div', 'mz-barline');
  var barPrev = el('button', 'mz-icon-btn mz-bar-prev', ICON.prev), barNext = el('button', 'mz-icon-btn mz-bar-next', ICON.next);
  barPrev.type = barNext.type = 'button';
  barPrev.setAttribute('aria-label', L.prev); barNext.setAttribute('aria-label', L.next);
  barPrev.title = L.prev + ' (←)'; barNext.title = L.next + ' (→)';
  barLine.appendChild(barPrev); barLine.appendChild(pnum); barLine.appendChild(prog); barLine.appendChild(barNext);
  bar.appendChild(barLine);

  // menu drawer (TOC, sections expandable)
  var menuBack = el('div', 'mz-menu-back');
  var menu = el('nav', 'mz-menu');
  menu.id = 'mz-menu';
  menu.setAttribute('aria-label', L.contents);
  menu.setAttribute('aria-hidden', 'true');
  var mh = el('div', 'mz-menu-head', '<h2>' + L.contents + '</h2>');
  var menuClose = el('button', 'mz-icon-btn', ICON.close);
  menuClose.type = 'button'; menuClose.setAttribute('aria-label', L.close);
  mh.appendChild(menuClose);
  menu.appendChild(mh);
  var tocList = el('ol', 'mz-toc');
  var groups = {}, tocLinks = [];
  pages.forEach(function (p, i) {
    var li = el('li', 'mz-toc-item');
    var a = el('button', 'mz-toc-link');
    a.type = 'button';
    a.innerHTML = '<span class="mz-toc-num">' + pad(i + 1) + '</span><span class="mz-toc-title"></span>';
    qs('.mz-toc-title', a).textContent = p.title || (L.page + ' ' + (i + 1));
    a.onclick = function () { go(i); toggleMenu(false); };
    tocLinks.push(a);
    li.appendChild(a);
    if (p.section) {
      var g = groups[p.section];
      if (!g) {
        g = groups[p.section] = el('li', 'mz-toc-group mz-open');
        var gh = el('button', 'mz-toc-group-head', '<span></span>' + ICON.chevron);
        gh.type = 'button';
        qs('span', gh).textContent = p.section;
        gh.setAttribute('aria-expanded', 'true');
        gh.onclick = function () {
          var o = !g.classList.contains('mz-open');
          g.classList.toggle('mz-open', o); gh.setAttribute('aria-expanded', o ? 'true' : 'false');
        };
        g.appendChild(gh);
        g._list = el('ol', 'mz-toc-sub');
        g._wrap = el('div', 'mz-toc-sub-wrap');
        var inner = el('div', 'mz-toc-sub-inner');
        inner.appendChild(g._list); g._wrap.appendChild(inner);
        g.appendChild(g._wrap);
        tocList.appendChild(g);
      }
      g._list.appendChild(li);
    } else tocList.appendChild(li);
  });
  menu.appendChild(tocList);

  // help overlay
  var help = el('div', 'mz-help');
  help.setAttribute('role', 'dialog');
  help.setAttribute('aria-modal', 'true');
  help.setAttribute('aria-label', L.shortcuts);
  help.innerHTML = '<div class="mz-help-box"><div class="mz-help-head"><h2>' + L.shortcuts + '</h2></div>' +
    '<dl class="mz-keys">' +
    '<dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>' + L.kPrevNext + '</dd>' +
    '<dt><kbd>Home</kbd> <kbd>End</kbd></dt><dd>' + L.kHomeEnd + '</dd>' +
    '<dt><kbd>M</kbd></dt><dd>' + L.kMenu + '</dd>' +
    '<dt><kbd>I</kbd></dt><dd>' + L.kCues + '</dd>' +
    '<dt><kbd>F</kbd></dt><dd>' + L.kFull + '</dd>' +
    '<dt><kbd>H</kbd></dt><dd>' + L.kHelp + '</dd>' +
    '<dt><kbd>Esc</kbd></dt><dd>' + L.kEsc + '</dd>' +
    '</dl><p class="mz-help-swipe">' + L.swipe + '</p></div>';
  var helpClose = el('button', 'mz-icon-btn mz-help-close', ICON.close);
  helpClose.type = 'button'; helpClose.setAttribute('aria-label', L.close);
  qs('.mz-help-head', help).appendChild(helpClose);

  var toast = el('div', 'mz-toast');
  toast.textContent = L.hint;

  body.insertBefore(top, body.firstChild);
  body.appendChild(stage);
  body.appendChild(bar);
  body.appendChild(menuBack);
  body.appendChild(menu);
  body.appendChild(help);
  body.appendChild(toast);

  /* ----- scaling ----- */
  var scale = 1;
  function fit() {
    if (!W) { canvas.style.width = ''; canvas.style.height = ''; canvas.style.transform = ''; return; }
    var sw = stage.clientWidth, sh = stage.clientHeight, m = window.innerWidth < 700 ? 0 : 16;
    scale = Math.min((sw - m * 2) / W, (sh - m * 2) / H);
    if (!(scale > 0)) scale = 0.1;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    canvas.style.transform = 'translate(-50%,-50%) scale(' + scale + ')';
    body.style.setProperty('--mz-scale', scale);
  }
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', function () { updateFullBtn(); fit(); });
  document.addEventListener('webkitfullscreenchange', function () { updateFullBtn(); fit(); });

  var sctx = { canvas: canvas, layer: layer, goto: function (n) { go(n - 1); } };

  /* ----- navigation ----- */
  var frames = [];   // folder mode: current iframe(s)
  var navToken = 0;

  function updateUI() {
    pnum.innerHTML = '<span class="mz-pn-label">' + L.page + '</span> <b>' + (cur + 1) + '</b> <span class="mz-pn-of">' + L.of + '</span> ' + total;
    qs('.mz-progress-fill', prog).style.transform = 'scaleX(' + (total ? (cur + 1) / total : 0) + ')';
    prog.setAttribute('aria-valuenow', String(cur + 1));
    [arrowPrev, barPrev].forEach(function (b) { b.disabled = cur <= 0; });
    [arrowNext, barNext].forEach(function (b) { b.disabled = cur >= total - 1; });
    tocLinks.forEach(function (a, i) {
      a.classList.toggle('mz-current', i === cur);
      if (i === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (thumbs) qsa('.mz-thumb', thumbs).forEach(function (t, i) {
      t.classList.toggle('mz-current', i === cur);
      if (i === cur) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
    var t = pages[cur] && pages[cur].title;
    document.title = (cfg.title || '') + (t ? ' · ' + t : '');
    try { if (history.replaceState) history.replaceState(null, '', '#' + (cur + 1)); else location.hash = String(cur + 1); } catch (e) {}
  }

  function animate(incoming, outgoing, dir, done) {
    var tr = transition;
    if (cur === -1 || tr === 'none' || !outgoing) {
      if (outgoing) outgoing.classList.remove('mz-current');
      incoming.classList.add('mz-current');
      done(); return;
    }
    var d = dir > 0 ? 'next' : 'prev';
    incoming.classList.add('mz-current', 'mz-enter', 'mz-enter-' + d);
    outgoing.classList.add('mz-leave', 'mz-leave-' + d);
    canvas.classList.add('mz-animating');
    setTimeout(function () {
      incoming.classList.remove('mz-enter', 'mz-enter-' + d);
      outgoing.classList.remove('mz-current', 'mz-leave', 'mz-leave-' + d);
      canvas.classList.remove('mz-animating');
      done();
    }, DUR + 30);
  }

  function go(n, opts) {
    if (!total) return;
    n = Math.max(0, Math.min(total - 1, n));
    if (n === cur) return;
    var dir = n > cur ? 1 : -1;
    closeAllOverlays(); closeTooltip();
    var token = ++navToken;
    if (single) {
      var inc = sections[n], out = sections[cur];
      qsa('.mz-page.mz-leave, .mz-page.mz-enter', pagesWrap).forEach(function (s) {
        s.className = s.className.replace(/\bmz-(enter|leave)(-\w+)?\b/g, '').trim();
        if (s !== out) s.classList.remove('mz-current');
      });
      sections.forEach(function (s) { s.setAttribute('aria-hidden', s === inc ? 'false' : 'true'); s.inert = s !== inc; });
      setCues(inc, cuesOn);
      playEntrance(inc);
      var prevCur = cur;
      cur = n; updateUI();
      animate(inc, prevCur >= 0 ? out : null, dir, function () {});
      return;
    }
    // folder mode
    frames.filter(function (f) { return f._pending; }).forEach(function (f) { f.remove(); });
    frames = frames.filter(function (f) { return !f._pending; });
    var frame = document.createElement('iframe');
    frame.className = 'mz-frame mz-page';
    frame.title = pages[n].title || (L.page + ' ' + (n + 1));
    frame._pending = true;
    frame._index = n;
    frame.setAttribute('tabindex', '-1');
    var started = false;
    function start() {
      if (started || token !== navToken) return;
      started = true;
      frame._pending = false;
      var out = frames.filter(function (f) { return f !== frame; });
      var outgoing = out[out.length - 1];
      try { frame.contentWindow.postMessage({ mz: 'enter', cues: cuesOn }, '*'); } catch (e) {}
      var prevCur = cur;
      cur = n; updateUI();
      animate(frame, prevCur >= 0 ? outgoing : null, dir, function () {
        out.forEach(function (f) { f.remove(); });
        frames = frames.filter(function (f) { return out.indexOf(f) < 0; });
      });
    }
    frame._start = start;
    frame.addEventListener('load', function () { setTimeout(start, 60); });
    setTimeout(start, 1500);   // safety: never get stuck if 'ready' is lost
    frame.src = pages[n].file;
    frames.push(frame);
    pagesWrap.appendChild(frame);
  }

  function next() { go(cur + 1); }
  function prev() { go(cur - 1); }

  /* ----- menu, help, cues, fullscreen ----- */
  function toggleMenu(force) {
    var open = force != null ? force : !body.classList.contains('mz-menu-open');
    body.classList.toggle('mz-menu-open', open);
    btnMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    menu.inert = !open;
    if (open) { closeHelp(); var c = qs('.mz-current', menu) || qs('button', menu); if (c) setTimeout(function () { c.focus({ preventScroll: false }); }, 50); }
    else if (menu.contains(document.activeElement)) btnMenu.focus();
  }
  function toggleHelp(force) {
    var open = force != null ? force : !body.classList.contains('mz-help-open');
    body.classList.toggle('mz-help-open', open);
    if (open) { toggleMenu(false); setTimeout(function () { helpClose.focus(); }, 50); }
  }
  function closeHelp() { body.classList.remove('mz-help-open'); }
  function toggleCues(force) {
    cuesOn = force != null ? force : !cuesOn;
    btnCues.classList.toggle('mz-active', cuesOn);
    btnCues.setAttribute('aria-pressed', cuesOn ? 'true' : 'false');
    qs('span', btnCues).textContent = cuesOn ? L.cuesOff : L.cues;
    if (single) sections.forEach(function (s) { setCues(s, cuesOn); });
    else frames.forEach(function (f) { try { f.contentWindow.postMessage({ mz: 'cues', on: cuesOn }, '*'); } catch (e) {} });
  }
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function toggleFull() {
    var d = document.documentElement;
    if (fsElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (d.requestFullscreen) d.requestFullscreen().catch(function () {});
    else if (d.webkitRequestFullscreen) d.webkitRequestFullscreen();
  }
  function updateFullBtn() {
    var on = !!fsElement();
    btnFull.innerHTML = on ? ICON.unfull : ICON.full;
    btnFull.setAttribute('aria-label', on ? L.exitFullscreen : L.fullscreen);
    btnFull.title = (on ? L.exitFullscreen : L.fullscreen) + ' (F)';
  }

  btnMenu.onclick = function () { toggleMenu(); };
  menuClose.onclick = function () { toggleMenu(false); };
  menuBack.onclick = function () { toggleMenu(false); };
  btnHelp.onclick = function () { toggleHelp(); };
  helpClose.onclick = function () { toggleHelp(false); };
  help.addEventListener('click', function (e) { if (e.target === help) toggleHelp(false); });
  btnCues.onclick = function () { toggleCues(); };
  btnFull.onclick = toggleFull;
  arrowPrev.onclick = barPrev.onclick = prev;
  arrowNext.onclick = barNext.onclick = next;

  function handleKey(key) {
    switch (key) {
      case 'ArrowLeft': case 'PageUp': prev(); break;
      case 'ArrowRight': case 'PageDown': next(); break;
      case 'Home': go(0); break;
      case 'End': go(total - 1); break;
      case 'm': case 'M': toggleMenu(); break;
      case 'i': case 'I': toggleCues(); break;
      case 'f': case 'F': toggleFull(); break;
      case 'h': case 'H': case '?': toggleHelp(); break;
      case 'Escape':
        if (body.classList.contains('mz-help-open')) toggleHelp(false);
        else if (body.classList.contains('mz-menu-open')) toggleMenu(false);
        break;
    }
  }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
    if (overlayKey(e)) return;
    if (e.key === 'Escape' || NAV_KEYS[e.key]) {
      // inside the menu, arrows should not turn pages behind it
      if (body.classList.contains('mz-menu-open') && /Arrow|Page|Home|End/.test(e.key)) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') return;
      }
      if (body.classList.contains('mz-help-open') && e.key !== 'Escape' && !/^[hH?]$/.test(e.key)) { toggleHelp(false); }
      e.preventDefault();
      handleKey(e.key);
    } else if (e.key === 'Tab' && body.classList.contains('mz-menu-open')) trapFocus(e, menu);
  });

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || !d.mz) return;
    var fromFrame = frames.some(function (f) { return f.contentWindow === e.source; });
    if (!fromFrame) return;
    if (d.mz === 'key') {
      if (body.classList.contains('mz-help-open') && !/^[hH?]$/.test(d.key)) toggleHelp(false);
      handleKey(d.key);
    }
    else if (d.mz === 'nav') { d.dir > 0 ? next() : prev(); }
    else if (d.mz === 'goto') go(d.page - 1);
    else if (d.mz === 'pagepointer') { toggleMenu(false); closeHelp(); }
    else if (d.mz === 'ready') {
      var f = frames.filter(function (fr) { return fr.contentWindow === e.source; })[0];
      if (f && f._pending && f._start) f._start();
    }
  });

  if (single) {
    sections.forEach(function (s) { initComponents(s, sctx); });
    addSwipe(stage, function (dir) { if (!openStack.length) dir > 0 ? next() : prev(); });
    document.addEventListener('pointerdown', function (e) {
      if (tooltip && tooltip._for && !tooltip._for.contains(e.target)) closeTooltip();
    });
  } else {
    addSwipe(stage, function (dir) { dir > 0 ? next() : prev(); });
  }
  window.addEventListener('hashchange', function () {
    var n = parseInt(location.hash.slice(1), 10);
    if (n && n - 1 !== cur) go(n - 1);
  });

  menu.inert = true;
  fit();
  var startAt = parseInt((location.hash || '').slice(1), 10);
  go(startAt > 0 ? startAt - 1 : 0);
  try {
    if (!sessionStorage.getItem('mz-hint')) {
      setTimeout(function () { toast.classList.add('mz-show'); }, 900);
      setTimeout(function () { toast.classList.remove('mz-show'); }, 5200);
      sessionStorage.setItem('mz-hint', '1');
    }
  } catch (e) {
    setTimeout(function () { toast.classList.add('mz-show'); }, 900);
    setTimeout(function () { toast.classList.remove('mz-show'); }, 5200);
  }

  // exposed for automated tests
  window.MZ = { go: go, next: next, prev: prev, current: function () { return cur; }, total: total,
    frames: function () { return frames; }, openStack: openStack, toggleMenu: toggleMenu, toggleCues: toggleCues,
    toggleHelp: toggleHelp, closeAll: closeAllOverlays, single: single, duration: DUR };
})();


/* =====================================================================
   CUSTOM – widgets made for this magazine
   ===================================================================== */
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
