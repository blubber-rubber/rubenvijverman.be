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
  css.href = BASE + 'hoes.css?v=7';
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
  var isOpen = false;

  function apply() {
    var r = stage.getBoundingClientRect();
    // Zoals een echt doosje: eerst zwaait de flap 180° rond de rug open (rug blijft staan),
    // daarna zakt de geopende flap plat naast de bak.
    var SWING = 0.7, spine, front, shiftX, shiftZ, lift = 0;
    if (state.open <= SWING) {
      var s = smooth(state.open / SWING);
      spine = 90;
      front = 90 - 180 * s;
      shiftX = 67.5 * (1 - Math.cos(Math.PI * s)) / 2; // volgt hoe ver de flap naar links uitsteekt
      shiftZ = 0;
      lift = Math.sin(Math.PI * s); // flap komt naar je toe: even wat verder uitzoomen
    } else {
      var q = smooth((state.open - SWING) / (1 - SWING));
      spine = 90 * (1 - q);
      front = -90 * (1 - q);
      shiftX = 67.5 + 7.5 * q;
      shiftZ = 7.5 * q;
    }
    // Centreren en uitzoomen lopen mee met de flap, zodat alles in beeld blijft.
    var k = shiftX / 75;
    var fitClosed = Math.min(r.width / 190, r.height / 215);
    var fitOpen = Math.min(r.width / 315, r.height / 220);
    var fit = (fitClosed + (fitOpen - fitClosed) * k) * (1 - 0.14 * lift);
    lastFit = fit;
    state.zoom = clampZoom(state.zoom);
    stage.style.setProperty('--mm', (fit * state.zoom).toFixed(3) + 'px');
    stage.style.setProperty('--ry', state.ry.toFixed(2) + 'deg');
    stage.style.setProperty('--rx', state.rx.toFixed(2) + 'deg');
    stage.style.setProperty('--open', k.toFixed(4));
    stage.style.setProperty('--shift-x', shiftX.toFixed(3));
    stage.style.setProperty('--shift-z', shiftZ.toFixed(3));
    stage.style.setProperty('--spine', spine.toFixed(2) + 'deg');
    stage.style.setProperty('--front', front.toFixed(2) + 'deg');
    stage.style.setProperty('--wipe', state.wipe + '%');
    sides(spine, front, shiftX, shiftZ, r.height / (fit * state.zoom));
    // Minder tekenwerk voor de gsm: binnenkant is onzichtbaar als het doosje dicht is,
    // en een versie die de wipe volledig bedekt hoeft niet getekend te worden.
    stage.classList.toggle('closed', state.open < 0.001);
    stage.classList.toggle('only-ons', state.wipe <= 0);
    stage.classList.toggle('only-orig', state.wipe >= 100);
  }
  var lastFit = 1;
  function smooth(t) { return t * t * (3 - 2 * t); }

  // Binnen- en buitenkant liggen maar 1,5 mm uit elkaar. Sommige gsm-browsers schatten
  // backface-visibility bij scherpe hoeken verkeerd in en tekenen dan beide (z-fighting).
  // Daarom rekenen we zelf uit welke kant naar de camera staat en verbergen we de andere.
  function rotY(v, deg) {
    var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  }
  function rotX(v, deg) {
    var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  }
  function add(v, x, y, z) { return [v[0] + x, v[1] + y, v[2] + z]; }
  var shown = {};
  function sides(spine, front, shiftX, shiftZ, stageHmm) {
    // Camera t.o.v. het draaipunt (perspective-origin 45%, draaipunt op 48%), in mm.
    var cam = [0, -0.03 * stageHmm, 1100];
    function world(p, isNormal) {
      if (!isNormal) p = add(p, shiftX, 0, shiftZ - 7.5);
      return rotX(rotY(p, state.ry), state.rx);
    }
    function inSpine(p, isNormal) { p = rotY(p, spine); return isNormal ? p : add(p, -67.5, 0, 0); }
    function inFront(p, isNormal) { p = rotY(p, front); return inSpine(isNormal ? p : add(p, -15, 0, 0), isNormal); }
    var panels = {
      back:  [world([0, 0, 0]), world([0, 0, -1], true)],
      spine: [world(inSpine([-7.5, 0, 0])), world(inSpine([0, 0, -1], true), true)],
      front: [world(inFront([-67.5, 0, 0])), world(inFront([0, 0, -1], true), true)]
    };
    for (var k in panels) {
      var c = panels[k][0], n = panels[k][1];
      var out = n[0] * (cam[0] - c[0]) + n[1] * (cam[1] - c[1]) + n[2] * (cam[2] - c[2]) >= 0;
      if (shown[k] !== out) { shown[k] = out; stage.classList.toggle('in-' + k, !out); }
    }
  }

  var raf = 0;
  function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; apply(); }); }

  // Eén animatielus voor alles (openen, draaien, zoom), geen CSS-transitions.
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tw = null;
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tween(to, ms) {
    var from = {};
    for (var k in to) from[k] = state[k];
    tw = { from: from, to: to, ms: reduceMotion ? 1 : ms, t0: performance.now() };
    (function step(now) {
      if (!tw) return;
      var t = Math.min(1, (now - tw.t0) / tw.ms);
      var e = easeInOut(t);
      for (var k in tw.to) state[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
      apply();
      if (t < 1) requestAnimationFrame(step); else tw = null;
    })(performance.now());
  }
  // Wie zelf sleept of zoomt, neemt draaien en zoom over; openen loopt gewoon verder.
  function releaseCamera() {
    if (!tw) return;
    ['ry', 'rx', 'zoom'].forEach(function (k) { delete tw.to[k]; });
  }

  function nearestTurn(target) { return target + Math.round((state.ry - target) / 360) * 360; }

  // Openen / sluiten
  openBtn.addEventListener('click', function () {
    isOpen = !isOpen;
    var d = DEFAULTS[isOpen ? 1 : 0];
    openBtn.textContent = isOpen ? 'Sluiten' : 'Openen';
    tween({ open: isOpen ? 1 : 0, ry: nearestTurn(d.ry), rx: d.rx, zoom: 1 }, 1700);
  });

  document.getElementById('hoes-spin').addEventListener('click', function () {
    tween({ ry: (tw && tw.to.ry !== undefined ? tw.to.ry : state.ry) + 180 }, 1000);
  });

  document.getElementById('hoes-reset').addEventListener('click', function () {
    var d = DEFAULTS[isOpen ? 1 : 0];
    setWipe(50);
    tween({ open: isOpen ? 1 : 0, ry: nearestTurn(d.ry), rx: d.rx, zoom: 1 }, 900);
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
    releaseCamera();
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

  // Verder inzoomen dan de resolutie van de afbeeldingen (~12 px/mm) toont geen extra detail,
  // maar laat de gsm wel gigantische texturen tekenen. Tot daar en niet verder (minstens 2x).
  function clampZoom(z) {
    var maxMm = 12 / (window.devicePixelRatio || 1);
    var maxZoom = Math.min(3.5, Math.max(2, maxMm / lastFit));
    return Math.max(0.6, Math.min(maxZoom, z));
  }
  stage.addEventListener('wheel', function (e) {
    e.preventDefault();
    releaseCamera();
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
        tween({ ry: DEFAULTS[0].ry }, 1700);
      });
    };
    im.src = u;
  });

  slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
