/* 낙수장 체험. 4.4cm·18cm·1.3cm 는 출처가 있는 값, 나머지는 교육용 가정이다. */
(function () {
  'use strict';
  var STRIP = 4.4, AGED = 18, LIFT = 1.3, PX = 3.6;   // PX: 화면에서 1cm 를 몇 칸으로 그릴지
  var X0 = 196, X1 = 500, TOP = 168, BOT = 194, PAR = 136, LEDGE = 282, POOL = 356;
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function bend(s) { return (6 * s * s - 4 * s * s * s + s * s * s * s) / 3; } // 한쪽만 붙잡힌 보의 처짐 모양
  function ease(t) { return t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
  function line(y, d, from, to) { // d(cm) 만큼 끝이 내려간 곡선
    var a = []; for (var i = 0; i <= 20; i++) { var s = from + (to - from) * i / 20; a.push((X0 + (X1 - X0) * s).toFixed(1) + ' ' + (y + bend(s) * d * PX).toFixed(2)); } return a;
  }
  function band(y0, y1, d, a, b) { return 'M' + line(y0, d, a || 0, b || 1).join('L') + 'L' + line(y1, d, a || 0, b || 1).reverse().join('L') + 'Z'; }

  function stones(x, y, w, h, seed) {
    var r = rnd(seed), c = ['#BFB19A', '#B3A48C', '#C9BDA8', '#A89A84', '#B9AA90'], s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#8C7F6B"/>';
    for (var yy = y; yy < y + h - 1;) {
      var rh = Math.min(6 + r() * 8, y + h - yy);
      for (var xx = x; xx < x + w - 1;) { var rw = Math.min(18 + r() * 40, x + w - xx); s += '<rect x="' + (xx + .6).toFixed(1) + '" y="' + (yy + .6).toFixed(1) + '" width="' + Math.max(1, rw - 1.2).toFixed(1) + '" height="' + Math.max(1, rh - 1.2).toFixed(1) + '" rx="1" fill="' + c[Math.floor(r() * 5)] + '"/>'; xx += rw; }
      yy += rh;
    }
    return s;
  }
  function trees(k) {
    var r = rnd(k), s = '';
    for (var i = 0; i < 4; i++) { var x = 548 + i * 16 + r() * 8, h = 130 + r() * 130; s += '<path d="M' + x.toFixed(0) + ' 330V' + (330 - h).toFixed(0) + '" stroke="#8B7E6C" stroke-width="' + (2 + r() * 3).toFixed(1) + '"/>'; }
    s += '<g class="leaf">';
    for (i = 0; i < 40; i++) s += '<ellipse cx="' + (205 + r() * 420).toFixed(0) + '" cy="' + (20 + r() * 165).toFixed(0) + '" rx="' + (20 + r() * 26).toFixed(0) + '" ry="' + (13 + r() * 15).toFixed(0) + '" opacity="' + (.35 + r() * .4).toFixed(2) + '"/>';
    return s + '</g>';
  }
  var POSTS = [.12, .32, .52, .72, .94];
  function scene(k) {
    var posts = POSTS.map(function (s, i) { return '<g class="post"><path stroke="#6E4F2C" stroke-width="7"/><path stroke="#C89A5E" stroke-width="4.6"/></g>'; }).join('');
    var ruler = '';
    for (var c = -5; c <= 20; c += 5) ruler += '<path d="M526 ' + (BOT + c * PX) + 'h' + (c ? 9 : 14) + '"/>';
    return '<defs><linearGradient id="fall' + k + '" x2="0" y2="1"><stop offset="0" stop-color="#BFDCE4"/><stop offset="1" stop-color="#F3FAFB"/></linearGradient></defs>' +
      '<rect width="600" height="420" fill="#E4ECE6"/>' + trees(k === 'A' ? 41 : 97) +
      '<path d="M196 262Q300 232 400 250T600 236V420H196Z" fill="#CBD6C5"/><path d="M200 330Q320 300 420 316T600 300V420H200Z" fill="#A9B59A"/>' +
      stones(66, 14, 130, 306, 5) +
      '<rect x="0" y="118" width="66" height="202" fill="#CFE0E2" stroke="#5B2B22" stroke-width="2"/><path d="M22 118V320M44 118V320M0 168H66M0 220H66M0 270H66" stroke="#9C3B2A" stroke-width="2.4"/>' +
      '<rect x="196" y="98" width="64" height="104" fill="#CFE0E2"/><path d="M197 98V200M218 98V200M239 98V200M259 98V200M196 132H260" stroke="#9C3B2A" stroke-width="2.4"/>' +
      '<path d="M0 66H318V98H0Z" fill="#E6C9A0" stroke="#5E4A30" stroke-width="1.6"/><path d="M0 91H318V98H0Z" fill="#C7A678"/>' +
      '<g transform="translate(0 -36)">' +
      '<path d="M0 318H150L160 312H300L306 318H446L452 330 438 342 450 356 436 372 444 420H0Z" fill="#9A8F7D" stroke="#5B5243" stroke-width="1.6"/><path d="M0 338H440M20 358H438M0 378H430M60 398H440" stroke="#6F6554" stroke-width="1.4" fill="none"/>' +
      '<path d="M170 315Q300 310 450 315V321H170Z" fill="#A9CFDA"/>' +
      '<path d="M440 315Q474 316 478 342L484 400H438L442 340Z" fill="url(#fall' + k + ')"/><path class="wat" d="M449 322Q456 345 454 398M459 322Q467 345 466 398M468 326Q475 350 476 398" stroke="#fff" stroke-width="2.4" stroke-dasharray="16 11" fill="none"/>' +
      '<path d="M420 392Q510 385 600 392V420H420Z" fill="#86B7C6"/><g fill="#fff" opacity=".8"><ellipse cx="452" cy="396" rx="16" ry="5"/><ellipse cx="478" cy="398" rx="14" ry="4"/></g>' + '</g>' +
      posts + '<path class="deck" fill="#D9AE72" stroke="#6E4F2C" stroke-width="1.4"/>' +
      '<g class="man"><rect x="-6" y="-25" width="12" height="25" rx="4" fill="#2F5D74"/><circle cy="-31" r="5.4" fill="#E5B48E"/><path d="M-9 -32H9L6 -34Q5 -40 0 -40T-6 -34Z" fill="#4A372A"/></g>' +
      '<path class="par" fill="#EBCFA7" stroke="#5E4A30" stroke-width="1.6"/><path class="slab" fill="#D3B083" stroke="#5E4A30" stroke-width="1.6"/>' +
      '<g class="cab" opacity="0"><path class="c1" fill="none" stroke="#1B1B1B" stroke-width="6" stroke-linejoin="round"/><path class="c2" fill="none" stroke="#F2B705" stroke-width="3.4" stroke-linejoin="round"/><rect x="170" y="172" width="9" height="19" rx="1.5" fill="#1B1B1B"/><rect class="anc" width="9" height="19" rx="1.5" fill="#1B1B1B"/></g>' +
      '<path d="M200 ' + BOT + 'H540" stroke="#1B1B1B" stroke-width="1.6" stroke-dasharray="7 5"/>' +
      '<g stroke="#1B1B1B" stroke-width="1.8">' + ruler + '<path d="M526 ' + (BOT - 5 * PX) + 'V' + (BOT + 20 * PX) + '"/></g>' +
      '<text x="546" y="' + (BOT + 6) + '" font-size="17" font-weight="700" fill="#1B1B1B">수평</text><g font-size="14" font-weight="700" fill="#1B1B1B"><text x="540" y="' + (BOT + 10 * PX + 5) + '">10cm</text><text x="540" y="' + (BOT + 20 * PX + 5) + '">20cm</text></g><path class="ptr" fill="#D93036" stroke="#fff" stroke-width="1.4" d="M0 0L-13 -7V7Z"/>';
  }

  function Panel(k) {
    var root = $('s' + k); root.innerHTML = scene(k);
    var q = function (c) { return root.querySelector('.' + c); }, el = { deck: q('deck'), par: q('par'), slab: q('slab'), man: q('man'), cab: q('cab'), c1: q('c1'), c2: q('c2'), anc: q('anc'), ptr: q('ptr'), wat: q('wat'), leaf: q('leaf'), posts: root.querySelectorAll('.post') };
    this.draw = function (o) { // o: d(지금 처짐 cm), c(미리 올림 cm), off(거푸집 떼기 0~1), pull(0~1), clock, leaf
      var d = o.d;
      el.slab.setAttribute('d', band(TOP, BOT, d)); el.par.setAttribute('d', band(PAR, TOP, d));
      var ms = .72; el.man.setAttribute('transform', 'translate(' + (X0 + (X1 - X0) * ms) + ' ' + (PAR + 8 + bend(ms) * d * PX).toFixed(2) + ')');
      el.ptr.setAttribute('transform', 'translate(525 ' + (BOT + d * PX).toFixed(2) + ')');
      var dk = Math.max(0, Math.min(1, (o.off - .3) / .5)), fallY = dk * dk * 118;
      el.deck.setAttribute('d', band(BOT, BOT + 9, -o.c)); el.deck.setAttribute('transform', 'translate(' + (dk * 10).toFixed(1) + ' ' + fallY.toFixed(1) + ') rotate(' + (dk * 5).toFixed(2) + ' 340 210)');
      el.deck.setAttribute('opacity', o.off >= 1 ? 0 : Math.min(1, (1 - o.off) * 5));
      el.posts.forEach(function (g, i) {
        var s = POSTS[i], x = X0 + (X1 - X0) * s, y1 = BOT + 9 - bend(s) * o.c * PX, y2 = x > 440 ? POOL + 4 : LEDGE;
        g.querySelectorAll('path').forEach(function (p) { p.setAttribute('d', 'M' + x.toFixed(1) + ' ' + y1.toFixed(1) + 'V' + y2); });
        var t = Math.max(0, Math.min(1, (o.off - (4 - i) * .07) / .4));
        g.setAttribute('transform', 'rotate(' + (t * t * 82).toFixed(1) + ' ' + x + ' ' + y2 + ')'); g.setAttribute('opacity', o.off >= 1 ? 0 : Math.min(1, (1 - o.off) * 5));
      });
      el.cab.setAttribute('opacity', o.cable);
      var m = 'M176 181'; // 느슨할 때는 물결, 당기면 곧게
      for (var i = 0; i <= 80; i++) { var s = i / 80 * .985; m += 'L' + (X0 + (X1 - X0) * s).toFixed(1) + ' ' + (181 + bend(s) * d * PX + Math.sin(i / 80 * Math.PI * 12) * 5 * (1 - o.pull)).toFixed(2); }
      el.c1.setAttribute('d', m); el.c2.setAttribute('d', m);
      el.anc.setAttribute('x', X1 - 7); el.anc.setAttribute('y', (172 + d * PX).toFixed(2));
      if (!still) el.wat.setAttribute('stroke-dashoffset', (-o.clock * 60).toFixed(1));
      el.leaf.setAttribute('fill', o.leaf);
      var n = Math.abs(d) < .15 ? 0 : Math.round(d * 10) / 10;
      $('l' + k).textContent = '끝이'; $('v' + k).textContent = !n ? '수평' : Math.abs(n).toFixed(1).replace('.0', '') + 'cm ' + (n > 0 ? '처짐' : '올라감');
    };
  }
  var A = new Panel('A'), B = new Panel('B'), st, last = 0, clock = 0;
  function say(t, c) { $('msg').textContent = t; $('msg').className = 'ax-msg ' + (c || ''); }
  function mark(i) { [].forEach.call($('when').children, function (l, n) { l.className = n === i ? 'on' : ''; }); }
  function reset() {
    st = { step: 0, t: 1, dur: 1, cam: +$('cr').value, taps: 0, pull: 0 };
    $('cam').hidden = false; $('end').hidden = true; $('again').hidden = true; $('go').hidden = false; $('go').disabled = false; $('go').textContent = '거푸집 떼기'; $('yr').textContent = '50년 뒤';
    mark(0); say('하나는 수평으로, 하나는 끝을 살짝 올려 만들었어요. 떼고 나면 어느 쪽이 반듯할까요?');
  }
  function go() {
    if (st.t < 1) return;
    if (st.step === 0) { st.step = 1; st.t = 0; st.dur = 2.6; $('cam').hidden = true; mark(1); say('거푸집을 떼는 중입니다.'); }
    else if (st.step === 1) { st.step = 2; st.t = 0; st.dur = 6; mark(2); say('시간이 흐릅니다. 테라스 끝을 보세요.'); }
    else if (st.step === 2) { st.step = 3; st.t = 1; mark(3); $('go').textContent = '강철 줄 당기기'; say('테라스 속에 강철 줄을 넣었어요. 아직 느슨합니다. 세 번 당겨 보세요.'); return; }
    else if (st.taps < 3) { st.from = st.pull; st.taps++; st.t = 0; st.dur = .8; }
    $('go').disabled = true;
  }
  function arrived() {
    $('go').disabled = false; $('again').hidden = false;
    if (st.step === 1) {
      var e = Math.round((STRIP - st.cam) * 10) / 10;
      say(Math.abs(e) < .15 ? '수평으로 만든 쪽은 4.4cm 내려앉고, 올려 만든 쪽은 딱 수평이 됐어요.' : e > 0 ? '수평으로 만든 쪽은 4.4cm 내려앉았어요. 올려 만든 쪽도 높이가 모자라 ' + e + 'cm 처졌네요.' : '수평으로 만든 쪽은 4.4cm 내려앉았어요. 올려 만든 쪽은 너무 올려서 ' + -e + 'cm 들려 있네요.');
      $('go').textContent = '50년 보내기';
    } else if (st.step === 2) { say('수평으로 만든 쪽은 18cm까지 내려갔어요. 올려 만든 쪽도 세월은 이기지 못했네요.', 'bad'); $('go').textContent = '강철 줄 넣기'; }
    else if (st.taps < 3) { say(st.taps === 1 ? '줄이 펴지고 있어요. 두 번 더 당겨 보세요.' : '거의 팽팽해요. 한 번 더 당겨 보세요.'); $('go').textContent = '더 당기기'; }
    else { say('붙잡았습니다! 끝이 1.3cm 올라오고, 이제 더 처지지 않아요.', 'good'); $('go').hidden = true; $('again').hidden = true; $('end').hidden = false; }
  }
  var LEAF = [[126, 158, 104], [206, 142, 62], [214, 219, 214], [158, 186, 120]];
  function loop(now) {
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
    if (st.t < 1) { st.t = Math.min(1, st.t + dt / st.dur); if (st.t === 1) { if (st.step === 3) st.pull = st.taps / 3; arrived(); } }
    var off = st.step === 0 ? 0 : st.step === 1 ? st.t : 1, sag = 0, pull = st.pull, leaf = LEAF[0];
    if (st.step === 1) { var u = Math.max(0, (st.t - .45) / .55); sag = STRIP * (u < .5 ? ease(u * 2) * 1.12 : 1 + .12 * Math.cos((u - .5) * 2 * Math.PI * 1.5) * Math.pow(1 - (u - .5) * 2, 2)); }
    if (st.step >= 2) sag = AGED;
    if (st.step === 2 && st.t < 1) {
      sag = STRIP + (AGED - STRIP) * (1 - Math.exp(-2.2 * st.t)) / (1 - Math.exp(-2.2));
      $('yr').textContent = Math.round(st.t * 50) + '년 뒤';
      var p = still ? 0 : st.t * 16, i = Math.floor(p) % 4, f = ease(p % 1), a = LEAF[i], b = LEAF[(i + 1) % 4]; leaf = a.map(function (v, n) { return Math.round(v + (b[n] - v) * f); });
    }
    if (st.step === 3) { if (st.t < 1) pull = st.from + (1 / 3) * ease(st.t); sag -= LIFT * pull; }
    var o = { off: off, pull: pull, cable: st.step === 3 ? 1 : 0, clock: clock, leaf: 'rgb(' + leaf + ')' };
    A.draw(Object.assign({ c: 0, d: sag }, o)); B.draw(Object.assign({ c: st.cam, d: sag - st.cam }, o));
    requestAnimationFrame(loop);
  }
  $('cr').oninput = function () { st.cam = +this.value; $('co').textContent = st.cam.toFixed(1) + 'cm'; };
  $('go').onclick = go; document.querySelectorAll('[data-again]').forEach(function (b) { b.onclick = reset; });
  reset(); requestAnimationFrame(loop);
})();
