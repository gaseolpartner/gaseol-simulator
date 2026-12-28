/* 부르즈 칼리파. 폭이 같은 층은 같은 바람 세기에서 함께 흔들린다. 828m·Y자·나선 계단은 출처가 있고 수치 계산은 교육용 가정이다. */
(function () {
  'use strict';
  var $ = AX.$, G = 540, LV = 12, LH = 33, CX = 590, st, W = { a: [], b: [], c: [] };
  (function () { for (var i = 0; i < LV; i++) { W.a.push([3, 3, 3]); var k = Math.floor(i / 4), t = 3 - k * 1.25; W.b.push([t, t, t]); W.c.push([3 - Math.floor((i + 2) / 4) * .95, 3 - Math.floor((i + 1) / 4) * .95, 3 - Math.floor(i / 4) * .95]); } })();
  function wid(l) { return 1.4 + l[0] + l[1] + l[2] * .55; } // 바람이 느끼는 폭
  function sway(sh, v) { var s = 0; W[sh].forEach(function (l, i) { var x = v / wid(l) / 3.7 - 1; s += Math.exp(-x * x / .012) * (.4 + i / LV); }); return s / (LV * .4 + (LV - 1) / 2) * 100; }
  function city() { var r = AX.rnd(17), s = ''; for (var x = -390; x < 1590; x += 46) { var h = 30 + r() * 90; if (x > 400 && x < 760) h *= .4; s += '<rect x="' + x + '" y="' + (G - h).toFixed(0) + '" width="' + (28 + r() * 14).toFixed(0) + '" height="' + h.toFixed(0) + '"/>'; } return s; }
  $('sv').innerHTML = AX.sky('#93BFD8', '#F7E7CC') + '<g fill="#C9C2B2">' + city() + '</g><path d="M-400 ' + G + 'H1600V602H-400Z" fill="#D8C49A"/><g id="vx" fill="none" stroke-width="3" stroke-linecap="round"></g><g id="tw"></g><g id="wd" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"></g><g id="gr"></g><g id="pl"></g>';
  function tower(sw) {
    var s = '', i; for (i = 0; i < LV; i++) { var l = W[st.s][i], y = G - (i + 1) * LH, dx = sw * Math.pow((i + .5) / LV, 1.6), x = CX + dx, L = l[0] * 17, R = l[1] * 17, c = 15, F = l[2] * 5 + 9;
      s += '<rect x="' + (x - c - L).toFixed(1) + '" y="' + y + '" width="' + (L + 1).toFixed(1) + '" height="' + (LH + 1) + '" fill="#8FA9B8"/><rect x="' + (x + c - 1).toFixed(1) + '" y="' + y + '" width="' + (R + 1).toFixed(1) + '" height="' + (LH + 1) + '" fill="#7893A4"/><rect x="' + (x - c).toFixed(1) + '" y="' + y + '" width="' + 2 * c + '" height="' + (LH + 1) + '" fill="#A9C0CC"/><rect x="' + (x - F / 1.0).toFixed(1) + '" y="' + y + '" width="' + (2 * F).toFixed(1) + '" height="' + (LH + 1) + '" fill="#C3D5DE"/>';
      for (var k = 1; k < 4; k++) s += '<path d="M' + (x - c - L + 2).toFixed(1) + ' ' + (y + k * 8.2).toFixed(1) + 'H' + (x + c + R - 2).toFixed(1) + '" stroke="#4F6878" stroke-width="1" opacity=".6"/>'; s += '<path d="M' + (x - c - L).toFixed(1) + ' ' + y + 'H' + (x + c + R).toFixed(1) + '" stroke="#3B5261" stroke-width="2"/>'; }
    var tx = CX + sw; s += '<path d="M' + (tx - 9) + ' ' + (G - LV * LH) + 'L' + tx + ' ' + (G - LV * LH - (st.s === 'c' ? 92 : 40)) + 'L' + (tx + 9) + ' ' + (G - LV * LH) + 'Z" fill="#8FA9B8" stroke="#3B5261" stroke-width="2"/>'; return s;
  }
  function draw(dt, t) {
    st.w += (st.v - st.w) * (1 - Math.exp(-dt * 5)); var a = sway(st.s, st.w), s = '', i, j; st.a += (a - st.a) * (1 - Math.exp(-dt * 2.4)); st.pk = Math.max(st.pk, st.a);
    var sw = AX.still ? 0 : Math.sin(t * 3.2) * (st.a * .42 + 1); $('tw').innerHTML = tower(sw);
    if (!AX.still) for (i = 0; i < LV; i++) { var l = W[st.s][i], w = wid(l), hit = Math.exp(-Math.pow(st.w / w / 3.7 - 1, 2) / .012), sp = 30 + w * 7, sh = (t * st.w * 1.6 * (6 / w) * .55 + 0) % (2 * sp), y = G - (i + .5) * LH; for (j = 0; j < 4; j++) { var x = CX + 24 + l[1] * 17 + sh + j * sp * 2 - 2 * sp + (st.s === 'a' ? 0 : i * 23 % 60), o = AX.clamp(1 - (x - CX - 60) / 330, 0, 1) * (x > CX + 26 + l[1] * 17 ? 1 : 0); if (o > .03) s += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'm9 0a9 9 0 1 0 -9 9a6 6 0 0 0 5 -8a3 3 0 0 0 -4 -1" stroke="' + (hit > .5 ? '#D8432F' : '#fff') + '" opacity="' + (o * .9).toFixed(2) + '"/>'; } } $('vx').innerHTML = s;
    s = ''; if (!AX.still) for (i = 0; i < 9; i++) { var q = (i * 173 + t * (60 + st.w * 9)) % 620 - 60, gx = 330 - 380 + q; if (gx < 440) s += '<path d="M' + gx.toFixed(0) + ' ' + (170 + i * 41) + 'h' + (20 + st.w).toFixed(0) + '" opacity=".75"/>'; } $('wd').innerHTML = s;
    s = '<rect x="700" y="22" width="180" height="138" rx="8" fill="#fff" stroke="#1B1B1B" stroke-width="1.6"/><text x="712" y="45" font-size="17" font-weight="700" fill="#1B1B1B">바람 세기별 흔들림</text><path d="M712 142H868" stroke="#1B1B1B" stroke-width="1.6"/><path d="M712 ' + (142 - 30 * .84) + 'H868" stroke="#F2B705" stroke-width="2.6"/>';
    ['a', 'b', 'c'].forEach(function (k) { if (!st.seen[k]) return; var p = 'M'; for (i = 0; i <= 52; i++) p += (i ? 'L' : '') + (712 + i * 3) + ' ' + (142 - sway(k, 5 + i * 50 / 52) * .84).toFixed(1); s += '<path d="' + p + '" fill="none" stroke="' + (k === st.s ? '#C62F35' : '#BDB8AC') + '" stroke-width="' + (k === st.s ? 3 : 2) + '"/>'; });
    var vx = 712 + (st.w - 5) / 50 * 156; s += '<path d="M' + vx.toFixed(1) + ' 56V142" stroke="#1B1B1B" stroke-width="1.6" stroke-dasharray="4 4"/><circle cx="' + vx.toFixed(1) + '" cy="' + (142 - a * .84).toFixed(1) + '" r="5" fill="#1B1B1B"/>'; $('gr').innerHTML = s;
    var b = W[st.s][Math.round(st.lv)]; st.lv = (st.lv + dt * 1.6) % (LV - 1); s = '<g transform="translate(392 92)"><circle r="68" fill="#fff" stroke="#1B1B1B" stroke-width="1.6"/>'; [[0, 210], [1, 330], [2, 90]].forEach(function (m) { s += '<rect x="0" y="-8.5" width="' + (13 + b[m[0]] * 13).toFixed(1) + '" height="17" rx="4" fill="#8FA9B8" stroke="#3B5261" stroke-width="2" transform="rotate(' + m[1] + ')"/>'; }); s += '<circle r="13" fill="#C3D5DE" stroke="#3B5261" stroke-width="2"/><text y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1B1B1B">위에서 자른 모습</text></g>'; $('pl').innerHTML = s;
    AX.bar('p', st.a, Math.round(st.a) + '%', st.a > 30);
    var m = Math.max.apply(null, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map(function (z) { return sway(st.s, 5 + z); }));
    if (st.a > 30) AX.say(st.s === 'a' ? '이 바람에서 모든 층의 소용돌이가 같은 박자로 생깁니다. 건물이 크게 흔들려요.' : '폭이 같은 층끼리는 아직 박자가 맞아요. 이 바람에서 흔들림이 남아 있습니다.', 'bad');
    else if (st.s === 'c' && st.hi && st.lo) { if ($('end').hidden) AX.end(true); AX.say('어느 바람에서도 크게 흔들리지 않습니다. 층마다 폭이 달라 소용돌이의 박자가 어긋나요.', 'good'); }
    else AX.say(st.s === 'c' ? '바람을 약하게도 세게도 바꿔 보세요. 흔들림이 커지는 곳이 있나요?' : st.seen.a && st.found ? '다른 모양으로 바꿔서 같은 바람을 불어 보세요.' : '바람 세기를 천천히 바꿔 보세요. 유난히 크게 흔들리는 바람이 있습니다.');
    if (st.a > 30) st.found = true; if (st.s === 'c') { if (st.w > 42) st.hi = true; if (st.w < 28) st.lo = true; }
  }
  $('v').oninput = function () { st.v = +this.value; $('vo').textContent = '초속 ' + st.v + 'm'; };
  function shape(k) { st.s = k; st.seen[k] = true; st.hi = st.lo = false; AX.end(false); AX.press('[data-s]', function (b) { return b.dataset.s === k; }); }
  AX.all('[data-s]').forEach(function (b) { b.onclick = function () { shape(b.dataset.s); }; });
  function reset() { st = { s: 'a', v: 12, w: 12, a: 0, pk: 0, seen: {}, lv: 0, found: false }; shape('a'); $('v').value = 12; $('vo').textContent = '초속 12m'; }
  AX.again(reset); reset(); AX.loop(draw);
})();
