// One list describes the whole numpad. The menu, wiring picture, key test and 3D model all use it.
window.KEYS = [
  { label: '⌫', name: 'Backspace', type: ['Backspace'], x: 0, y: 0, r: 0, c: 0, sw: 'blue', marker: true },
  { label: '/', name: 'Slash', type: ['/'], x: 1, y: 0, r: 0, c: 1, sw: 'red' },
  { label: '*', name: 'Star', type: ['*'], x: 2, y: 0, r: 0, c: 2, sw: 'red' },
  { label: '−', name: 'Minus', type: ['-'], x: 3, y: 0, r: 0, c: 3, sw: 'red' },
  { label: '7', type: ['7'], x: 0, y: 1, r: 1, c: 0, sw: 'blue' },
  { label: '8', type: ['8'], x: 1, y: 1, r: 1, c: 1, sw: 'brown' },
  { label: '9', type: ['9'], x: 2, y: 1, r: 1, c: 2, sw: 'blue' },
  { label: '+', name: 'Plus', type: ['+'], x: 3, y: 1, r: 1, c: 3, sw: 'red', marker: true },
  { label: '4', type: ['4'], x: 0, y: 2, r: 2, c: 0, sw: 'brown' },
  { label: '5', type: ['5'], x: 1, y: 2, r: 2, c: 1, sw: 'blue' },
  { label: '6', type: ['6'], x: 2, y: 2, r: 2, c: 2, sw: 'brown' },
  { label: '=', name: 'Equals', type: ['='], x: 3, y: 2, r: 2, c: 3, sw: 'red', marker: true },
  { label: '1', type: ['1'], x: 0, y: 3, r: 3, c: 0, sw: 'blue' },
  { label: '2', type: ['2'], x: 1, y: 3, r: 3, c: 1, sw: 'brown' },
  { label: '3', type: ['3'], x: 2, y: 3, r: 3, c: 2, sw: 'brown' },
  { label: 'Enter', type: ['Enter'], x: 3, y: 3, h: 2, r: 4, c: 3, sw: 'purple' },
  { label: '0', type: ['0'], x: 0, y: 4, w: 2, r: 4, c: 1, sw: 'brown' },
  { label: '.', name: 'Decimal point', type: ['.', ','], x: 2, y: 4, r: 4, c: 2, sw: 'red' }
].map(function (k) { k.w = k.w || 1; k.h = k.h || 1; k.name = k.name || k.label; return k; });

window.PINS = { rows: [['C6', 5], ['D7', 6], ['E6', 7], ['B4', 8], ['B5', 9]], columns: [['B1', 15], ['B3', 14], ['B2', 16], ['B6', 10]] };

// Builds a numpad out of buttons or plain boxes.
window.buildPad = function (host, tag, each) {
  KEYS.forEach(function (k) {
    var node = document.createElement(tag);
    node.className = 'cap' + (k.label === 'Enter' ? ' long' : '') + (k.marker ? ' marker' : '');
    node.style.gridArea = (k.y + 1) + ' / ' + (k.x + 1) + ' / span ' + k.h + ' / span ' + k.w;
    node.innerHTML = '<span>' + k.label + '</span>';
    host.appendChild(node);
    each(node, k);
  });
};
