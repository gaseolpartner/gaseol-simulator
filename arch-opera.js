/* 오페라하우스. 모든 지붕의 등선은 반지름이 같은 원에서 나온다. 조각 크기는 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, BX = 452, BY = 186, R = 150, GY = 520, st;
  var SLOT = [{ x: 352, th: 46, m: 1 }, { x: 418, th: 62, m: 1 }, { x: 512, th: 80, m: 1 }, { x: 838, th: 54, m: -1 }];
  function piece(a, th) { // 공 테두리의 a 도에서 th 도만큼 잘라 낸 조각: 시작, 끝, 안쪽 점
    var r = Math.PI / 180, q = function (d, k) { return [Math.cos(d * r) * R * k, -Math.sin(d * r) * R * k]; };
    return { s: q(a, 1), e: q(a - th, 1), p: q(a - th * .42, 1 - th / 112) };
  }
  function shape(P, f, fill, extra) {
    var g = function (v) { v = f(v); return v[0].toFixed(1) + ' ' + v[1].toFixed(1); }, s = f(P.s), e = f(P.e), ac = f(P.q), mir = (e[0] - s[0]) * (ac[1] - s[1]) - (e[1] - s[1]) * (ac[0] - s[0]) < 0 ? 1 : 0, m1 = [(P.e[0] + P.p[0]) / 2 + (P.e[0] - 0) * .06, (P.e[1] + P.p[1]) / 2 + P.e[1] * .06], m2 = [(P.s[0] + P.p[0]) / 2 + P.s[0] * .05, (P.s[1] + P.p[1]) / 2 + P.s[1] * .05];
    var k = P.k || 1; return '<path d="M' + g(P.s) + 'A' + R * k + ' ' + R * k + ' 0 0 ' + mir + ' ' + g(P.e) + 'Q' + g(m1) + ' ' + g(P.p) + 'Q' + g(m2) + ' ' + g(P.s) + 'Z" fill="' + fill + '" ' + extra + '/>';
  }
  function withMid(a, th) { var P = piece(a, th); P.q = [Math.cos((a - th / 2) * Math.PI / 180) * R, -Math.sin((a - th / 2) * Math.PI / 180) * R]; return P; }
  function ribs(P, f, c) { var s = ''; for (var i = 1; i < 6; i++) { var t = i / 6, a = Math.atan2(-P.s[1], P.s[0]), th = P.th * Math.PI / 180, q = f([Math.cos(a - th * t) * R, -Math.sin(a - th * t) * R]), p = f(P.p); s += '<path d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + '"/>'; } return '<g stroke="' + c + '" stroke-width="1.5" fill="none">' + s + '</g>'; }
  function seat(slot, a, th) { // 조각을 땅 위 제자리로 옮기는 변환 (시작점과 안쪽 점이 땅에 닿게)
    var P = withMid(a, th), d = Math.atan2(P.p[1] - P.s[1], P.p[0] - P.s[0]), c = Math.cos(-d), s = Math.sin(-d);
    var rot = function (v) { var x = v[0] - P.s[0], y = v[1] - P.s[1]; return [x * c - y * s, x * s + y * c]; }, up = rot(P.e)[1] < 0 ? 1 : -1;
    return function (v) { var q = rot(v); return [slot.x + slot.m * q[0], GY + up * q[1]]; };
  }
  $('sv').innerHTML = '<defs>' + AX.grad('sk', '#8FC3DC', '#F2EEDD') + '<radialGradient id="bl" cx=".36" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#C9D3D3"/></radialGradient></defs><rect x="-400" width="2000" height="602" fill="url(#sk)"/>' +
    '<path d="M-400 470L-300 452H-120L-60 460H140L240 470H1000L1100 455H1300L1600 462V500H-400Z" fill="#9DB6A5"/><path d="M930 470Q1130 300 1330 470" fill="none" stroke="#6B7C82" stroke-width="9"/><path d="M900 470H1360" stroke="#6B7C82" stroke-width="6"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var x = 975 + i * 45; return '<path d="M' + x + ' ' + (470 - 85 * (1 - Math.pow((x - 1130) / 200, 2))) + 'V470" stroke="#6B7C82" stroke-width="3"/>'; }).join('') +
    '<path d="M-400 492H1600V602H-400Z" fill="#4F8FA8"/><path d="M-300 520h60M-120 548h80M60 516h70M1010 526h80M1180 556h60M1360 520h80" stroke="#8FBECD" stroke-width="4"/><path d="M318 520H880L900 566H298Z" fill="#C9A98C" stroke="#6E5540" stroke-width="2"/><path d="M306 548H892" stroke="#A98768" stroke-width="3"/>' +
    '<g id="slots"></g><g id="done"></g><g class="grab" id="ball"><circle cx="' + BX + '" cy="' + BY + '" r="' + R + '" fill="url(#bl)" stroke="#5E6B6D" stroke-width="2"/><g fill="none" stroke="#A9B6B7" stroke-width="1.4"><ellipse cx="' + BX + '" cy="' + BY + '" rx="50" ry="' + R + '"/><ellipse cx="' + BX + '" cy="' + BY + '" rx="104" ry="' + R + '"/><ellipse cx="' + BX + '" cy="' + BY + '" rx="' + R + '" ry="50"/><ellipse cx="' + BX + '" cy="' + BY + '" rx="' + R + '" ry="104"/></g></g><g id="cut" pointer-events="none"></g><g id="fly"></g>' +
    '<g transform="translate(646 60)"><rect width="226" height="176" rx="10" fill="#fff" stroke="#1B1B1B" stroke-width="1.6"/><text x="16" y="30" font-size="22" font-weight="800" fill="#1B1B1B">필요한 거푸집 틀</text><g id="info"></g></g>';
  function angle() { return 176 - $('a').value / 100 * 100 + 0; }
  function draw(dt, t) {
    var a = angle(), th = +$('z').value, P = withMid(a, th); P.th = th;
    var on = function (v) { return [BX + v[0], BY + v[1]]; };
    $('cut').innerHTML = st.i < SLOT.length && !st.f ? shape(P, on, '#F2B705', 'stroke="#1B1B1B" stroke-width="2.6" stroke-linejoin="round" fill-opacity=".92"') + ribs(P, on, '#8A6A00') : '';
    var s = ''; SLOT.forEach(function (o, i) { if (i < st.i) return; var Q = withMid(130, o.th), cur = i === st.i; s += shape(Q, seat(o, 130, o.th), cur ? '#fff' : 'none', 'stroke="#1B1B1B" stroke-width="' + (cur ? 3.4 : 1.6) + '" stroke-dasharray="8 6" fill-opacity="' + (cur && !st.f ? .25 + .2 * Math.sin(t * 4) : .15).toFixed(2) + '" opacity="' + (cur ? 1 : .45) + '"'); }); $('slots').innerHTML = s;
    s = ''; for (var i = 0; i < st.i; i++) { var D = withMid(130, SLOT[i].th); D.th = SLOT[i].th; var g = seat(SLOT[i], 130, SLOT[i].th); s += shape(D, g, '#FBFAF4', 'stroke="#5E6B6D" stroke-width="2.2" stroke-linejoin="round"') + ribs(D, g, '#C9CFCB'); } $('done').innerHTML = s;
    if (st.f) { st.f.t += dt / 1.1; var e = AX.ease(st.f.t), o = SLOT[st.i], F = withMid(st.f.a, o.th), to = seat(o, st.f.a, o.th); F.th = o.th;
      var mix = function (v) { var p = on(v), q = to(v), c0 = on(F.q), c1 = to(F.q), lift = -30 * Math.sin(Math.PI * e); return [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e + lift]; }; F.k = 1;
      $('fly').innerHTML = shape(F, mix, '#F7D35E', 'stroke="#1B1B1B" stroke-width="2.6" stroke-linejoin="round"');
      if (st.f.t >= 1) { st.f = null; $('fly').innerHTML = ''; st.i++; $('go').disabled = false; info(); if (st.i === SLOT.length) { AX.say('지붕 네 개가 완성됐어요! 크기는 달라도 모두 같은 공에서 나왔습니다.', 'good'); AX.end(true); $('go').disabled = true; } else AX.say('딱 맞아요! 휘어진 정도가 같아서 같은 틀을 또 쓸 수 있어요. 다음 지붕도 맞춰 보세요.', 'good'); } }
  }
  function info() {
    var row = function (y, l, n, c) { var s = '<text x="16" y="' + y + '" font-size="19" fill="#444">' + l + '</text>'; for (var i = 0; i < n; i++) s += '<path transform="translate(' + (18 + i * 46) + ' ' + (y + 38) + ')" d="M0 0Q8 -26 34 -28L38 0Z" fill="' + c + '" stroke="#1B1B1B" stroke-width="1.6"/>'; return s; };
    $('info').innerHTML = row(58, '모양이 제각각이면', Math.max(1, st.i), '#D9D4C8') + row(122, '공에서 잘라 내면', 1, '#F2B705');
    $('nv').textContent = st.i + ' / ' + SLOT.length; $('nb').style.width = st.i / SLOT.length * 100 + '%';
  }
  $('go').onclick = function () {
    if (st.f || st.i >= SLOT.length) return; var d = $('z').value - SLOT[st.i].th;
    if (Math.abs(d) > 5) return AX.say(d > 0 ? '조각이 점선보다 커요. 조금 작게 잘라 보세요.' : '조각이 점선보다 작아요. 조금 크게 잘라 보세요.', 'bad');
    st.f = { t: AX.still ? .99 : 0, a: angle() }; $('go').disabled = true; AX.say('조각을 옮겨서 세우는 중입니다.');
  };
  $('z').oninput = function () { if (st.i < SLOT.length && !st.f) { var d = this.value - SLOT[st.i].th; AX.say(Math.abs(d) <= 5 ? '점선과 크기가 맞아 보여요. 잘라서 세워 보세요.' : '점선으로 그린 지붕과 크기를 맞춰 보세요.'); } };
  $('a').oninput = function () { if (st.i < SLOT.length && !st.f) AX.say('어디를 잘라도 휘어진 정도는 똑같아요.'); };
  var drag = false; function mv(e) { var p = AX.pt(e), g = Math.atan2(BY - p.y, p.x - BX) * 180 / Math.PI; if (g < -90) g += 360; $('a').value = AX.clamp(176 - (g + $('z').value / 2), 0, 100); $('a').oninput(); }
  $('ball').addEventListener('pointerdown', function (e) { drag = true; try { $('ball').setPointerCapture(e.pointerId); } catch (x) {} mv(e); e.preventDefault(); });
  $('ball').addEventListener('pointermove', function (e) { if (drag) mv(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { $('ball').addEventListener(n, function () { drag = false; }); });
  function reset() { st = { i: 0, f: null }; $('z').value = 34; $('go').disabled = false; AX.end(false); $('fly').innerHTML = ''; info(); AX.say('굵은 점선 지붕에 맞게 조각 크기를 정하고 잘라 보세요.'); }
  AX.again(reset); reset(); AX.loop(draw);
})();
