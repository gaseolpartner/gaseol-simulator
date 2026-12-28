/* 금문교 케이블. 당기는 힘 = wL²/8f(포물선 케이블). 탑 높이 152m·간격 1,280m은 출처가 있고 재료량 비교는 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, XL = 412, XR = 788, RD = 440, L = 1280, REAL = 152, K = 1.32, st;
  function T(f, q) { return (1 + q) * L * L / 8 / f * Math.sqrt(1 + 16 * f * f / L / L); }
  var T0 = T(REAL, .3);
  $('sv').innerHTML = AX.sky('#A9C9DA', '#F6E9D8') + '<path d="M-400 430L-260 350 -130 396 20 330 190 410 340 440H-400Z" fill="#8FA58C"/><path d="M1600 420L1440 330 1290 390 1130 320 960 400 840 440H1600Z" fill="#8FA58C"/><path d="M-400 474H1600V602H-400Z" fill="#5E93A6"/><path d="M-300 520h70M-60 552h90M180 512h60M520 540h80M650 575h70M900 520h80M1100 556h70M1340 516h90" stroke="#9CC4CF" stroke-width="4"/><g id="b"></g><path d="M-400 400L-150 410 -96 440 -80 520 -60 602H-400Z" fill="#7C8F6D"/><path d="M1600 400L1350 410 1296 440 1280 520 1260 602H1600Z" fill="#7C8F6D"/><g id="c"></g><g id="n"></g>';
  function draw(dt, t) {
    st.f += (st.to - st.f) * (1 - Math.exp(-dt * 7)); st.q += (st.qt - st.q) * (1 - Math.exp(-dt * 7));
    var top = RD - st.f * K, ten = T(st.f, st.q) / T0, th = AX.clamp(5 * Math.sqrt(ten), 3, 14), s = '', x, y, i, col = ten > 1.6 ? '#C62F35' : '#C4492F', sag = 1.4 * st.q * 6;
    function cab(x) { if (x < XL) return top + (RD - 6 - top) * (XL - x) / 500; if (x > XR) return top + (RD - 6 - top) * (x - XR) / 500; var u = (x - 600) / 188; return RD - 9 - (RD - 9 - top) * u * u; }
    function road(x) { var u = AX.clamp((x - 600) / 188, -1, 1); return RD + sag * (1 - u * u) * .5; }
    var bg = '', p = 'M'; for (x = -88; x <= 1288; x += 8) { p += (x > -88 ? 'L' : '') + x + ' ' + cab(x).toFixed(1); if ((x + 88) % 24 === 0 && x > -60 && x < 1260) bg += '<path d="M' + x + ' ' + cab(x).toFixed(1) + 'V' + road(x).toFixed(1) + '"/>'; }
    var rd = 'M-120 ' + RD; for (x = XL; x <= XR; x += 20) rd += 'L' + x + ' ' + road(x).toFixed(1); rd += 'L' + XR + ' ' + RD + 'L1320 ' + RD;
    s = [XL, XR].map(function (X) { var w = 9, z = '<path d="M' + (X - 30) + ' 540V486H' + (X + 30) + 'V540Z" fill="#B8B2A2" stroke="#5E5A4E" stroke-width="2"/><path d="M' + (X - w) + ' 488V' + top.toFixed(1) + 'H' + (X + w) + 'V488Z" fill="#C4492F" stroke="#7E2A19" stroke-width="2"/>'; for (y = RD - 40; y > top + 14; y -= 44) z += '<path d="M' + (X - w) + ' ' + y + 'H' + (X + w) + '" stroke="#7E2A19" stroke-width="3"/>'; return z; }).join('');
    $('b').innerHTML = '<g stroke="#8E3A27" stroke-width="1.6">' + bg + '</g>' + s + '<path d="' + rd + '" fill="none" stroke="#7E2A19" stroke-width="12"/><path d="' + rd + '" fill="none" stroke="#C4492F" stroke-width="8"/><path d="' + p + '" fill="none" stroke="#5E1F12" stroke-width="' + (th + 2).toFixed(1) + '"/><path d="' + p + '" fill="none" stroke="' + col + '" stroke-width="' + th.toFixed(1) + '"/>';
    s = ''; var n = Math.round(2 + st.q * 14); for (i = 0; i < n; i++) { x = AX.still ? -60 + i * 1240 / n : (i * 1300 / n + t * 46) % 1300 - 60; s += '<g transform="translate(' + x.toFixed(1) + ' ' + (road(x) - 6).toFixed(1) + ')"><path d="M-11 0V-7H-6L-3 -13H7L10 -7H12V0Z" fill="' + ['#2F6F8F', '#F2B705', '#fff', '#4B555C'][i % 4] + '" stroke="#1B1B1B" stroke-width="1.4"/><circle cx="-6" r="2.8"/><circle cx="7" r="2.8"/></g>'; } $('c').innerHTML = s;
    var al = 22 + 34 * Math.min(2.2, ten); s = '<g stroke="#1B1B1B" stroke-width="5" fill="#1B1B1B">' + [[XL, -1], [XR, 1]].map(function (a) { var X = a[0] + a[1] * 26, Y = cab(X) - 22; return '<path d="M' + X + ' ' + Y.toFixed(1) + 'h' + (a[1] * al).toFixed(1) + '"/><path d="M' + (X + a[1] * (al + 13)).toFixed(1) + ' ' + Y.toFixed(1) + 'l' + -a[1] * 14 + ' -8v16Z" stroke="none"/>'; }).join('') + '</g><g font-size="18" font-weight="700" fill="#1B1B1B" text-anchor="middle"><path d="M600 ' + top.toFixed(1) + 'V' + (RD - 14) + 'M592 ' + top.toFixed(1) + 'h16" stroke="#1B1B1B" stroke-width="2" stroke-dasharray="5 5"/><rect x="556" y="' + (top - 30).toFixed(1) + '" width="88" height="25" rx="6" fill="#fff" stroke="#1B1B1B" stroke-width="1.4"/><text x="600" y="' + (top - 11).toFixed(1) + '">' + Math.round(st.f) + 'm</text></g>'; $('n').innerHTML = s;
    var mat = Math.pow(st.f / REAL, 1.5) * 100; AX.bar('t', ten * 100 / 3, Math.round(ten * 100) + '%', ten > 1.35); AX.bar('m', mat / 3, Math.round(mat) + '%', mat > 135);
    if (Math.abs(st.to - st.f) > 1 || Math.abs(st.qt - st.q) > .01) return;
    if (ten > 1.35) AX.say(st.f < 130 ? '탑이 낮으면 케이블이 팽팽해져 당기는 힘이 커집니다. 케이블이 훨씬 굵어야 해요.' : '무게가 늘어난 만큼 케이블이 더 세게 당겨집니다.', 'bad');
    else if (mat > 135) AX.say('케이블은 편해졌지만 탑이 너무 높습니다. 탑을 세우는 재료와 품이 크게 늘어요.', 'bad');
    else { AX.say('케이블 굵기와 탑 높이가 균형을 이뤘습니다. 실제 탑은 길 위로 약 152m입니다.', 'good'); AX.end(true); }
  }
  $('f').oninput = function () { st.to = +this.value; $('fo').textContent = st.to + 'm'; }; $('q').oninput = function () { st.qt = this.value / 100; $('qo').textContent = +this.value < 25 ? '적음' : +this.value < 65 ? '보통' : '많음'; };
  function reset() { st = { f: 50, to: 50, q: .3, qt: .3 }; $('f').value = 50; $('q').value = 30; $('fo').textContent = '50m'; $('qo').textContent = '보통'; AX.end(false); AX.say('탑 높이를 바꾸면 케이블이 당기는 힘이 어떻게 달라질까요?'); }
  AX.again(reset); reset(); AX.loop(draw);
})();
