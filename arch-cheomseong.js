/* 첨성대. 12단까지 흙, 13~15단 창은 출처가 있는 값, 버티는 정도와 무너지는 모습은 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, CX = 600, B = 514, LH = 13.6, N = 27, st, C = ['#CFC6B4', '#C2B8A4', '#DAD2C2', '#B7AC97'];
  function rad(i) { var t = i / N; return 62 + 46 * Math.pow(1 - t, 1.5) + (t > .82 ? (t - .82) * 14 : 0); }
  function hill(x, w, h, c) { return '<path d="M' + (x - w) + ' 540Q' + (x - w * .5) + ' ' + (540 - h) + ' ' + x + ' ' + (540 - h) + 'T' + (x + w) + ' 540Z" fill="' + c + '"/>'; }
  $('sv').innerHTML = '<defs>' + AX.grad('sk', '#2B3A5E', '#C9A9A0') + '</defs><rect x="-400" width="2000" height="602" fill="url(#sk)"/><g id="sta" fill="#fff"></g><path d="M-400 440Q-160 330 90 410T560 380T1040 400T1600 350V560H-400Z" fill="#5E6B70"/>' + hill(-130, 170, 110, '#7F9468') + hill(130, 120, 74, '#8BA072') + hill(1080, 180, 120, '#7F9468') + hill(1360, 140, 84, '#8BA072') + '<path d="M-400 540H1600V602H-400Z" fill="#94A671"/><g id="g"><g id="bk"></g><g id="soil"></g><g id="rg"></g></g><g id="lbl"></g>';
  (function () { var r = AX.rnd(77), s = ''; for (var i = 0; i < 70; i++) s += '<circle cx="' + (-340 + r() * 1880).toFixed(0) + '" cy="' + (r() * 300).toFixed(0) + '" r="' + (1 + r() * 1.8).toFixed(1) + '" opacity="' + (.4 + r() * .6).toFixed(2) + '"/>'; $('sta').innerHTML = s; })();
  function off(i, t) { // i 단이 옆으로 밀린 거리
    if (st.mode !== 'shake') return st.slip[i] || 0; var hi = Math.max(0, i - st.f) / N, weak = AX.clamp(1 - st.f / 11, 0, 1); return Math.sin(t * 17 - i * .22) * (2 + 26 * hi * weak) * Math.min(1, st.t * 1.4) * AX.clamp(3.2 - st.t, 0, 1);
  }
  function draw(dt, t) {
    var i, s = '', k, sh = 0;
    if (st.mode === 'shake') { st.t += dt; sh = Math.sin(t * 17) * 4 * AX.clamp(3.2 - st.t, 0, 1); if (st.t > 1.9 && st.f < 9) { st.mode = 'fall'; st.t = 0; st.v = []; for (i = 0; i <= N; i++) st.v.push(i > st.f + 4 ? { x: 0, y: 0, r: 0, vx: (i - 12) * 7 + (i % 3 - 1) * 26, vy: -20, vr: (i % 2 ? 1 : -1) * (40 + i * 4) } : null); } else if (st.t > 3.4) done(); }
    if (st.mode === 'fall') { st.t += dt; st.v.forEach(function (v, j) { if (!v) return; v.vy += 700 * dt; v.x += v.vx * dt; v.y += v.vy * dt; v.r += v.vr * dt; var fl = 526 - (B - j * LH); if (v.y > fl) { v.y = fl; v.vx *= .8; v.vr = 0; } }); if (st.t > 1.7 && $('go').disabled) { $('go').disabled = false; $('go').textContent = '처음 상태로'; AX.say('위쪽 돌이 밀려 무너졌어요. 속이 비어 아래가 가벼웠습니다. 흙을 더 채워 보세요.', 'bad'); } }
    var bk = '', gone = st.mode === 'fall';
    for (i = 0; i < N; i++) { if (gone && st.v[i]) continue; var y = B - (i + 1) * LH, r0 = rad(i) - 14, o = off(i, t); bk += '<rect x="' + (CX - r0 + o).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (2 * r0).toFixed(1) + '" height="' + (LH + .6) + '" fill="' + (i % 2 ? '#6F675A' : '#776F61') + '"/>'; }
    if (!gone || !st.v[14]) bk += '<rect x="' + (CX - 19 + off(13, t)).toFixed(1) + '" y="' + (B - 15 * LH).toFixed(1) + '" width="38" height="' + (3 * LH) + '" fill="#D9C3B4" stroke="#3E382E" stroke-width="2.4"/>';
    $('bk').innerHTML = bk;
    if (st.f) { var L = [], R = [], top = B - st.fv * LH; for (i = 0; i <= Math.ceil(st.fv); i++) { var yy = Math.max(top, B - i * LH), q = rad(Math.min(i, N - 1)) - 15, oo = off(Math.min(i, N - 1), t); L.push((CX - q + oo).toFixed(1) + ' ' + yy.toFixed(1)); R.unshift((CX + q + oo).toFixed(1) + ' ' + yy.toFixed(1)); } s = '<path d="M' + L.concat(R).join('L') + 'Z" fill="#A9793F" stroke="#6E4B22" stroke-width="2"/>'; var rr = AX.rnd(4); for (i = 0; i < st.fv * 3; i++) s += '<circle cx="' + (CX - 50 + rr() * 100).toFixed(0) + '" cy="' + (B - rr() * st.fv * LH + 3).toFixed(0) + '" r="' + (1.6 + rr() * 2).toFixed(1) + '" fill="#7E5626"/>'; }
    $('soil').innerHTML = s; st.fv += (st.f - st.fv) * (1 - Math.exp(-dt * 9));
    s = '<path d="M478 540V527H722V540ZM492 527V514H708V527Z" fill="#B7AC97" stroke="#5E5545" stroke-width="2"/>';
    for (i = 0; i < N; i++) for (k = -1; k <= 1; k += 2) { var ro = rad(i), w = 20, x = CX + k * (ro - w / 2), y1 = B - (i + .5) * LH, v = gone && st.v[i], ox = v ? v.x * (k > 0 ? 1 : .6) : off(i, t); s += '<rect x="' + -w / 2 + '" y="' + -LH / 2 + '" width="' + w + '" height="' + (LH - .6) + '" rx="1.6" fill="' + C[(i * 7 + (k > 0 ? 2 : 0)) % 4] + '" stroke="#5E5545" stroke-width="1.4" transform="translate(' + (x + ox).toFixed(1) + ' ' + (y1 + (v ? v.y : 0)).toFixed(1) + ') rotate(' + (v ? v.r * k : 0).toFixed(1) + ')"/>'; }
    v = gone && st.v[N]; s += '<g transform="translate(' + (CX + (v ? v.x : off(N - 1, t))).toFixed(1) + ' ' + (B - N * LH + (v ? v.y : 0)).toFixed(1) + ') rotate(' + (v ? v.r * .4 : 0).toFixed(1) + ')" fill="#DAD2C2" stroke="#5E5545" stroke-width="2"><path d="M-74 -13H74V0H-74ZM-74 -27H74V-14H-74Z"/><path d="M-60 -25h13v10h-13zM47 -25h13v10h-13z" fill="#B7AC97"/></g>';
    $('rg').innerHTML = s; $('g').setAttribute('transform', 'translate(' + sh.toFixed(1) + ' 0)');
    var wy = B - 13.5 * LH, fy = B - Math.max(.6, st.fv) * LH; $('lbl').innerHTML = gone ? '' : '<g font-size="19" font-weight="700" fill="#fff"><path d="M' + (CX + 26) + ' ' + wy.toFixed(1) + 'H738" stroke="#fff" stroke-width="2"/><text x="746" y="' + (wy + 6).toFixed(1) + '">드나드는 창</text><path d="M' + (CX - 30) + ' ' + fy.toFixed(1) + 'H462" stroke="#F2B705" stroke-width="2.6"/><text x="454" y="' + (fy + 6).toFixed(1) + '" text-anchor="end">흙 ' + st.f + '단</text></g>';
  }
  function done() { st.t = 0; $('go').disabled = false; $('f').disabled = false; if (st.f > 12) { st.mode = 'set'; AX.say('버티기는 했지만 흙이 창을 막아 사람이 들어갈 수 없어요. 조금 덜어 보세요.', 'bad'); } else { st.mode = 'won'; $('go').textContent = '흙 바꿔 보기'; AX.say('버텼습니다. ' + (st.f === 12 ? '실제 첨성대도 딱 12단까지 흙이 차 있어요.' : '실제 첨성대에는 창 바로 아래인 12단까지 차 있어요.'), 'good'); AX.end(true); } }
  function edit() { st.mode = 'set'; st.slip = []; $('go').textContent = '땅 흔들기'; $('f').disabled = false; }
  $('f').oninput = function () { if (st.mode !== 'set') edit(); st.f = +this.value; $('fo').textContent = st.f + '단'; AX.say(st.f > 12 ? '흙이 창까지 올라왔어요. 사람이 드나들 수 있을까요?' : st.f < 9 ? '흙이 아래를 무겁게 잡아 줍니다. 이만큼이면 될까요?' : '창 바로 아래까지 찼어요. 이제 흔들어 볼까요?'); };
  $('go').onclick = function () { if (st.mode === 'set') { st.mode = 'shake'; st.t = 0; $('go').disabled = true; $('f').disabled = true; AX.say('땅을 흔듭니다.'); } else { edit(); AX.end(false); AX.say('흙의 높이를 바꿔 보세요.'); } };
  function reset() { st = { f: 0, fv: 0, mode: 'set', t: 0, slip: [], v: [] }; edit(); $('f').value = 0; $('fo').textContent = '0단'; $('go').disabled = false; AX.end(false); AX.say('속이 빈 첨성대입니다. 먼저 그대로 땅을 흔들어 보세요.'); }
  AX.again(reset); reset(); AX.loop(draw);
})();
