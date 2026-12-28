/* 초고층 쇠공. 흔들림은 추가 달린 진동 계산으로 움직이고, 값은 최대 40% 감소에 맞춘 교육용 가정이다. */
(function () {
  'use strict';
  var Z1 = .09, MU = .045, Z2 = .1875, W = 2 * Math.PI / 2.5;   // 빌딩 감쇠, 공 무게 비, 공 감쇠, 화면 속 흔들리는 빠르기
  var WIND = [.22, .6, 1], TOP = 58, BASE = 552, BX = 462;
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ratio(r) { // 바람이 빌딩 박자로 밀 때, 공이 없을 때와 비교한 흔들림
    var a = r * r - 1, b = 2 * Z2 * r, m = a * a + b * b, k = r * r, yr = a / m, yi = -b / m;
    return 2 * Z1 / Math.hypot(-MU * (k * yr - b * yi), 2 * Z1 - MU * (k * yi + b * yr));
  }
  function tune(v) { return Math.sqrt(1 / (.35 + v / 100 * 1.15)); }     // 줄이 길수록 느리게 흔들림

  /* ---------- 그림 ---------- */
  function city() {
    var s = '', r = 7; function n() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (var x = -380; x < 1600;) { var w = 34 + n() * 46, h = 50 + n() * 120; s += '<rect x="' + x.toFixed(0) + '" y="' + (BASE - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '"/>'; x += w + 4 + n() * 14; }
    return s;
  }
  function win(w, h) { var s = ''; for (var y = 7; y < h - 3; y += 7) s += '<path d="M' + -w * .82 + ' ' + -y + 'H' + w * .82 + '"/>'; return '<g stroke="#D7ECE4" stroke-width="2" stroke-opacity=".55" stroke-dasharray="6 3">' + s + '</g>'; }
  var mods = [];
  (function () { var y = 0; mods.push({ y: 0, h: 104, a: 47, b: 33 }); y = 104; for (var i = 0; i < 8; i++) { mods.push({ y: y, h: 38, a: 29, b: 36 }); y += 38; } mods.push({ y: y, h: 26, a: 19, b: 16 }); mods.push({ y: y + 26, h: 16, a: 10, b: 8 }); })();
  var H = 450;
  function tower() {
    return mods.map(function (m, i) { return '<g class="md"><path d="M' + -m.a + ' 0L' + -m.b + ' ' + -m.h + 'H' + m.b + 'L' + m.a + ' 0Z" fill="#4F9A8E" stroke="#1F4640" stroke-width="1.6"/>' + win(Math.min(m.a, m.b), m.h) + (i && i < 9 ? '<path d="M' + (-m.b - 3) + ' ' + -m.h + 'H' + (m.b + 3) + '" stroke="#1F4640" stroke-width="3.4"/>' : '') + (i === 8 ? '<g class="mini"><path d="M0 -36V-20" stroke="#1B1B1B" stroke-width="1.6"/><circle cy="-15" r="8.5" fill="#F2B705" stroke="#1B1B1B" stroke-width="1.6"/></g>' : '') + (i === 10 ? '<path d="M0 -16V-46" stroke="#1F4640" stroke-width="4"/>' : '') + '</g>'; }).join('');
  }
  var plates = ''; for (var i = -4; i <= 4; i++) { var ry = i * 9, rw = Math.sqrt(46 * 46 - ry * ry); plates += '<path d="M' + -rw.toFixed(1) + ' ' + ry + 'H' + rw.toFixed(1) + '"/>'; }
  $('sv').innerHTML = '<defs><radialGradient id="gold" cx=".36" cy=".3"><stop offset="0" stop-color="#FFE58A"/><stop offset=".55" stop-color="#F2B705"/><stop offset="1" stop-color="#A87A00"/></radialGradient><clipPath id="lens"><circle cx="748" cy="190" r="128"/></clipPath></defs>' +
    '<rect id="sky" x="-400" width="2000" height="602"/><g id="cloud" fill="#fff">' + [[-160, 90, 1.2], [150, 60, .9], [1010, 110, 1.3], [1330, 66, 1], [610, 40, .7]].map(function (c) { return '<g transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')"><ellipse rx="70" ry="17"/><ellipse cx="-22" cy="-12" rx="30" ry="20"/><ellipse cx="18" cy="-17" rx="36" ry="25"/></g>'; }).join('') + '</g>' +
    '<g id="city" opacity=".5">' + city() + '</g><path d="M-400 ' + BASE + 'H1600V602H-400Z" fill="#6D776B"/><path d="M' + (BX - 80) + ' ' + (BASE - 12) + 'H' + (BX + 80) + 'V' + (BASE + 4) + 'H' + (BX - 80) + 'Z" fill="#B9B4A6" stroke="#4A4A42" stroke-width="1.5"/>' +
    '<path d="M' + BX + ' ' + BASE + 'V74" stroke="#1B1B1B" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="6 6"/><g id="tw">' + tower() + '</g>' +
    '<g id="gust" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"></g>' +
    '<path id="lead" stroke="#1B1B1B" stroke-width="1.6" fill="none"/>' +
    '<g clip-path="url(#lens)"><rect x="600" y="50" width="300" height="290" fill="#F4F1E8"/><g id="rm"><path d="M590 60H906V80H590Z" fill="#8D9A98"/><path d="M590 296H906V340H590Z" fill="#8D9A98"/><path d="M590 296H906M590 80H906" stroke="#39423F" stroke-width="3"/><g stroke="#39423F" stroke-opacity=".22" stroke-width="2"><path d="M600 124H900M600 167H900M600 210H900M600 253H900"/></g><g transform="translate(822 296) scale(.72)"><path d="M-3 -12L-5 0M3 -12L5 0" stroke="#3A4250" stroke-width="4"/><rect x="-6" y="-28" width="12" height="17" rx="4" fill="#B5382E"/><circle cy="-34" r="5.4" fill="#E5B48E"/><path d="M-6 -35a6 6 0 0 1 12 0Z" fill="#F2B705"/></g></g><g id="big"><g id="cb" stroke="#39423F" stroke-width="3.4"></g><g id="arm" stroke="#6C7674" stroke-width="7"></g><g id="bl"><circle r="46" fill="url(#gold)" stroke="#5C4300" stroke-width="2"/><g stroke="#7A5900" stroke-opacity=".55" stroke-width="1.6">' + plates + '</g></g></g><text id="none" x="748" y="196" text-anchor="middle" font-size="19" font-weight="700" fill="#6D776B">꼭대기가 비어 있어요</text></g>' +
    '<circle cx="748" cy="190" r="128" fill="none" stroke="#1B1B1B" stroke-width="4"/>' +
    '<g><rect x="620" y="376" width="256" height="122" rx="8" fill="#fff" stroke="#1B1B1B" stroke-width="1.6"/><path d="M620 ' + 448 + 'H876" stroke="#CFCFCF"/><path id="lim" stroke="#D93036" stroke-width="1.6" stroke-dasharray="5 4"/><path id="tr" fill="none" stroke="#1B1B1B" stroke-width="2.6"/><text x="632" y="396" font-size="16" font-weight="700" fill="#1B1B1B">꼭대기의 움직임</text></g>';

  /* ---------- 상태 ---------- */
  var st, last = 0, tr = [], t0 = [], TN = 230, tacc = 0;
  function peak(a) { var m = .02; for (var i = Math.max(0, a.length - 46); i < a.length; i++) m = Math.max(m, Math.abs(a[i])); return m; } // 최근 반 박자 남짓의 가장 큰 흔들림
  function say(m, c) { if ($('msg').textContent !== m) $('msg').textContent = m; $('msg').className = 'ax-msg ' + (c || ''); }
  function reset() { st = { x: -.6, vx: 0, x0: -.6, v0: 0, y: 0, vy: 0, T: 0, wind: 1, amp: .6, on: false, r: 1, hold: 0, won: false, pct: 100, env: .6, dark: .5, L: +$('len').value }; $('len').value = 8; st.L = 8; tr = []; t0 = []; $('end').hidden = true; ui(); }
  function ui() { document.querySelectorAll('[data-w]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.w === st.wind); }); $('ball').textContent = st.on ? '쇠공 떼기' : '쇠공 매달기'; $('ball').className = 'ax-big ' + (st.on ? 'k' : 'y'); $('rl').hidden = !st.on; talk(); }
  function goal() { return st.on ? ratio(tune(st.L)) * 100 : 100; }
  function talk() {
    if (!st.on) return say('빌딩이 바람에 흔들려요. 꼭대기에 쇠공을 매달아 보세요.');
    var g = goal();
    if (g <= 64) st.hold > 1 ? say('박자가 딱 맞아요! 공이 반대로 붙잡아 흔들림이 40%쯤 줄었습니다.', 'good') : say('박자가 맞기 시작했어요. 흔들림이 줄어드는지 지켜보세요.');
    else if (g <= 75) say('많이 줄었어요. 조금만 더 맞춰 보세요.');
    else say(st.L < 56 ? '공은 달렸는데 너무 빨리 흔들려서 박자가 안 맞아요. 줄을 길게 해 보세요.' : '공이 너무 느리게 흔들려요. 줄을 조금 짧게 해 보세요.');
  }
  document.querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { st.wind = +b.dataset.w; ui(); }; });
  $('ball').onclick = function () { st.on = !st.on; st.y = st.vy = 0; st.hold = 0; ui(); };
  $('len').oninput = function () { st.L = +this.value; st.hold = 0; talk(); };
  $('again').onclick = function () { reset(); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); };

  function step(dt) {
    st.amp += (WIND[st.wind] - st.amp) * (1 - Math.exp(-dt * 1.5)); st.dark += (WIND[st.wind] - st.dark) * (1 - Math.exp(-dt * 2));
    var r = tune(st.L), n = 4, h = dt * W / n;
    for (var i = 0; i < n; i++) {
      st.T += h; var f = 2 * Z1 * st.amp * Math.sin(st.T), c = st.on ? 2 * Z2 * r * st.vy + r * r * st.y : 0;
      var ax = f - 2 * Z1 * st.vx - st.x + MU * c; st.vx += ax * h; st.x += st.vx * h;
      st.v0 += (f - 2 * Z1 * st.v0 - st.x0) * h; st.x0 += st.v0 * h; // 쇠공 없는 빌딩을 나란히 계산해 비교
      if (st.on) { st.vy += (-c - ax) * h; st.y += st.vy * h; }
    }
    tacc += dt; if (tacc > .035) {
      tacc = 0; tr.push(st.x); t0.push(st.x0); if (tr.length > TN) { tr.shift(); t0.shift(); }
      st.env = peak(t0); st.pct += ((st.on ? Math.min(150, peak(tr) / st.env * 100) : 100) - st.pct) * .12;
    }
    if (st.on && goal() <= 64 && st.pct < 65) { st.hold += dt; if (st.hold > 1) { if (!st.won) { st.won = true; $('end').hidden = false; } talk(); } }
  }
  function mix(a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }) + ')'; }
  function draw() {
    var X = st.x * TOP, d = Math.max(0, Math.min(1, (st.dark - .2) / .8)), g = $('tw').children, topx = 0;
    $('sky').setAttribute('fill', mix([190, 220, 232], [112, 128, 142], d)); $('city').setAttribute('fill', mix([150, 172, 180], [78, 92, 104], d)); $('cloud').setAttribute('opacity', (.9 - d * .45).toFixed(2));
    mods.forEach(function (m, i) { var k = Math.pow(m.y / H, 1.5), dx = X * k, rot = X * 1.5 * Math.pow(m.y / H, .5) / H * 57.3; g[i].setAttribute('transform', 'translate(' + (BX + dx).toFixed(2) + ' ' + (BASE - 12 - m.y) + ') rotate(' + rot.toFixed(3) + ')'); if (i === 8) topx = BX + dx; });
    var mini = $('tw').querySelector('.mini'); mini.style.display = st.on ? '' : 'none'; mini.setAttribute('transform', 'translate(' + Math.max(-14, Math.min(14, st.y * 9)).toFixed(1) + ' 0)');
    $('lead').setAttribute('d', 'M' + (topx + 38).toFixed(1) + ' 128L' + 640 + ' 122M' + (topx + 38).toFixed(1) + ' 148L' + 628 + ' 236');
    var rx = X * .3, bx = 748 + rx + st.y * 22, by = 176 + st.L * .62; bx = Math.max(676, Math.min(820, bx));
    $('rm').setAttribute('transform', 'translate(' + rx.toFixed(2) + ' 0)'); $('big').style.display = st.on ? '' : 'none'; $('none').style.display = st.on ? 'none' : '';
    $('cb').innerHTML = [-34, -14, 14, 34].map(function (o) { return '<path d="M' + (748 + rx + o * 1.25).toFixed(1) + ' 80L' + (bx + o).toFixed(1) + ' ' + (by - 20) + '"/>'; }).join('');
    $('arm').innerHTML = '<path d="M' + (748 + rx - 92).toFixed(1) + ' 296L' + (bx - 30).toFixed(1) + ' ' + (by + 26) + 'M' + (748 + rx + 66).toFixed(1) + ' 296L' + (bx + 30).toFixed(1) + ' ' + (by + 26) + '"/>';
    $('bl').setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')');
    var a = 36, off = 256 / (TN - 1);
    $('tr').setAttribute('d', tr.length > 1 ? 'M' + tr.map(function (v, i) { return (876 - (tr.length - 1 - i) * off).toFixed(1) + ' ' + (448 - v * a).toFixed(1); }).join('L') : '');
    $('lim').setAttribute('d', 'M620 ' + (448 - a * st.env) + 'H876M620 ' + (448 + a * st.env) + 'H876');
    var s = ''; if (!still) for (var i = 0; i < 5 + Math.round(d * 11); i++) { var sp = 260 + d * 620, x = ((i * 421 + st.T / W * sp * (1 + (i % 3) * .2)) % 2300) - 500, y = 60 + (i * 97) % 440, l = 40 + d * 90; s += '<path d="M' + x.toFixed(0) + ' ' + y + 'q' + l / 4 + ' -7 ' + l / 2 + ' 0t' + l / 2 + ' 0" opacity="' + (.35 + (i % 3) * .15) + '"/>'; }
    $('gust').innerHTML = s;
    $('pv').textContent = Math.round(st.pct); $('pb').style.width = Math.min(100, st.pct / 1.15) + '%';
  }
  $('goal').style.left = 60 / 1.15 + '%';
  function loop(t) { var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt); draw(); requestAnimationFrame(loop); }
  reset(); requestAnimationFrame(loop);
})();
