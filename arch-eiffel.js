/* 에펠탑. 층마다 필요한 폭은 '아래로 갈수록 바람 힘이 쌓인다'는 원리로 정한 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, BASE = 540, H = 430, LV = [0, .19, .38, .66], NEED = [92, 52, 28, 12], NAME = ['맨 아래', '1층', '2층', '위쪽'], TOP = 3, st;
  function half(h, w) { // 층 사이를 매끈하게 잇는 폭
    var x = LV.concat(1), y = w.concat(Math.min(TOP + w[3] * .15, w[3])), i = 0; while (i < 3 && h > x[i + 1]) i++;
    var m = function (k) { var a = Math.max(0, k - 1), b = Math.min(4, k + 1); return (y[b] - y[a]) / (x[b] - x[a]); }, d = x[i + 1] - x[i], t = (h - x[i]) / d, t2 = t * t, t3 = t2 * t;
    return Math.max(2.5, (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * d * m(i) + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * d * m(i + 1));
  }
  function state(i) { var r = st.w[i] / NEED[i]; return r < .92 ? -1 : r > 1.22 ? 1 : 0; }
  var COL = { '-1': '#D8432F', 0: '#7A5A3C', 1: '#E3B23C' };
  function paris() { var r = AX.rnd(31), s = ''; for (var x = -390; x < 1600;) { var w = 40 + r() * 50, h = 34 + r() * 44; s += '<path d="M' + x.toFixed(0) + ' 540V' + (540 - h).toFixed(0) + 'l7 -14H' + (x + w - 7).toFixed(0) + 'l7 14V540Z"/>'; x += w + 2; } return s; }
  $('sv').innerHTML = '<defs>' + AX.grad('sk', '#A8CBDD', '#F6EBD8') + '</defs><rect x="-400" width="2000" height="602" fill="url(#sk)"/><g fill="#C9C6BE">' + paris() + '</g><path d="M-400 540H1600V602H-400Z" fill="#9DB07C"/><path d="M430 540H770L800 602H400Z" fill="#D8CBA8"/><g id="tw"></g><g id="hd"></g><g id="gust" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"></g>';
  function tower(from, to) {
    var s = '', n = 26, i, k, w = st.w, band = function (h) { var b = 0; for (var j = 0; j < 4; j++) if (h >= LV[j] - .001) b = j; return b; };
    for (i = 0; i < n; i++) {
      var a = i / n, b = (i + 1) / n; if (b <= from + .001 || a >= to - .001) continue;
      var wa = half(a, w), wb = half(b, w), ya = BASE - a * H, yb = BASE - b * H, c = COL[state(band((a + b) / 2))], split = (a + b) / 2 < LV[2], la = split ? Math.max(9, wa * .34) : wa, lb = split ? Math.max(8, wb * .34) : wb;
      for (k = -1; k <= 1; k += 2) {
        if (!split && k > 0) continue;
        var x1 = split ? k * wa : -wa, x2 = split ? k * (wa - la) : wa, x3 = split ? k * (wb - lb) : wb, x4 = split ? k * wb : -wb, p = function (x, y) { return (600 + x).toFixed(1) + ' ' + y.toFixed(1); };
        s += '<path d="M' + p(x1, ya) + 'L' + p(x4, yb) + 'M' + p(x2, ya) + 'L' + p(x3, yb) + '" stroke="' + c + '" stroke-width="5.4"/><path d="M' + p(x1, ya) + 'L' + p(x3, yb) + 'M' + p(x2, ya) + 'L' + p(x4, yb) + 'M' + p(x4, yb) + 'L' + p(x3, yb) + '" stroke="' + c + '" stroke-width="2"/>';
      }
    }
    if (from < .01) { var g = half(0, w) * .62, q = half(.15, w) * .7; s += '<path d="M' + (600 - g) + ' ' + BASE + 'Q' + (600 - q) + ' ' + (BASE - .165 * H) + ' 600 ' + (BASE - .165 * H) + 'T' + (600 + g) + ' ' + BASE + '" fill="none" stroke="' + COL[state(0)] + '" stroke-width="5"/>'; [-1, 1].forEach(function (k) { var x = 600 + k * half(0, w) * .83; s += '<path d="M' + (x - 24) + ' ' + (BASE + 8) + 'L' + (x - 18) + ' ' + (BASE - 6) + 'H' + (x + 18) + 'L' + (x + 24) + ' ' + (BASE + 8) + 'Z" fill="#C9BDA6" stroke="#5E5545" stroke-width="1.6"/>'; }); }
    [1, 2].forEach(function (j) { if (LV[j] >= from - .001 && LV[j] < to) { var v = half(LV[j], w) + 7; s += '<rect x="' + (600 - v) + '" y="' + (BASE - LV[j] * H - 6) + '" width="' + 2 * v + '" height="11" fill="#5B432C"/>'; } });
    if (to > .99) s += '<rect x="588" y="' + (BASE - H - 8) + '" width="24" height="11" fill="#5B432C"/><path d="M592 ' + (BASE - H - 8) + 'Q600 ' + (BASE - H - 26) + ' 608 ' + (BASE - H - 8) + 'Z" fill="#5B432C"/><path d="M600 ' + (BASE - H - 18) + 'V' + (BASE - H - 46) + '" stroke="#5B432C" stroke-width="3"/>';
    return '<g fill="none">' + s + '</g>';
  }
  function draw(dt, t) {
    var wind = st.mode === 'edit' ? 0 : 1; st.wd += (wind - st.wd) * (1 - Math.exp(-dt * 2)); if (st.mode !== 'edit') st.t += dt;
    if (st.mode === 'test' && st.t > 2.4) { var weak = -1, fat = [], i; for (i = 0; i < 4; i++) if (state(i) < 0 && (weak < 0 || st.w[i] / NEED[i] < st.w[weak] / NEED[weak])) weak = i; else if (state(i) > 0) fat.push(NAME[i]);
      if (weak >= 0) { st.mode = 'fall'; st.t = 0; st.at = weak; AX.say('넘어갑니다!', 'bad'); }
      else if (fat.length) { st.mode = 'edit'; $('go').disabled = false; lock(false); AX.say('버티기는 했는데 ' + fat.join(', ') + ' 폭이 너무 넓어요. 쇠가 아까우니 좁혀 보세요.'); }
      else { st.mode = 'won'; $('go').textContent = '다시 바꿔 보기'; $('go').disabled = false; AX.say('버텼습니다! 바람에 맞춰 폭을 정하니 우리가 아는 그 모양이 됐어요.', 'good'); AX.end(true); } }
    var sway = AX.still ? 0 : st.wd * (1.2 + Math.sin(t * 2.6) * .8);
    if (st.mode === 'fall') { var h = LV[st.at], y = BASE - h * H, x = 600 + half(h, st.w), a = Math.min(st.at ? 128 : 90, 92 * st.t * st.t * .9); $('tw').innerHTML = (h > 0 ? tower(0, h) : '') + '<g transform="rotate(' + a.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + '">' + tower(h, 1) + '</g>';
      if (st.t > 1.9 && !st.told) { st.told = true; $('go').disabled = false; $('go').textContent = '다시 세우기'; AX.say(NAME[st.at] + ' 부분이 바람을 못 이겼어요. 빨간 곳의 폭을 넓혀 보세요.', 'bad'); } }
    else $('tw').innerHTML = '<g transform="skewX(' + (-sway * .5).toFixed(2) + ')" style="transform-origin:600px ' + BASE + 'px;transform-box:view-box">' + tower(0, 1) + '</g>';
    var s = ''; if (st.mode === 'edit') LV.forEach(function (h, i) { var v = half(h, st.w), y = BASE - h * H; [-1, 1].forEach(function (k) { s += '<g class="grab" data-i="' + i + '"><circle cx="' + (600 + k * (v + 14)) + '" cy="' + y + '" r="22" fill="#000" fill-opacity="0"/><circle cx="' + (600 + k * (v + 14)) + '" cy="' + y + '" r="9" fill="#fff" stroke="#1B1B1B" stroke-width="2.6"/><path d="M' + (600 + k * (v + 14) - 4) + ' ' + y + 'h8" stroke="#1B1B1B" stroke-width="2.4"/></g>'; }); });
    if ($('hd')._s !== s) { $('hd').innerHTML = s; $('hd')._s = s; }
    s = ''; if (st.wd > .05 && !AX.still) for (var j = 0; j < 18; j++) { var gx = (j * 397 + t * 760 * (1 + j % 3 * .2)) % 2300 - 500; s += '<path d="M' + gx.toFixed(0) + ' ' + (70 + j * 83 % 430) + 'q22 -8 44 0t44 0" opacity="' + (.7 * st.wd).toFixed(2) + '"/>'; } $('gust').innerHTML = s;
  }
  function lock(v) { for (var i = 0; i < 4; i++) $('w' + i).disabled = v; }
  function tell() { var r = 0, f = 0; for (var i = 0; i < 4; i++) { if (state(i) < 0) r++; if (state(i) > 0) f++; } AX.say(r ? '빨간 곳은 바람에 약해요. 폭을 넓혀 보세요.' : f ? '노란 곳은 쇠가 남아요. 조금 좁혀 보세요.' : '모두 알맞아 보여요. 바람을 불어 볼까요?'); }
  function edit() { st.mode = 'edit'; st.t = 0; st.told = false; $('go').textContent = '바람 불기'; $('go').disabled = false; lock(false); AX.end(false); }
  $('go').onclick = function () { if (st.mode === 'edit') { st.mode = 'test'; st.t = 0; $('go').disabled = true; lock(true); AX.say('바람이 붑니다. 버틸 수 있을까요?'); } else { edit(); tell(); } };
  [0, 1, 2, 3].forEach(function (i) { $('w' + i).oninput = function () { st.w[i] = +this.value; tell(); }; });
  var grab = -1; $('sv').addEventListener('pointerdown', function (e) { var g = e.target.closest('[data-i]'); if (!g || st.mode !== 'edit') return; grab = +g.dataset.i; try { $('sv').setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  $('sv').addEventListener('pointermove', function (e) { if (grab < 0) return; var r = $('w' + grab); r.value = Math.abs(AX.pt(e).x - 600) - 14; r.oninput(); }); ['pointerup', 'pointercancel'].forEach(function (n) { $('sv').addEventListener(n, function () { grab = -1; }); });
  function reset() { st = { w: [44, 40, 36, 32], mode: 'edit', t: 0, wd: 0, told: false }; edit(); st.w.forEach(function (v, i) { $('w' + i).value = v; }); AX.say('처음엔 굵기가 거의 같은 기둥이에요. 막대나 탑의 동그라미를 움직여 폭을 바꿔 보세요.'); }
  AX.again(reset); reset(); AX.loop(draw);
})();
