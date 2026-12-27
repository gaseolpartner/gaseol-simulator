/* 피사의 사탑 체험. 38cm 외의 움직임 값은 교육용 가정이다. */
(function () {
  'use strict';
  var GOAL = 38, TOL = 1, FALL_AT = -16, MAX = 50;
  var SIZES = [{ cm: 1, sway: 5 }, { cm: 4, sway: 20 }, { cm: 10, sway: 52 }];
  var TILT0 = 9, TILT_PER_CM = 3 / 38;           // 화면용 과장 기울기(도)
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 그림 ---------- */
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function cols(n, R) { // 둥근 탑을 정면에서 본 기둥 자리
    var a = []; for (var i = 0; i <= n; i++) a.push(R * Math.sin((-86 + 172 * i / n) * Math.PI / 180)); return a;
  }
  function arcade(R, h, n, open) {
    var c = cols(n, R), s = '<rect x="' + -R + '" y="' + -h + '" width="' + 2 * R + '" height="' + h + '" fill="#F4EDDF"/>';
    for (var i = 0; i < n; i++) {
      var w = c[i + 1] - c[i], g = Math.min(1.6, w * .22), x0 = c[i] + g, x1 = c[i + 1] - g, r = (x1 - x0) / 2, top = -h + 7 + Math.min(r, 7);
      if (r < .7) continue;
      s += '<path d="M' + x0.toFixed(1) + ' -3V' + top.toFixed(1) + 'A' + r.toFixed(1) + ' ' + Math.min(r, 7).toFixed(1) + ' 0 0 1 ' + x1.toFixed(1) + ' ' + top.toFixed(1) + 'V-3Z" fill="' + (open ? '#8F7F66' : '#E2D6BE') + '"' + (open ? '' : ' stroke="#A89878" stroke-width=".8"') + '/>';
    }
    s += '<rect x="' + (-R - 2.5) + '" y="' + (-h - 1.5) + '" width="' + (2 * R + 5) + '" height="4" fill="#FBF6EA" stroke="#5E523E" stroke-width=".8"/>';
    s += '<rect x="' + -R + '" y="' + -h + '" width="' + 2 * R + '" height="' + h + '" fill="url(#round)" stroke="#5E523E" stroke-width="1"/>';
    return s;
  }
  function tower() {
    var lv = [[43, 60, 9, 0], [40, 33, 13, 1], [40, 33, 13, 1], [40, 33, 13, 1], [40, 33, 13, 1], [40, 33, 13, 1], [40, 33, 13, 1], [31, 38, 7, 1]];
    var open = '', shut = '';
    lv.forEach(function (l, i) {
      open += '<g transform="' + (i ? 'translate(0 ' + -lv[i - 1][1] + ') rotate(.32)' : '') + '">' + arcade(l[0], l[1], l[2], l[3]);
      if (!i) open += '<path d="M-8 0V-22A8 8 0 0 1 8 -22V0Z" fill="#6B5B43"/>';
      if (i === 7) open += '<path d="M0 -40V-62" stroke="#5E523E" stroke-width="1.5"/><path d="M0 -62h15l-4 4.5 4 4.5h-15Z" fill="#B5382E"/>';
      shut += '</g>';
    });
    return open + shut;
  }
  function cypress(x, h, o) { return '<path d="M' + x + ' 400C' + (x - h * .17) + ' ' + (400 - h * .25) + ' ' + (x - h * .1) + ' ' + (400 - h * .8) + ' ' + x + ' ' + (400 - h) + 'C' + (x + h * .1) + ' ' + (400 - h * .8) + ' ' + (x + h * .17) + ' ' + (400 - h * .25) + ' ' + x + ' 400Z" fill="#7F9A84" opacity="' + o + '"/>'; }
  function cathedral() {
    var s = '<g fill="#DDD9CB" stroke="#C3BEAD" stroke-width="1"><path d="M905 400V318H1160V400Z"/><path d="M940 318V280H1128V318Z"/><path d="M930 280L1034 250 1138 280Z"/><path d="M1010 262A44 50 0 0 1 1098 262Z"/><path d="M1054 213V196" fill="none"/></g><g fill="#C9C4B4">';
    for (var i = 0; i < 9; i++) s += '<path d="M' + (916 + i * 27) + ' 400V352a9 9 0 0 1 18 0V400Z"/>';
    for (i = 0; i < 8; i++) s += '<path d="M' + (950 + i * 22) + ' 314V300a6 6 0 0 1 12 0V314Z"/>';
    return s + '</g>';
  }
  function person(x, y, c, pose) {
    var arms = pose === 'push' ? 'M0 -17L11 -23M0 -15L11 -19' : pose === 'photo' ? 'M0 -17L-7 -21M0 -15L-7 -20' : 'M-4 -16L-5 -8M4 -16L5 -8';
    return '<g transform="translate(' + x + ' ' + y + ')" stroke-linecap="round"><path d="M-2 -9L-3.5 0M2 -9L3.5 0" stroke="#3A4250" stroke-width="3"/><rect x="-4.5" y="-20" width="9" height="12" rx="3" fill="' + c + '"/><path d="' + arms + '" stroke="' + c + '" stroke-width="2.6"/><circle cy="-24.5" r="4" fill="#E5B48E"/><path d="M-4 -25.5a4 4 0 0 1 8 0Z" fill="#4A372A"/></g>';
  }
  function speckle() {
    var r = rnd(77), s = '';
    for (var i = 0; i < 340; i++) { var x = -390 + r() * 1980, y = 414 + r() * 198; s += '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + (1 + r() * 3).toFixed(1) + '" ry="' + (.8 + r() * 1.5).toFixed(1) + '"/>'; }
    return s;
  }
  function rig(id, flip) { // 오른쪽(북쪽) 기준으로 그리고 왼쪽은 뒤집는다
    return '<g id="' + id + '" transform="' + (flip ? 'translate(1200 0) scale(-1 1)' : '') + '">' +
      '<ellipse class="cav" cx="650" cy="470" rx="0" ry="0" fill="#5B4B39"/>' +
      '<path d="M812 380L652 469" stroke="#4B4B4B" stroke-width="9" stroke-linecap="round"/><path class="aug" d="M812 380L652 469" stroke="#C9C9C4" stroke-width="5" stroke-dasharray="4 6"/>' +
      '<g stroke="#1B1B1B" stroke-width="1.4"><path d="M842 363L790 392" stroke="#1B1B1B" stroke-width="7"/><path d="M842 363L790 392" stroke="#F2B705" stroke-width="4"/><path d="M828 372L846 392" stroke-width="3"/><rect x="838" y="370" width="44" height="21" rx="3" fill="#F2B705"/><rect x="864" y="356" width="18" height="15" rx="2" fill="#DCE8EA"/><rect x="834" y="389" width="52" height="11" rx="5.5" fill="#3A3A3A"/></g>' +
      '<path class="pile" d="" fill="#A5835A" stroke="#6F5535" stroke-width="1.2"/>' +
      '<g class="clod" opacity="0"><path d="M-8 3L-5 -5 2 -7 8 -2 6 5 -3 6Z" fill="#A5835A" stroke="#6F5535" stroke-width="1.2"/></g></g>';
  }
  $('sv').innerHTML =
    '<defs><linearGradient id="round"><stop offset="0" stop-color="#6b5430" stop-opacity=".10"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#4a381c" stop-opacity=".46"/></linearGradient>' +
    '<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#D3E3E8"/><stop offset="1" stop-color="#F6F1E3"/></linearGradient></defs>' +
    '<rect x="-400" width="2000" height="620" fill="url(#sky)"/>' +
    '<path d="M-400 372Q-100 318 170 352T640 346T1040 338T1600 356V402H-400Z" fill="#CBD6C5"/>' +
    cathedral() + [[250, 96], [285, 120], [322, 84], [80, 110], [118, 88], [1205, 100], [1240, 124], [1390, 90], [1425, 112], [-120, 104], [-85, 80], [-290, 116]].map(function (t) { return cypress(t[0], t[1], .75); }).join('') +
    '<path d="M-400 400H1600V620H-400Z" fill="#D9C08F"/><path d="M-400 452Q0 440 300 455T800 450T1600 456V620H-400Z" fill="#C2A981"/><path d="M-400 520Q100 508 500 523T1100 516T1600 522V620H-400Z" fill="#A9977C"/>' +
    '<g fill="#6F5A3C" opacity=".32">' + speckle() + '</g>' +
    '<path id="grass" fill="#8FA872" stroke="#5F7548" stroke-width="1.4"/>' +
    '<g font-size="20" font-weight="700" fill="#4B3B24" text-anchor="middle"><text x="600" y="512">무른 땅</text></g>' +
    rig('rS', 1) + rig('rN', 0) +
    '<g id="ghost" fill="none" stroke="#1B1B1B" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 6"><path d="M-43 0V-60H-40V-258H-31V-296H31V-258H40V-60H43V0"/></g>' +
    '<g id="fallg"><g id="tw"><rect x="-47" y="-2" width="94" height="19" fill="#9C937F" stroke="#4E4636" stroke-width="1.4"/>' + tower() + '</g></g>' +
    '<g id="dust" fill="#CDBb97" opacity="0"><ellipse cx="300" cy="392" rx="90" ry="24"/><ellipse cx="410" cy="386" rx="80" ry="30"/><ellipse cx="510" cy="392" rx="70" ry="22"/></g>' +
    '<g id="ppl" opacity="0">' + person(512, 402, '#2F6F8F', 'push') + person(690, 402, '#B5382E', 'photo') + person(712, 403, '#7A6A9A') + person(470, 403, '#C98A1B') + '</g>';

  /* ---------- 상태 ---------- */
  var st, last = 0, size = 1;
  function say(t, c) { var m = $('msg'); if (m.textContent !== t) m.textContent = t; m.className = 'ax-msg ' + (c || ''); }
  function reset() {
    st = { r: 0, to: 0, sway: 0, warn: 0, mode: 'play', fall: 0, people: 0, digs: { S: { t: 1, n: 0, big: 1 }, N: { t: 1, n: 0, big: 1 } }, clock: 0 };
    $('play').hidden = false; $('fall').hidden = true; $('end').hidden = true;
    say('흙을 한 번 빼고, 탑이 어느 쪽으로 움직이는지 보세요.');
  }
  function dig(side) {
    if (st.mode !== 'play') return;
    var z = SIZES[size], d = st.digs[side];
    if (side === 'N' && st.to >= MAX) { say('이쯤이면 충분해요. 38cm보다 많이 세웠으니 왼쪽 흙을 조금 빼서 맞춰 보세요.'); return; }
    st.to = Math.min(MAX, st.to + (side === 'N' ? z.cm : -z.cm));
    st.sway += z.sway; d.t = 0; d.n += z.cm; d.big = .6 + size * .45;
    if (st.sway >= 100 || st.to <= FALL_AT) {
      st.why = st.sway >= 100 ? '흙을 한꺼번에 너무 많이 뺐어요. 탑이 버티지 못하고 넘어졌습니다. 조금씩, 쉬어 가며 빼 보세요.' : '기운 쪽 흙을 빼니 더 기울다가 넘어졌습니다. 이번에는 반대쪽 흙을 빼 보세요.';
      st.mode = 'falling'; $('play').hidden = true; say('탑이 넘어갑니다!', 'bad'); return;
    }
    st.hint = side; if (st.sway < 65) guide();
  }
  function guide() {
    var left = GOAL - st.to;
    if (Math.abs(left) <= TOL) say('좋아요. 탑이 자리 잡기를 기다려 보세요.');
    else if (left < 0) say('38cm를 지나쳤어요. 왼쪽 흙을 한 줌씩 빼서 맞춰 보세요.');
    else if (st.hint === 'S') say('탑이 기운 쪽으로 더 넘어갔어요. 반대쪽은 어떨까요?', 'bad');
    else if (left <= 5) say('거의 다 왔어요. 이제 한 줌씩 맞춰 보세요.');
    else say('탑이 돌아오고 있어요. 38cm까지 조금씩 빼 보세요.');
  }

  /* ---------- 그리기 ---------- */
  function draw() {
    var tilt = -(TILT0 - st.r * TILT_PER_CM);
    var shake = still ? 0 : Math.sin(st.clock * 17) * Math.max(0, st.sway - 25) * .009;
    $('tw').setAttribute('transform', 'translate(600 402) rotate(' + (tilt + shake).toFixed(3) + ')');
    $('ghost').setAttribute('transform', 'translate(600 402) rotate(' + -TILT0 + ')');
    $('ghost').style.opacity = st.mode === 'play' || st.mode === 'won' ? Math.min(1, Math.abs(st.r) / 5) : 0;
    var f = st.fall * st.fall, bounce = st.fall >= 1 && st.after < .5 ? Math.sin(st.after * 2 * Math.PI) * 2.5 : 0;
    $('fallg').setAttribute('transform', 'rotate(' + (-(90 + tilt) * f + bounce).toFixed(2) + ' 553 402)');
    $('dust').setAttribute('opacity', st.fall >= 1 ? Math.max(0, .85 - st.after * .5).toFixed(2) : 0);
    var dn = Math.max(0, st.r) * .13, ds = Math.max(0, -st.r) * .3;
    $('grass').setAttribute('d', 'M-400 398H430Q500 398 540 ' + (400 + ds) + 'L553 ' + (402 + ds) + 'H647L660 ' + (401 + dn) + 'Q700 ' + (398 + dn) + ' 770 398H1600V406H770Q700 ' + (407 + dn) + ' 647 ' + (409 + dn) + 'H553Q500 ' + (407 + ds) + ' 430 406H-400Z');
    ['S', 'N'].forEach(function (k) {
      var d = st.digs[k], g = $('r' + k), t = d.t, cav = g.querySelector('.cav'), cl = g.querySelector('.clod');
      var o = t < .3 ? t / .3 : Math.max(0, 1 - (t - .3) / .7); if (t >= 1) o = 0;
      cav.setAttribute('rx', (24 * d.big * o).toFixed(1)); cav.setAttribute('ry', (12 * d.big * o * o).toFixed(1));
      g.querySelector('.aug').setAttribute('stroke-dashoffset', (t < .7 ? -t * 90 : 0).toFixed(1));
      var x, y;
      if (t < .6) { var a = t / .6; x = 652 + 160 * a; y = 469 - 89 * a; } else { var b = Math.min(1, (t - .6) / .4); x = 812 + 98 * b; y = 380 - 60 * b * (1 - b) * 2 + 14 * b; }
      cl.setAttribute('opacity', t > .04 && t < .98 ? 1 : 0);
      cl.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (.6 + d.big * .4) + ')');
      var p = Math.sqrt(d.n) * 4.6; if (t < .95) p = Math.sqrt(Math.max(0, d.n - SIZES[size].cm)) * 4.6;
      var pr = g.querySelector('.pile');
      if (p < 1) pr.setAttribute('d', ''); else pr.setAttribute('d', 'M' + (912 - p) + ' 400Q' + (912 - p * .5) + ' ' + (400 - p * .75) + ' 912 ' + (400 - p * .85) + 'T' + (912 + p) + ' 400Z');
    });
    $('ppl').setAttribute('opacity', st.people); $('rN').style.opacity = $('rS').style.opacity = 1 - st.people;
    var cm = Math.round(st.r); $('rv').textContent = cm < 0 ? -cm + 'cm 더 기움' : cm + 'cm';
    $('rb').style.width = Math.max(0, Math.min(100, st.r / MAX * 100)) + '%';
    var hot = st.sway >= 65;
    $('sb').style.width = Math.min(100, st.sway) + '%'; $('sb').style.background = hot ? '#E5484D' : '#1B1B1B';
    $('sv2').textContent = hot ? '위험' : st.sway > 25 ? '흔들림' : '잠잠함';
    $('stage').classList.toggle('warn', hot && st.mode === 'play');
    $('bN').disabled = $('bS').disabled = st.mode !== 'play';
  }
  function step(dt) {
    st.clock += dt;
    st.r += (st.to - st.r) * (1 - Math.exp(-dt * 1.9)); if (Math.abs(st.to - st.r) < .04) st.r = st.to;
    ['S', 'N'].forEach(function (k) { var d = st.digs[k]; d.t = Math.min(1, d.t + dt / 1.1); });
    if (st.mode === 'play') {
      if (st.sway >= 65) { st.hot = 1; say('잠깐! 탑이 흔들려요. 멈추고 가라앉기를 기다리세요.', 'bad'); }
      st.sway = Math.max(0, st.sway - dt * 13);
      if (st.hot && st.sway < 45) { st.hot = 0; guide(); }
      if (st.r === st.to && Math.abs(st.r - GOAL) <= TOL && st.sway < 25 && st.digs.N.t === 1 && st.digs.S.t === 1) {
        st.mode = 'won'; $('play').hidden = true; $('end').hidden = false;
        say(st.r === GOAL ? '딱 38cm, 성공입니다! 탑이 다시 문을 열었어요.' : Math.round(st.r) + 'cm, 성공입니다! 탑이 다시 문을 열었어요.', 'good');
      }
    } else if (st.mode === 'won') { st.people = Math.min(1, st.people + dt * 1.4); st.sway = 0; }
    else if (st.mode === 'falling') {
      if (st.fall < 1) { st.fall = Math.min(1, st.fall + dt / 1.5); st.after = 0; }
      else { st.after += dt; if (st.after > .5 && $('fall').hidden) { $('fall').hidden = false; say(st.why, 'bad'); } }
    }
  }
  function loop(t) { var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt); draw(); requestAnimationFrame(loop); }

  document.querySelectorAll('[data-s]').forEach(function (b) {
    b.onclick = function () { size = +b.dataset.s; document.querySelectorAll('[data-s]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); };
    b.setAttribute('aria-pressed', b.dataset.s === '1');
  });
  $('bN').onclick = function () { dig('N'); }; $('bS').onclick = function () { dig('S'); };
  document.querySelectorAll('[data-again]').forEach(function (b) { b.onclick = reset; });
  reset(); requestAnimationFrame(loop);
})();
