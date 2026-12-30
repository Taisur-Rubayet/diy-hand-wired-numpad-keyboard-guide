(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var steps = $$('.step'), testing = false;
  var title = function (n) { return steps[n - 1].querySelector('h2').textContent; };
  function go(n) {
    var to = n === 0 ? $('#top') : steps[n - 1];
    if (!to) return;
    to.scrollIntoView();
    to.focus({ preventScroll: true });
  }

  // ---------- The numpad is the menu ----------
  function menu(host, after) {
    buildPad(host, 'button', function (node, k) {
      node.type = 'button';
      var n = /^\d$/.test(k.label) ? Number(k.label) : null;
      var move = { '+': 1, '−': -1 }[k.label];
      if (n === null && !move) { node.disabled = true; node.setAttribute('aria-hidden', 'true'); return; }
      node.dataset.step = n === null ? '' : n;
      node.setAttribute('aria-label', move ? T(move > 0 ? 'Next step' : 'Previous step') : n ? T('Step {n}: {title}', { n: n, title: title(n) }) : T('Back to the top'));
      node.title = node.getAttribute('aria-label');
      node.addEventListener('click', function () { if (after) after(); go(move ? clamp(current + move) : n); });
    });
  }
  var current = 0, clamp = function (n) { return Math.max(0, Math.min(steps.length, n)); };
  menu($('#menu'));
  var sheet = $('#sheet');
  menu($('#sheet-menu'), function () { sheet.close(); });
  $('#sheet-list').innerHTML = steps.map(function (s, i) { return '<li>' + title(i + 1) + '</li>'; }).join('');
  $('#bar-open').addEventListener('click', function () { sheet.showModal(); });
  $('#sheet-close').addEventListener('click', function () { sheet.close(); });
  sheet.addEventListener('click', function (ev) { if (ev.target === sheet) sheet.close(); });
  $('#bar-back').addEventListener('click', function () { go(clamp(current - 1)); });
  $('#bar-next').addEventListener('click', function () { go(clamp(current + 1)); });

  function follow() {
    var line = innerHeight * 0.4, n = 0;
    $('.bar').classList.toggle('away', scrollY < 160);
    steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) n = i + 1; });
    if (n === current && follow.ran) return;
    follow.ran = true;
    current = n;
    $$('[data-step]').forEach(function (b) {
      var on = b.dataset.step !== '' && Number(b.dataset.step) === n;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('#now').innerHTML = n ? '<b>' + T('Step {n} of {m}', { n: n, m: steps.length }) + '</b>' + title(n) : '<b>' + T('Start here') + '</b>' + T('Press 1 on your keyboard');
    $('#bar-open').textContent = n ? T('{n} of {m}: {title}', { n: n, m: steps.length, title: title(n) }) : T('All steps');
  }
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow);
  follow();

  // ---------- Keyboard ----------
  addEventListener('keydown', function (ev) {
    if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (testing) { hit(ev); return; }
    if (sheet.open || /^(input|select|textarea)$/i.test(ev.target.tagName) && ev.target.type !== 'checkbox') return;
    if (/^\d$/.test(ev.key)) go(Number(ev.key));
    else if (ev.key === '+') go(clamp(current + 1));
    else if (ev.key === '-') go(clamp(current - 1));
  });

  // ---------- Finished steps get a tick on the menu ----------
  var ended = {};
  try { ended = JSON.parse(localStorage.getItem('numpad-steps')) || {}; } catch (err) { /* storage is off */ }
  function ticks() {
    var n = steps.filter(function (s, i) { return ended[i + 1]; }).length;
    $('#finished').textContent = n ? T('{n} of {m} steps finished', { n: n, m: steps.length }) : '';
    $$('[data-step]').forEach(function (b) {
      var i = Number(b.dataset.step);
      if (!i) return;
      b.classList.toggle('ended', !!ended[i]);
      b.setAttribute('aria-label', T('Step {n}: {title}', { n: i, title: title(i) }) + (ended[i] ? ', ' + T('finished') : ''));
    });
  }
  steps.forEach(function (s, i) {
    var label = document.createElement('label'), box = document.createElement('input');
    label.className = 'end';
    box.type = 'checkbox';
    box.checked = !!ended[i + 1];
    label.appendChild(box);
    label.appendChild(document.createTextNode(T('I finished this step')));
    s.appendChild(label);
    box.addEventListener('change', function () {
      ended[i + 1] = box.checked;
      try { localStorage.setItem('numpad-steps', JSON.stringify(ended)); } catch (err) { /* storage is off */ }
      ticks();
    });
  });
  ticks();
  $('#print').addEventListener('click', function () { print(); });
  addEventListener('beforeprint', function () { $$('details').forEach(function (d) { d.open = true; }); });

  // ---------- Parts list remembers what you have ----------
  var boxes = $$('#parts input'), have = {};
  try { have = JSON.parse(localStorage.getItem('numpad-parts')) || {}; } catch (err) { /* storage is off */ }
  function count() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    $('#have').textContent = n === boxes.length ? T('You have everything.') : T('{n} of {m} ready', { n: n, m: boxes.length });
  }
  boxes.forEach(function (b) {
    b.checked = !!have[b.value];
    b.addEventListener('change', function () {
      have[b.value] = b.checked;
      try { localStorage.setItem('numpad-parts', JSON.stringify(have)); } catch (err) { /* storage is off */ }
      count();
    });
  });
  count();

  // ---------- Wiring picture ----------
  var X = function (c) { return 196 + (3 - c) * 140; }, Y = function (r) { return 126 + r * 108; };
  var art = [], NS = 'http://www.w3.org/2000/svg';
  PINS.columns.forEach(function (p, c) {
    var last = Math.max.apply(null, KEYS.filter(function (k) { return k.c === c; }).map(function (k) { return k.r; })), x = X(c) + 50;
    art.push('<g class="col" data-c="' + c + '"><path d="M' + x + ' 72V' + Y(last) + '"/><rect x="' + (x - 33) + '" y="38" width="66" height="34" rx="9"/><text class="pin" x="' + x + '" y="61">' + T('pin') + ' ' + p[1] + '</text><text x="' + x + '" y="26">' + T('Column') + ' ' + c + '</text></g>');
  });
  PINS.rows.forEach(function (p, r) {
    var first = Math.min.apply(null, KEYS.filter(function (k) { return k.r === r; }).map(function (k) { return k.c; })), y = Y(r) + 58;
    art.push('<g class="row" data-r="' + r + '"><path d="M128 ' + y + 'H' + (X(first) - 14) + '"/><rect x="62" y="' + (y - 17) + '" width="66" height="34" rx="9"/><text class="pin" x="95" y="' + (y + 6) + '">' + T('pin') + ' ' + p[1] + '</text><text class="end" x="54" y="' + (y + 6) + '">' + T('Row') + ' ' + r + '</text></g>');
  });
  KEYS.forEach(function (k, i) {
    var x = X(k.c), y = Y(k.r), d = x - 14;
    art.push('<g class="key" data-k="' + i + '" tabindex="0" role="button" aria-label="' + T('Show the wires of {key}', { key: k.name }) + '"><rect class="area" x="' + (x - 40) + '" y="' + (y - 32) + '" width="98" height="96"/>' +
      '<path class="c" d="M' + (x + 26) + ' ' + y + 'h24"/><circle class="c" cx="' + (x + 50) + '" cy="' + y + '" r="5"/>' +
      '<path class="d" d="M' + d + ' ' + (y + 23) + 'v35"/><path class="fill" d="M' + (d - 8) + ' ' + (y + 31) + 'h16l-8 13z"/><path class="stripe" d="M' + (d - 9) + ' ' + (y + 46) + 'h18"/><circle class="r" cx="' + d + '" cy="' + (y + 58) + '" r="5"/>' +
      '<rect class="body" x="' + (x - 34) + '" y="' + (y - 26) + '" width="60" height="50" rx="9"/><text class="' + (k.label === 'Enter' ? 'small' : 'big') + '" x="' + (x - 4) + '" y="' + (y + 7) + '">' + k.label + '</text>' +
      '<g class="tick"><circle cx="' + (x - 32) + '" cy="' + (y - 24) + '" r="12"/><path d="M' + (x - 38) + ' ' + (y - 24) + 'l4 5 8-9"/></g></g>');
  });
  var wiring = $('#wiring');
  wiring.innerHTML = '<svg viewBox="0 0 736 640" xmlns="' + NS + '" role="group" aria-label="' + T('Wiring seen from the back of the plate') + '">' + art.join('') + '</svg>';
  var joined = {}, picked = 0, soldered = $('#soldered');
  try { joined = JSON.parse(localStorage.getItem('numpad-soldered')) || {}; } catch (err) { /* storage is off */ }
  function progress() {
    var n = KEYS.filter(function (k, i) { return joined[i]; }).length;
    wiring.querySelectorAll('.key').forEach(function (g) { g.classList.toggle('joined', !!joined[g.dataset.k]); });
    soldered.checked = !!joined[picked];
    $('#soldered-text').textContent = T('{key} is soldered', { key: KEYS[picked].name });
    $('#soldered-count').textContent = n === KEYS.length ? T('All 18 keys are soldered.') : T('{n} of 18 keys soldered', { n: n });
  }
  soldered.addEventListener('change', function () {
    joined[picked] = soldered.checked;
    try { localStorage.setItem('numpad-soldered', JSON.stringify(joined)); } catch (err) { /* storage is off */ }
    progress();
  });
  function trace(i) {
    var k = KEYS[i];
    picked = i;
    progress();
    wiring.querySelectorAll('.key, .row, .col').forEach(function (g) {
      g.classList.toggle('on', g.dataset.k === String(i) || g.dataset.r === String(k.r) || g.dataset.c === String(k.c));
    });
    $('#trace').innerHTML = T('{key} joins row {r} (pin {rp}) and column {c} (pin {cp}). No other key joins the same two.', { key: '<b>' + k.name + '</b>', r: k.r, rp: PINS.rows[k.r][1], c: k.c, cp: PINS.columns[k.c][1] });
  }
  wiring.addEventListener('click', function (ev) { var g = ev.target.closest('.key'); if (g) trace(Number(g.dataset.k)); });
  wiring.addEventListener('keydown', function (ev) {
    var g = ev.target.closest('.key');
    if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); trace(Number(g.dataset.k)); }
  });
  trace(5);

  // ---------- Pin table ----------
  $('#pins').innerHTML = [['Row', PINS.rows], ['Column', PINS.columns]].map(function (g) {
    return g[1].map(function (p, i) { return '<tr class="' + g[0].toLowerCase() + '"><th scope="row">' + T(g[0]) + ' ' + i + '</th><td>' + p[1] + '</td><td>' + p[0] + '</td></tr>'; }).join('');
  }).join('');

  // ---------- Key test ----------
  var start = $('#test-start'), pad = $('#test-pad'), nodes = [], done;
  buildPad(pad, 'div', function (node) { nodes.push(node); });
  function say(text, values) { $('#test-text').textContent = T(text, values); }
  function stop() { testing = false; start.textContent = T('Start the test'); pad.classList.remove('live'); }
  start.addEventListener('click', function () {
    if (testing) { stop(); say('Test stopped.'); return; }
    testing = true; done = {};
    nodes.forEach(function (n) { n.classList.remove('done', 'down'); });
    start.textContent = T('Stop the test'); start.blur();
    pad.classList.add('live');
    say('Press every key on the numpad once.');
  });
  function hit(ev) {
    if (ev.key === 'Escape' || ev.key === 'Tab') { stop(); say('Test stopped.'); return; }
    var i = KEYS.map(function (k) { return k.type.indexOf(ev.key) >= 0; }).indexOf(true);
    if (i < 0) return;
    ev.preventDefault();
    done[i] = true;
    nodes[i].classList.add('done', 'down');
    setTimeout(function () { nodes[i].classList.remove('down'); }, 140);
    var left = KEYS.filter(function (k, n) { return !done[n]; });
    if (!left.length) { stop(); say('All 18 keys work. You can close the case.'); }
    else say('{n} of 18. Still to press: {keys}.', { n: KEYS.length - left.length, keys: left.map(function (k) { return k.name; }).join(', ') });
  }

  // ---------- 3D ----------
  var box = $('.model');
  window.model = startModel($('#model'), $('#open'));
  if (!window.model) box.classList.add('flat');
})();
