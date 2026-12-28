/* 가우디 거꾸로 매달기. 줄은 실제로 매달린 모양을 계산하고, 무게와 크기는 교육용 가정이다. */
(function () {
  'use strict';
  var CEIL = 40, FLOOR = 548, BAG = 7, MAXBAG = 11;
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CH = [{ a: 460, b: 740, n: 28, len: 0, w: 11 }, { a: 340, b: 460, n: 14, len: 0, w: 8 }, { a: 740, b: 860, n: 14, len: 0, w: 8 }];
  var ORDER = [[0, 14], [0, 9], [0, 19], [1, 7], [2, 7], [0, 5], [0, 23], [1, 4], [2, 10], [1, 10], [2, 4]];
  var bags = ORDER.slice(0, 5).map(function (o) { return { c: o[0], n: o[1] }; });
  function setLen(v) { CH[0].len = 390 + v * 1.9; CH[1].len = CH[2].len = 190 + v * .7; }

  /* ---------- 줄 계산 ---------- */
  CH.forEach(function (c) { c.p = []; for (var i = 0; i <= c.n; i++) { var x = c.a + (c.b - c.a) * i / c.n, y = CEIL + Math.sin(i / c.n * Math.PI) * 120; c.p.push({ x: x, y: y, ox: x, oy: y, w: 1 }); } });
  function masses() { CH.forEach(function (c, k) { c.p.forEach(function (q, i) { q.w = i === 0 || i === c.n ? 0 : 1; }); bags.forEach(function (b) { if (b.c === k) c.p[b.n].w = 1 / (1 + BAG); }); }); }
  var tug = null;
  function sim() {
    CH.forEach(function (c) {
      var L = c.len / c.n, p = c.p, i, j;
      for (i = 1; i < c.n; i++) { var q = p[i], vx = (q.x - q.ox) * .985, vy = (q.y - q.oy) * .985; q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy + .22; }
      for (j = 0; j < 70; j++) {
        if (tug && tug.c === c) { p[tug.n].x = tug.x; p[tug.n].y = tug.y; }
        for (i = 0; i < c.n; i++) {
          var a = p[j % 2 ? c.n - 1 - i : i], b = p[(j % 2 ? c.n - 1 - i : i) + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, s = a.w + b.w;
          if (!s) continue; var f = (d - L) / d / s; a.x += dx * f * a.w; a.y += dy * f * a.w; b.x -= dx * f * b.w; b.y -= dy * f * b.w;
        }
      }
    });
  }

  /* ---------- 그림 ---------- */
  function wall() {
    var s = '<rect x="-400" width="2000" height="602" fill="#E8DDC8"/>';
    for (var x = -340; x < 1600; x += 155) s += '<path d="M' + x + ' 26V330" stroke="#D9CBB1" stroke-width="2"/>';
    s += '<path d="M-400 330H1600V602H-400Z" fill="#B58A5C"/>';
    for (x = -900; x < 2200; x += 90) s += '<path d="M' + (600 + (x - 600) * .62) + ' 330L' + x + ' 602" stroke="#97703F" stroke-width="1.6"/>';
    s += '<path d="M-400 324H1600V336H-400Z" fill="#8A6236"/><path d="M-400 0H1600V30H-400Z" fill="#7B552E"/>';
    for (x = -330; x < 1600; x += 155) s += '<rect x="' + x + '" width="30" height="42" fill="#694724"/>';
    s += '<path d="M300 30H900V42H300Z" fill="#5B3C1C"/>';
    // 창문과 작업대
    s += '<g stroke="#6B4A28" stroke-width="6"><path d="M70 262V130A62 62 0 0 1 194 130V262Z" fill="#DDEBEC"/><path d="M132 68V262M70 150H194M70 206H194" stroke-width="4"/></g>';
    s += '<g stroke="#5B3C1C" stroke-width="2"><path d="M985 236H1290V250H985Z" fill="#9A6C3B"/><path d="M1000 250V396M1275 250V396" stroke-width="10"/><path d="M1030 236L1046 190H1120L1136 236Z" fill="#F7F1E2"/><path d="M1052 226Q1083 172 1114 226" fill="none"/><path d="M1180 236V196H1222V236Z" fill="#7B8C8F"/><path d="M1186 196V160M1201 196V150M1214 196V166" stroke-width="4"/></g>';
    return s;
  }
  function hills() {
    return '<rect x="-400" width="2000" height="602" fill="url(#dusk)"/><path d="M-400 470Q-120 380 160 440T640 430T1100 420T1600 456V602H-400Z" fill="#C9CFAE"/><path d="M-400 ' + FLOOR + 'H1600V602H-400Z" fill="#A8AF82"/><path d="M280 ' + FLOOR + 'H920V' + (FLOOR + 13) + 'H280Z" fill="#CDBE9F" stroke="#5E523E" stroke-width="1.4"/><path d="M250 ' + (FLOOR + 13) + 'H950V' + (FLOOR + 27) + 'H250Z" fill="#BFAF8E" stroke="#5E523E" stroke-width="1.4"/>' +
      [[120, 90], [165, 126], [-60, 100], [-260, 120], [1050, 118], [1100, 86], [1290, 124], [1440, 96]].map(function (t) { return '<path d="M' + t[0] + ' ' + FLOOR + 'v-14" stroke="#6B4A28" stroke-width="5"/><ellipse cx="' + t[0] + '" cy="' + (FLOOR - 14 - t[1] / 2) + '" rx="' + t[1] * .3 + '" ry="' + t[1] / 2 + '" fill="#7F9464"/>'; }).join('');
  }
  $('sv').innerHTML = '<defs><linearGradient id="dusk" x2="0" y2="1"><stop offset="0" stop-color="#9CC3D6"/><stop offset="1" stop-color="#F8E7C6"/></linearGradient><linearGradient id="mir" x2=".6" y2="1"><stop offset="0" stop-color="#C6DADB"/><stop offset=".5" stop-color="#E6F0EE"/><stop offset="1" stop-color="#B9D0D2"/></linearGradient><clipPath id="mc"><path d="M300 352H900L948 592H252Z"/></clipPath><clipPath id="g0"><path/></clipPath><clipPath id="g1"><path/></clipPath><clipPath id="g2"><path/></clipPath></defs>' +
    '<g id="room">' + wall() + '<path d="M290 342H910L962 602H238Z" fill="#8A6236" stroke="#5B3C1C" stroke-width="2"/><path d="M300 352H900L948 592H252Z" fill="url(#mir)"/><g clip-path="url(#mc)"><use href="#hang" transform="translate(0 618) scale(1 -.88)" opacity=".7"/></g><g font-size="17" font-weight="700" fill="#33484B" text-anchor="middle"><text x="600" y="584">거울 속 모습</text></g></g>' +
    '<g id="out" opacity="0">' + hills() + '</g><g id="spires"></g><g id="glass"></g><g id="stones"></g><g id="hang"></g><g id="hit"></g>';
  $('hit').innerHTML = CH.map(function (c, k) { return '<path class="grab" data-c="' + k + '" fill="none" stroke="#000" stroke-opacity="0" stroke-width="44" pointer-events="stroke"/>'; }).join('');

  function cxy(q, e) { return { x: q.x, y: q.y * (1 - e) + (FLOOR - (q.y - CEIL)) * e }; }
  function drawHang(e) {
    var s = '';
    CH.forEach(function (c, k) {
      var d = 'M' + c.p.map(function (q) { var r = cxy(q, e); return r.x.toFixed(1) + ' ' + r.y.toFixed(1); }).join('L');
      s += '<path d="' + d + '" fill="none" stroke="#4B3722" stroke-width="4" stroke-linejoin="round"/>';
      if (!e) $('hit').children[k].setAttribute('d', d);
    });
    var sg = 1 - 2 * e;
    bags.forEach(function (b) {
      var r = cxy(CH[b.c].p[b.n], e);
      s += '<g transform="translate(' + r.x.toFixed(1) + ' ' + r.y.toFixed(1) + ') scale(1 ' + sg.toFixed(2) + ')"><path d="M0 0V9" stroke="#4B3722" stroke-width="2"/><path d="M-4 8H4L5 12Q13 18 11 27Q9 34 0 34T-11 27Q-13 18 -5 12Z" fill="#8E9AA0" stroke="#3A4448" stroke-width="1.5"/><path d="M-5 12H5" stroke="#3A4448" stroke-width="2"/></g>';
    });
    CH.forEach(function (c) { [c.a, c.b].forEach(function (x) { var y = CEIL * (1 - e) + FLOOR * e; s += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#2B2B2B"/>'; }); });
    $('hang').innerHTML = s;
  }
  var STONE = ['#E9DCC0', '#DFCFAF', '#F0E6CF', '#D6C5A3'], GLASS = ['#D8573E', '#EFA23A', '#F4CF58', '#5BA37B', '#3F87A6', '#6E6FAE'];
  function drawChurch(b) { // b: 0~1 지어지는 정도
    var st = '', sp = '', gl = '';
    CH.forEach(function (c, k) {
      var p = c.p.map(function (q) { return cxy(q, 1); }), up = Math.min(1, b / .5) * c.n / 2;
      function off(i, s) { var a = p[Math.max(0, i - 1)], z = p[Math.min(c.n, i + 1)], dx = z.x - a.x, dy = z.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1; return (p[i].x - dy / d * s).toFixed(1) + ' ' + (p[i].y + dx / d * s).toFixed(1); }
      for (var i = 0; i < c.n; i++) { if (Math.min(i, c.n - 1 - i) >= up) continue; st += '<path d="M' + off(i, c.w) + 'L' + off(i + 1, c.w) + 'L' + off(i + 1, -c.w) + 'L' + off(i, -c.w) + 'Z" fill="' + STONE[(i * 7 + k) % 4] + '" stroke="#5E523E" stroke-width="1.2"/>'; }
      $('g' + k).firstChild.setAttribute('d', 'M' + p.map(function (q) { return q.x.toFixed(1) + ' ' + q.y.toFixed(1); }).join('L') + 'Z');
      var top = Math.min.apply(0, p.map(function (q) { return q.y; })), w = k ? 20 : 28, g = '<rect x="' + c.a + '" y="' + top + '" width="' + (c.b - c.a) + '" height="' + (FLOOR - top) + '" fill="#6E5F4A"/>';
      for (var y = FLOOR - 8, row = 0; y > top - 30; y -= 34, row++) for (var x = c.a, i2 = 0; x < c.b; x += w, i2++) g += '<path d="M' + (x + 2) + ' ' + y + 'V' + (y - 20) + 'A' + (w / 2 - 2) + ' ' + (w / 2 - 2) + ' 0 0 1 ' + (x + w - 2) + ' ' + (y - 20) + 'V' + y + 'Z" fill="' + GLASS[(i2 + row * 2) % 6] + '"/>';
      if (!k) g += '<path d="M565 ' + FLOOR + 'V' + (FLOOR - 62) + 'A35 42 0 0 1 635 ' + (FLOOR - 62) + 'V' + FLOOR + 'Z" fill="#6B4322" stroke="#E9DCC0" stroke-width="7"/><path d="M600 ' + (FLOOR - 100) + 'V' + FLOOR + '" stroke="#3D2713" stroke-width="2"/>';
      gl += '<g clip-path="url(#g' + k + ')">' + g + '</g>';
    });
    var t = Math.max(0, Math.min(1, (b - .45) / .35)); t = 1 - Math.pow(1 - t, 3);
    bags.slice().sort(function (m, n) { return CH[m.c].p[m.n].y - CH[n.c].p[n.n].y; }).reverse().forEach(function (g) {
      var q = cxy(CH[g.c].p[g.n], 1), h = (g.c ? 74 : 112) * t, w = g.c ? 11 : 15; if (h < 2) return;
      sp += '<g transform="translate(' + q.x.toFixed(1) + ' ' + (q.y + 16).toFixed(1) + ')"><path d="M' + -w + ' 0Q' + -w + ' ' + -h * .62 + ' -3 ' + -h + 'H3Q' + w + ' ' + -h * .62 + ' ' + w + ' 0Z" fill="#DDCBA6" stroke="#5E523E" stroke-width="1.4"/>';
      for (var r = .28; r < .8; r += .15) sp += '<path d="M' + -w * .45 * (1.1 - r) + ' ' + -h * r + 'v' + -h * .08 + 'M' + w * .45 * (1.1 - r) + ' ' + -h * r + 'v' + -h * .08 + '" stroke="#6E5F4A" stroke-width="3"/>';
      sp += '<path d="M0 ' + (-h - 15) + 'L6 ' + (-h - 5) + 'L0 ' + (-h + 3) + 'L-6 ' + (-h - 5) + 'Z" fill="#D8573E" stroke="#5E523E" stroke-width="1.2"/></g>';
    });
    $('stones').innerHTML = st; $('spires').innerHTML = sp; $('glass').innerHTML = gl; $('glass').setAttribute('opacity', Math.max(0, Math.min(1, (b - .7) / .3)));
  }

  /* ---------- 진행 ---------- */
  var mode = 'hang', t = 0, last = 0, acc = 0, sel = null, down = null;
  function say(m, c) { $('msg').textContent = m; $('msg').className = 'ax-msg ' + (c || ''); }
  function upd() { masses(); $('add').disabled = bags.length >= MAXBAG; $('del').disabled = !bags.length; }
  function has(c, n, not) { return bags.some(function (b) { return b !== not && b.c === c && Math.abs(b.n - n) < 2; }); }
  function add(c, n) { if (bags.length < MAXBAG && !has(c, n)) { bags.push({ c: c, n: n }); upd(); say('추가 달린 자리가 아래로 당겨져요. 거울 속 모양도 바뀌었죠?'); return true; } }
  $('add').onclick = function () { ORDER.some(function (o) { return add(o[0], o[1]); }); };
  $('del').onclick = function () { bags.pop(); upd(); say(bags.length ? '추를 뗀 자리가 다시 올라와요.' : '추가 없으면 줄 무게만으로 매끈한 곡선이 됩니다.'); };
  $('len').oninput = function () { setLen(+this.value); say('줄이 길수록 성당이 높아져요.'); };
  function start() { mode = 'hang'; t = 0; $('play').hidden = false; $('end').hidden = true; $('hit').style.display = ''; $('stones').innerHTML = $('spires').innerHTML = $('glass').innerHTML = ''; $('room').setAttribute('opacity', 1); $('out').setAttribute('opacity', 0); $('hang').setAttribute('opacity', 1); say('줄을 누르면 추가 달리고, 추를 끌면 옮겨져요. 거울을 보면서 모양을 잡아 보세요.'); }
  $('flip').onclick = function () { mode = 'flip'; t = 0; tug = sel = null; $('play').hidden = true; $('hit').style.display = 'none'; say('뒤집는 중입니다. 당기던 힘이 누르는 힘으로 바뀝니다.'); };
  $('back').onclick = start;

  function pt(e) { var m = $('sv').getScreenCTM(); return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; }
  function near(p) { var o = { d: 1e9 }; CH.forEach(function (c, k) { for (var i = 2; i < c.n - 1; i++) { var d = Math.hypot(c.p[i].x - p.x, c.p[i].y - p.y); if (d < o.d) o = { d: d, c: k, n: i }; } }); return o; }
  $('sv').addEventListener('pointerdown', function (e) {
    if (mode !== 'hang') return; var p = pt(e), hit = null, hd = 30;
    bags.forEach(function (b) { var q = CH[b.c].p[b.n], d = Math.hypot(q.x - p.x, q.y + 20 - p.y); if (d < hd) { hd = d; hit = b; } });
    if (hit) sel = hit; else { var o = near(p); if (o.d > 26) return; down = { o: o, p: p }; }
    e.preventDefault(); try { $('sv').setPointerCapture(e.pointerId); } catch (x) {}
  });
  $('sv').addEventListener('pointermove', function (e) {
    if (!sel && !down) return; var p = pt(e);
    if (sel) { var o = near({ x: p.x, y: p.y - 20 }); if (!has(o.c, o.n, sel) && (sel.c !== o.c || sel.n !== o.n)) { sel.c = o.c; sel.n = o.n; masses(); } }
    else if (tug || Math.hypot(p.x - down.p.x, p.y - down.p.y) > 9) { var c = CH[down.o.c]; tug = { c: c, n: down.o.n, x: p.x, y: Math.max(CEIL + 4, p.y) }; var q = c.p[tug.n], r = Math.min(tug.n, c.n - tug.n) * c.len / c.n * .98, ax = tug.n < c.n / 2 ? c.a : c.b, dx = tug.x - ax, dy = tug.y - CEIL, d = Math.hypot(dx, dy); if (d > r) { tug.x = ax + dx * r / d; tug.y = CEIL + dy * r / d; } }
  });
  function drop() { if (down && !tug) add(down.o.c, down.o.n); if (sel) say('추를 옮기면 전체가 다시 균형을 찾아요.'); sel = down = tug = null; }
  $('sv').addEventListener('pointerup', drop); $('sv').addEventListener('pointercancel', function () { sel = down = tug = null; });

  function loop(now) {
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (mode === 'hang') { acc += dt; while (acc > 1 / 60) { sim(); acc -= 1 / 60; } drawHang(0); }
    else if (mode === 'flip') {
      t = still ? 9 : t + dt; var f = Math.min(1, t / 1.5), e = f * f * (3 - 2 * f), b = Math.max(0, Math.min(1, (t - 1.5) / 2.4));
      $('out').setAttribute('opacity', e); drawHang(e); $('hang').setAttribute('opacity', 1 - Math.min(1, b * 3)); drawChurch(b);
      if (b === 1) { mode = 'done'; $('end').hidden = false; say('성당이 섰습니다! 추 하나하나가 탑이 됐어요.', 'good'); }
    }
    requestAnimationFrame(loop);
  }
  setLen(60); upd(); for (var i = 0; i < 240; i++) sim(); start(); requestAnimationFrame(loop);
})();
