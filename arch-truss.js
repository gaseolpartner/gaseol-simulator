/* 트러스. 핀으로 이은 막대 구조를 강성법으로 풀어 막대마다 당김·누름을 구한다. 크기와 한계는 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, X = [340, 470, 600, 730, 860], BY = 392, st, LIM = 2.6;
  function model() {
    var h = st.h, n = X.map(function (x) { return [x, BY]; }).concat([[470, BY - h], [600, BY - h], [730, BY - h]]), m = [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [1, 5], [2, 6], [3, 7]];
    if (st.d !== 'no') m.push([0, 5], [4, 7]); if (st.d === 'all') m.push([5, 2], [7, 2]); return { n: n, m: m };
  }
  function solve(M, tx, P) {
    var N = 16, K = [], f = [], i, j, u, eps = 1e-5; for (i = 0; i < N; i++) { K.push(new Array(N).fill(0)); f.push(0); K[i][i] = eps; }
    M.m.forEach(function (e) { var a = M.n[e[0]], b = M.n[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), c = dx / L, s = dy / L, k = 130 / L, d = [e[0] * 2, e[0] * 2 + 1, e[1] * 2, e[1] * 2 + 1], g = [-c, -s, c, s]; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) K[d[i]][d[j]] += k * g[i] * g[j]; });
    for (i = 0; i < 4; i++) if (tx >= X[i] && tx <= X[i + 1]) { var r = (tx - X[i]) / 130; f[i * 2 + 1] += P * (1 - r); f[i * 2 + 3] += P * r; }
    [0, 1, 9].forEach(function (q) { K[q][q] += 1e6; });
    for (i = 0; i < N; i++) { var p = i; for (j = i + 1; j < N; j++) if (Math.abs(K[j][i]) > Math.abs(K[p][i])) p = j; var t = K[i]; K[i] = K[p]; K[p] = t; t = f[i]; f[i] = f[p]; f[p] = t; for (j = i + 1; j < N; j++) { var q = K[j][i] / K[i][i]; if (q) { for (var z = i; z < N; z++) K[j][z] -= q * K[i][z]; f[j] -= q * f[i]; } } }
    u = new Array(N); for (i = N - 1; i >= 0; i--) { var v = f[i]; for (j = i + 1; j < N; j++) v -= K[i][j] * u[j]; u[i] = v / K[i][i]; }
    return u;
  }
  $('sv').innerHTML = AX.sky('#B5D6E3', '#F6EEDC') + '<path d="M-400 420Q-160 260 60 350T560 330T1060 340T1600 280V500H-400Z" fill="#C4D0B2"/><path d="M-400 520H1600V602H-400Z" fill="#6FA3B6"/><path d="M-300 556h70M20 570h80M420 552h70M620 578h70M940 556h80M1240 570h70" stroke="#A9CEDA" stroke-width="4"/><path d="M-400 404H336V430L322 470 312 602H-400Z" fill="#A3916F" stroke="#5E5238" stroke-width="2"/><path d="M1600 404H864V430L878 470 888 602H1600Z" fill="#A3916F" stroke="#5E5238" stroke-width="2"/><path d="M-400 396H336V408H-400ZM864 396H1600V408H864Z" fill="#6A6F70"/><path d="M326 404h28l-14 -12ZM846 404h28l-14 -12Z" fill="#1B1B1B"/><g id="b"></g><g id="t"></g><g id="k" font-size="18" font-weight="700" fill="#1B1B1B"><path d="M344 50h34" stroke="#2F6FB0" stroke-width="9"/><text x="388" y="56">당겨지는 막대</text><path d="M530 50h34" stroke="#C62F35" stroke-width="9"/><text x="574" y="56">눌리는 막대</text></g>';
  function truck(x, y, a) { var k = .8 + st.p * .1; return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + a.toFixed(1) + ') scale(' + k + ')"><path d="M-46 -12H10V-44H-46Z" fill="#8E9AA3" stroke="#1B1B1B" stroke-width="2.4"/><path d="M12 -12V-38H26L38 -25V-12Z" fill="#F2B705" stroke="#1B1B1B" stroke-width="2.4"/><path d="M18 -33h7l7 8h-14z" fill="#CFE3EA"/><circle cx="-32" cy="-8" r="8" fill="#1B1B1B"/><circle cx="24" cy="-8" r="8" fill="#1B1B1B"/><circle cx="-32" cy="-8" r="3" fill="#ddd"/><circle cx="24" cy="-8" r="3" fill="#ddd"/><text x="-18" y="-22" text-anchor="middle" font-size="17" font-weight="800" fill="#1B1B1B">' + st.p + '톤</text></g>'; }
  function draw(dt) {
    st.h += (st.hT - st.h) * (1 - Math.exp(-dt * 8)); var M = model(), bad = st.d !== 'all', s = '', on, mx = 0, i;
    if (st.mode === 'go' && !st.f) { st.x += dt * 105; if (st.x > 1010) { st.mode = 'set'; $('go').disabled = false; st.x = 200; if (st.top > 1) return; AX.say('건넜습니다. 사선재가 칸을 삼각형으로 나누니 모양이 변하지 않습니다.', 'good'); AX.end(true); } }
    on = st.x >= X[0] && st.x <= X[4]; var u = on ? solve(M, st.x, st.p / 4) : new Array(16).fill(0), N = M.m.map(function (e) { var a = M.n[e[0]], b = M.n[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return 130 / L * ((u[e[1] * 2] - u[e[0] * 2]) * dx + (u[e[1] * 2 + 1] - u[e[0] * 2 + 1]) * dy) / L; }), big = Math.max.apply(null, u.map(Math.abs)), sc = 5;
    if (on && big > 200 && !st.f) { st.f = 'shape'; st.k = 0; AX.say(st.d === 'no' ? '네모 칸은 이음이 돌면서 그대로 찌그러집니다. 사선재가 없어서예요.' : '가운데 두 칸은 아직 네모라 찌그러졌습니다. 모든 칸에 사선재가 필요해요.', 'bad'); }
    if (!st.f) { mx = Math.max.apply(null, N.map(Math.abs)) / LIM; st.top = Math.max(st.top, big > 200 ? 0 : mx); if (on && mx > 1) { st.f = 'break'; st.k = 0; st.bi = N.map(Math.abs).indexOf(Math.max.apply(null, N.map(Math.abs))); AX.say('막대 하나가 한계를 넘어 끊어졌습니다. 트러스를 더 높게 하면 막대가 받는 힘이 줄어듭니다.', 'bad'); } }
    if (st.f) { st.k = Math.min(1, st.k + dt * .8); sc = st.f === 'shape' ? 120 * AX.ease(st.k) / big : 5; if (st.k >= 1) $('go').disabled = false; }
    var D = M.n.map(function (n, i) { var y = n[1] + u[i * 2 + 1] * sc; if (st.f === 'break') y += (1 - Math.abs(n[0] - 600) / 260) * 110 * AX.ease(st.k); return [n[0] + u[i * 2] * sc, y]; });
    M.m.forEach(function (e, i) { var a = D[e[0]], b = D[e[1]], v = N[i] / LIM, c = bad && on || Math.abs(v) < .03 ? '#8E9AA3' : v > 0 ? '#2F6FB0' : '#C62F35', w = 6 + (bad ? 0 : Math.min(1, Math.abs(v)) * 9), p = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); if (st.f === 'break' && i === st.bi) p = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + (a[0] + (b[0] - a[0]) * .42).toFixed(1) + ' ' + (a[1] + (b[1] - a[1]) * .42 + 14).toFixed(1) + 'M' + (a[0] + (b[0] - a[0]) * .58).toFixed(1) + ' ' + (a[1] + (b[1] - a[1]) * .58 + 14).toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); s += '<path d="' + p + '" stroke="#1B1B1B" stroke-width="' + (w + 3).toFixed(1) + '"/><path d="' + p + '" stroke="' + c + '" stroke-width="' + w.toFixed(1) + '"/>'; });
    D.forEach(function (p) { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="7.5" fill="#fff" stroke="#1B1B1B" stroke-width="3"/>'; }); $('b').innerHTML = '<g fill="none" stroke-linecap="round">' + s + '</g>';
    var ty = 396, an = 0; if (on) for (i = 0; i < 4; i++) if (st.x >= X[i] && st.x <= X[i + 1]) { var r = (st.x - X[i]) / 130; ty = D[i][1] + (D[i + 1][1] - D[i][1]) * r - 5; an = Math.atan2(D[i + 1][1] - D[i][1], 130) * 57.3; } $('t').innerHTML = truck(st.x, ty + 1, an);
    AX.bar('p', st.f === 'shape' ? 100 : st.top * 72, st.f === 'shape' ? '찌그러짐' : st.f ? '끊어짐' : Math.round(st.top * 100) + '%', !!st.f || st.top > 1);
  }
  function set() { st.mode = 'set'; st.f = ''; st.x = 200; st.top = 0; st.k = 0; $('go').disabled = false; AX.end(false); AX.press('[data-d]', function (b) { return b.dataset.d === st.d; }); $('ho').textContent = st.hT < 80 ? '낮게' : st.hT < 130 ? '보통' : '높게'; $('po').textContent = st.p + '톤'; }
  AX.all('[data-d]').forEach(function (b) { b.onclick = function () { st.d = b.dataset.d; set(); AX.say({ no: '사선재가 없는 네모 칸 다리입니다.', half: '양 끝 칸에만 사선재를 넣었습니다.', all: '모든 칸이 삼각형으로 나뉘었습니다. 트럭을 보내 보세요.' }[st.d]); }; });
  $('h').oninput = function () { st.hT = +this.value; set(); }; $('p').oninput = function () { st.p = +this.value; set(); };
  $('go').onclick = function () { var d = st.d; set(); st.mode = 'go'; $('go').disabled = true; AX.say('트럭이 지나갑니다. 막대의 색과 굵기를 보세요.'); };
  function reset() { st = { d: 'no', h: 60, hT: 60, p: 4 }; $('h').value = 60; $('p').value = 4; set(); AX.say('막대를 핀으로 이은 다리입니다. 먼저 이대로 트럭을 보내 보세요.'); }
  AX.again(reset); reset(); AX.loop(draw);
})();
