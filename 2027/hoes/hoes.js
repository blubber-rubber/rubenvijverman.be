/* Collector's Edition: 3D PS5-doosje met before/after-wipe.
   Wordt pas geladen als de game "ontgrendeld" is (zie /2027/index.html). */
(function () {
  if (window.__hoesLoaded) return;
  window.__hoesLoaded = true;

  var BASE = '/2027/hoes/';
  var IMG = {
    origineel: { out: BASE + 'origineel-buiten.webp', in: BASE + 'origineel-binnen.webp' },
    ons:       { out: BASE + 'ons-buiten.webp',       in: BASE + 'ons-binnen.webp' }
  };

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = BASE + 'hoes.css';
  css.onload = css.onerror = init;
  document.head.appendChild(css);

  function init() {

  // Uitsnedes uit de spread van 273 mm: achterkant 0, rug 129,5, voorkant 143,5.
  // Binnenkant (open, van voren): voorflap 0, rug 129,5, bak 143,5.
  function pos(mm) { return 'background-position:calc(var(--mm) * -' + mm + ') 0'; }
  var MODEL =
    '<div class="hoes-rot"><div class="hoes-case">' +
      '<div class="hoes-g hoes-back">' +
        '<div class="hoes-face f-back-out"><div class="hoes-print p-out" style="' + pos(0) + '"></div></div>' +
        '<div class="hoes-face f-back-in f-in"><div class="hoes-print p-in" style="' + pos(143.5) + '"></div><div class="hoes-hub"></div></div>' +
        '<div class="hoes-wall w-top"></div><div class="hoes-wall w-bottom"></div><div class="hoes-wall w-right"></div>' +
        '<div class="hoes-g hoes-spine">' +
          '<div class="hoes-face f-spine-out"><div class="hoes-print s p-out" style="' + pos(129.5) + '"></div></div>' +
          '<div class="hoes-face f-spine-in f-in"><div class="hoes-print s p-in" style="' + pos(129.5) + '"></div></div>' +
          '<div class="hoes-g hoes-front">' +
            '<div class="hoes-face f-front-out"><div class="hoes-print p-out" style="' + pos(143.5) + '"></div></div>' +
            '<div class="hoes-face f-front-in f-in"><div class="hoes-print p-in" style="' + pos(0) + '"></div></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div></div>';

  function layer(name) {
    return '<div class="hoes-layer hoes-layer--' + name + '" style="--img-out:url(' + IMG[name].out + ');--img-in:url(' + IMG[name].in + ')">' +
      '<div class="hoes-scene">' + MODEL + '</div></div>';
  }

  var slot = document.getElementById('hoes-slot');
  if (!slot) return;
  slot.innerHTML =
    '<section class="hoes" id="hoes" aria-label="Collector\'s Edition">' +
      '<div class="hoes-head">' +
        '<h2>Verborgen level ontgrendeld</h2>' +
        '<p class="title">Collector\'s Edition</p>' +
        '<p class="aside">Je bleef klikken, dus hier is je beloning: het doosje in 3D. Links het origineel, rechts onze versie. ' +
        'Sleep de lijn, draai het doosje rond en doe het vooral ook open. Nog altijd geen disc, trouwens.</p>' +
      '</div>' +
      '<div class="hoes-stage" id="hoes-stage">' +
        '<div class="hoes-shadow"></div>' +
        layer('origineel') + layer('ons') +
        '<span class="hoes-label l">Origineel</span><span class="hoes-label r">Onze versie</span>' +
        '<div class="hoes-wipe" id="hoes-wipe"><button class="hoes-knob" type="button" tabindex="-1" aria-hidden="true">⇆</button></div>' +
        '<div class="hoes-loading">Collector\'s Edition laden…</div>' +
      '</div>' +
      '<input class="hoes-range" id="hoes-range" type="range" min="0" max="100" value="50" step="0.5" aria-label="Schuif tussen origineel en onze versie">' +
      '<div class="hoes-controls">' +
        '<button class="btn" id="hoes-open" type="button">Openen</button>' +
        '<button class="btn ghost" id="hoes-spin" type="button">Draai om</button>' +
        '<button class="btn ghost" id="hoes-reset" type="button">Reset</button>' +
      '</div>' +
      '<p class="hoes-hint">Sleep om te draaien · scroll of knijp om te zoomen · schuif de lijn om te vergelijken</p>' +
    '</section>';

  var stage = document.getElementById('hoes-stage');
  var wipe = document.getElementById('hoes-wipe');
  var range = document.getElementById('hoes-range');
  var openBtn = document.getElementById('hoes-open');

  var state = { ry: 28, rx: -12, open: 0, zoom: 1, wipe: 50 };
  var DEFAULTS = [{ ry: 28, rx: -12 }, { ry: 0, rx: -6 }];

  function apply() {
    var r = stage.getBoundingClientRect();
    var fit = state.open
      ? Math.min(r.width / 315, r.height / 220)
      : Math.min(r.width / 190, r.height / 215);
    stage.style.setProperty('--mm', (fit * state.zoom).toFixed(3) + 'px');
    stage.style.setProperty('--ry', state.ry.toFixed(2) + 'deg');
    stage.style.setProperty('--rx', state.rx.toFixed(2) + 'deg');
    stage.style.setProperty('--open', state.open);
    stage.style.setProperty('--wipe', state.wipe + '%');
  }

  var raf = 0;
  function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; apply(); }); }

  var animTimer = 0;
  function animate(ms, extraClass) {
    stage.classList.add('animating');
    if (extraClass) stage.classList.add(extraClass);
    clearTimeout(animTimer);
    animTimer = setTimeout(function () {
      stage.classList.remove('animating');
      if (extraClass) stage.classList.remove(extraClass);
    }, ms || 950);
    apply();
  }

  function nearestTurn(target) { return target + Math.round((state.ry - target) / 360) * 360; }

  // Openen / sluiten
  openBtn.addEventListener('click', function () {
    state.open = state.open ? 0 : 1;
    var d = DEFAULTS[state.open];
    state.ry = nearestTurn(d.ry);
    state.rx = d.rx;
    state.zoom = 1;
    openBtn.textContent = state.open ? 'Sluiten' : 'Openen';
    animate();
  });

  document.getElementById('hoes-spin').addEventListener('click', function () {
    state.ry += 180;
    animate();
  });

  document.getElementById('hoes-reset').addEventListener('click', function () {
    var d = DEFAULTS[state.open];
    state.ry = nearestTurn(d.ry);
    state.rx = d.rx;
    state.zoom = 1;
    setWipe(50);
    animate();
  });

  // Wipe
  function setWipe(pct) {
    state.wipe = Math.max(0, Math.min(100, pct));
    range.value = state.wipe;
    schedule();
  }
  range.addEventListener('input', function () { setWipe(parseFloat(range.value)); });

  var wipeDrag = null;
  wipe.addEventListener('pointerdown', function (e) {
    e.stopPropagation();
    e.preventDefault();
    wipeDrag = e.pointerId;
    wipe.setPointerCapture(e.pointerId);
  });
  wipe.addEventListener('pointermove', function (e) {
    if (wipeDrag !== e.pointerId) return;
    var r = stage.getBoundingClientRect();
    setWipe((e.clientX - r.left) / r.width * 100);
  });
  function endWipe(e) { if (wipeDrag === e.pointerId) wipeDrag = null; }
  wipe.addEventListener('pointerup', endWipe);
  wipe.addEventListener('pointercancel', endWipe);

  // Draaien (1 vinger / muis) en knijpen (2 vingers)
  var pointers = new Map();
  var pinch = null;

  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.classList.add('dragging');
    if (pointers.size === 2) {
      var p = Array.from(pointers.values());
      pinch = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), zoom: state.zoom };
    }
  });

  stage.addEventListener('pointermove', function (e) {
    var prev = pointers.get(e.pointerId);
    if (!prev) return;
    var cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size >= 2 && pinch) {
      var p = Array.from(pointers.values());
      var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      state.zoom = clampZoom(pinch.zoom * d / pinch.d);
    } else if (pointers.size === 1) {
      state.ry += (cur.x - prev.x) * 0.45;
      state.rx = Math.max(-75, Math.min(75, state.rx - (cur.y - prev.y) * 0.35));
    }
    schedule();
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (!pointers.size) stage.classList.remove('dragging');
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);

  function clampZoom(z) { return Math.max(0.6, Math.min(3.5, z)); }
  stage.addEventListener('wheel', function (e) {
    e.preventDefault();
    state.zoom = clampZoom(state.zoom * Math.exp(-e.deltaY * 0.0015));
    schedule();
  }, { passive: false });

  window.addEventListener('resize', schedule);

  // Afbeeldingen voorladen, dan met een draai binnenkomen
  state.ry = -150;
  apply();
  var urls = [IMG.origineel.out, IMG.origineel.in, IMG.ons.out, IMG.ons.in];
  var left = urls.length;
  urls.forEach(function (u) {
    var im = new Image();
    im.onload = im.onerror = function () {
      if (--left) return;
      stage.classList.add('ready');
      requestAnimationFrame(function () {
        state.ry = DEFAULTS[0].ry;
        animate(1650, 'intro');
      });
    };
    im.src = u;
  });

  slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
