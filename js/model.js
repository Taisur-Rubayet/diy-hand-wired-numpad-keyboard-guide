// The numpad in 3D: the real plate and case files, with simple keycaps, switches and board.
window.startModel = function (canvas, slider) {
  'use strict';
  var gl = window.MODELS && canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;

  var U = 19.05, SWITCH = { blue: [0.15, 0.55, 0.93], red: [0.86, 0.16, 0.16], brown: [0.4, 0.24, 0.15], purple: [0.5, 0.25, 0.8] };
  var LAYERS = { case: 0, board: 10, plate: 26, switches: 46, caps: 72 };   // lift in mm when fully open
  var parts = [];

  function part(layer, tris) { parts.push({ lift: LAYERS[layer], tris: tris }); }

  // ---------- The printed parts ----------
  function unpack(text) {
    var raw = atob(text), bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return new Uint16Array(bytes.buffer);
  }
  function printed(model, dy, dz, colour) {
    var v = unpack(model.v), index = unpack(model.i), out = new Float32Array(index.length * 8);
    for (var i = 0; i < index.length; i++) {
      var k = index[i] * 3;
      out.set([v[k] / 100 - 38.1, v[k + 1] / 100 - 47.625 - dy, v[k + 2] / 100 + dz, colour[0], colour[1], colour[2], -1, -1], i * 8);
    }
    return out;
  }
  part('case', printed(MODELS.case, 0.4, 0, [0.93, 0.94, 0.95]));
  part('plate', printed(MODELS.plate, 0, 16, [0.93, 0.94, 0.95]));

  // ---------- Boxes that may be narrower at the top ----------
  function block(out, x, y, z0, z1, w, h, tw, th, colour, uv) {
    var a = [[-w, -h, z0], [w, -h, z0], [w, h, z0], [-w, h, z0], [-tw, -th, z1], [tw, -th, z1], [tw, th, z1], [-tw, th, z1]]
      .map(function (p) { return [x + p[0] / 2, y + p[1] / 2, p[2]]; });
    [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [3, 2, 1, 0], [4, 5, 6, 7]].forEach(function (f, n) {
      [0, 1, 2, 0, 2, 3].forEach(function (c) {
        var p = a[f[c]], t = n === 5 && uv ? [uv[c === 1 || c === 2 ? 2 : 0], uv[c >= 2 ? 1 : 3]] : [-1, -1];
        out.push(p[0], p[1], p[2], colour[0], colour[1], colour[2], t[0], t[1]);
      });
    });
  }

  // ---------- Legends, drawn once on a hidden canvas ----------
  var atlas = document.createElement('canvas'), pen = atlas.getContext('2d'), CELL = 128;
  atlas.width = CELL * 8; atlas.height = CELL * 4;
  pen.lineCap = 'round';
  function legend(key, n) {
    var tall = key.h > 1, wide = key.w > 1, cw = CELL * (wide ? 2 : 1), ch = CELL * (tall ? 2 : 1);
    var x = wide ? 0 : tall ? CELL * 2 : (n % 8) * CELL, y = wide || tall ? CELL * 2 : Math.floor(n / 8) * CELL;
    pen.strokeStyle = pen.fillStyle = key.marker ? '#16181d' : '#3c5d78';
    if (key.marker) {
      pen.lineWidth = key.label === '⌫' ? 13 : 26;
      pen.beginPath();
      if (key.label === '+') { pen.moveTo(x + 64, y + 22); pen.lineTo(x + 64, y + 106); pen.moveTo(x + 22, y + 64); pen.lineTo(x + 106, y + 64); }
      else if (key.label === '=') { pen.moveTo(x + 20, y + 40); pen.lineTo(x + 108, y + 40); pen.moveTo(x + 20, y + 88); pen.lineTo(x + 108, y + 88); }
      else { pen.moveTo(x + 106, y + 62); pen.lineTo(x + 24, y + 62); pen.moveTo(x + 62, y + 26); pen.lineTo(x + 24, y + 62); pen.lineTo(x + 74, y + 100); }
      pen.stroke();
    } else {
      pen.font = '600 ' + (key.label === 'Enter' ? 40 : 62) + 'px "Segoe UI", Arial, sans-serif';
      pen.textAlign = 'center'; pen.textBaseline = 'middle';
      pen.fillText(key.label, x + cw / 2, y + ch / 2);
    }
    return [x / atlas.width, y / atlas.height, (x + cw) / atlas.width, (y + ch) / atlas.height];
  }

  var caps = [], switches = [], board = [], n = 0;
  KEYS.forEach(function (k) {
    var x = (k.x + k.w / 2) * U - 38.1, y = 47.625 - (k.y + k.h / 2) * U;
    var w = k.w * U - 1, h = k.h * U - 1, single = k.w === 1 && k.h === 1;
    block(caps, x, y, 25, 34, w, h, w - 5.5, h - 4.5, [0.36, 0.71, 0.95], legend(k, single ? n++ : 0));
    block(switches, x, y, 12.5, 18, 13.8, 13.8, 13.8, 13.8, [0.82, 0.84, 0.86]);
    block(switches, x, y, 18, 24, 15.4, 15.4, 11, 11, [0.86, 0.88, 0.9]);
    block(switches, x, y, 24, 28, 5, 1.6, 5, 1.6, SWITCH[k.sw]);
    block(switches, x, y, 24, 28, 1.6, 5, 1.6, 5, SWITCH[k.sw]);
    block(switches, x, y, 24, 25.4, 7, 6, 7, 6, SWITCH[k.sw]);
  });
  block(board, 2.4, 29, 4, 5.6, 18, 33, 18, 33, [0.08, 0.2, 0.42]);
  block(board, 2.4, 43, 5.6, 8.8, 9, 7.4, 9, 7.4, [0.75, 0.77, 0.8]);
  block(board, 2.4, 27, 5.6, 6.8, 7, 7, 7, 7, [0.1, 0.1, 0.12]);
  part('board', new Float32Array(board));
  part('switches', new Float32Array(switches));
  part('caps', new Float32Array(caps));

  // ---------- Drawing ----------
  function shader(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); }
  var program = gl.createProgram();
  shader(gl.VERTEX_SHADER, '#version 300 es\nin vec3 p; in vec3 c; in vec2 t; uniform mat3 r; uniform vec2 s; uniform float lift, mid;' +
    'out vec3 q; out vec3 k; out vec2 u; void main() { vec3 v = r * vec3(p.xy, p.z + lift - mid); q = v; k = c; u = t;' +
    'float w = 1.0 - v.z / 420.0; gl_Position = vec4(v.xy * s, -v.z / 420.0 * w, w); }');
  shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; in vec3 q; in vec3 k; in vec2 u; uniform sampler2D a; out vec4 o;' +
    'void main() { vec3 n = normalize(cross(dFdx(q), dFdy(q))); float d = max(dot(n, normalize(vec3(-.35, .55, .8))), 0.0);' +
    'vec3 c = k; if (u.x >= 0.0) { vec4 m = texture(a, u); c = mix(min(k * 1.28, vec3(1.0)), m.rgb, m.a); }' +
    'o = vec4(c * (.36 + .72 * d), 1.0); }');
  gl.linkProgram(program); gl.useProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  parts.forEach(function (part) {
    part.count = part.tris.length / 8;
    part.vao = gl.createVertexArray(); gl.bindVertexArray(part.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, part.tris, gl.STATIC_DRAW);
    [['p', 3, 0], ['c', 3, 12], ['t', 2, 24]].forEach(function (x) {
      var at = gl.getAttribLocation(program, x[0]);
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, x[1], gl.FLOAT, false, 32, x[2]);
    });
    part.tris = null;
  });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.DEPTH_TEST);
  var at = {}; ['r', 's', 'lift', 'mid'].forEach(function (x) { at[x] = gl.getUniformLocation(program, x); });

  var view = { turn: -0.55, tilt: -0.85, open: 0, zoom: 1 }, frame = 0;
  function draw() {
    frame = 0;
    var scale = Math.min(devicePixelRatio || 1, 2), W = Math.round(canvas.clientWidth * scale), H = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var ca = Math.cos(view.turn), sa = Math.sin(view.turn), cb = Math.cos(view.tilt), sb = Math.sin(view.tilt);
    gl.uniformMatrix3fv(at.r, false, [ca, sa * cb, sa * sb, -sa, ca * cb, ca * sb, 0, -sb, cb]);
    var size = 1 / (72 + 20 * view.open) * view.zoom, least = Math.min(W, H);
    gl.uniform2f(at.s, size * least / W, size * least / H);
    gl.uniform1f(at.mid, 17 + 36 * view.open);
    parts.forEach(function (part) {
      if (view.only && view.only.indexOf(part.lift) < 0) return;
      gl.uniform1f(at.lift, part.lift * view.open);
      gl.bindVertexArray(part.vao); gl.drawArrays(gl.TRIANGLES, 0, part.count);
    });
  }
  function request() { if (!frame) frame = requestAnimationFrame(draw); }
  function turn(x, y) { view.turn += x; view.tilt = Math.max(-Math.PI / 2, Math.min(0.1, view.tilt + y)); request(); }

  var from = null;
  canvas.addEventListener('pointerdown', function (ev) { from = ev; canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', function (ev) {
    if (!from) return;
    turn((ev.clientX - from.clientX) * 0.01, ev.pointerType === 'touch' ? 0 : (ev.clientY - from.clientY) * 0.01);
    from = ev;
  });
  ['pointerup', 'pointercancel'].forEach(function (x) { canvas.addEventListener(x, function () { from = null; }); });
  canvas.addEventListener('keydown', function (ev) {
    var k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[ev.key];
    if (k) { ev.preventDefault(); turn(k[0], k[1]); }
  });
  slider.addEventListener('input', function () { view.open = slider.value / 100; request(); });
  new ResizeObserver(request).observe(canvas);
  request();
  return { view: view, draw: draw, layers: LAYERS };
};
