/* 타코마 다리. 시속 68km·45도는 출처가 있는 값, 비틀림이 커지는 계산은 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, XT = 215, N = 44, DECK = 322, st;
  function X(u) { return 600 + u * XT; }                 // u=-1, 1 이 두 주탑
  function wave(u) { return Math.abs(u) <= 1 ? Math.sin(Math.PI * u) : -Math.sin(Math.PI * AX.clamp(Math.abs(u) - 1, 0, 1)) * .25 * (u > 0 ? 1 : -1); }
  function cable(u, z) { var y; if (Math.abs(u) <= 1) y = 292 - (292 - 92) * u * u; else y = 92 + (Math.abs(u) - 1) / 2.4 * 250; return y + z * 9; }
  $('sv').innerHTML = '<defs>' + AX.grad('sk', '#A9BFC9', '#E4E4D8') + '</defs><rect x="-400" width="2000" height="602" fill="url(#sk)"/><path d="M-400 420L-240 372 -60 398 130 366 330 402 520 384 760 404 930 370 1130 396 1330 362 1600 400V470H-400Z" fill="#7E968C"/><path d="M-400 440H1600V602H-400Z" fill="#5C8794"/><g id="wv" stroke="#86AAB3" stroke-width="3" fill="none"></g><g id="back"></g><g id="deck"></g><g id="front"></g><path d="M-400 280L-190 296 -120 316 -92 352 -100 420 -60 470 -40 602H-400Z" fill="#6F8A6B"/><path d="M-400 280L-190 296 -120 316 -92 352Q-220 330 -400 332Z" fill="#88A27C"/><path d="M1600 280L1390 296 1320 316 1292 352 1300 420 1260 470 1240 602H1600Z" fill="#6F8A6B"/><path d="M1600 280L1390 296 1320 316 1292 352Q1420 330 1600 332Z" fill="#88A27C"/><g id="gust" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"></g>';
  function tower(z) { var s = ''; [-1, 1].forEach(function (k) { var x = X(k) + z * 11, y = z * 9; s += '<path d="M' + (x - 9) + ' ' + (470 + y) + 'L' + (x - 6) + ' ' + (88 + y) + 'H' + (x + 6) + 'L' + (x + 9) + ' ' + (470 + y) + 'Z" fill="' + (z > 0 ? '#5F7F6C' : '#4C6758') + '" stroke="#2C3F35" stroke-width="1.6"/>'; }); return s; }
  function pier() { return [-1, 1].map(function (k) { return '<path d="M' + (X(k) - 34) + ' 540V462H' + (X(k) + 34) + 'V540Z" fill="#B8B2A2" stroke="#5E5A4E" stroke-width="1.6"/>'; }).join(''); }
  function edge(u, z, t) { // 길바닥 한 점의 화면 자리
    var a = st.A * Math.sin(t * 3.4) * wave(u) / 57.3, h = st.B * Math.sin(t * 4) * Math.sin(Math.PI * 3 * u), fall = 0;
    if (st.broken && Math.abs(u) < .52) fall = Math.min(260, 190 * st.fall * st.fall * (1.3 - Math.abs(u)));
    return [X(u) + z * 11 * Math.cos(a), DECK + z * (9 * Math.cos(a)) + z * 58 * Math.sin(a) + h + fall];
  }
  function draw(dt, t) {
    var w = st.w, solid = !st.f1 && !st.f2, both = st.f1 && st.f2, th = solid ? 60 : both ? 999 : 88;
    if (!st.broken) {
      var g = w > th ? .5 + (w - th) * .012 : -.7; st.A = AX.clamp(st.A * Math.exp(g * dt) + (w > th ? dt * .6 : 0), w * .012, 45);
      var tb = solid && w > 24 && w <= 60 ? 9 : w * .02; st.B += (tb - st.B) * (1 - Math.exp(-dt * 1.4));
      if (st.A >= 44.5) { st.max += dt; if (st.max > 2.2) { st.broken = true; st.fall = 0; $('go').hidden = false; $('go').textContent = '다리 다시 짓기'; $('w').disabled = true; AX.say(solid ? '다리가 무너졌어요! 옆이 꽉 막힌 판이라 바람이 빠져나갈 길이 없었습니다.' : '조금 나아졌지만 센 바람에는 또 무너졌어요. 두 가지를 다 고쳐 보세요.', 'bad'); } } else st.max = 0;
      if (st.max === 0) talk();
      if (both && w >= 100) { st.hold += dt; if (st.hold > 2 && !st.won) { st.won = true; AX.end(true); } }
    } else { st.fall = Math.min(1.5, st.fall + dt); st.A *= Math.exp(-dt * 1.2); }
    var s = '', i, u, a, b, c, d, u0 = -3.6, U = 7.2, M = N * 3, q = [];
    for (i = 0; i <= M; i++) { u = u0 + U * i / M; q.push([u, edge(u, -1, t), edge(u, 1, t)]); }
    var h = st.f1 ? 21 : 12;
    for (i = 0; i < M; i++) {
      a = q[i]; b = q[i + 1]; if (st.broken && Math.abs(Math.abs(a[0]) - .52) < U / M) continue;
      var f = function (p, y) { return p[0].toFixed(1) + ' ' + (p[1] + (y || 0)).toFixed(1); };
      s += '<path d="M' + f(a[1]) + 'L' + f(b[1]) + 'L' + f(b[2]) + 'L' + f(a[2]) + 'Z" fill="#6A6F70"/>';
      if (st.f2) s += '<path d="M' + f([(a[1][0] + a[2][0]) / 2, (a[1][1] + a[2][1]) / 2]) + 'L' + f([(b[1][0] + b[2][0]) / 2, (b[1][1] + b[2][1]) / 2]) + '" stroke="#BFE0E8" stroke-width="3.6" stroke-dasharray="6 3"/>';
      else if (i % 3 === 0) s += '<path d="M' + f([(a[1][0] + a[2][0]) / 2, (a[1][1] + a[2][1]) / 2]) + 'L' + f([(b[1][0] + b[2][0]) / 2, (b[1][1] + b[2][1]) / 2]) + '" stroke="#F2D25A" stroke-width="2"/>';
      if (st.f1) s += '<path d="M' + f(a[2]) + 'L' + f(b[2]) + 'M' + f(a[2], h) + 'L' + f(b[2], h) + 'M' + f(a[2], i % 2 ? h : 0) + 'L' + f(b[2], i % 2 ? 0 : h) + '" stroke="#3F6B58" stroke-width="2.6"/>';
      else s += '<path d="M' + f(a[2]) + 'L' + f(b[2]) + 'L' + f(b[2], h) + 'L' + f(a[2], h) + 'Z" fill="#4E7C68" stroke="#4E7C68"/>';
    }
    $('deck').innerHTML = s;
    function ropes(z) {
      var r = '', p = 'M'; for (i = 0; i <= M; i++) { u = q[i][0]; var y = cable(u, z) + (st.broken && Math.abs(u) < 1 ? -14 * (1 - u * u) * Math.min(1, st.fall * 2) : 0); p += (i ? 'L' : '') + (X(u) + z * 11).toFixed(1) + ' ' + y.toFixed(1); if (i % 3 === 0 && Math.abs(Math.abs(u) - 1) > .04 && y < DECK) { var e = q[i][z > 0 ? 2 : 1], cut = st.broken && Math.abs(u) < .56; r += '<path d="M' + (X(u) + z * 11).toFixed(1) + ' ' + y.toFixed(1) + 'L' + (cut ? (X(u) + z * 11 + Math.sin(t * 3 + i) * 4).toFixed(1) + ' ' + (y + 24) : e[0].toFixed(1) + ' ' + e[1].toFixed(1)) + '"/>'; } }
      return '<g stroke="#39423F" fill="none" stroke-width="1.3" opacity="' + (z > 0 ? 1 : .6) + '">' + r + '<path d="' + p + '" stroke-width="4"/></g>';
    }
    $('back').innerHTML = pier() + tower(-1) + ropes(-1); $('front').innerHTML = ropes(1) + tower(1);
    s = ''; for (i = 0; i < 16; i++) { var x = -380 + (i * 317) % 1940, yy = 486 + (i * 53) % 108; s += '<path d="M' + (x + Math.sin(t + i) * 8).toFixed(1) + ' ' + yy + 'q16 -7 32 0t32 0"/>'; }
    if (st.broken && st.fall > .9 && st.fall < 1.5) s += '<path d="M540 500l-14 -34M600 496v-46M660 500l14 -34" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
    $('wv').innerHTML = s;
    st.wx += dt * w * 9; s = ''; var m = Math.round(w / 9); if (!AX.still) for (i = 0; i < m; i++) { x = (i * 431 + st.wx * (1 + i % 3 * .15)) % 2200 - 450; s += '<path d="M' + x.toFixed(0) + ' ' + (150 + i * 89 % 320) + 'q' + (12 + w * .25) + ' -7 ' + (24 + w * .5) + ' 0t' + (24 + w * .5) + ' 0" opacity=".6"/>'; }
    $('gust').innerHTML = s;
    var deg = st.broken ? 45 : st.A; $('tv').textContent = st.broken ? '무너짐' : Math.round(deg) + '도'; $('tb').style.width = deg / 45 * 100 + '%'; $('tb').style.background = deg > 20 ? '#E5484D' : '#1B1B1B';
  }
  function talk() {
    var w = st.w, both = st.f1 && st.f2;
    if (st.A > 12) AX.say('다리가 비틀려요! 바람을 줄이면 멈출 수 있어요.', 'bad');
    else if (st.won) AX.say('버텼습니다! 바람이 옆면과 바닥 틈으로 빠져나가요.', 'good');
    else if (st.tried && !st.f1 && !st.f2) AX.say('어떻게 고칠까요? 버튼을 눌러 다리를 바꾼 다음 바람을 올려 보세요.');
    else if (both) AX.say(w >= 100 ? '센 바람을 맞는 중입니다.' : '바람길이 두 군데 생겼어요. 바람을 끝까지 올려 보세요.');
    else if (st.f1 || st.f2) AX.say('한 가지를 고쳤어요. 바람을 올려서 시험해 보세요.');
    else if (w > 60) AX.say('시속 60km를 넘자 길바닥이 비틀리기 시작합니다.');
    else if (w > 24) AX.say('다리가 물결처럼 출렁여요. 조금 더 올려 보세요.');
    else AX.say('바람을 천천히 올려 보세요. 1940년에는 시속 68km쯤이었습니다.');
  }
  function press() { $('f1').setAttribute('aria-pressed', st.f1); $('f2').setAttribute('aria-pressed', st.f2); }
  function wind(v) { $('w').value = v; st.w = v; $('wo').textContent = '시속 ' + v + 'km'; }
  function reset() { st = { A: 0, B: 0, w: 15, wx: 0, max: 0, hold: 0, f1: false, f2: false, tried: false, broken: false, fall: 0, won: false }; $('w').disabled = false; $('go').hidden = true; $('fix').hidden = true; AX.end(false); wind(15); press(); talk(); }
  $('w').oninput = function () { wind(+this.value); st.hold = 0; };
  $('go').onclick = function () { st.broken = false; st.tried = true; st.A = st.B = st.max = 0; $('w').disabled = false; $('go').hidden = true; $('fix').hidden = false; wind(15); talk(); };
  ['f1', 'f2'].forEach(function (k) { $(k).onclick = function () { if (st.broken) return; st[k] = !st[k]; st.hold = 0; press(); talk(); }; });
  AX.again(reset); reset(); AX.loop(draw);
})();
