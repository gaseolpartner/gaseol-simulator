/* 비계 벽이음과 가새. 바람 단계와 무너지는 기준은 모두 교육용 가정이다. 실제 설계에 쓰지 않는다. */
(function () {
  'use strict';
  var $ = AX.$, G = 536, LH = 92, FX = 330, BW = 82, SX = 752, WX = 836, st;
  var TIE = { no: [], top: [4], two: [2, 4], all: [1, 2, 3, 4] }, BR = { no: [], one: [0], all: [0, 1, 2, 3] };
  function brick() { var s = '<rect x="' + WX + '" y="120" width="800" height="416" fill="#D9CFBE"/>'; for (var i = 0; i < 4; i++) s += '<path d="M' + WX + ' ' + (G - (i + 1) * LH) + 'H1600" stroke="#A89B84" stroke-width="3"/><path d="M' + WX + ' ' + (G - (i + 1) * LH - 8) + 'h800v16h-800z" fill="#BFB299"/>'; return s; }
  $('sv').innerHTML = AX.sky('#BFD9E5', '#F3EFE2') + '<g fill="#CDD3D0"><path d="M-380 536V330h120v206zM-230 536V250h90v286zM-110 536V360h130v176zM60 536V300h100v236zM190 536V390h110v146z"/></g><path d="M-400 536H1600V602H-400Z" fill="#C9BDA2"/><path d="M-400 536H1600" stroke="#8D8168" stroke-width="2"/>' + brick() + '<rect x="700" y="60" width="2" height="476" fill="#1B1B1B" opacity=".18"/><g id="f"></g><g id="s"></g><g id="wd" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"></g><g font-size="18" font-weight="700" fill="#1B1B1B" text-anchor="middle"><text x="494" y="112">앞에서 본 모습</text><text x="776" y="112">옆에서 본 모습</text></g>';
  function pipe(x1, y1, x2, y2, w, c) { var d = 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1); return '<path d="' + d + '" stroke="#3E4852" stroke-width="' + (w + 2) + '"/><path d="' + d + '" stroke="' + (c || '#9FB0BC') + '" stroke-width="' + w + '"/>'; }
  function out() { // 층마다 바깥쪽으로 벌어진 거리(0~1 기준)
    var t = TIE[st.t], r = [0], i, prev = 0, a = []; for (i = 1; i <= 4; i++) { var nx = t.filter(function (k) { return k >= i; })[0], pv = t.filter(function (k) { return k < i; }).pop() || 0; if (t.indexOf(i) >= 0) r.push(0); else if (nx) { var n = nx - pv, u = (i - pv) / n; r.push(Math.sin(Math.PI * u) * Math.pow(n, 3) / 64 * .55); } else r.push(Math.pow((i - pv) / 4, 2) * Math.pow((4 - pv) / 4, 1.5) * 1.5); } return r;
  }
  function draw(dt, t) {
    st.w += (st.v - st.w) * (1 - Math.exp(-dt * 4)); var b = BR[st.b], q = st.w / 10, i, k, s = '', x = [0], ro = out(), mx = Math.max.apply(null, ro), rk = [], gust = AX.still ? 1 : 1 + .16 * Math.sin(t * 2.3) + .07 * Math.sin(t * 5.1);
    for (i = 0; i < 4; i++) { rk[i] = (b.indexOf(i) >= 0 ? 1.6 : 24 * (1.25 - i * .22)) * q * q * gust; x[i + 1] = x[i] + rk[i]; }
    var weakF = b.length < 4 && st.w > 7.6, weakS = mx * q * q > .36;
    st.hold = !st.fail && (weakF || weakS) ? st.hold + dt : 0; if (st.hold > 1.1) { st.fail = weakS ? 's' : 'f'; st.k = 0; end(); }
    if (st.fail) st.k = Math.min(1, st.k + dt * .9); var e = st.fail ? st.k * st.k : 0, low = b.length ? 1 : 0;
    var P = function (c, l) { var X = FX + c * BW + x[l], Y = G - l * LH; if (st.fail === 'f' && l > low) { X += e * 150 * Math.min(1, l - low); Y += e * (LH * .82 * (l - low > 1 ? 1 : 1) + (l - low - 1) * 6); } return [X, Y]; };
    for (var l = 0; l < 4; l++) { for (k = 0; k <= 4; k++) { var p = P(k, l), r = P(k, l + 1); s += pipe(p[0], p[1], r[0], r[1], 5); } var a = P(0, l + 1), c = P(4, l + 1); s += pipe(a[0] - 8, a[1], c[0] + 8, c[1], 4) + '<path d="M' + (a[0] - 6) + ' ' + (a[1] - 5) + 'L' + (c[0] + 6) + ' ' + (c[1] - 5) + '" stroke="#8A6A3C" stroke-width="7"/>'; if (b.indexOf(l) >= 0) for (k = 0; k < 4; k += 2) { var m = P(k, l), n = P(k + 2, l + 1), m2 = P(k + 2, l), n2 = P(k, l + 1); s += pipe(m[0], m[1], n[0], n[1], 5, '#F2B705') + pipe(m2[0], m2[1], n2[0], n2[1], 5, '#F2B705'); } }
    $('f').innerHTML = '<g fill="none" stroke-linecap="round">' + s + '</g>'; s = '';
    var S = function (c, l) { var d = ro[l] * q * q * 90 * gust, X = SX + c * 46 - d, Y = G - l * LH; if (st.fail === 's') { var ty = TIE[st.t], base = 0, an = e * 1.15 * (l > base ? 1 : 0), R = l * LH; X = SX + c * 46 - Math.sin(an) * R; Y = G - Math.cos(an) * R + c * 46 * Math.sin(an) * -1; } return [X, Y]; };
    for (l = 0; l < 4; l++) { for (k = 0; k < 2; k++) { p = S(k, l); r = S(k, l + 1); s += pipe(p[0], p[1], r[0], r[1], 5); } a = S(0, l + 1); c = S(1, l + 1); s += pipe(a[0], a[1], c[0], c[1], 7, '#8A6A3C'); }
    TIE[st.t].forEach(function (l) { var p = S(1, l), z = st.fail === 's' ? 0 : 1; s += z ? pipe(p[0], p[1], WX + 6, G - l * LH, 6, '#F2B705') + '<rect x="' + (WX - 2) + '" y="' + (G - l * LH - 9) + '" width="8" height="18" fill="#1B1B1B"/>' : pipe(WX - 22, G - l * LH, WX + 6, G - l * LH, 6, '#F2B705'); });
    $('f').setAttribute('opacity', st.fail === 's' ? (1 - .8 * st.k).toFixed(2) : 1); $('s').setAttribute('opacity', st.fail === 'f' ? (1 - .8 * st.k).toFixed(2) : 1); $('s').innerHTML = '<g fill="none" stroke-linecap="round">' + s + '</g>';
    s = ''; if (!AX.still && st.w > .4) for (i = 0; i < 3 + st.w; i++) { var gx = (i * 263 + t * (120 + st.w * 60)) % 1100 - 380; if (gx < 640) s += '<path d="M' + gx.toFixed(0) + ' ' + (110 + i * 67 % 400) + 'q14 -6 28 0t28 0" opacity=".7"/>'; } $('wd').innerHTML = s;
    var lf = b.length < 4 ? q * q / .578 * 100 : q * q * 22, ls = mx * q * q / .36 * 100; AX.bar('a', Math.min(lf, 200) / 2, st.fail === 'f' ? '무너짐' : Math.round(lf) + '%', lf > 100); AX.bar('c', Math.min(ls, 200) / 2, st.fail === 's' ? '넘어짐' : Math.round(ls) + '%', ls > 100);
    if (!st.fail) { if (lf > 100 || ls > 100) AX.say(ls > 100 ? '벽에서 멀어지고 있습니다. 벽이음이 모자라요.' : '네모 칸이 옆으로 찌그러집니다. 가새가 모자라요.', 'bad'); else if (st.w > 9.6) { AX.say(st.t === 'all' ? '10단계 바람을 버팁니다. 벽이음을 두 층마다로 줄이면 어떨까요?' : '10단계 바람을 버팁니다. 가새는 찌그러짐을, 벽이음은 넘어짐을 막습니다.', 'good'); AX.end(true); } else AX.say(st.w < 1 ? '바람을 올려 보세요. 벽이음도 가새도 없는 비계입니다.' : '아직 버팁니다. 바람을 10단계까지 올려 보세요.'); }
  }
  function end() { AX.say(st.fail === 's' ? '비계가 벽에서 떨어져 바깥으로 넘어갔습니다. 벽이음을 넣고 다시 해 보세요.' : '가새 없는 층이 옆으로 누웠습니다. 가새를 넣고 다시 해 보세요.', 'bad'); }
  function fix() { st.fail = ''; st.hold = 0; AX.end(false); AX.press('[data-t]', function (b) { return b.dataset.t === st.t; }); AX.press('[data-b]', function (b) { return b.dataset.b === st.b; }); }
  function wind(v) { st.v = v; $('w').value = v; $('wo').textContent = v + '단계'; }
  AX.all('[data-t]').forEach(function (b) { b.onclick = function () { st.t = b.dataset.t; if (st.fail) { st.w = 0; wind(3); } fix(); }; }); AX.all('[data-b]').forEach(function (b) { b.onclick = function () { st.b = b.dataset.b; if (st.fail) { st.w = 0; wind(3); } fix(); }; });
  $('w').oninput = function () { if (st.fail) { st.w = 0; fix(); } wind(+this.value); };
  function reset() { st = { t: 'no', b: 'no', w: 0, v: 0, fail: '', hold: 0, k: 0 }; fix(); wind(0); AX.say('바람을 올려 보세요. 벽이음도 가새도 없는 비계입니다.'); }
  AX.again(reset); reset(); AX.loop(draw);
})();
