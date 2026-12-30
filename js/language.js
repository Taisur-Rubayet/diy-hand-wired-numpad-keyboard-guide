// Shows the page in Bangla when the reader picks it. English lives in index.html, Bangla in data/bangla.js.
// A text missing from the Bangla list simply stays in English.
(function () {
  'use strict';
  var saved = null;
  try { saved = localStorage.getItem('numpad-language'); } catch (err) { /* storage is off */ }
  var bangla = /[?&]lang=bn/.test(location.search) || saved === 'bn' && !/[?&]lang=en/.test(location.search);
  var missing = window.untranslated = [];

  window.T = function (text, values) {
    var out = bangla && BANGLA[text] || text;
    if (bangla && !BANGLA[text]) missing.push(text);
    return out.replace(/\{(\w+)\}/g, function (all, name) { return values && name in values ? values[name] : all; });
  };

  var flat = function (text) { return text.replace(/\s+/g, ' ').trim(); };
  function translate(node) {
    ['alt', 'aria-label'].forEach(function (a) { if (node.hasAttribute(a)) node.setAttribute(a, T(node.getAttribute(a))); });
    var own = Array.prototype.some.call(node.childNodes, function (n) { return n.nodeType === 3 && flat(n.data); });
    var key = flat(node.textContent), children = Array.prototype.slice.call(node.children);
    if (!own) { children.forEach(translate); return; }
    if (!BANGLA[key]) { if (/[a-z]{3}/i.test(key)) missing.push(key); return; }
    // <1>text</1> stands for the first link, bold word or tick box inside the sentence
    node.textContent = '';
    BANGLA[key].split(/(<\d>.*?<\/\d>)/).forEach(function (piece) {
      var m = /^<(\d)>(.*)<\/\d>$/.exec(piece);
      if (!m) { node.appendChild(document.createTextNode(piece)); return; }
      var child = children[m[1] - 1];
      if (m[2]) child.textContent = m[2];
      if (child.hasAttribute('aria-label')) child.setAttribute('aria-label', T(child.getAttribute('aria-label')));
      node.appendChild(child);
    });
  }
  if (bangla) {
    document.documentElement.lang = 'bn';
    document.title = T(document.title);
    Array.prototype.forEach.call(document.body.children, function (n) { if (n.tagName !== 'SCRIPT') translate(n); });
  }

  var button = document.getElementById('language');
  button.textContent = bangla ? 'English' : 'বাংলা';
  button.lang = bangla ? 'en' : 'bn';
  button.addEventListener('click', function () {
    var to = bangla ? 'en' : 'bn';
    try { localStorage.setItem('numpad-language', to); } catch (err) { /* storage is off */ }
    location.search = '?lang=' + to;
  });
})();
